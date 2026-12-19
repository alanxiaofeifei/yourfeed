"""Use returned sentence offsets, add natural scene breathing room, write WAV + subtitles."""
import json, subprocess, wave
from pathlib import Path
ROOT=Path(__file__).resolve().parents[1]
scenes=json.loads((ROOT/'src/narration.json').read_text())
events=[json.loads(x) for x in (ROOT/'public/narration-boundaries.jsonl').read_text().splitlines()]
assert [e['text'] for e in events]==[s for scene in scenes for s in scene['sentences']], 'Narration mismatch'
subprocess.run(['/usr/bin/ffmpeg','-y','-v','error','-i',str(ROOT/'public/narration-fallback.mp3'),'-ac','1','-ar','24000','-c:a','pcm_s16le',str(ROOT/'public/narration-decoded.wav')],check=True)
with wave.open(str(ROOT/'public/narration-decoded.wav')) as w:
    rate=w.getframerate(); raw=w.readframes(w.getnframes())
intro=.8; gap=.75; total=61
out=bytearray(b'\0'*round(intro*rate)*2)
cues=[]; timeline=[]; idx=0
for i, scene in enumerate(scenes):
    source_start=0 if i==0 else events[idx]['offset']/1e7
    end_idx=idx+len(scene['sentences'])
    source_end=events[end_idx]['offset']/1e7 if end_idx<len(events) else len(raw)/2/rate
    actual_start=len(out)/2/rate
    for e in events[idx:end_idx]:
        start=actual_start+e['offset']/1e7-source_start
        end=min(actual_start+source_end-source_start, start+e['duration']/1e7)
        cues.append({'start':round(start,4),'end':round(end,4),'text':e['text']})
    out.extend(raw[round(source_start*rate)*2:round(source_end*rate)*2])
    timeline.append({'id':scene['id'],'start':0 if i==0 else round(actual_start-gap/2,4),'voiceStart':round(actual_start,4)})
    if i<len(scenes)-1: out.extend(b'\0'*round(gap*rate)*2)
    idx=end_idx
assert len(out)/2/rate<total
out.extend(b'\0'*(round(total*rate)*2-len(out)))
with wave.open(str(ROOT/'public/narration.wav'),'wb') as w:
    w.setnchannels(1); w.setsampwidth(2); w.setframerate(rate); w.writeframes(out)
for i,s in enumerate(timeline):s['end']=timeline[i+1]['start'] if i+1<len(timeline) else total
for current, following in zip(cues, cues[1:]):
    current['end']=min(current['end'],following['start'])
meta={'fps':30,'duration':total,'audio':'narration.wav','provider':'Microsoft Edge online TTS (fallback: missing OPENAI_API_KEY)','model':'zh-CN-YunxiNeural','rate':'-8% at synthesis; no post speed-up','scenes':timeline,'cues':cues}
(ROOT/'src/timing.json').write_text(json.dumps(meta,ensure_ascii=False,indent=2)+'\n')
def stamp(t):
    ms=round(t*1000); return f'{ms//3600000:02}:{ms//60000%60:02}:{ms//1000%60:02},{ms%1000:03}'
(ROOT/'out/subtitles-zh.srt').write_text('\n\n'.join(f'{i+1}\n{stamp(c["start"])} --> {stamp(c["end"])}\n{c["text"]}' for i,c in enumerate(cues))+'\n')
print(json.dumps(meta,ensure_ascii=False,indent=2))
