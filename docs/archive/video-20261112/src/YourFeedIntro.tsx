import React, {createContext, useContext, useEffect, useState} from 'react';
import {AbsoluteFill, Audio, continueRender, delayRender, Easing, interpolate, Sequence, staticFile, useCurrentFrame} from 'remotion';
import timing from './timing.json';

// Rebuilt editorial language; no app components, real articles or private assets are imported.
const P = {paper:'#f7f7f2', ink:'#2d3933', muted:'#5d6b5e', amber:'#946b2e', green:'#55785a', line:'#dce2d7', pale:'#edf0e7', dark:'#111314', cream:'#e8b766'};
const ease = Easing.bezier(.16,1,.3,1);
const clamp = {extrapolateLeft:'clamp' as const,extrapolateRight:'clamp' as const};
const rise = (f:number, d=0, len=25) => interpolate(f,[d,d+len],[0,1],{...clamp,easing:ease});
const sans = 'EditorialSans, sans-serif';
const serif = 'EditorialSerif, serif';
const mono = '"Liberation Mono", monospace';
const small: React.CSSProperties = {fontSize:19,letterSpacing:3.3,fontWeight:700};

function Fonts(){
  const [handle] = useState(()=>delayRender('Load local Simplified Chinese fonts'));
  useEffect(()=>{Promise.all([
    new FontFace('EditorialSans',`url(${staticFile('fonts/sans-regular.woff2')})`,{weight:'400'}).load(),
    new FontFace('EditorialSans',`url(${staticFile('fonts/sans-bold.woff2')})`,{weight:'700'}).load(),
    new FontFace('EditorialSerif',`url(${staticFile('fonts/serif-bold.woff2')})`,{weight:'700'}).load(),
  ]).then(fonts=>{fonts.forEach(f=>(document.fonts as FontFaceSet & {add:(font:FontFace)=>void}).add(f));continueRender(handle);}).catch(e=>{console.error(e); throw e;});},[handle]);
  return null;
}

const Reveal: React.FC<{children:React.ReactNode;delay?:number;style?:React.CSSProperties;wipe?:boolean}> = ({children,delay=0,style={},wipe=false})=>{
  const f=useCurrentFrame(); const t=rise(f,delay);
  return <div style={{opacity:t,transform:t<1?`translateY(${(1-t)*45}px) scale(${.96+.04*t})`:undefined,clipPath:wipe&&t<1?`inset(${(1-t)*20}% 0 0 0)`:undefined,...style}}>{children}</div>;
};
const Kinetic:React.FC<{text:string;size?:number;delay?:number;color?:string;serifFont?:boolean;decode?:boolean}> = ({text,size=96,delay=0,color=P.ink,serifFont=false,decode=false})=>{
  const f=useCurrentFrame();
  const noise='MX7V/#N2+R';
  return <div style={{fontSize:size,fontWeight:700,lineHeight:1.3,letterSpacing:-size*.025,color,fontFamily:serifFont?serif:sans,whiteSpace:'nowrap'}}>{[...text].map((c,i)=>{
    const start=delay+i*2.2;const t=rise(f,start,28);
    const scrambling=decode&&f>=start&&f<start+11;
    const glyph=scrambling?noise[(Math.floor(f/2)+i*3)%noise.length]:c;
    return <span key={i} style={{position:'relative',display:'inline-block',opacity:t,transform:t<1?`translate(${(i%2?1:-1)*(1-t)*30}px,${(1-t)*(i%2?160:120)}px) rotate(${(1-t)*(i%2?7:-7)}deg) scale(${.8+.2*t})`:undefined,filter:t<.98?`blur(${(1-t)*3}px)`:undefined,whiteSpace:'pre'}}><span style={{visibility:'hidden'}}>{c}</span><span style={{position:'absolute',left:0,top:0,width:'100%',textAlign:'center'}}>{glyph}</span></span>;
  })}</div>;
};

// A fixed, time-driven equivalent of a scroll-pinned tour. All motion is frame-derived.
const StageExit=createContext(0);
function Stage({duration,last=false,children}:{duration:number;last?:boolean;children:React.ReactNode}){
  const f=useCurrentFrame();const out=last?0:interpolate(f,[duration-12,duration+12],[0,1],{...clamp,easing:Easing.inOut(Easing.quad)});
  return <StageExit.Provider value={out}><AbsoluteFill style={{opacity:1-out,transform:out?`translateY(${-75*out}px)`:undefined,filter:out?`blur(${out*4}px)`:undefined}}>{children}</AbsoluteFill></StageExit.Provider>;
}
const Panel:React.FC<{children:React.ReactNode;delay?:number;style?:React.CSSProperties;side?:number}>=({children,delay=0,style={},side=1})=>{
  const f=useCurrentFrame();const t=rise(f,delay,36);const out=useContext(StageExit);
  return <div style={{...style,opacity:t*(1-out*.35),transform:(t<1||out>0)?`perspective(1500px) translate3d(${side*((1-t)*230-out*110)}px,${(1-t)*85-out*25}px,${-(1-t)*340-out*260}px) rotateX(${(1-t)*12-out*7}deg) rotateY(${side*(-(1-t)*19+out*14)}deg) scale(${.84+.16*t-out*.06})`:undefined,transformOrigin:'50% 45%',filter:t<.98?`blur(${(1-t)*2}px)`:undefined}}>{children}</div>;
};
function FlowField(){
  const frame=useCurrentFrame();const settle=Math.round(timing.scenes[6].start*30)+80;const f=Math.min(frame,settle);
  return <svg width="1920" height="1080" viewBox="0 0 1920 1080" style={{position:'absolute',inset:0,pointerEvents:'none',opacity:.055}}><g fill="none" stroke={P.muted} strokeWidth=".7" transform={`translate(${Math.sin(f/240)*18} ${Math.sin(f/310)*10})`}>{Array.from({length:96},(_,i)=>{const y=-180+i*16;return <path key={i} d={`M -80 ${y} C 430 ${y+160+Math.sin(i*.13)*80}, 1010 ${y-230}, 2010 ${y+130}`} />;})}</g></svg>;
}
function Signal({size=350,dark=false}:{size?:number;dark?:boolean}){
  const f=useCurrentFrame();const color=dark?P.cream:P.amber;
  return <svg width={size} height={size} viewBox="0 0 360 360" style={{transform:`rotate(${interpolate(f,[0,250],[0,12])}deg)`}}>
    <circle cx="180" cy="180" r="156" fill="none" stroke={color} strokeWidth="1" opacity=".35"/>
    <circle cx="180" cy="180" r="124" fill="none" stroke={color} strokeWidth="1" opacity=".35"/>
    {Array.from({length:48},(_,i)=><line key={i} x1="180" x2="180" y1="15" y2={i%4===0?30:22} stroke={color} opacity={i%4===0?.8:.35} strokeWidth={i%4===0?2:1} transform={`rotate(${i*7.5} 180 180)`}/>)}
    <path d="M 56 180 A 124 124 0 0 1 180 56" stroke={color} strokeWidth="5" fill="none"/>
    {[0,60,120].map(a=><line key={a} x1="180" y1="105" x2="180" y2="255" stroke={color} strokeWidth="10" transform={`rotate(${a} 180 180)`}/>)}
    <circle cx="304" cy="180" r="8" fill={dark?'#92b89e':P.green}/>
    <circle cx="180" cy="180" r="20" fill={dark?P.dark:P.paper}/>
  </svg>;
}
function Ticker({dark=false}:{dark?:boolean}){
  const f=useCurrentFrame();
  const txt='山间科学报  /  一座城市，试着把夜晚还给星空     ·     纸页文化  /  旧书店的新一天     ·     明日技术志  /  轻量模型走向离线设备     ·     ';
  return <div style={{display:'flex',alignItems:'center',height:62,borderTop:`1px solid ${dark?'#3d4440':P.line}`,borderBottom:`1px solid ${dark?'#3d4440':P.line}`,overflow:'hidden',color:dark?'#cbd1c9':P.muted}}>
    <div style={{flexShrink:0,paddingRight:32,display:'flex',gap:13,alignItems:'center',background:dark?P.dark:P.paper,zIndex:2,fontSize:19,fontWeight:700,color:dark?P.cream:P.amber}}><span style={{height:7,width:7,background:'#a45c42',borderRadius:10}}/>快讯 · DEMO</div>
    <div style={{whiteSpace:'nowrap',fontSize:23,transform:`translateX(${-f*1.1}px)`}}>{txt}{txt}</div>
  </div>;
}
function Label({children,dark=false}:{children:React.ReactNode;dark?:boolean}){
  const f=useCurrentFrame();const t=rise(f,2,30);const typed=typeof children==='string'?children.slice(0,Math.floor(Math.max(0,f-3)*1.5)):children;
  return <div style={{...small,fontFamily:mono,color:dark?P.cream:P.amber,display:'flex',alignItems:'center',gap:14,minHeight:27}}><span style={{width:58,height:3,background:dark?P.cream:P.amber,transformOrigin:'left',transform:`scaleX(${t})`}}/>{typed}</div>;
}
function Title({label,children,dark=false}:{label:string;children:React.ReactNode;dark?:boolean}){
  const f=useCurrentFrame();const t=rise(f,5,31);const out=useContext(StageExit);
  const line:React.CSSProperties={fontSize:76,fontWeight:700,lineHeight:1.35,letterSpacing:-2,whiteSpace:'nowrap'};
  return <><Label dark={dark}>{label}</Label><div style={{position:'relative',overflow:'hidden',marginTop:20,clipPath:out?`inset(0 ${out*100}% 0 0)`:undefined}}>{t<1&&<div aria-hidden style={{...line,position:'absolute',inset:0,color:P.amber,opacity:(1-t)*.16,transform:`translateX(${(1-t)*420+34}px)`}}>{children}</div>}<div style={{...line,opacity:t,transform:t<1||out?`translateX(${(1-t)*420-out*150}px)`:undefined}}>{children}</div></div></>;
}

function Illustration({kind=0}:{kind?:number}){
  const f=useCurrentFrame();
  return <svg width="100%" height="168" viewBox="0 0 480 168" style={{background:kind===1?'#eee9dd':kind===2?'#e5ebe2':'#e7ece7'}}>
    {kind===0?<>
      <circle cx="255" cy="81" r="54" stroke={P.green} strokeWidth="1.2" fill="none"/>
      <ellipse cx="255" cy="81" rx="108" ry="23" stroke={P.amber} strokeWidth="1.6" fill="none" transform="rotate(-20 255 81)"/>
      <path d="M0 147 L65 132 L138 141 L220 120 L316 140 L410 127 L480 140 V168 H0Z" fill="#c5d2c3"/>
      {[70,135,350,390].map((x,i)=><path key={x} d={`M${x} ${35+i%2*30} l0 10 m-5 -5 h10`} stroke={P.amber} strokeWidth="1.3"/>)}</>:
    kind===1?<>
      {Array.from({length:12},(_,i)=><rect key={i} x={70+i*28} y={40+(i%3)*8} width={21} height={94-(i%3)*8} fill={i%3===0?'#a09273':i%3===1?'#697f6a':'#c6b793'} transform={`rotate(${i===7?8:0} ${80+i*28} 135)`}/>)}
      <path d="M45 137 H440 M45 143 H440" stroke={P.ink} strokeWidth="2"/>
    </>:<>
      <rect x="188" y="34" width="105" height="105" rx="5" fill="none" stroke={P.green} strokeWidth="2"/>
      <rect x="210" y="55" width="62" height="62" rx="3" fill="#cfdbc9" stroke={P.green}/>
      {[0,1,2,3,4].map(i=><g key={i}><path d={`M${200+i*20} 15 V34 M${200+i*20} 139 V158 M160 ${45+i*20} H188 M293 ${45+i*20} H325`} stroke={P.green} strokeWidth="2"/></g>)}
      <circle cx={225+Math.sin(f/60)*15} cy="85" r="5" fill={P.amber}/>
    </>}
  </svg>;
}
const articles=[
  {source:'山间科学报',category:'科学',title:'一座城市，试着把夜晚还给星空',desc:'从一盏路灯开始，重新理解城市与夜色的关系。',kind:0},
  {source:'纸页文化',category:'文化',title:'旧书店的新一天：让街区故事留在纸上',desc:'阅读空间，也可以是一座街区的共同记忆。',kind:1},
  {source:'明日技术志',category:'科技',title:'轻量模型，也能在离线设备上工作',desc:'当计算更靠近身边，工具可以有新的形态。',kind:2},
];
function ArticleCard({index,compact=false}:{index:number;compact?:boolean}){
 const a=articles[index];
 return <div style={{border:`1px solid ${P.line}`,borderRadius:10,overflow:'hidden',background:'#fff',height:compact?330:438}}>
   <Illustration kind={a.kind}/>
   <div style={{padding:'21px 27px'}}><div style={{display:'flex',justifyContent:'space-between',fontSize:17,color:P.muted,marginBottom:13}}><span>{a.source} · 虚构</span><span>{a.category}</span></div>
   <div style={{fontSize:compact?30:34,fontWeight:700,lineHeight:1.5,letterSpacing:-.5}}>{a.title}</div>
   {!compact&&<div style={{fontSize:21,color:P.muted,lineHeight:1.65,marginTop:12}}>{a.desc}</div>}
   </div>
 </div>;
}

function Opening(){
  const f=useCurrentFrame();
  return <div style={{position:'absolute',inset:'174px 82px 205px'}}>
    <Reveal><Label>CURATED FOR YOUR CURIOSITY</Label></Reveal>
    <div style={{position:'absolute',top:52,left:-7}}><Kinetic text="YourFeed" size={180} delay={3} decode/></div>
    <div style={{position:'absolute',top:300,left:0}}><Kinetic text="少一点噪声，" size={86} delay={25}/><Kinetic text="多一点自己的方向" size={86} delay={38} color={P.amber}/></div>
    <Reveal delay={18} style={{position:'absolute',right:48,top:42,transform:`scale(${.94+.06*rise(f,18,36)})`}}><Signal size={390}/></Reveal>
    <Reveal delay={34} style={{position:'absolute',right:74,top:480,fontSize:19,letterSpacing:3,color:P.muted}}>A LITTLE COLLECTION OF YOU</Reveal>
    <Reveal delay={20} style={{position:'absolute',bottom:0,left:0,right:0}}><Ticker/></Reveal>
  </div>;
}
function Personal(){
 const f=useCurrentFrame();
 return <div style={{position:'absolute',inset:'176px 82px 165px'}}>
   <Title label="01 / PERSONAL EDITION">你的个人新闻页<span style={{fontSize:29,fontWeight:400,color:P.muted,marginLeft:28}}>AI 整理 · 由你选择</span></Title>
   <Reveal delay={10} style={{marginTop:34,display:'flex',gap:52,borderBottom:`1px solid ${P.line}`,height:49,fontSize:23,color:P.muted,position:'relative'}}>
     {['为你精选','科技','文化','科学'].map((x,i)=><span key={x} style={{color:i===0?P.amber:P.muted,fontWeight:i===0?700:400}}>{x}</span>)}
     <div style={{position:'absolute',bottom:-1,height:3,width:93,background:P.amber,transform:`scaleX(${rise(f,18,18)})`,transformOrigin:'left'}}/>
     <span style={{marginLeft:'auto',fontSize:17,letterSpacing:2}}>SYNTHETIC DAILY BRIEFING</span>
   </Reveal>
   <div style={{display:'grid',gridTemplateColumns:'repeat(3,1fr)',gap:28,marginTop:28}}>{articles.map((a,i)=><Panel key={a.source} delay={16+i*6} side={i===0?-1:1}><ArticleCard index={i}/></Panel>)}</div>
 </div>;
}
function Sources(){
 const f=useCurrentFrame();const selected=Math.min(3,Math.max(0,Math.floor((f-38)/28)+1));
 return <div style={{position:'absolute',inset:'176px 82px 165px'}}>
  <Title label="02 / FOLLOW YOUR INTERESTS">来源，你来定。</Title>
  <div style={{display:'grid',gridTemplateColumns:'1fr 1.03fr',gap:86,marginTop:42}}>
    <div>{articles.map((a,i)=><Reveal delay={12+i*5} key={a.source} style={{display:'flex',alignItems:'center',borderTop:`1px solid ${P.line}`,padding:'27px 0',gap:24}}>
      <div style={{fontFamily:serif,fontSize:40,color:P.amber,width:47}}>0{i+1}</div>
      <div style={{flex:1}}><div style={{fontSize:32,fontWeight:700}}>{a.source}</div><div style={{fontSize:19,color:P.muted,marginTop:6}}>{a.category} / 虚构演示来源</div></div>
      <div style={{width:38,height:38,borderRadius:20,border:`1px solid ${selected>i?P.green:P.line}`,background:selected>i?P.green:'transparent',color:'white',fontSize:24,textAlign:'center',lineHeight:'36px'}}>{selected>i?'✓':''}</div>
    </Reveal>)}</div>
    <Panel delay={22} style={{background:P.pale,border:`1px solid ${P.line}`,borderRadius:12,padding:36,position:'relative',height:428}}>
      <Label>YOUR SOURCES → YOUR FEED</Label>
      <div style={{fontSize:46,fontWeight:700,marginTop:36,lineHeight:1.5}}>关注什么，<br/>由你决定。</div>
      <div style={{display:'flex',gap:15,marginTop:35}}>{['科技','文化','科学'].map((x,i)=><div key={x} style={{padding:'10px 24px',fontSize:23,borderRadius:25,border:`1px solid ${P.green}`,color:P.green,opacity:articles.slice(0,selected).some(a=>a.category===x)?1:.25}}>{x}</div>)}</div>
      <div style={{position:'absolute',bottom:29,color:P.muted,fontSize:18}}>不替你定义兴趣，只把选择交还给你。</div>
    </Panel>
  </div>
 </div>;
}
function Key(){
 const f=useCurrentFrame();
 return <div style={{position:'absolute',inset:'176px 82px 160px'}}>
  <Title label="03 / BRING YOUR OWN KEY">自己的 Key，自己的选择。</Title>
  <div style={{display:'grid',gridTemplateColumns:'530px 1fr',gap:65,marginTop:40}}>
    <Panel delay={12} side={-1} style={{background:P.dark,color:P.paper,borderRadius:12,padding:34,height:428,position:'relative',overflow:'hidden'}}>
      <div style={{...small,color:P.cream,fontSize:17}}>AI API KEY / BYO</div>
      <div style={{marginTop:48,borderBottom:'1px solid #44483f',paddingBottom:23,fontFamily:mono,fontSize:35,letterSpacing:6,color:P.cream}}>•••• •••• ••••</div>
      <div style={{marginTop:29,fontSize:34,fontWeight:700,lineHeight:1.5}}>你的密钥。<br/>你的模型选择。</div>
      <div style={{position:'absolute',bottom:27,fontSize:17,color:'#9aa69c'}}>仅为抽象占位 · 无真实密钥</div>
      <div style={{position:'absolute',right:-90,bottom:-110,opacity:.14}}><Signal size={300} dark/></div>
    </Panel>
    <div>
      <Reveal delay={24}><div style={{...small,color:P.amber,marginBottom:20}}>提供免费额度 / FREE TIER</div></Reveal>
      <div style={{display:'grid',gridTemplateColumns:'1fr 1fr',gap:15}}>{[
        ['Google AI Studio','Gemini'],['Groq','FAST INFERENCE'],['NVIDIA','BUILD WITH AI'],['Cerebras','AI INFERENCE']
      ].map(([name,note],i)=><Panel key={name} delay={28+i*6} side={i%2?1:-1} style={{padding:'21px 25px',border:`1px solid ${P.line}`,borderRadius:8,background:'#fff'}}><div style={{fontSize:31,fontWeight:700,letterSpacing:-.5}}>{name}</div><div style={{fontSize:16,letterSpacing:1.7,color:P.muted,marginTop:7}}>{note}</div></Panel>)}</div>
      <Reveal delay={53} style={{marginTop:27,paddingTop:24,borderTop:`1px solid ${P.line}`,fontSize:27}}><span style={{color:P.muted,fontSize:21,marginRight:25}}>更多选择</span>OpenAI <span style={{color:P.line}}> / </span> DeepSeek <span style={{color:P.line}}> / </span> GLM</Reveal>
      <Reveal delay={65} style={{fontSize:18,color:P.muted,marginTop:22}}>免费额度、地区与模型可用性，以各提供商政策为准。</Reveal>
    </div>
  </div>
  <div style={{position:'absolute',top:145,left:0,width:1756,height:1,background:P.line,transformOrigin:'left',transform:`scaleX(${rise(f,6,25)})`}}/>
 </div>;
}
function Bookmark({heart=false,active=false}:{heart?:boolean;active?:boolean}){
 return <svg width="45" height="45" viewBox="0 0 48 48" fill={active?P.amber:'none'} stroke={P.amber} strokeWidth="2.1">{heart?<path d="M24 40 L8 24 C-2 11 13 0 24 13 C35 0 50 11 40 24Z"/>:<path d="M12 6H36V42L24 33L12 42Z"/>}</svg>;
}
function Save(){
 const f=useCurrentFrame();
 return <div style={{position:'absolute',inset:'176px 82px 165px'}}>
  <Title label="04 / KEEP WHAT MATTERS">值得读，也值得留。</Title>
  <div style={{display:'grid',gridTemplateColumns:'1.15fr .9fr .9fr',gap:30,marginTop:40}}>
    <Panel delay={12} side={-1}><ArticleCard index={1}/></Panel>
    {[false,true].map((heart,i)=>{
      const d=i===0?45:112;const t=rise(f,d,18);return <Panel key={i} delay={20+i*8} style={{height:438,border:`1px solid ${P.line}`,borderRadius:10,padding:32,background:heart?'#f2ede3':P.pale,position:'relative'}}>
        <div style={{display:'flex',alignItems:'center',gap:18}}><div style={{transform:`scale(${1+Math.sin(t*Math.PI)*.16})`}}><Bookmark heart={heart} active={f>d}/></div><div style={{fontSize:33,fontWeight:700}}>{heart?'我喜欢':'稍后再看'}</div></div>
        <div style={{fontSize:21,color:P.muted,marginTop:20}}>{heart?'好内容，留下一个记号。':'留给有空时的自己。'}</div>
        <div style={{marginTop:45,borderTop:`1px solid ${P.line}`,paddingTop:27,opacity:t,transform:`translateY(${(1-t)*24}px)`}}>
          <div style={{fontSize:17,color:P.amber,letterSpacing:2}}>已{heart?'喜欢':'保存'} · 虚构文章</div>
          <div style={{fontSize:28,fontWeight:700,lineHeight:1.6,marginTop:17}}>旧书店的新一天：<br/>让街区故事留在纸上</div>
        </div>
        <div style={{position:'absolute',bottom:29,fontFamily:serif,fontSize:32,color:P.amber,opacity:t}}>01 <span style={{fontFamily:sans,fontSize:17,color:P.muted}}>篇已收纳</span></div>
      </Panel>;
    })}
  </div>
 </div>;
}
function Open(){
 const f=useCurrentFrame();const t=rise(f,42,48);
 return <div style={{position:'absolute',inset:'176px 82px 165px'}}>
  <Title label="05 / OPEN SOURCE, YOUR WAY">开源，自由部署。</Title>
  <div style={{display:'grid',gridTemplateColumns:'1fr 170px 1fr',gap:25,marginTop:55,alignItems:'center'}}>
    <Reveal delay={14} style={{border:'1px solid #394139',borderRadius:12,background:P.dark,color:P.paper,padding:34,height:318}}>
      <div style={{fontFamily:mono,fontSize:22,color:'#9eaa9b',paddingBottom:22,borderBottom:'1px solid #343d35'}}>PUBLIC REPOSITORY</div>
      <div style={{fontSize:44,fontWeight:700,marginTop:23}}>YourFeed <span style={{fontFamily:mono,color:P.cream,fontSize:34}}>&lt;/&gt;</span></div>
      <div style={{fontFamily:mono,fontSize:22,lineHeight:1.85,color:'#a4b39e',marginTop:24}}>├─ app/<br/>├─ README.md<br/>└─ 开放的代码，自己的部署</div>
    </Reveal>
    <svg width="170" height="80" viewBox="0 0 170 80"><path d="M5 40H155M139 25L155 40L139 55" fill="none" stroke={P.amber} strokeWidth="2" strokeDasharray="210" strokeDashoffset={210*(1-t)}/></svg>
    <Reveal delay={36} style={{height:318,border:`1px solid ${P.line}`,borderRadius:12,padding:34,background:P.pale}}>
      <div style={{...small,color:P.amber}}>SELF-HOSTED</div>
      <div style={{display:'flex',gap:23,alignItems:'center',marginTop:26}}><svg width="87" height="62" viewBox="0 0 100 65"><path d="M20 55 C0 55 0 25 22 25 C27 -3 70 -3 78 24 C105 17 111 57 83 57H20Z" fill="none" stroke={P.amber} strokeWidth="2.5"/></svg><span style={{fontSize:48,fontWeight:700}}>Cloudflare</span></div>
      <div style={{fontSize:28,marginTop:25}}>把新闻页，安放在自己的空间。</div>
    </Reveal>
  </div>
  <Reveal delay={115} style={{display:'flex',justifyContent:'space-between',alignItems:'center',borderTop:`1px solid ${P.line}`,marginTop:42,paddingTop:27}}><div style={{fontSize:29}}>也可以选择托管版 <span style={{marginLeft:20,fontSize:21,color:P.amber,border:`1px solid ${P.amber}`,borderRadius:24,padding:'7px 21px'}}>邀请制</span></div><div style={{fontSize:22,color:P.muted}}>不是公开注册，按自己的方式开始。</div></Reveal>
 </div>;
}
function Closing(){
 return <div style={{position:'absolute',inset:'173px 82px 200px',textAlign:'center'}}>
   <div style={{display:"flex",justifyContent:"center"}}><Label>YOURFEED / A LITTLE COLLECTION OF YOU</Label></div>
   <div style={{marginTop:24}}><Kinetic text="YourFeed" size={150} delay={3} decode/></div>
   <div style={{marginTop:10}}><Kinetic text="少一点噪声，" size={67} delay={17}/><Kinetic text="多一点自己的方向" size={67} delay={27} color={P.amber}/></div>
   <Reveal delay={45} style={{position:'absolute',bottom:16,left:0,right:0,borderTop:`1px solid ${P.line}`,paddingTop:28}}><div style={{fontFamily:mono,fontSize:27}}>github.com/alanxiaofeifei/yourfeed</div><div style={{fontSize:21,color:P.muted,marginTop:16}}>开源 · Cloudflare 自托管 · 托管版邀请制</div></Reveal>
 </div>;
}
const sceneComponents=[Opening,Personal,Sources,Key,Save,Open,Closing];
export const YourFeedIntro:React.FC=()=>{
 const f=useCurrentFrame();const time=f/30;
 const active=Math.max(0,timing.scenes.findIndex(s=>time>=s.start&&time<s.end));
 const cue=timing.cues.find(c=>time>=c.start&&time<c.end);
 return <AbsoluteFill style={{background:P.paper,color:P.ink,fontFamily:sans}}>
   <Fonts/>
   <FlowField/>
   <AbsoluteFill style={{opacity:.16,backgroundImage:'radial-gradient(#7e8976 .65px, transparent .65px)',backgroundSize:'7px 7px',pointerEvents:'none'}}/>
   <div style={{position:'absolute',left:82,right:82,top:47,height:72,borderBottom:`2px solid ${P.ink}`,display:'flex',alignItems:'flex-start',justifyContent:'space-between'}}>
     <div style={{display:'flex',gap:14,alignItems:'center'}}><div style={{fontFamily:serif,fontSize:28,fontWeight:700,background:'#e7c386',width:38,height:38,borderRadius:7,textAlign:'center',lineHeight:'36px'}}>y.</div><span style={{fontSize:30,fontWeight:700,letterSpacing:-1}}>Your<span style={{fontWeight:400}}>Feed</span></span></div>
     <div style={{fontSize:17,letterSpacing:3,color:P.muted,marginTop:10}}>个人新闻页 / PERSONAL EDITION</div>
     <div style={{display:'flex',gap:12,fontFamily:mono,fontSize:19,marginTop:1}}>{timing.scenes.map((s,i)=><span key={s.id} style={{padding:'7px 9px',color:active===i?P.paper:P.muted,background:active===i?P.amber:'transparent',borderBottom:`2px solid ${active===i?P.amber:'transparent'}`}}>0{i+1}</span>)}</div>
   </div>
   {timing.scenes.map((s,i)=>{const C=sceneComponents[i];const start=Math.round(s.start*30);const end=Math.round(s.end*30);return <Sequence key={s.id} from={start} durationInFrames={end-start+(i===6?0:12)}><Stage duration={end-start} last={i===6}><C key={f}/></Stage></Sequence>;})}
   <div style={{position:'absolute',left:82,right:82,top:905,height:1,background:P.line}}/>
   <div style={{position:'absolute',left:82,right:82,top:905,height:2,background:P.amber,transformOrigin:'left',transform:`scaleX(${Math.min(1,(active+interpolate(time,[timing.scenes[active].start,active===6?timing.scenes[active].start+80/30:timing.scenes[active].end],[0,1],clamp))/7)})`}}/>
   {timing.scenes.map((s,i)=><div key={s.id} style={{position:'absolute',left:82+1756*i/7,top:899,width:2,height:13,background:i<=active?P.amber:P.line}}/>)}
   <div style={{position:'absolute',right:82,top:899,width:2,height:13,background:active===6?P.amber:P.line}}/>
   <div style={{position:'absolute',left:80,right:80,top:931,height:61,display:'flex',alignItems:'center',justifyContent:'center',fontSize:32,fontWeight:400,lineHeight:1.4,letterSpacing:.2}}>{cue?.text}</div>
   <div style={{position:'absolute',bottom:34,left:82,right:82,display:'flex',justifyContent:'space-between',fontSize:15,letterSpacing:1.5,color:P.muted}}><span>演示新闻与来源均为虚构 · AI 合成旁白</span><span>LESS NOISE. MORE YOUR DIRECTION.</span></div>
   <Sequence from={timing.audioOffsetFrames}><Audio src={staticFile(timing.audio)} playbackRate={1}/></Sequence>
 </AbsoluteFill>;
};
