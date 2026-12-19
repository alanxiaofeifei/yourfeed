# YourFeed 介绍视频 / 配置指南视频 本地源文件归档（2026-11-12）

2026-12-19 清理共享电脑 `/workspace` 前，将 `/workspace/yourfeed-video-20261112/` 中的文本与源码（Remotion TSX 源文件、脚本、storyboard、旁白文本、时间轴 JSON、`app-main/e2e/video/` 下 3 个未跟踪的 Playwright 脚本等，共 77 个）以及两份 brief（`yourfeed-video-brief-20261112.md`、`yourfeed-video-mh-followup.md`）按原相对路径归档到此。

未入库：`guide/codex-shots.err`（含邮箱）、旁白音频、截图与字体文件（二进制）。

## 音视频与备份存放位置（Google Drive）

- 目标目录：`Google Drive / GrokBot-Archive-2026-12-19 / yourfeed /`
- 文件夹链接：https://drive.google.com/drive/folders/1brWwuwwwzmi8Ym0WsZoYMn0ToDqt9SHX
- 归档包（均**已上传并核实**，2026-12-19，Drive 上文件大小与本地一致；仅 Alan 的 Google 账号可见）：
  - `yourfeed-video-media-20261112.tar.gz`（14.1 MB，旁白音频、截图等媒体文件）：https://drive.google.com/file/d/1l-CR4pVCu7w4MZtvfv4l6q5f8XcpEeTr/view?usp=drivesdk ，SHA-256 `a1b465d9aa38a60256f5e1ff3ba19654c6c7b7de7e361613d6cc0c9fd967778f`
  - `yourfeed-sql-backups-20261112.tar.gz`（12 KB，2026-11-12 的私有 SQL 备份）：https://drive.google.com/file/d/1ygZBUZyXKxWk1_tKVWt1rqxwW801zWqd/view?usp=drivesdk ，SHA-256 `1430b54604ea513cfc293455d6550d4d77b103f4228e6b21e9e4808977459de7`
- 注意：`yourfeed-hosting-20261112/private/` 与 `yourfeed-motion-20261112/private-backup/` 中除上述 SQL 备份外，还有其他私有文件（如凭据/配置文件）未转存，这两个目录及其他含未备份 `private/` 的 `/workspace/yourfeed-*` 目录暂保留在共享电脑。
