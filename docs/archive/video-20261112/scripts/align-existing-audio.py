"""Rebuild reviewed cached-audio alignment. No synthesis or network calls.

Requires ffmpeg; default rebuild uses reviewed offline Vosk word anchors below.
To independently repeat ASR, install vosk and download the free small-cn-0.22
model under .cache/alignment/, then run with --transcribe. ASR output is evidence
only: original narration.json remains the authority for caption spelling/copy.
"""
import argparse
import hashlib
import json
import re
import subprocess
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
AUDIO = ROOT / 'public/narration-openai.wav'
EXPECTED_SHA256 = '01dd98f65b64af24c41278a8112b8ef696e25463a2c5f03c8e87e4efbff6e22c'
FPS, HEAD, TOTAL = 30, .6, 54.5
# First/last recognized word boundaries, in ORIGINAL audio seconds.
# Reviewed against the complete unconstrained offline Mandarin transcription.
ANCHORS = [
    (0.00, 2.34), (2.70, 5.70),
    (6.36, 10.08), (10.71, 13.62),
    (14.19, 16.71), (17.19, 20.91),
    (21.48, 25.59), (26.16, 30.39),
    (31.05, 33.60), (34.14, 36.66), (37.20, 39.18),
    (39.84, 43.53), (44.04, 48.00),
    (48.51, 49.15), (49.53, 52.56),
]

def command(*args):
    return subprocess.run(args, check=True, capture_output=True)

def write_json(path, value):
    path.write_text(json.dumps(value, ensure_ascii=False, indent=2) + '\n')

def stamp(t):
    ms = round(t * 1000)
    return f'{ms//3600000:02}:{ms//60000%60:02}:{ms//1000%60:02},{ms%1000:03}'

def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--transcribe', action='store_true')
    options = parser.parse_args()
    digest = hashlib.sha256(AUDIO.read_bytes()).hexdigest()
    assert digest == EXPECTED_SHA256, 'Audio changed: review/re-align, never reuse these anchors blindly'
    decoded = command('ffmpeg', '-v', 'error', '-i', str(AUDIO), '-ar', '24000', '-ac', '1', '-f', 's16le', '-').stdout
    duration = len(decoded) / 2 / 24000
    assert abs(duration - 52.65) < 1/24000
    # Streaming WAV's unknown RIFF length can produce an ffmpeg container warning;
    # decoded PCM sample count, not the streaming header, establishes duration.
    silence_log = command('ffmpeg', '-hide_banner', '-i', str(AUDIO), '-af', 'silencedetect=noise=-35dB:d=0.15', '-f', 'null', '-').stderr.decode()
    detected = [tuple(map(float, x)) for x in re.findall(r'silence_start: ([\d.]+).*?silence_end: ([\d.]+)', silence_log, re.S)]
    if options.transcribe:
        from vosk import Model, KaldiRecognizer
        recognizer = KaldiRecognizer(Model(str(ROOT / '.cache/alignment/vosk-model-small-cn-0.22')), 16000)
        recognizer.SetWords(True)
        pcm = command('ffmpeg', '-v', 'error', '-i', str(AUDIO), '-ar', '16000', '-ac', '1', '-f', 's16le', '-').stdout
        results = []
        for offset in range(0, len(pcm), 8000):
            if recognizer.AcceptWaveform(pcm[offset:offset+8000]):
                results.append(json.loads(recognizer.Result()))
        results.append(json.loads(recognizer.FinalResult()))
        write_json(ROOT / '.cache/alignment/vosk-raw.json', results)
    scenes = json.loads((ROOT / 'src/narration.json').read_text())
    texts = [text for scene in scenes for text in scene['sentences']]
    assert len(texts) == len(ANCHORS)
    # Cues lead word onset by 30ms, linger 120ms into the following pause.
    cues = [{'start': round(max(0, a-.03)+HEAD, 4), 'end': round(min(duration, b+.12)+HEAD, 4), 'text': text}
            for (a, b), text in zip(ANCHORS, texts)]
    timeline, scene_gaps = [], []
    index = 0
    for scene in scenes:
        if index == 0:
            start = 0
        else:
            previous_end, next_start = ANCHORS[index-1][1], ANCHORS[index][0]
            # Both silence detector and ASR must agree this is a scene pause.
            gap = next((gap for gap in detected if gap[0] < previous_end+.03 and gap[1] > next_start-.03), None)
            assert gap is not None, f'No silence evidence for scene {scene["id"]}'
            midpoint = (previous_end+next_start)/2
            # Frame snapping makes actual composition boundaries unambiguous.
            start = round(round((midpoint+HEAD)*FPS)/FPS, 6)
            source_cut = start-HEAD
            assert gap[0] < source_cut < gap[1]
            scene_gaps.append({'nextScene': scene['id'], 'sourceSilenceStart': gap[0], 'sourceSilenceEnd': gap[1], 'sourceCut': round(source_cut, 6), 'compositionCut': start})
        timeline.append({'id': scene['id'], 'start': start, 'voiceStart': round(ANCHORS[index][0]+HEAD, 4)})
        index += len(scene['sentences'])
    for i, scene in enumerate(timeline):
        scene['end'] = timeline[i+1]['start'] if i+1 < len(timeline) else TOTAL
    timing = {'fps': FPS, 'duration': TOTAL, 'audio': AUDIO.name, 'audioOffsetFrames': round(HEAD*FPS),
              'audioDuration': duration, 'audioTailPad': round(TOTAL-HEAD-duration, 4),
              'provider': 'OpenAI (existing cached WAV; no synthesis during alignment)',
              'model': 'gpt-4o-mini-tts', 'voice': 'cedar', 'rate': 'Original cached audio; no speed or pitch change',
              'alignment': 'Offline Vosk small-cn-0.22 word anchors + ffmpeg silence verification; see timing-alignment.json',
              'scenes': timeline, 'cues': cues}
    assert 45 <= TOTAL <= 75 and round(TOTAL*FPS) == TOTAL*FPS
    for i, cue in enumerate(cues):
        assert 0 <= cue['start'] < cue['end'] <= TOTAL
        if i: assert cues[i-1]['end'] <= cue['start']
    index = 0
    for scene, item in zip(scenes, timeline):
        for cue in cues[index:index+len(scene['sentences'])]:
            assert item['start'] <= cue['start'] < cue['end'] <= item['end']
        index += len(scene['sentences'])
    write_json(ROOT / 'src/timing.json', timing)
    evidence = {'sourceAudio': AUDIO.name, 'sourceSha256': digest, 'decodedPcmSamples': len(decoded)//2, 'sampleRate': 24000,
                'sourceDuration': duration, 'method': 'Unconstrained offline Vosk Mandarin recognition, script-to-transcript sentence review, ffmpeg -35dB/150ms silence confirmation of all six scene cuts. Original text never replaced by ASR output.',
                'recognizer': 'vosk 0.3.45; vosk-model-small-cn-0.22',
                'modelDownload': 'https://alphacephei.com/vosk/models/vosk-model-small-cn-0.22.zip',
                'uncertainty': 'Estimated sentence/word-edge uncertainty roughly +/-0.10s to +/-0.15s, not an empirically measured error bound; not phoneme forced alignment or human listening. English brand/provider words were mistranscribed but their phrase spans and adjacent Chinese anchors establish all 15 sentences. Initial word begins at source time zero, so its onset cannot be independently bounded before the file.',
                'compositionContract': 'Play unmodified source WAV inside Sequence from=timing.audioOffsetFrames (18 frames / 0.600s). All scene/cue times already include that offset; do not offset twice. Composition 1635 frames / 54.500s; source ends at 53.250s leaving 1.250s closing hold.',
                'cueEdgePolicy': '30ms lead before ASR word start; 120ms linger after ASR word end, clipped to source duration; caption display quantized by composition to 30fps.',
                'sourceSentenceAnchors': [{'text': text, 'start': a, 'end': b} for text, (a,b) in zip(texts, ANCHORS)],
                'sceneSilenceEvidence': scene_gaps}
    raw = ROOT / '.cache/alignment/vosk-raw.json'
    if raw.exists():
        words = [word for result in json.loads(raw.read_text()) for word in result.get('result', [])]
        for record in evidence['sourceSentenceAnchors']:
            record['recognized'] = ' '.join(w['word'] for w in words if w['start'] >= record['start']-.02 and w['end'] <= record['end']+.02)
    write_json(ROOT / 'src/timing-alignment.json', evidence)
    (ROOT / 'out/subtitles-zh.srt').write_text('\n\n'.join(f'{i+1}\n{stamp(c["start"])} --> {stamp(c["end"])}\n{c["text"]}' for i,c in enumerate(cues))+'\n')
    print(f'Validated {len(cues)} original-copy cues, {len(timeline)} scenes, {len(scene_gaps)} silence-verified scene cuts; {duration:.3f}s audio, {TOTAL:.3f}s composition, {round(HEAD*FPS)}-frame offset.')
    print(json.dumps(timeline, ensure_ascii=False, indent=2))

if __name__ == '__main__':
    main()
