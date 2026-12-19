# YourFeed 中文介绍片 — 动效续作与验证报告

更新日期：2026-11-12。继续修改既有独立 Remotion 项目，未重建项目；保留纸白 / 墨绿 / 琥珀报纸视觉、中文脚本、本地字体及七场 composition 结构。没有修改任何 YourFeed / AlanFeed / Financial 参考仓库。

## 1. 交付与源文件

- 最终 MP4：`/workspace/yourfeed-video-20261112/out/yourfeed-intro-zh.mp4`
- 严格三帧 contact sheet：`/workspace/yourfeed-video-20261112/out/yourfeed-intro-zh-contact.png`
- 本报告：`/workspace/yourfeed-video-20261112/REPORT.md`
- 既有分镜 / 文稿：`storyboard.md`、`script-zh.md`、`src/narration.json`，文案未更改。
- Composition：`src/YourFeedIntro.tsx`；时间轴：`src/timing.json`。
- 15 条烧录字幕，同步导出：`out/subtitles-zh.srt`。
- 七章源预览及三张动效诊断帧：`out/frames/01-opening.png` 至 `07-closing.png`、`motion-*.png`。
- 最终 MP4 实际抽帧：`out/frames/video-*.png`。
- 验证：`out/verification.json`、`out/ffprobe.json`、`out/volumedetect.txt`、`out/decode-check.txt`。

## 2. OpenAI 旁白与重新对齐

**本版已改用用户提供的既有 OpenAI WAV，而非第一版 Edge 备选。**

- `public/narration-openai.wav`：OpenAI `gpt-4o-mini-tts` / **cedar**，原始 **52.650s**，24kHz mono。
- 根据本次用户提供的生成记录，成功语音请求已经在此前完成。本次续作 **0 次语音合成 API 调用**，也没有运行 `npm run tts`；不再触发付费生成，不打印或写入密钥。
- 源 WAV 原封不动。SHA256：`01dd98f65b64af24c41278a8112b8ef696e25463a2c5f03c8e87e4efbff6e22c`。
- 解码计数 **1,263,600 个 24kHz mono PCM 样本**确认原始时长；源文件是 streaming WAV，未知长度 header 会造成 FFmpeg 容器提示，但解码成功，不是音频损坏。
- 原速 **1.000×**，无后期加速、变调、句间重排。Composition 片头延迟 **18 帧 / 0.600s**，尾部 **1.250s** 静置，总计 **54.500s / 1635 帧 / 30fps**。
- `<Sequence from={timing.audioOffsetFrames}>` 延迟音轨；scene/cue 时间已经包含这个延迟，不重复平移。
- 离线 Vosk 0.3.45 + 免费 Mandarin `vosk-model-small-cn-0.22` 识别完整缓存音频；将 15 句原文逐句映射到词级锚点。独立用 FFmpeg `silencedetect=noise=-35dB:d=0.15` 确认 **6 处章节切点均落在实测静音间隔内**。
- 字幕保留原脚本拼写，不采用识别器的错别字。句首提前约30ms、句尾延长约120ms；无重叠，每条在所属章节范围内。
- 对齐证据、识别结果、静音区间及不确定性：`src/timing-alignment.json`；原始 ASR 缓存：`.cache/alignment/`。
- 网络无关重建：`python3 scripts/align-existing-audio.py`。脚本先核验源 hash；音频改变会拒绝复用旧锚点。
- 原 Edge `public/narration.wav` 和相关 MP3/边界缓存保留作备份，未删除。

### API 成本估算（非账单）

截至本次查询，[OpenAI 官方模型价格](https://developers.openai.com/api/docs/models/gpt-4o-mini-tts.md)及[官方定价页](https://developers.openai.com/api/docs/pricing.md)列出 `gpt-4o-mini-tts` 文本输入 **$0.60 / 1M tokens**、音频输出 **$12 / 1M audio tokens**。按常见约 **$0.015 / 分钟**的粗略时长预算口径，52.65秒约 **$0.013（约1–2美分量级）**；这个时长换算不是官方账单，中文输入、风格 instructions 和实际音频 token 数会影响金额。约 $0.015/min 的辅助参考见 [TTS 价格说明](https://costgoat.com/pricing/openai-tts)。没有实际 token usage / 发票，不能声称精确已付金额。总共沿用一次成功 TTS 生成，本次渲染与离线对齐不新增模型 API 费用。

## 3. 分镜与脚本概要

| Composition 时间 | 内容（保持既有顺序与脚本） |
|---|---|
| 0.000–6.633s | YourFeed 标题解码、大位移逐字入场；「少一点噪声，多一点自己的方向」；圆环与虚构快讯 |
| 6.633–14.500s | AI 整理的个人新闻页；科技 / 文化 / 科学三张原创虚构新闻卡 |
| 14.500–21.800s | 来源逐项勾选、兴趣标签点亮；关注什么由自己决定 |
| 21.800–31.333s | BYO AI API Key 抽象占位；Google AI Studio / Gemini、Groq、NVIDIA、Cerebras；更多选择 OpenAI / DeepSeek / GLM；免费额度政策提示 |
| 31.333–40.100s | 「稍后再看」「我喜欢」；书签 / 心形激活及内容收纳 |
| 40.100–48.867s | 开源 → Cloudflare 自托管；托管选项明确标注邀请制 |
| 48.867–54.500s | YourFeed 与口号居中；公开 GitHub 地址；轻量解码后静止收束 |

完整旁白仍为 15 句：每天信息涌来 → 少噪声 / 有方向 → AI 个人新闻流 → 整理分散阅读 → 科技文化科学 → 自选来源 → 自带 Key 与模型 → 免费额度及更多选择 → 稍后再看 → 我喜欢 → 留下线索 → 开源 / Cloudflare → 邀请制托管 → YourFeed → 核心口号。原文见 `script-zh.md` / `src/narration.json`，验证脚本逐句比较，不改变文案以迁就识别结果。

## 4. 实际使用的 MotionHarness 技法

权威参考：`/workspace/site-motion-v2/techniques.md`。仅借鉴机制，不复制 MotionHarness 的视觉风格、字体、品牌、配色、文案、logo 或资产。保留 YourFeed 原纸白 `#f7f7f2`、墨绿 `#2d3933`、琥珀 `#946b2e` 与鼠尾草绿。没有引入 GSAP / Three.js 或滚动网页运行时。

1. **Hero 字形解码**：确定性的 Latin / 数字符号噪声，每字短暂11帧后还原 YourFeed；字宽用隐藏原字保留，避免 layout shift。片尾短暂复现后完全消失。
2. **大幅逐字入场**：交替 **120 / 160px** 纵向位移，30px 横向偏移、0.8→1 缩放、微旋转、最大3px短暂 blur，**2.2帧字符 stagger**；不是45px小幅升起。
3. **离场模糊溶解**：章节整体最多上移75px + 4px blur + 淡出；跨边界24帧平滑包络，与下一章重叠12帧，避免硬切。源预览发现初版 ease-out 过早淡空，已改为 in-out quadratic 包络后重渲染。
4. **Pinned chapter stage**：masthead、01–07 指示与进度线在全片固定；只有原有七章舞台内容切换，映射网页 pinned tour 到确定性时间轴。
5. **3D 透视面板**：news / provider / save 卡片及来源摘要、Key 面板从偏轴飞入：perspective1500px、横移230px、纵深−340px、rotateX12° / rotateY±19°、scale0.84→1；离场向侧后方−260px / 小幅旋转退去，保留编辑排版而非霓虹效果。
6. **横向标题扫掠**：章节主标题从右侧420px扫入，短暂低透明度琥珀残影；外层 overflow / clip-path，在退场时向左移并裁切。残影在入场结束后不再渲染。
7. **七章刻度进度线**：字幕上方 y=905px，七个等长章节段及端点刻度；按当前章节的局部进度填充；顶部当前章用琥珀底高亮。不与字幕相撞。
8. **强调线生长**：每章标签旁琥珀规则线 **0→58px**，左侧为缩放原点，30帧内明显展开。
9. **背景 flow field**：96条0.7px SVG 曲线，5.5%组透明度，缓慢正弦漂移；始终在字与卡片后方，不增加新品牌元素。
10. **等宽标签打字**：保留例如 `01 / PERSONAL EDITION` 的既有标签，使用 Liberation Mono，逐字显示。原功能章节标签01–05沿用，masthead01–07为全片七场编号（包含开头与结尾），两者分别代表功能小节和影片场次。
11. **安静结束**：结尾文字与地址居中，移除右侧持续旋转圆环；流线与时间轴在片尾入场约80帧后停止；所有入场与解码结束后静态停留，无循环CTA动画。

所有 motion 依赖 `useCurrentFrame()` / interpolate，噪声索引也由帧号决定；无 Math.random、计时器、外部图片或网页滚动位置依赖。固定视频本身不提供网页式 prefers-reduced-motion 开关。

## 5. 工具与编码

- Remotion **4.0.543**（既有固定依赖），React19.2.4、TypeScript5.9.3。
- Chrome：`/usr/bin/google-chrome`，沿用软件合成 `gl:null`、disable-gpu / disable-gpu-compositing、`concurrency:1`、PNG 捕获、disableSharedMemoryCapture，规避第一版发现的 compositor tile 重影。
- 字体仍为原本的 Noto Sans CJK SC Regular / Bold 与 Noto Serif CJK SC Bold 本地 WOFF2；保留许可证，未借用 MotionHarness 字体。
- 最终 H.264 + AAC、1920×1080、30fps、**yuv420p**、BT.709 limited-range、`+faststart`。
- 沿用 `normalize.mjs`：检查 Remotion 中间视频的 range/matrix，显式转换至 yuv420p / TV / BT.709，以10Mbps目标重编码视频，AAC复制，无再次语音生成。

## 6. 最终媒体验证

**本版最终 MP4 全部验证 PASS**。已重新完成 stills → 全片 render → normalize → verify，不沿用第一版61秒文件的旧结论。TypeScript、源字体重建、最终渲染与验证均 exit code 0。独立只读源码审查也确认更正后的出场包络及12帧重叠一致。

| 检查 | 本版实际结果 |
|---|---|
| 容器时长 | **54.507s**（AAC尾部padding多7ms），符合45–75s |
| 视频 | **54.500s / 1635帧 / 1920×1080 / 30/1fps** |
| 视频编码 | **H.264 High / yuv420p / BT.709 / TV range**，约9.964Mbps |
| 音频编码 | **AAC-LC / 48kHz / stereo**，约189.4kbps |
| 文件大小 | **69,229,907 bytes，约66.0MiB** |
| faststart | MP4 atoms `ftyp → moov → free → mdat`，PASS |
| 全片解码 | FFmpeg exit0，无任何解码错误输出 |
| volumedetect | mean **−24.7dBFS**，max **−3.2dBFS**；非静音、无削顶峰值 |
| 实际音轨来源检查 | 最终MP4解码mono24kHz，对原OpenAI WAV在0.600s偏移处的归一化相关性 **0.999956**；片头静音PCM峰值0（排除末20ms边界），确认不是旧Edge音轨且延迟正确 |
| 字幕 | 15条与脚本逐句相同，无重叠，均位于各自章节；最大宽约661.08px，小于1760px安全区 |
| 中文字体 | 全部109个不同旁白中文字形均被本地SC字体覆盖 |
| 新闻卡重影回归 | 实际10.567s抽帧标题与栏目之间空白带深色像素比例 **0.000000**，PASS |
| 结尾静置 | 最终53.6s与54.0s主内容编码像素平均差 **0.000192 / 255**，低于0.5阈值，PASS |
| 三帧contact | **2880×600 PNG**，严格3帧：**3.800 / 26.567 / 54.000s**，已目视检查 |

实际MP4十帧主内容区域的非空白检查（排除固定masthead）：

| 时间s | 灰度标准差 | 深色像素占比 |
|---:|---:|---:|
| 1.000 | 37.87 | 4.92% |
| 3.317 | 45.21 | 7.50% |
| 3.800 | 45.22 | 7.51% |
| 10.567 | 38.70 | 5.40% |
| 18.150 | 29.64 | 3.05% |
| 26.567 | 89.75 | 20.29% |
| 35.717 | 37.63 | 5.25% |
| 44.483 | 89.89 | 21.32% |
| 51.683 | 36.91 | 4.60% |
| 54.000 | 36.92 | 4.60% |

每帧标准差>12、深色占比>0.5%，无黑帧/纯色/空白主内容。另从实际MP4抽取 **14.350s blur退场**和 **7.383s透视卡片入场**，保存在 `out/frames/video-motion-exit.png` 与 `video-motion-panel.png` 并目视检查。最终contact sheet与实际个人新闻页抽帧中文字形清晰，卡片无静态重影，未见字幕遮挡主内容。源预览也检查了开头解码、Key/保存卡与居中结尾。

验证脚本按 `timing.json` 动态选每章中点，不再使用旧56/60秒；只读实际最终MP4生成contact sheet。可独立重复基础媒体检查：

```bash
/usr/bin/ffprobe -v error -show_streams -show_format -of json out/yourfeed-intro-zh.mp4
/usr/bin/ffmpeg -hide_banner -i out/yourfeed-intro-zh.mp4 -vn -af volumedetect -f null -
/usr/bin/ffmpeg -v error -i out/yourfeed-intro-zh.mp4 -f null -
```

所有基础媒体指标保留于 `out/verification.json` / `ffprobe.json` / `volumedetect.txt` / `decode-check.txt`。本次项目目录没有Git元数据，未声称生成Git diff；整合时直接复查了最终修改文件、确定性时间轴、预览与实际编码抽帧。

## 7. 剩余限制与边界

- 对齐来自离线 Mandarin ASR 与静音证据，句边缘估计误差约±0.10–0.15s，**不是实测误差界限**，不是音素级 forced alignment，也未声称人工完整试听。English品牌词会被普通话小模型误识别，其时间用相邻中文及整句跨度定位。
- 画面是保持既有设计的编辑式功能演示，不是生产UI逐像素录屏；所有新闻与来源为原创虚构，持续标注「虚构 / AI合成旁白」。不含真实feed、账号、私有URL、真实API key。
- 免费额度、地区与模型可用性以提供商政策为准；托管版是邀请制，不承诺公开注册。
- 全部写入发生在本视频项目中；外部技术清单只读；没有修改 YourFeed / AlanFeed / Financial 仓库或复制 MotionHarness 资产。

## 8. 精确重渲染命令

使用现有缓存音频，无需 API key，无需调用 TTS：

```bash
cd /workspace/yourfeed-video-20261112
npm run typecheck && npm run stills && npm run render && npm run verify
```

其中 `npm run render` 等价于 `node scripts/render.mjs`，自动完成 Remotion全片渲染和 `normalize.mjs`，输出指定MP4；`npm run verify` 输出指定三帧contact sheet及验证记录。

可选重建同一缓存音频的字幕/时间轴（不合成、不联网）：

```bash
python3 scripts/align-existing-audio.py
```

不要运行旧 `prepare-audio.py` 来准备本版音轨，它会恢复Edge备选时间轴。不要重新运行 Speech API。若修改画面文字，先 `python3 scripts/prepare-fonts.py` 再重渲染。
