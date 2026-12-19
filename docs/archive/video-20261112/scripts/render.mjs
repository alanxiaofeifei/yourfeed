import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {bundle} from '@remotion/bundler';
import {normalize} from './normalize.mjs';
import {readFileSync} from 'node:fs';
import {selectComposition, renderMedia, renderStill} from '@remotion/renderer';
const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
const serveUrl=await bundle({entryPoint:path.join(root,'src/index.tsx'),outDir:path.join(root,'.cache/bundle')});
const opts={serveUrl,browserExecutable:'/usr/bin/google-chrome',chromiumOptions:{gl:null,flags:{'disable-gpu':true,'disable-gpu-compositing':true}},timeoutInMilliseconds:120000};
const composition=await selectComposition({...opts,id:'YourFeedIntroZh'});
if(process.argv.includes('--stills')){
  const timing=JSON.parse(readFileSync(path.join(root,'src/timing.json'),'utf8'));
  const stills=timing.scenes.map((s,i)=>[`${String(i+1).padStart(2,'0')}-${s.id}`, i===6?timing.duration-1:(s.start+s.end)/2]);
  stills.push(['motion-hero-decode',.5],['motion-panel-entry',timing.scenes[1].start+.75],['motion-exit',timing.scenes[2].start-.15]);
  for(const [name,seconds] of stills){
    await renderStill({...opts,composition,output:path.join(root,'out/frames',`${name}.png`),frame:Math.round(seconds*30),imageFormat:'png'});
    console.log('Still:',name);
  }
}else{
  let last=-1;
  const test=process.argv.includes('--test-personal');
  await renderMedia({...opts,composition,disableSharedMemoryCapture:true,imageFormat:'png',frameRange:test?[215,467]:undefined,codec:'h264',audioCodec:'aac',videoBitrate:'10M',audioBitrate:'192k',pixelFormat:'yuv420p',x264Preset:'fast',concurrency:1,outputLocation:path.join(root,test?'.cache/test-personal.mp4':'.cache/yourfeed-remotion.mp4'),
    onProgress:({progress})=>{const pct=Math.floor(progress*100);if(pct>=last+5){console.log(`Render ${pct}%`);last=pct;}}
  });
  if(!test)normalize(root);
}
