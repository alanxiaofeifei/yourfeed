import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {execFileSync} from 'node:child_process';
export function normalize(root){
  // Chrome/Remotion may tag full-range JPEG YUV even when pixelFormat is yuv420p.
  // Explicit matrix/range conversion ensures ffprobe reports exactly yuv420p / TV / BT.709.
  const input=path.join(root,'.cache/yourfeed-remotion.mp4');
  const probe=JSON.parse(execFileSync('/usr/bin/ffprobe',['-v','error','-show_streams','-of','json',input],{encoding:'utf8'}));
  const video=probe.streams.find(s=>s.codec_type==='video');
  const range=video.color_range==='pc'?'pc':'tv';
  const matrix=video.color_space==='bt709'?'bt709':'bt601';
  execFileSync('/usr/bin/ffmpeg',[
    '-y','-hide_banner','-loglevel','warning','-i',path.join(root,'.cache/yourfeed-remotion.mp4'),
    '-map','0:v:0','-map','0:a:0',
    '-vf',`scale=in_range=${range}:out_range=tv:in_color_matrix=${matrix}:out_color_matrix=bt709,format=yuv420p`,
    '-c:v','libx264','-preset','fast','-b:v','10M','-minrate','10M','-maxrate','10M','-bufsize','20M',
    '-x264-params','nal-hrd=cbr:force-cfr=1','-pix_fmt','yuv420p','-color_range','tv',
    '-colorspace','bt709','-color_trc','bt709','-color_primaries','bt709',
    '-c:a','copy','-movflags','+faststart',path.join(root,'out/yourfeed-intro-zh.mp4')
  ],{stdio:'inherit'});
  console.log('Normalized final MP4: H.264 CBR 10 Mbps / yuv420p / BT.709 limited range / AAC / faststart');
}
if(process.argv[1]&&path.resolve(process.argv[1])===fileURLToPath(import.meta.url))normalize(path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..'));
