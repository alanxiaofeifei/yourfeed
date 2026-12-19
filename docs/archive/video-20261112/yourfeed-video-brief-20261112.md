# Task: Build a short YourFeed Chinese promo/intro video with Remotion

You are a coding agent on a shared Linux box. Complete this task end-to-end without asking questions. Iterate until the MP4 and contact sheet exist and pass verification. Write a final report when done.

## Goal
Make a short (~45–75 seconds) promo/intro video for YourFeed, an open-source personal news/feed app.

- GitHub: https://github.com/alanxiaofeifei/yourfeed
- Live: https://yourfeed.alanzhu.dev (behind login; do not try to scrape logged-in content)
- Local repo (read-only reference; do NOT modify this repo, do NOT add the video project into it): `/workspace/yourfeed-providers-20261112/yourfeed`
- Earlier motion work (read-only): `/workspace/yourfeed-motion-20261112/yourfeed` and `/workspace/site-motion-v2/repos/yourfeed`
- New project MUST live at: `/workspace/yourfeed-video-20261112/` (create this directory; standalone Remotion project)
- Final MP4: `/workspace/yourfeed-video-20261112/out/yourfeed-intro-zh.mp4`
- Contact sheet: `/workspace/yourfeed-video-20261112/out/yourfeed-intro-zh-contact.png` (3 frames in one PNG)
- Report: `/workspace/yourfeed-video-20261112/REPORT.md`

## Product points to communicate (Chinese voiceover + on-screen type)
Tone: calm, modern, confident; not hype, not salesy. Newspaper / editorial energy.

Core line / tagline: 「少一点噪声，多一点自己的方向」

Cover these ideas naturally in ~45–75s (do not rush, do not cram every feature as a list):
- YourFeed is a personal, AI-curated news/feed
- You bring your own AI API key (BYO key). Free-tier providers are available: Google AI Studio (Gemini), Groq, NVIDIA, Cerebras, plus OpenAI / DeepSeek / GLM
- You choose your sources
- 「稍后再看」and 「我喜欢」
- Open source, self-host on Cloudflare
- Invite-only hosted option exists (do not promise public signup; do not mention specific invitees, emails, or private instance URLs)

Do NOT use any of Alan's personal data, real feed items, real account emails, real API keys, real screenshots of private dashboards, or anything from Financial / AlanFeed private content. Use only synthetic demo headlines, sources, and UI copy. Invent plausible but fake news items (tech / culture / science) that look like a newspaper feed.

## Visual language
Study the YourFeed frontend and motion system in the local repo and reuse the *language*, not pixel-perfect copies of production components if that's hard. Key direction (already live):
- News-site / newspaper style
- Kinetic typography (masthead characters flying in, word/char reveals)
- Horizontal news ticker / 快讯条
- Card entrance with scale + clip/wipe reveals
- Sticky section/category bar feel
- Restrained editorial palette (ink, paper, strong type hierarchy). Do not invent a neon/cyber look.

You may extract colors, typography choices, and motion timing from the repo CSS/components (look under `app/`, motion-related files, any shared motion tokens). If you cannot reuse components directly (they are a Vite/CF app, not Remotion), rebuild the look in Remotion with the same typography energy.

Chinese fonts on this box (use these; do not download random fonts if these work):
- `/usr/share/fonts/opentype/noto/NotoSansCJK-Regular.ttc` and `NotoSansCJK-Bold.ttc` (SC)
- `/usr/share/fonts/opentype/noto/NotoSerifCJK-Regular.ttc` and `NotoSerifCJK-Bold.ttc` (SC)
Remotion + .ttc sometimes needs a specific font family name; if TTC is awkward, convert/subset a TTF into the project `public/fonts/` (keep licenses). Liberation / Noto Sans are also available.

## Technical requirements
1. **Plan first** (write into the project):
   - `storyboard.md`: scenes, timings, on-screen text, motion notes
   - `script-zh.md`: full Chinese voiceover script, timed roughly to scenes, plus a short English gloss
   Target duration 45–75s. Aim ~55–65s if possible. Calm pacing.

2. **Remotion (React)** project in `/workspace/yourfeed-video-20261112/`:
   - Use a current Remotion version (check npm/docs; today is 2026-11-12). Prefer official `npx create-video` or equivalent, TypeScript.
   - Composition: 1920x1080, 30fps (or 24 if you have a reason; prefer 30).
   - Burned-in Chinese subtitles synced to the voiceover (readable, not covering key type; typically lower third). Subtitles should match the spoken script.
   - Do not add this project to the yourfeed git repo. This project may have its own package.json. Do not commit secrets. Do not put API keys in files.

3. **Chinese TTS voiceover** with OpenAI TTS API:
   - Env var `OPENAI_API_KEY` is already set in the shell. Use it. Never print, log, or write the key to disk, git, or the report.
   - Check current OpenAI TTS docs (https://platform.openai.com/docs/guides/text-to-speech or /docs/api-reference/audio). Prefer a current model such as `gpt-4o-mini-tts` or a newer official TTS model if clearly available and cheaper/better for Mandarin.
   - Pick a natural Mandarin (简体) voice. Calm, modern, not cartoonish, not overly dramatic. If the model supports style instructions, ask for 沉稳、现代、清晰的普通话旁白.
   - Keep cost small: one or few TTS calls, no huge bitrate, no many retries. Cache the audio file in `public/` or `assets/` of the project (audio only, no keys).
   - If script length needs trimming to stay in 45–75s after TTS, trim the script and update subtitles; do not speed-up unnaturally past ~1.05x.
   - Mux voiceover as the main audio track. Optional very light bed/ambience only if it does not muddy speech; silence under VO is fine. No copyrighted music.

4. **Render**
   - Output 1920x1080 MP4, H.264 + AAC, yuv420p, +faststart, reasonable bitrate (e.g. 8–16 Mbps video, AAC 192–256k).
   - Path must be exactly: `/workspace/yourfeed-video-20261112/out/yourfeed-intro-zh.mp4`
   - Also produce a 3-frame contact sheet PNG (beginning / midpoint / near-end, labeled or clearly sequential) at `/workspace/yourfeed-video-20261112/out/yourfeed-intro-zh-contact.png`
   - `ffmpeg` and `ffprobe` are installed at `/usr/bin/ffmpeg` and `/usr/bin/ffprobe`. Node 24 and npm 11 are available.

5. **Verify** (put results in REPORT.md):
   - `ffprobe` : duration (must be 45–75s), video 1920x1080, audio stream present (AAC), no obvious errors
   - Extract several frames (e.g. t=1s, mid, t=duration-1s, plus a few more) and confirm they are not blank/black/solid-color empty frames. The contact sheet can serve plus extra stills in `out/frames/`.
   - Confirm Chinese glyphs render (not tofu boxes) in at least one extracted frame. You can inspect with a quick Python/PIL or just visually reason from file + font wiring; if possible, OCR or pixel variance check to prove frames are not blank.
   - Confirm audio is not silent (ffmpeg volumedetect or astats; mean volume should be clearly above silence).

## Constraints
- Do not modify YourFeed, AlanFeed, Financial, personal homepage repos, or any production deploy.
- Do not send emails, post, or contact anyone.
- Do not use Codex subscription. You are already the designated worker.
- Network is allowed for npm install and OpenAI TTS API and docs.
- If a Remotion preview studio is not needed, skip it; render headless.
- If Chromium/Puppeteer dependencies are needed for Remotion render, install what's required.
- Keep the project reasonably tidy: package.json, src compositions, assets, scripts to render, storyboard, script, REPORT.

## REPORT.md must include (Chinese + key English terms OK)
1. Output paths
2. Duration (seconds), resolution, fps, audio codec
3. Which models/tools you used (Remotion version, TTS model + voice, any other APIs)
4. Approximate API cost if known or estimated
5. Brief storyboard summary and the final Chinese script
6. Verification commands and results (ffprobe, volumedetect, frames not blank)
7. Issues / leftover limitations
8. How to re-render: the exact command

When the MP4 and contact sheet are verified, exit. If something fails, fix it and retry; only give up after a real blocker (and still write REPORT.md explaining it).
