"""Explicit fallback only: requested OpenAI credential is absent. No credentials used."""
import asyncio, json
from pathlib import Path
import edge_tts
ROOT = Path(__file__).resolve().parents[1]
async def main():
    scenes = json.loads((ROOT/'src/narration.json').read_text())
    text = '\n\n'.join(''.join(s['sentences']) for s in scenes)
    audio = ROOT/'public/narration-fallback.mp3'
    if audio.exists():
        raise RuntimeError('Cached audio exists; refusing accidental repeat generation')
    communicate = edge_tts.Communicate(text, 'zh-CN-YunxiNeural', rate='-8%', boundary='SentenceBoundary')
    await communicate.save(str(audio), str(ROOT/'public/narration-boundaries.jsonl'))
    print('Cached fallback narration and sentence boundaries.')
asyncio.run(main())
