import React from 'react';
import {AbsoluteFill, Audio, Easing, Img, interpolate, Sequence, staticFile, useCurrentFrame} from 'remotion';
import tl from './guide-timeline.json';

// First-use configuration guide. Real merged-main UI screenshots captured with synthetic fixtures only.
const P={paper:'#f7f7f2',ink:'#2d3933',muted:'#5d6b5e',amber:'#c98a22',amberDeep:'#946b2e',line:'#dce2d7',pale:'#edf0e7'};
const FPS=30;
const sans='"Noto Sans CJK SC", sans-serif';
const mono='"Liberation Mono", monospace';
const ease=Easing.bezier(.16,1,.3,1);
const inout=Easing.inOut(Easing.cubic);
const C={extrapolateLeft:'clamp' as const,extrapolateRight:'clamp' as const};
const SX=224,SY=92,SW=1472,SH=828,K=SW/1920;
type Box={name:string;x:number;y:number;w:number;h:number};
type Scene=(typeof tl.scenes)[number];
const shotScenes=tl.scenes.filter(s=>s.shot);

function camOf(f:Box[]){
  if(!f.length)return {cx:960,cy:540,z:1};
  const x0=Math.min(...f.map(b=>b.x)),y0=Math.min(...f.map(b=>b.y)),x1=Math.max(...f.map(b=>b.x+b.w)),y1=Math.max(...f.map(b=>b.y+b.h));
  const z=Math.max(1,Math.min(1.5,1920*.5/Math.max(1,x1-x0),1080*.5/Math.max(1,y1-y0)));
  const hw=960/z,hh=540/z;
  return {z,cx:Math.min(1920-hw,Math.max(hw,(x0+x1)/2)),cy:Math.min(1080-hh,Math.max(hh,(y0+y1)/2))};
}

const Header:React.FC<{scene?:Scene;index:number;lf:number}>=({scene,index,lf})=>{
  const t=interpolate(lf,[0,22],[0,1],{...C,easing:ease});
  const total=shotScenes.length;
  return <div style={{position:'absolute',left:SX,top:24,width:SW,height:56,display:'flex',alignItems:'center',justifyContent:'space-between',fontFamily:sans,color:P.ink}}>
    <div style={{display:'flex',alignItems:'center',gap:22,overflow:'hidden'}}>
      <span style={{fontFamily:mono,fontSize:20,letterSpacing:3,fontWeight:700,color:P.amberDeep}}>YOURFEED · 第一次配置</span>
      {scene&&<span style={{fontSize:34,fontWeight:700,opacity:t,transform:`translateX(${(1-t)*120}px)`,filter:t<.98?`blur(${(1-t)*4}px)`:undefined,whiteSpace:'nowrap'}}>{scene.title}</span>}
    </div>
    <div style={{display:'flex',alignItems:'center',gap:14}}>
      <div style={{display:'flex',gap:5}}>{shotScenes.map((_,i)=><div key={i} style={{width:22,height:6,borderRadius:3,background:i<index?P.ink:i===index?P.amber:P.line}}/>)}</div>
      <span style={{fontFamily:mono,fontSize:22,fontWeight:700,minWidth:90,textAlign:'right'}}>{String(index+1).padStart(2,'0')} / {String(total).padStart(2,'0')}</span>
    </div>
  </div>;
};

const Cursor:React.FC<{x:number;y:number;press:number}>=({x,y,press})=><svg width={46} height={46} viewBox="0 0 24 24" style={{position:'absolute',left:x-6,top:y-4,transform:`scale(${1-press*.12})`,transformOrigin:'6px 4px',filter:'drop-shadow(0 4px 6px rgba(0,0,0,.35))'}}><path d="M5 2.5 L5 19.5 L9.4 15.4 L12.3 21.6 L15.2 20.3 L12.4 14.2 L18.6 14.2 Z" fill="#111" stroke="#fff" strokeWidth="1.4" strokeLinejoin="round"/></svg>;

const ShotScene:React.FC<{s:Scene;index:number}>=({s,index})=>{
  const frame=useCurrentFrame();
  const len=(s.end-s.start)*FPS;
  const focus=s.focus as Box[];
  const lead=34, seg=focus.length?(len-lead-10)/focus.length:1;
  // camera: whole page -> first target -> each next target, smooth moves of 26 frames
  let cam={cx:960,cy:540,z:1};
  const cams=[{cx:960,cy:540,z:1},...focus.map(b=>camOf([b]))];
  for(let i=0;i<focus.length;i++){const st=i===0?6:lead+i*seg-26;const m=interpolate(frame,[st,st+(i===0?36:26)],[0,1],{...C,easing:inout});
    if(m<=0)break; const a=cams[i],b=cams[i+1]; cam={cx:a.cx+(b.cx-a.cx)*m,cy:a.cy+(b.cy-a.cy)*m,z:a.z+(b.z-a.z)*m};}
  const Z=cam.z, CX=cam.cx, CY=cam.cy;
  const toS=(x:number,y:number)=>[SX+SW/2+(x-CX)*K*Z, SY+SH/2+(y-CY)*K*Z];
  const enter=interpolate(frame,[0,14],[0,1],{...C,easing:ease}), exit=interpolate(frame,[len-10,len],[0,1],C);
  const op=enter*(1-exit);
  // pointer path
  let px=1920*.72,py=1080*.86,press=0,ripple=-1,ai=-1;
  if(focus.length){
    ai=Math.min(focus.length-1,Math.max(0,Math.floor((frame-lead)/seg)));
    const segStart=lead+ai*seg;
    const prev=ai>0?focus[ai-1]:{x:1920*.78,y:1080*.9,w:0,h:0};
    const cur=focus[ai];
    const m=interpolate(frame,[segStart-22,segStart],[0,1],{...C,easing:inout});
    const tx=cur.x+Math.min(cur.w*.5,cur.w-8), ty=cur.y+cur.h*.55;
    const fx=prev.x+Math.min(prev.w*.5,Math.max(prev.w-8,0)), fy=prev.y+prev.h*.55;
    px=fx+(tx-fx)*m; py=fy+(ty-fy)*m - Math.sin(m*Math.PI)*40;
    const since=frame-segStart;
    press=since>=2&&since<10?Math.sin((since-2)/8*Math.PI):0;
    ripple=since>=4&&since<34?(since-4)/30:-1;
  }
  const [spx,spy]=toS(px,py);
  return <AbsoluteFill style={{opacity:op}}>
    <Header scene={s} index={index} lf={frame}/>
    <div style={{position:'absolute',left:SX,top:SY,width:SW,height:SH,overflow:'hidden',borderRadius:18,boxShadow:'0 30px 70px rgba(30,40,34,.22), 0 0 0 1px rgba(45,57,51,.14)',background:'#fff',transform:`translateY(${(1-enter)*40}px) scale(${.985+.015*enter})`,filter:enter<.98?`blur(${(1-enter)*6}px)`:undefined}}>
      <div style={{position:'absolute',left:0,top:0,width:1920,height:1080,transformOrigin:'0 0',transform:`translate(${SW/2}px,${SH/2}px) scale(${K*Z}) translate(${-CX}px,${-CY}px)`}}>
        <Img src={staticFile(`guide/shots/${s.shot}`)} style={{width:1920,height:1080,display:'block'}}/>
      </div>
      <div style={{position:'absolute',right:14,bottom:12,fontFamily:sans,fontSize:17,color:'#fff',background:'rgba(45,57,51,.72)',padding:'4px 12px',borderRadius:8}}>演示数据 · 非真实账号</div>
    </div>
    <div style={{position:'absolute',left:0,top:0,width:1920,height:1080,overflow:'hidden',clipPath:`inset(${SY}px ${1920-SX-SW}px ${1080-SY-SH}px ${SX}px round 18px)`}}>
      {focus.map((b,i)=>{
        if(i>ai||ai<0)return null;
        const segStart=lead+i*seg; const t=interpolate(frame,[segStart,segStart+14],[0,1],{...C,easing:ease});
        const active=i===ai; const pad=10;
        const [x0,y0]=toS(b.x-pad,b.y-pad),[x1,y1]=toS(b.x+b.w+pad,b.y+b.h+pad);
        const grow=1.12-.12*t; const w=(x1-x0),h=(y1-y0);
        return <div key={b.name} style={{position:'absolute',left:x0+w*(1-grow)/2,top:y0+h*(1-grow)/2,width:w*grow,height:h*grow,borderRadius:14,border:`${active?5:3}px solid ${P.amber}`,opacity:active?t:.45,boxShadow:active?`0 0 0 6px rgba(201,138,34,.22), 0 0 40px rgba(201,138,34,.55), 0 0 0 4000px rgba(25,32,28,${.28*t})`:'none'}}/>;
      })}
      {ripple>=0&&<div style={{position:'absolute',left:spx-10-ripple*44,top:spy-10-ripple*44,width:20+ripple*88,height:20+ripple*88,borderRadius:'50%',border:`4px solid rgba(201,138,34,${1-ripple})`}}/>}
      {focus.length>0&&<Cursor x={spx} y={spy} press={press}/>}
    </div>
  </AbsoluteFill>;
};

const Chips:React.FC<{lf:number;delay:number}>=({lf,delay})=>{
  const items=['设偏好','加来源','刷新阅读'];
  return <div style={{display:'flex',alignItems:'center',gap:26,fontFamily:sans}}>{items.map((it,i)=>{
    const t=interpolate(lf,[delay+i*10,delay+i*10+22],[0,1],{...C,easing:ease});
    return <React.Fragment key={it}>{i>0&&<span style={{fontSize:44,color:P.amber,opacity:t}}>→</span>}<span style={{fontSize:50,fontWeight:700,color:P.ink,background:'#fff',border:`2px solid ${P.line}`,borderRadius:18,padding:'14px 34px',opacity:t,transform:`translateY(${(1-t)*80}px) rotate(${(1-t)*(i%2?5:-5)}deg)`,boxShadow:'0 12px 30px rgba(30,40,34,.1)'}}><span style={{fontFamily:mono,color:P.amberDeep,fontSize:30,marginRight:14}}>{i+1}</span>{it}</span></React.Fragment>;
  })}</div>;
};
const Kinetic:React.FC<{text:string;size:number;lf:number;delay?:number;color?:string}>=({text,size,lf,delay=0,color=P.ink})=>
  <div style={{fontFamily:sans,fontSize:size,fontWeight:700,color,whiteSpace:'nowrap',letterSpacing:-size*.02}}>{[...text].map((c,i)=>{const t=interpolate(lf,[delay+i*2.2,delay+i*2.2+26],[0,1],{...C,easing:ease});
    return <span key={i} style={{display:'inline-block',whiteSpace:'pre',opacity:t,transform:`translate(${(i%2?1:-1)*(1-t)*24}px,${(1-t)*(i%2?140:110)}px) scale(${.8+.2*t})`,filter:t<.98?`blur(${(1-t)*3}px)`:undefined}}>{c}</span>;})}</div>;

const TitleCard:React.FC<{len:number;end?:boolean}>=({len,end})=>{
  const lf=useCurrentFrame(); const exit=end?0:interpolate(lf,[len-12,len],[0,1],C);
  return <AbsoluteFill style={{alignItems:'center',justifyContent:'center',gap:46,opacity:1-exit,transform:`translateY(${-exit*60}px)`,filter:exit>0?`blur(${exit*5}px)`:undefined}}>
    <div style={{fontFamily:mono,fontSize:24,letterSpacing:6,color:P.amberDeep,fontWeight:700,opacity:interpolate(lf,[0,20],[0,1],C)}}>{end?'先读起来，随时回来':'YOURFEED / FIRST-USE GUIDE'}</div>
    {end?<Kinetic text="三步就能开始阅读" size={92} lf={lf}/>:<><Kinetic text="YourFeed" size={150} lf={lf}/><Kinetic text="第一次配置指南" size={84} lf={lf} delay={14} color={P.muted}/></>}
    <Chips lf={lf} delay={end?24:44}/>
    {end&&<div style={{fontFamily:sans,fontSize:34,color:P.muted,opacity:interpolate(lf,[50,70],[0,1],C)}}>AI 和 YouTube 都是可选的，以后再配也行</div>}
  </AbsoluteFill>;
};

const Flow:React.FC=()=>{const f=useCurrentFrame();return <svg width={1920} height={1080} style={{position:'absolute',inset:0,opacity:.06}}>{Array.from({length:60},(_,i)=>{const y=i*18+Math.sin(f/90+i)*14;return <path key={i} d={`M-50 ${y} C 600 ${y-120+Math.sin(i+f/120)*60}, 1300 ${y+120}, 1980 ${y-40}`} stroke={P.ink} strokeWidth={.8} fill="none"/>;})}</svg>;};

const Subtitles:React.FC=()=>{
  const t=useCurrentFrame()/FPS; const c=tl.cues.find(c=>t>=c.start&&t<c.end);
  if(!c)return null; const a=interpolate(t,[c.start,c.start+.12],[0,1],C);
  return <div style={{position:'absolute',left:0,right:0,top:944,display:'flex',justifyContent:'center'}}>
    <div style={{fontFamily:sans,fontSize:44,fontWeight:500,color:P.ink,background:'rgba(255,255,255,.92)',padding:'10px 30px',borderRadius:14,boxShadow:'0 6px 20px rgba(30,40,34,.12)',opacity:a,transform:`translateY(${(1-a)*8}px)`,maxWidth:1760,whiteSpace:'nowrap'}}>{c.text}</div>
  </div>;
};

export const ConfigGuide:React.FC=()=>{
  let si=-1;
  return <AbsoluteFill style={{background:P.paper}}>
    <Flow/>
    {tl.scenes.map(s=>{const from=Math.round(s.start*FPS),dur=Math.round((s.end-s.start)*FPS);if(s.shot)si++;const idx=si;
      return <Sequence key={s.id} from={from} durationInFrames={dur}>{s.shot?<ShotScene s={s} index={idx}/>:<TitleCard len={dur}/>}</Sequence>;})}
    <Sequence from={Math.round(tl.endCard*FPS)}><TitleCard len={999} end/></Sequence>
    {tl.scenes.map(s=><Sequence key={'a'+s.id} from={Math.round(s.audioStart*FPS)}><Audio src={staticFile(s.audio)}/></Sequence>)}
    <Subtitles/>
  </AbsoluteFill>;
};
