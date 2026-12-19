# YourFeed 介绍视频 / 配置指南视频 本地源文件归档（2026-11-12）

2026-12-19 清理共享电脑 `/workspace` 前，将 `/workspace/yourfeed-video-20261112/` 中的文本与源码（Remotion TSX 源文件、脚本、storyboard、旁白文本、时间轴 JSON、`app-main/e2e/video/` 下 3 个未跟踪的 Playwright 脚本等，共 77 个）以及两份 brief（`yourfeed-video-brief-20261112.md`、`yourfeed-video-mh-followup.md`）按原相对路径归档到此。

未入库：`guide/codex-shots.err`（含邮箱）、旁白音频、截图与字体文件（二进制）。

## 音视频与备份存放位置（Google Drive）

- 目标目录：`Google Drive / GrokBot-Archive-2026-12-19 / yourfeed /`
- 文件夹链接：https://drive.google.com/drive/folders/1brWwuwwwzmi8Ym0WsZoYMn0ToDqt9SHX
- 归档包（均**已上传并核实**，2026-12-19，Drive 上文件大小与本地一致；仅 Alan 的 Google 账号可见）：
  - `yourfeed-video-media-20261112.tar.gz`（14.1 MB，旁白音频、截图等媒体文件）：https://drive.google.com/file/d/1l-CR4pVCu7w4MZtvfv4l6q5f8XcpEeTr/view?usp=drivesdk ，SHA-256 `a1b465d9aa38a60256f5e1ff3ba19654c6c7b7de7e361613d6cc0c9fd967778f`
  - `yourfeed-sql-backups-20261112.tar.gz`（12 KB，2026-11-12 的私有 SQL 备份）：https://drive.google.com/file/d/1ygZBUZyXKxWk1_tKVWt1rqxwW801zWqd/view?usp=drivesdk ，SHA-256 `1430b54604ea513cfc293455d6550d4d77b103f4228e6b21e9e4808977459de7`
  - `yourfeed-private-and-retire-20261219.tar.gz`（46.5 MB，48,796,271 字节，其余 7 个本地 YourFeed 目录的完整打包）：https://drive.google.com/file/d/1_Pe84P38RIz1e8a2CkB91tUs6fAj3mjB/view?usp=drivesdk ，SHA-256 `38c8394a37c347c2e2c7070dea9e3f21943be48947efc48197abb483f856b402`；校验文件 `yourfeed-private-and-retire-20261219.tar.gz.sha256`：https://drive.google.com/file/d/1US-jgPtPPLBas3Ke26avbq_jVeSrhUUM/view?usp=drivesdk
- 上述第 3 个包包含（2026-12-19 已核实：Drive 上大小与本地一致，解包后与本地目录逐文件比对无差异）：
  - `yourfeed-hosting-20261112`：多租户托管的需求/笔记、截图，`private/` 中的发布记录、验收结果、Access 与租户配置，及 2026-11-12 托管前的生产 SQL 导出。
  - `yourfeed-motion-20261112`：动效改版的计划/报告/运行日志、预览产物，`private-backup/` 中的发布清单、生产记录，及 2026-11-12 更新前的 SQL 备份（含加密副本及配套文件）。
  - `yourfeed-onboarding-20261112`：首次使用引导 A–F 阶段的报告、日志、截图、预览产物、引导文档，`private/` 中的预览登录配置与发布记录，及本地仓库副本。
  - `yourfeed-onboarding-20261129`：GRO-22 引导的计划/实现/审查报告、日志、截图，及 PR #32 之前的认证 D1 SQL 导出。
  - `yourfeed-ops-20261114`：成员定时更新与关闭 workers.dev 的部署清单、配置与日志。
  - `yourfeed-providers-20261112`：免费 AI 提供商接入的日志、截图、部署清单，及本地仓库副本。
  - `yourfeed-retire-final`：2026-12-14 退役资源最终删除时的提示词与输出。
- 该包包含私有凭据、配置与数据导出，仅 Alan 的 Google 账号可见；本仓库不记录其中的任何凭据值或个人邮箱。
