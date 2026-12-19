# Task: capture synthetic UI screenshots of YourFeed (merged main) for a Chinese config-guide video

Work dir: /workspace/yourfeed-video-20261112/app-main  (git worktree of origin/main d0d093d, detached; node_modules symlinked).
DO NOT commit, push, deploy, or touch any remote/production. DO NOT edit app source (app/, server/, shared/, worker/). Only add NEW files under e2e/video/ (inside the worktree) and write outputs to /workspace/yourfeed-video-20261112/guide/shots/.
Never use real user data, real keys, real emails. Everything synthetic (page.route fixtures like e2e/fixture.mjs, e2e/preference-fixture.mjs, free-ai.spec.mjs, feedback-learning.spec.mjs, refresh-modes.spec.mjs, settings-experience.spec.mjs). Any key field must be empty or show only a masked placeholder like "已配置 · 尾号 DEMO". No real e-mail addresses visible (use "演示读者").

How: write a Playwright spec e2e/video/guide-shots.spec.mjs (+ its own fixture file if needed) using the existing e2e harness (playwright.config.mjs webServer = node e2e/server.mjs on 127.0.0.1:4175). Run with:
  PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH=/usr/bin/google-chrome npx playwright test e2e/video/guide-shots.spec.mjs --workers=1
(you may need a small config override so testDir finds e2e/video; e.g. a separate config file e2e/video/playwright.video.config.mjs that reuses the same webServer.)
Viewport 1600x900, deviceScaleFactor 1.2 (=> 1920x1080 PNG). Language zh (Simplified Chinese, localStorage 'yourfeed-language'='zh'). Light theme. reducedMotion 'reduce' and animations disabled for stable frames; wait for document.fonts.ready + 2 rAF.
Populated synthetic data: ~6 Chinese-titled fake RSS articles from 3 fake sources (e.g. "示例科学周刊", "示例城市观察", "示例设计笔记"), plausible summaries, all URLs https://example.com/... . Make the home feed look nice and real.

Shots (PNG, 1920x1080, full viewport), named exactly; for each, also record bounding boxes (in 1920x1080 pixel coords, i.e. CSS box * 1.2) of the key target element(s) into /workspace/yourfeed-video-20261112/guide/shots/boxes.json as {"<file>": {"<target>": {"x":..,"y":..,"w":..,"h":..}, ...}}:
 01-home.png            home feed populated; targets: launcher ([data-tour=tour-launcher] "新手引导"), update ([data-tour=feed-update] "更新来源")
 02-tour-menu.png       after clicking launcher: tour menu (开始配置/继续上次/从头查看); targets: primary (first action button), region (.tour-region)
 03-tour-step.png       a tour step with spotlight + popover with the "前往此处" button, preferably step 'sources.entry' or 'feed.update'; targets: spotlight (.tour-spotlight), popover (.tour-region), goto (the 前往此处 button), next (下一步)
 04-pref-card.png       preference cards dialog showing a card with options and progress, one option selected; targets: card, options (option group), skip, progress
 05-pref-sources.png    preference-cards result step recommending free RSS sources with confirm/add button; targets: list, confirm
 06-sources.png         内容来源 settings page / 添加来源 form (RSS URL field filled with https://example.com/feed.xml); targets: add (添加来源 button or form), url
 07-curated.png         发现与导入 → 精选推荐 list with one item checked; targets: item, addSelected
 08-dislike.png         home feed card with the 不喜欢 button visible (hover state ok); targets: dislike, card
 09-dislike-undo.png    right after clicking 不喜欢: the card hidden and undo toast (撤销) visible; targets: undo
 10-free-ai.png         AI 与接口 settings with the free public channel selected: label, the "may fail" notice and 恢复默认 button visible; targets: notice, restore, channel
 11-own-key.png         same page, "使用自己的连接": provider preset select (e.g. Google AI Studio / Gemini or Groq), empty key field, 测试连接 / 保存并应用 buttons, cost note; targets: provider, key, test, save
 12-youtube.png         YouTube 数据接口 card (empty key field); targets: card, key
 13-refresh.png         设置 → 存储与归档 refresh settings, mode select showing 打开首页时 (scheduler configured = true so 定时 is enabled), cost reminder #refresh-cost visible; targets: mode (#refresh-mode), cost (#refresh-cost), section (.refresh-settings)
 14-refresh-scheduled.png same with 后台定时更新 selected and interval visible; targets: mode, interval
 15-finish.png          tour 'finish' step (配置清单 checklist); targets: region
If a target genuinely cannot be shown, capture the closest truthful state and note it. Do not fake UI by injecting DOM/text into the app; only use API fixtures and real clicks. Scrolling into view is fine.

Then: open every PNG and visually check it (no error toasts, no "Synthetic ..." English placeholder text leaking where avoidable — prefer Chinese synthetic strings, no keys, no emails). Write /workspace/yourfeed-video-20261112/guide/shots/SHOTS.md listing each file, what it shows, the exact visible Chinese labels of the targets (copy text from the screen), and any caveats. Report briefly when done.
