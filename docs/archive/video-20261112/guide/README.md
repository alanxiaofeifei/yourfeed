# YourFeed 第一次配置指南视频（中文）
- 输出：out/yourfeed-config-guide-zh.mp4（154.5s，1920×1080/30fps，H.264+AAC），字幕 out/yourfeed-config-guide-zh.srt，抽帧 out/guide-video-frames/，联系表 out/yourfeed-config-guide-zh-contact.png
- 截图：guide/shots/（Codex 在 app-main = origin/main d0d093d 的 worktree 中用 Playwright + 合成 API fixture 拍摄，见 shots/SHOTS.md；复现脚本 app-main/e2e/video/，未提交）
- 旁白：Edge TTS zh-CN-YunxiNeural（OpenAI Key 余额耗尽 429 insufficient_quota，未改用付费），guide/edge_tts_scenes.py，按场景缓存于 guide/audio/
- 重建：python3 guide/build_timeline.py && npm run typecheck && npm run stills:guide && npm run render:guide
- 换 OpenAI cedar：充值后 node guide/tts.mjs 生成 wav，需把 build_timeline.py 改为读 wav 并用句长比例代替 SentenceBoundary 时间。
