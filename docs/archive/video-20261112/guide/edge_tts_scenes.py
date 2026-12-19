"""Fallback per-scene narration with Microsoft Edge online TTS (OpenAI key has no credit). Free, no credentials."""
import asyncio, json, sys
from pathlib import Path
import edge_tts
ROOT=Path(__file__).resolve().parent
VOICE='zh-CN-YunxiNeural'
async def one(s):
    text=''.join(s['sentences']); meta=ROOT/f"audio/{s['id']}.txt"
    if meta.exists() and meta.read_text()==text: print('cached',s['id']); return
    c=edge_tts.Communicate(text,VOICE,rate='+0%',boundary='SentenceBoundary')
    await c.save(str(ROOT/f"audio/{s['id']}.mp3"),str(ROOT/f"audio/{s['id']}.jsonl"))
    meta.write_text(text); print('ok',s['id'])
async def main():
    (ROOT/'audio').mkdir(exist_ok=True)
    only=sys.argv[1] if len(sys.argv)>1 else None
    for s in json.loads((ROOT/'narration.json').read_text()):
        if only and s['id']!=only: continue
        await one(s)
asyncio.run(main())
