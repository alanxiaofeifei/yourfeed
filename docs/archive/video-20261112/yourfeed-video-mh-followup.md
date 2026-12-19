# Continuation (do NOT start over)

The Remotion project already exists at `/workspace/yourfeed-video-20261112/`. Keep the editorial newspaper look, storyboard, script, fonts, and composition structure. Do not recreate the project. Do not modify any YourFeed/AlanFeed/Financial repos.

Alan’s update: besides Remotion, also borrow MotionHarness *techniques* (not their visual style, brand, colors, copy, or assets).

Read:
- `/workspace/site-motion-v2/techniques.md` (authoritative technique list)
- Optional reference: https://motionharness.top/home/ — learn techniques only
- Current composition: `/workspace/yourfeed-video-20261112/src/YourFeedIntro.tsx`

## Motion upgrades to apply in the existing composition
Strength should come from large travel, scale, clip reveals, per-character stagger, and a pinned-stage chapter feel — not from adding clutter or changing the paper/ink palette.

Implement these (map to a 1920x1080 timed video, not a scrolling webpage):

1. **Hero glyph decode / scramble** on the opening (and a lighter reprise on the close if it feels right): characters briefly show scrambled Latin/noise glyphs, then decode into 「YourFeed」and/or 「方向」. Keep it readable and short.
2. **Larger per-character entrance** with clear stagger: characters travel from farther away (vertical stack or ≥80–160px travel, not a timid 45px rise), optional brief motion blur during travel, then settle.
3. **Exit blur-dissolve** between scenes: outgoing title/cards move up + slight blur + fade, instead of a hard cut.
4. **Pinned chapter stage**: the chrome (masthead, 01–07 indicator, progress) stays fixed; only the stage content switches across seven chapters, like a scroll-pinned tour compressed into time.
5. **3D perspective panels** for news/provider/save cards: rotateX/rotateY + depth fly-in from off-axis; previous card eases out backward. Keep it editorial, not neon/cyber.
6. **Horizontal title sweep**: section titles wipe/sweep in from the right with a short residual trail, and clip out on exit.
7. **Progress timeline**: a bottom (or under-masthead) tick line that fills with the 7 chapters; current chapter number highlight. Can live above the subtitle bar so it does not collide with captions.
8. **Accent line growth**: the gold/amber rule beside labels grows from 0 as each chapter enters (already partly present — make the growth obvious).
9. **Background flow field**: many faint thin curves that drift slowly (SVG paths, very low contrast on the paper background). Must not overpower type.
10. **Monospace chapter tags typed on** (“01 / PERSONAL EDITION”).
11. **Quiet ending**: last scene settles to static, centered, calm — already planned; keep it.

Do not copy MotionHarness typography, colors, logo, or copy. Stay in YourFeed’s paper/ink/amber newspaper system.

## OpenAI TTS (important)
The first pass assumed OPENAI_API_KEY was missing and used an edge-tts fallback (`public/narration.wav`, 61.0s). The key **is** present in this process environment. 

- Run `npm run tts` / `node scripts/openai-tts.mjs` once (script already exists; it uses `gpt-4o-mini-tts` + `cedar` and writes `public/narration-openai.wav`; it refuses a second paid call if that file exists).
- Never print or write the API key. If the request fails, keep the existing fallback audio, and document the HTTP status (no response body) in REPORT.md.
- If OpenAI audio is produced, **realign** `src/timing.json` and burned-in subtitles to the new audio. Do not speed above ~1.05x. Final duration must stay 45–75s. Switch `timing.audio` to the OpenAI file only after realignment.
- Keep cost small: one successful TTS call.

## Then re-render and verify
- Re-render stills, then the full MP4 to exactly:
  `/workspace/yourfeed-video-20261112/out/yourfeed-intro-zh.mp4`
  (1920x1080, H.264+AAC, yuv420p, +faststart)
- 3-frame contact sheet:
  `/workspace/yourfeed-video-20261112/out/yourfeed-intro-zh-contact.png`
- Write/update `/workspace/yourfeed-video-20261112/REPORT.md` with: paths, duration, fps, codecs, Remotion version, TTS model/voice (or fallback reason), approx API cost if known, storyboard/script summary, ffprobe + volumedetect + non-blank frame checks, MotionHarness techniques actually used, leftover issues, exact re-render command.

Use Chrome at `/usr/bin/google-chrome` (already in scripts/render.mjs). Iterate until verification passes.

## Already done — do not redo
- First-pass Remotion project, storyboard, script, fonts, MP4, contact sheet, and REPORT.md already exist and passed media verification.
- OpenAI TTS was generated successfully *outside* the dsh sandbox (the first pass could not see OPENAI_API_KEY in sandboxed shells). File: `/workspace/yourfeed-video-20261112/public/narration-openai.wav` (52.650s, wav, gpt-4o-mini-tts / cedar). **Do not call the OpenAI Speech API again.** Realign `src/timing.json` and burned-in subtitles to this new audio (add modest scene/head/tail pads if needed). Final video duration must stay 45–75s. Switch the composition to this audio only after realignment. Keep the edge-tts fallback files as backup; do not delete them.
- Approximate TTS cost: one `gpt-4o-mini-tts` request, short Chinese script (~200–300 characters). Record an estimate in REPORT.md from current public pricing if you can look it up; do not invent a precise invoice.
