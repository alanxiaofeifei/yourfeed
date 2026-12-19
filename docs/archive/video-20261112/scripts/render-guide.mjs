import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {readFileSync, mkdirSync} from 'node:fs';
import {execFileSync} from 'node:child_process';
import {bundle} from '@remotion/bundler';
import {selectComposition, renderMedia, renderStill} from '@remotion/renderer';
const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
const serveUrl=await bundle({entryPoint:path.join(root,'src/index.tsx'),outDir:path.join(root,'.cache/bundle-guide')});
const opts={serveUrl,browserExecutable:'/usr/bin/google-chrome',chromiumOptions:{gl:null,flags:{'disable-gpu':true,'disable-gpu-compositing':true}},timeoutInMilliseconds:120000};
const composition=await selectComposition({...opts,id:'YourFeedConfigGuideZh'});
const tl=JSON.parse(readFileSync(path.join(root,'src/guide-timeline.json'),'utf8'));
if(process.argv.includes('--stills')){
  const dir=path.join(root,'out/guide-frames');mkdirSync(dir,{recursive:true});
  const only=process.argv[3];
  for(const s of tl.scenes){ if(only&&s.id!==only)continue;
    const t=s.start+(s.end-s.start)*0.7;
    await renderStill({...opts,composition,output:path.join(dir,`${s.id}.png`),frame:Math.round(t*30),imageFormat:'png'});console.log('still',s.id);}
  if(!only)await renderStill({...opts,composition,output:path.join(dir,'zz-end.png'),frame:Math.round(tl.duration*30)-2,imageFormat:'png'});
}else{
  let last=-1;const mid=path.join(root,'.cache/guide-remotion.mp4');
  await renderMedia({...opts,composition,disableSharedMemoryCapture:true,imageFormat:'jpeg',jpegQuality:92,codec:'h264',audioCodec:'aac',videoBitrate:'10M',audioBitrate:'192k',pixelFormat:'yuv420p',x264Preset:'fast',concurrency:4,outputLocation:mid,
    onProgress:({progress})=>{const p=Math.floor(progress*100);if(p>=last+5){console.log(`Render ${p}%`);last=p;}}});
  execFileSync('/usr/bin/ffmpeg',['-y','-hide_banner','-loglevel','warning','-i',mid,'-map','0:v:0','-map','0:a:0',
    '-vf','scale=out_range=tv:out_color_matrix=bt709,format=yuv420p','-c:v','libx264','-preset','medium','-crf','18','-maxrate','12M','-bufsize','24M',
    '-pix_fmt','yuv420p','-color_range','tv','-colorspace','bt709','-color_trc','bt709','-color_primaries','bt709','-c:a','copy','-movflags','+faststart',
    path.join(root,'out/yourfeed-config-guide-zh.mp4')],{stdio:'inherit'});
  console.log('done out/yourfeed-config-guide-zh.mp4');
}
