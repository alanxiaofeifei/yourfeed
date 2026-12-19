# YourFeed 中文配置指南截图

基线：main d0d093d（包版本 0.4.1）。本地真实 React 界面，全部 API 由合成 fixture 拦截；无真实账号、邮箱、密钥、用户内容或远程 API 调用。简体中文、浅色、1600×900 CSS px、deviceScaleFactor=1.2；PNG 为 1920×1080，完整视口。reducedMotion=reduce，截图 animations=disabled，每帧等待 document.fonts.ready 与两次 requestAnimationFrame。

boxes.json 坐标原点为图片左上角，单位为 PNG 像素，来自截图时元素 getBoundingClientRect × 1.2，保留两位小数。

复现：

```sh
PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH=/usr/bin/google-chrome npx playwright test e2e/video/guide-shots.spec.mjs --config=e2e/video/playwright.video.config.mjs --workers=1
```

## 01-home.png

已填充的首页：三个人工示例来源、六篇中文 RSS 文章。

- launcher：新手引导
- update：更新来源

备注：无。

## 02-tour-menu.png

点击「新手引导」后的菜单。

- primary：继续上次
- region：官方配置教程

备注：实际菜单首项为「继续上次」，另有「从头查看」和章节选择；没有额外伪造「开始配置」按钮。

## 03-tour-step.png

feed.update 引导步骤：更新来源高亮、浮层及导航按钮。

- spotlight：更新来源
- popover：获取第一批内容
- goto：前往此处
- next：下一步

备注：无。

## 04-pref-card.png

偏好卡片第一题：已选择第一个选项，并返回本题展示选中态。

- card：打开 YourFeed 时，你更期待什么？
- options：01 充实进阶 学点新技能与实用方法 02 换脑放松 轻松有趣的奇闻与生活
- skip：跳过本题
- progress：第 1/10 题 · 还剩 9 题

备注：选择会自动进入下一题；通过真实「上一题」操作返回，因此显示第 1 张卡，同时保留选中态。

## 05-pref-sources.png

完成十题后的免费 RSS 来源推荐及确认按钮，尚未添加来源。

- list：橘鸦 AI 早报；少数派；GitHub Blog
- confirm：确认添加并开始阅读

备注：偏好推荐由应用内置题库和公开来源目录计算，保留真实名称与公开 RSS 地址；未执行确认添加，不会访问这些地址。

## 06-sources.png

内容来源的添加表单，已填写演示 RSS 地址。

- add：添加你关心的来源。
- url：https://example.com/feed.xml

备注：无。

## 07-curated.png

发现与导入 → 精选推荐：选中一项示例 RSS 来源。

- item：示例科学手记
- addSelected：添加所选来源

备注：精选推荐数据由本地 API fixture 返回，仅有一个人工示例来源；选择尚未添加。

## 08-dislike.png

首页第一篇科学文章及「不喜欢」操作。

- dislike：不喜欢
- card：从一杯清水开始，观察光的折射

备注：无。

## 09-dislike-undo.png

点击不喜欢后，原文章卡片已隐藏，撤销提示可见。

- undo：撤销

备注：无。

## 10-free-ai.png

AI 与接口：默认免费公开通道、服务可能失败说明和恢复默认按钮。

- notice：免费公开 AI 尽力提供服务，可能较慢、限流或失败。请求内容会发送至公开服务；请勿提交敏感资料。稳定使用建议添加自己的 API Key，相关 AI 费用由你承担。仅手动操作使用免费通道，每日最多 10 次；失败后仍可普通阅读或使用精选题库。
- restore：恢复默认
- channel：免费公开通道（OVHcloud / Pollinations）

备注：免费通道已选中，因此「恢复默认」按钮按真实界面逻辑处于禁用状态；密码框仅为界面自带的掩码占位符。

## 11-own-key.png

在下方配置自己的连接：选择 Groq，密钥为空，保存按钮及费用说明可见。

- provider：Groq
- key：填写该服务商的 API Key
- save：保存并应用

备注：当前版本以服务商按钮组切换预设，没有提供商下拉菜单或独立「使用自己的连接」切换开关。固定 1600×900 视口下，按钮组与测试连接无法同时完整入镜；本帧不提供屏外 test 坐标，见补充帧 11-own-key-test.png。仅编辑 Groq 草稿；未填密钥，未测试、未保存。

## 11-own-key-test.png

补充细节：Groq 空密钥、费用说明、测试连接与保存并应用。

- key：填写该服务商的 API Key
- test：测试连接
- save：保存并应用
- cost：费用与测试，分别看

备注：补充 11-own-key.png 无法同时入镜的测试按钮；未配置密钥，所以「测试连接」按真实逻辑禁用。服务商按钮组在本帧上方。

## 12-youtube.png

YouTube 数据接口卡片，密钥为空。

- card：YouTube 数据接口
- key：粘贴仅限 YouTube Data API v3 的密钥

备注：无。

## 13-refresh.png

存储与归档 → 刷新方式：打开首页时更新及 AI 费用提醒。

- mode：打开首页时 · 超过间隔后更新
- cost：刷新来源免费。刷新期间的 AI 摘要或分析使用你自己的 API Key，由服务商计费；未配置时，显式 AI 阅读可尝试有额度限制的免费公共通道。开启后台 AI 分析后，定时刷新可能在你离开时产生 AI 费用；后台不使用免费公共通道。
- section：刷新方式

备注：本地合成策略 schedulerConfigured=true，仅说明 UI 中后台定时选项可用，不代表本机或任何远程实例已配置定时器。

## 14-refresh-scheduled.png

后台定时更新已选中，显示六小时刷新间隔。

- mode：后台定时更新
- interval：6

备注：保存请求由本地 API fixture 接收；没有更改任何真实实例。

## 15-finish.png

引导完成步骤，展开「查看完整教程」以展示配置清单。

- region：先读起来，随时回来；我的偏好: 已配置 · 未验证 添加来源: 已配置 · 已验证读取 可选 AI: 未配置 · 未验证 可选 YouTube: 未配置 · 未验证 已查看，不代表已配置: 0 · 已跳过，可稍后配置: 0

备注：清单按真实合成证据展示：偏好与来源已配置，AI 与 YouTube 未配置；不将浏览引导视为配置完成。

状态：15 个指定帧与 1 个补充帧已生成并通过目标可见性、视口边界、空密钥/掩码、无英文 Synthetic 与无邮箱检查。已逐张打开并完成视觉检查：16 张均为浅色中文真实界面，无错误提示、英文 Synthetic 占位文本、真实密钥或邮箱。第 11 张的布局限制与补充帧已在对应条目说明。

运行验证：Playwright 端到端截图任务 1 passed（10.2s）；16 张 PNG 均经文件头检查为 1920×1080，坐标均在图片范围内；按钮、输入框与选择框额外通过中心点遮挡检查。三个新增 mjs 文件均通过 node --check。未修改应用源码或依赖，未执行应用单元测试、构建、提交、推送、部署或任何远程操作。原有 node_modules 符号链接保留。

复现环境：Node.js v24.22.1、Playwright 1.65.0、Google Chrome 156.0.8078.47。基线完整提交 d0d093d89aaf0d97bc6d49dd02f6f6f6f1ae5e7d；沿用现有 package-lock.json（SHA-256：14e0ff6ea6593c47dcd0ed7625c278f792fbe0b648c1f6f54b271a2b604f72ec）与预装依赖，未重新安装。启动由配置自动运行 node e2e/server.mjs，地址仅为 127.0.0.1:4175。新增脚本保持未提交，所有交付物仅在本地；无 GitHub 同步、合并、部署或线上验证。
