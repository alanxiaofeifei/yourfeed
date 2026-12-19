"""Verify the actual MP4, extract frames, build exactly-three-frame contact sheet."""
import json, re, struct, subprocess
from pathlib import Path
from PIL import Image, ImageDraw, ImageFont, ImageStat, ImageChops
ROOT=Path(__file__).resolve().parents[1]
OUT=ROOT/'out'; VIDEO=OUT/'yourfeed-intro-zh.mp4'
def run(args):
    return subprocess.run(args,check=True,capture_output=True,text=True)
probe=run(['/usr/bin/ffprobe','-v','error','-show_streams','-show_format','-of','json',str(VIDEO)])
(OUT/'ffprobe.json').write_text(probe.stdout)
data=json.loads(probe.stdout)
v=next(s for s in data['streams'] if s['codec_type']=='video')
a=next(s for s in data['streams'] if s['codec_type']=='audio')
duration=float(data['format']['duration'])
assert 45<=duration<=75
assert (v['width'],v['height'])==(1920,1080)
assert v['codec_name']=='h264' and v['pix_fmt']=='yuv420p' and v['avg_frame_rate']=='30/1'
assert a['codec_name']=='aac'
# Inspect top-level MP4 atom order, not merely encoder claims.
atoms=[]
with VIDEO.open('rb') as f:
    while True:
        h=f.read(8)
        if len(h)<8:break
        size,kind=struct.unpack('>I4s',h)
        if size==1:size=struct.unpack('>Q',f.read(8))[0]; header=16
        else:header=8
        atoms.append(kind.decode('ascii',errors='replace'))
        if size==0:break
        f.seek(size-header,1)
assert atoms.index('moov')<atoms.index('mdat'), 'MP4 must be faststart'
volume=run(['/usr/bin/ffmpeg','-hide_banner','-i',str(VIDEO),'-vn','-af','volumedetect','-f','null','-'])
(OUT/'volumedetect.txt').write_text(volume.stderr)
mean=float(re.search(r'mean_volume: ([\-\d.]+) dB',volume.stderr).group(1))
peak=float(re.search(r'max_volume: ([\-\d.]+) dB',volume.stderr).group(1))
assert mean>-40 and peak>-20, 'Audio silent/too quiet'
decoded=run(['/usr/bin/ffmpeg','-v','error','-i',str(VIDEO),'-f','null','-'])
(OUT/'decode-check.txt').write_text(decoded.stderr or 'PASS: full audio/video decode returned 0, no errors.\n')
assert not decoded.stderr.strip(), decoded.stderr
meta=json.loads((ROOT/'src/timing.json').read_text())
centers=[round((s['start']+s['end'])/2,3) for s in meta['scenes']]
closing_sample=round(meta['duration']-0.5,3)
samples=sorted(set([1,3.8,*centers,closing_sample]))
frame_stats=[]; frames={}
for sec in samples:
    target=OUT/'frames'/f'video-{sec:04.1f}s.png'
    run(['/usr/bin/ffmpeg','-v','error','-y','-ss',str(sec),'-i',str(VIDEO),'-frames:v','1','-update','1',str(target)])
    img=Image.open(target).convert('RGB'); frames[sec]=img.copy()
    region=img.crop((82,170,1838,890)).convert('L')
    stat=ImageStat.Stat(region); dark_fraction=sum(n for i,n in enumerate(region.histogram()) if i<150)/(region.width*region.height)
    assert stat.stddev[0]>12 and dark_fraction>.005, f'Empty frame at {sec}'
    frame_stats.append({'seconds':sec,'main_content_luma_stddev':round(stat.stddev[0],2),'main_content_dark_fraction':round(dark_fraction,4),'path':str(target.relative_to(ROOT))})
# Regression: no duplicated compositor tiles above the personal-page cards.
ghost_band=frames[centers[1]].crop((85,325,1835,363)).convert('L')
ghost_fraction=sum(ghost_band.histogram()[:150])/(ghost_band.width*ghost_band.height)
assert ghost_fraction<.001, f'Card compositor ghosting: {ghost_fraction}'
# Ending must genuinely settle: compare two actual encoded tail frames, not only source state.
quiet_sec=round(meta['duration']-.9,3)
quiet_path=OUT/'frames'/'video-quiet-tail.png'
run(['/usr/bin/ffmpeg','-v','error','-y','-ss',str(quiet_sec),'-i',str(VIDEO),'-frames:v','1','-update','1',str(quiet_path)])
quiet_img=Image.open(quiet_path).convert('RGB')
quiet_difference=ImageStat.Stat(ImageChops.difference(quiet_img,frames[closing_sample]).crop((82,170,1838,920))).mean
quiet_mean=sum(quiet_difference)/3
assert quiet_mean<.5, f'Ending does not settle: {quiet_mean}'
# Actual rendered MP4 images, not illustrations or source-preview renders.
sheet=Image.new('RGB',(2880,600),'#e9ede4')
draw=ImageDraw.Draw(sheet)
font=ImageFont.truetype('/usr/share/fonts/opentype/noto/NotoSansCJK-Regular.ttc',24,index=2)
for i,(sec,label) in enumerate([(3.8,'01 / 开场'),(centers[3],'02 / 自带 Key'),(closing_sample,'03 / 收束')]):
    title=f'{label} · {sec:.3f}s'
    sheet.paste(frames[sec].resize((960,540),Image.Resampling.LANCZOS),(i*960,60))
    draw.text((i*960+26,15),title,font=font,fill='#2d3933')
sheet.save(OUT/'yourfeed-intro-zh-contact.png')
meta=json.loads((ROOT/'src/timing.json').read_text())
script=json.loads((ROOT/'src/narration.json').read_text())
assert [c['text'] for c in meta['cues']]==[t for s in script for t in s['sentences']]
assert all(0<=c['start']<c['end']<=duration for c in meta['cues'])
assert all(x['end']<=y['start'] for x,y in zip(meta['cues'],meta['cues'][1:]))
from fontTools.ttLib import TTFont
font_cmap=TTFont(ROOT/'public/fonts/sans-regular.woff2').getBestCmap()
all_chinese={ord(c) for cue in meta['cues'] for c in cue['text'] if '\u3400'<=c<='\u9fff'}
assert all_chinese.issubset(font_cmap)
textfont=ImageFont.truetype('/usr/share/fonts/opentype/noto/NotoSansCJK-Regular.ttc',32,index=2)
max_subtitle_px=max(textfont.getlength(c['text']) for c in meta['cues'])
assert max_subtitle_px<1760
motion=ImageStat.Stat(ImageChops.difference(frames[1].crop((82,170,1838,890)),frames[3.8].crop((82,170,1838,890)))).mean
assert sum(motion)>1
report={'status':'PASS (OpenAI cedar narration, realigned captions, media verification)', 'duration_seconds':duration,'width':v['width'],'height':v['height'],'fps':v['avg_frame_rate'],'video_codec':v['codec_name'],'video_bitrate':v.get('bit_rate'),'pixel_format':v['pix_fmt'],'audio_codec':a['codec_name'],'audio_bitrate':a.get('bit_rate'),'sample_rate':a.get('sample_rate'),'mean_volume_db':mean,'max_volume_db':peak,'faststart':True,'mp4_atoms':atoms,'full_decode':'PASS, no errors','quiet_tail_mean_pixel_difference':round(quiet_mean,6),'frame_checks':frame_stats,'card_ghost_band_dark_fraction':round(ghost_fraction,6),'audio_source':meta['audio'],'audio_offset_frames':meta['audioOffsetFrames'],'caption_count':len(meta['cues']),'subtitle_text_exact_match':True,'subtitle_timing_no_overlap':True,'max_subtitle_width_px':round(max_subtitle_px,2),'chinese_caption_glyphs_in_local_SC_font':len(all_chinese),'contact_sheet':'out/yourfeed-intro-zh-contact.png','contact_sheet_size':[2880,600],'file_size_bytes':VIDEO.stat().st_size}
(OUT/'verification.json').write_text(json.dumps(report,ensure_ascii=False,indent=2)+'\n')
print(json.dumps(report,ensure_ascii=False,indent=2))
