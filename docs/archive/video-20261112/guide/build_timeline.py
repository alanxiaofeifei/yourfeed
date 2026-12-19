"""Build src/guide-timeline.json from narration.json, per-scene Edge TTS audio + sentence boundaries, and shot boxes."""
import json, re, subprocess, shutil
from pathlib import Path
G=Path(__file__).resolve().parent; ROOT=G.parent; FPS=30
pub=ROOT/'public/guide'; (pub/'audio').mkdir(parents=True,exist_ok=True); (pub/'shots').mkdir(parents=True,exist_ok=True)
boxes=json.loads((G/'shots/boxes.json').read_text())
scenes=json.loads((G/'narration.json').read_text())
LEAD=0.35; TAIL=0.55
def dur(p): return float(subprocess.check_output(['ffprobe','-v','error','-show_entries','format=duration','-of','csv=p=0',str(p)]).decode())
def chunks(sentence,maxlen=24):
    parts=re.findall(r'[^，；：,;:]+[，；：,;:]?',sentence)
    out=[];cur=''
    for p in parts:
        if cur and len(cur)+len(p)>maxlen: out.append(cur);cur=p
        else: cur+=p
    if cur: out.append(cur)
    return out
t=0.0; out=[]; cues=[]
for i,s in enumerate(scenes):
    a=G/f"audio/{s['id']}.mp3"; shutil.copy(a,pub/f"audio/{s['id']}.mp3")
    d=dur(a); start=t; length=LEAD+d+TAIL
    if s.get('shot'): shutil.copy(G/'shots'/s['shot'],pub/'shots'/s['shot'])
    bnd=[json.loads(l) for l in (G/f"audio/{s['id']}.jsonl").read_text().splitlines() if l.strip()]
    for b in bnd:
        bs=start+LEAD+b['offset']/1e7; be=bs+b['duration']/1e7
        cs=chunks(b['text'].strip()); n=sum(len(c) for c in cs); x=bs
        for c in cs:
            ce=x+(be-bs)*len(c)/n; cues.append({'start':round(x-0.03,3),'end':round(ce+0.12,3),'text':c.rstrip('，；：,;:')}); x=ce
    fb=[]
    if s.get('shot'):
        bx=boxes.get(s['shot'],{})
        fb=[{'name':k,**bx[k]} for k in s.get('focus',[]) if k in bx]
        missing=[k for k in s.get('focus',[]) if k not in bx]
        if missing: print('WARN missing boxes',s['id'],missing)
    out.append({'id':s['id'],'title':s['title'],'shot':s.get('shot'),'focus':fb,'start':round(start,3),'end':round(start+length,3),'audioStart':round(start+LEAD,3),'audio':f"guide/audio/{s['id']}.mp3"})
    t=start+length
END=3.5
for k in range(len(cues)-1):
    if cues[k]['end']>cues[k+1]['start']: cues[k]['end']=cues[k+1]['start']-0.01
total=round(t+END,3)
(ROOT/'src/guide-timeline.json').write_text(json.dumps({'fps':FPS,'duration':total,'endCard':round(t,3),'scenes':out,'cues':cues},ensure_ascii=False,indent=1))
srt=[]
f=lambda x:'%02d:%02d:%02d,%03d'%(x//3600,x%3600//60,int(x%60),round((x%1)*1000)%1000)
for k,c in enumerate(cues,1): srt.append(f"{k}\n{f(c['start'])} --> {f(c['end'])}\n{c['text']}\n")
(ROOT/'out').mkdir(exist_ok=True); (ROOT/'out/yourfeed-config-guide-zh.srt').write_text('\n'.join(srt))
print('total',total,'s; scenes',len(out),'cues',len(cues))
