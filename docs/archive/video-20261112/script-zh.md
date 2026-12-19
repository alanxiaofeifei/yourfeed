# 中文旁白 — 制作前脚本

目标约 60–65 秒，沉稳、现代、清晰的普通话。每段独立生成与缓存，段间留白以实际音长确定；不加速。字幕使用相同原文。

1. **0–8s / 开场**
每天，信息都在涌来。少一点噪声，多一点自己的方向。
2. **8–17s / 个人新闻页**
YourFeed，是一份由 AI 整理的个人新闻流。把分散的阅读，变成自己的新闻页。
3. **17–25s / 自选来源**
从科技、文化，到科学。来源由你选择，关注什么，也由你决定。
4. **25–36s / BYO key**
带上自己的 AI API Key，选择适合的模型。多家提供商有免费额度，也支持更多选择。
5. **36–45s / 阅读收藏**
来不及读，就放进「稍后再看」。遇到好内容，点下「我喜欢」。让阅读，留下线索。
6. **45–55s / 开源与部署**
YourFeed 开源，可以自行部署在 Cloudflare。也有邀请制托管选项，按自己的方式开始。
7. **55–63s / 收束**
YourFeed。少一点噪声，多一点自己的方向。

## 屏幕补充（非额外旁白）
免费额度提供商：Google AI Studio（Gemini）、Groq、NVIDIA、Cerebras。
更多选择：OpenAI、DeepSeek、GLM。免费额度和可用性以提供商政策为准。
项目：github.com/alanxiaofeifei/yourfeed。

## English gloss
A quieter way to find your own direction. YourFeed is a personal AI-curated news feed. Choose your sources and interests, bring your own AI API key, and choose among providers, including free-tier options. Save articles for later and like what matters. Open-source, self-hostable on Cloudflare, with an invite-only hosted option. YourFeed: less noise, more direction of your own.

## Narration execution note
Requested provider: OpenAI Speech API, gpt-4o-mini-tts / cedar. The supplied environment lacks OPENAI_API_KEY (both normal and login shells checked). No OpenAI request was sent and no OpenAI cost incurred. Never store credentials in this project.

Actual: Microsoft Edge online TTS, `zh-CN-YunxiNeural`, synthesis rate `-8%` (one full-script request, 53.424s cached MP3). The independent-scene-call approach above was an initial plan, not what was executed. Added an 0.8s opening lead-in, six 0.75s scene pauses and a closing hold to reach exactly 61s. No playback speed-up or pitch shift. Returned SentenceBoundary events align 15 exact-script captions; final timings are in `src/timing.json` and `out/subtitles-zh.srt`.

Final scene times: 0–7.153s; 7.153–15.607s; 15.607–24.469s; 24.469–34.539s; 34.539–43.781s; 43.781–53.227s; 53.227–61s. The seven Chinese paragraphs above are unchanged in the final narration.
