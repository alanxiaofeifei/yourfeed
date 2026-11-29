import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { tourSummary } from '../app/components/onboarding/optimistic';
import { freeAiMessages } from '../shared/free-ai-messages';
import { TOUR_STEP_IDS } from '../shared/onboarding';
import {
  ONBOARDING_MESSAGES, TOUR_LOCALES, OFFICIAL_ONBOARDING_HOSTS,
  getOnboardingMessages, formatOnboardingMessage, isOfficialOnboardingUrl,
} from '../shared/onboarding-messages';

function leaves(value: unknown, prefix = ''): Record<string, string> {
  if (typeof value === 'string') return { [prefix]: value };
  if (!value || typeof value !== 'object') throw new Error(`Non-copy value at ${prefix}`);
  return Object.fromEntries(Object.entries(value).flatMap(([key, entry]) => Object.entries(leaves(entry, `${prefix}.${key}`))));
}
const placeholders = (text: string) => [...text.matchAll(/\{([a-zA-Z]+)\}/g)].map(match => match[1]).sort();
const providers = ['gemini', 'groq', 'nvidia', 'openai', 'deepseek', 'glm', 'custom'];

describe('typed onboarding copy', () => {
  it('has all four real locales without locale fallback', () => {
    expect(TOUR_LOCALES).toEqual(['zh', 'zh-TW', 'en', 'vi']);
    for (const locale of TOUR_LOCALES) expect(getOnboardingMessages(locale)).toBe(ONBOARDING_MESSAGES[locale]);
    expect(getOnboardingMessages('zh-CN')).toBe(ONBOARDING_MESSAGES.zh);
    expect(new Set(TOUR_LOCALES.map(locale => getOnboardingMessages(locale))).size).toBe(4);
  });

  // Only exact brand names, official URLs and punctuation-only interpolation
  // templates may equal English. Check every leaf, including YouTube help and
  // link labels (not just step bodies), so newly added copy cannot silently fall back.
  for (const locale of ['zh-TW', 'vi'] as const) {
    it(`${locale}: has no missing or English onboarding leaf outside the explicit neutral allowlist`, () => {
      const brands = new Set(['Google AI Studio / Gemini', 'NVIDIA NIM', 'OpenAI API', 'DeepSeek API', 'GLM / BigModel']);
      const reference = leaves(ONBOARDING_MESSAGES.en);
      const translated = leaves(ONBOARDING_MESSAGES[locale]);
      expect(Object.keys(translated).sort()).toEqual(Object.keys(reference).sort());
      for (const [path, english] of Object.entries(reference)) {
        const text = translated[path];
        expect(text?.trim(), path).toBeTruthy();
        const neutral = (path.endsWith('.title') && brands.has(english))
          || (path.endsWith('.url') && isOfficialOnboardingUrl(english))
          || !english.replace(/\{[a-zA-Z]+\}|[\s:：/—-]/g, '');
        if (!neutral) expect(text, `${locale}${path}`).not.toBe(english);
      }
    });
  }

  const expectations = {
    zh: {
      privacy: ['第三方 AI 服务', '请勿提交敏感资料'],
      recap: ['点击「AI 速览」才', '最多 3 条「今日必看」', '读缓存不占每天 10 次', '尝试免费生成才计次', '失败也可能占用', '自有密钥使用你自己的预算'],
      welcome: ['每个账号独立保存', 'RSS 阅读，不必配置任何 API Key', '不会自动翻译'],
      help: ['新手引导', '先添加 RSS 来源', 'AI 和 YouTube 都是可选项'],
    },
    'zh-TW': {
      privacy: ['第三方 AI 服務', '請勿提交敏感資料'],
      recap: ['點選「AI 速覽」才', '最多 3 則「今日必看」', '讀取快取不占每天 10 次', '嘗試免費產生摘要才計次', '失敗也可能占用', '自己的金鑰則計入自己的預算'],
      welcome: ['每個帳號獨立儲存', 'RSS 閱讀，不必設定任何 API 金鑰', '不會自動翻譯'],
      help: ['新手引導', '先新增 RSS 來源', 'AI 和 YouTube 都是選用功能'],
    },
    en: {
      privacy: ['third-party AI services', 'do not submit sensitive data'],
      recap: ['AI recap', 'up to 3 Daily picks only when you click', 'cached recap uses none of your 10 daily free attempts', 'each free generation attempt uses one', 'a failed attempt can count', 'your own key uses your own budget'],
      welcome: ['Each account stores', 'sessions separately', 'RSS without an API key', 'titles in their original language'],
      help: ['Getting started', 'Add an RSS source', 'AI and YouTube are optional'],
    },
    vi: {
      privacy: ['dịch vụ AI của bên thứ ba', 'đừng gửi dữ liệu nhạy cảm'],
      recap: ['Chỉ khi bạn nhấn “Tóm tắt AI”', 'tối đa 3 mục “Đáng xem hôm nay”', 'đọc bản đã lưu không tốn lượt', 'thử tạo miễn phí được tính vào 10 lượt mỗi ngày', 'có thể tốn lượt dù thất bại', 'khóa riêng dùng ngân sách của bạn'],
      welcome: ['Mỗi tài khoản lưu riêng', 'đọc RSS mà không cần khóa API', 'không tự dịch tiêu đề'],
      help: ['Hướng dẫn bắt đầu', 'Thêm nguồn RSS', 'AI và YouTube đều là tính năng tùy chọn'],
    },
  };

  for (const locale of TOUR_LOCALES) {
    const { steps, help } = ONBOARDING_MESSAGES[locale];
    const expected = expectations[locale];

    it(`${locale}: discloses third-party requests and sensitive data in the collapsed AI step`, () => {
      const summary = tourSummary(steps['ai.purpose'].body);
      for (const phrase of expected.privacy) expect(summary).toContain(phrase);
    });

    it(`${locale}: explains recap limits and separates cached reads, free attempts and own-key costs`, () => {
      for (const phrase of expected.recap) expect(steps.finish.body).toContain(phrase);
    });

    it(`${locale}: introduces account storage and keyless RSS, with optional AI and YouTube in the menu`, () => {
      for (const phrase of expected.welcome) expect(steps['welcome.language'].body).toContain(phrase);
      const [title, ...summary] = expected.help;
      expect(help.title).toBe(title);
      for (const phrase of summary) expect(tourSummary(help.summary)).toContain(phrase);
    });

    it(`${locale}: keeps the free channel vendor-neutral and identifies third-party services in settings`, () => {
      const messages = freeAiMessages[locale];
      for (const message of Object.values(messages)) expect(message).not.toMatch(/OVHcloud|Pollinations|Groq/i);
      expect(messages.notice).toContain(expected.privacy[0]);
    });
  }

  for (const locale of TOUR_LOCALES) {
    const messages = ONBOARDING_MESSAGES[locale];
    it(`${locale}: covers every stable step, UI key, guide and interpolation`, () => {
      expect(TOUR_STEP_IDS).toHaveLength(19);
      expect(Object.keys(messages.steps)).toEqual([...TOUR_STEP_IDS]);
      expect(Object.keys(messages.guides.ai).sort()).toEqual([...providers].sort());
      const reference = leaves(ONBOARDING_MESSAGES.en);
      const translated = leaves(messages);
      expect(Object.keys(translated).sort()).toEqual(Object.keys(reference).sort());
      expect(Object.keys(translated).length).toBeGreaterThan(200);
      for (const [path, text] of Object.entries(translated)) {
        expect(text.trim(), path).not.toBe('');
        expect(text, path).not.toMatch(/TODO|TBD|fallback|<\/?(?:script|div|a|p)\b/i);
        expect(placeholders(text), path).toEqual(placeholders(reference[path]!));
      }
      if (locale !== 'en') {
        for (const id of TOUR_STEP_IDS) {
          expect(messages.steps[id].title, id).not.toBe(ONBOARDING_MESSAGES.en.steps[id].title);
          expect(messages.steps[id].body, id).not.toBe(ONBOARDING_MESSAGES.en.steps[id].body);
        }
        for (const group of ['actions', 'status', 'chapters', 'a11y', 'errors', 'help'] as const) {
          for (const [key, text] of Object.entries(messages[group])) {
            // Pure placeholder/punctuation templates are language-neutral.
            if (text.replace(/\{[a-zA-Z]+\}|[\s:：/—-]/g, '')) {
              expect(text, `${group}.${key}`).not.toBe((ONBOARDING_MESSAGES.en[group] as Record<string, string>)[key]);
            }
          }
        }
        for (const [id, translatedGuide] of Object.entries(messages.guides.ai)) {
          const englishGuide = ONBOARDING_MESSAGES.en.guides.ai[id as keyof typeof messages.guides.ai];
          expect(translatedGuide.summary, id).not.toBe(englishGuide.summary);
          translatedGuide.steps.forEach((step, i) => expect(step, `${id}.${i}`).not.toBe(englishGuide.steps[i]));
        }
      }
    });

    it(`${locale}: supplies detailed provider help and full ten-step YouTube guide`, () => {
      for (const entry of Object.values(messages.guides.ai)) {
        expect(entry.steps).toHaveLength(4);
        expect(entry.summary.length).toBeGreaterThan(20);
        entry.steps.forEach(step => expect(step.length).toBeGreaterThan(20));
        expect(entry.links.length).toBeGreaterThanOrEqual(2);
      }
      expect(messages.guides.youtube.steps).toHaveLength(10);
      messages.guides.youtube.steps.forEach((step, i) => expect(step.startsWith(`${i + 1}. `)).toBe(true));
      expect(messages.guides.youtube.steps.join(' ')).toMatch(/HTTP[ -]Referrer/i);
      expect(messages.guides.youtube.steps.join(' ')).toContain('OAuth Client Secret');
      expect(messages.guides.youtube.steps.join(' ')).toContain('Worker');
      expect(messages.guides.ai.glm.steps.join(' ')).toContain('Coding Plan');
      expect(messages.guides.ai.custom.steps.join(' ')).toContain('HTTPS');
      expect(messages.help.checkedAt).toContain('2026-11-12');
      expect(Object.keys(messages.guides.ai).slice(0, 3)).toEqual(['gemini', 'groq', 'nvidia']);
    });

    it(`${locale}: uses only official HTTPS allowlisted links with translated labels`, () => {
      for (const entry of [...Object.values(messages.guides.ai), messages.guides.youtube]) {
        expect(new Set(entry.links.map(link => link.url)).size).toBe(entry.links.length);
        for (const link of entry.links) {
          expect(link.label.trim()).not.toBe('');
          expect(isOfficialOnboardingUrl(link.url), link.url).toBe(true);
          const url = new URL(link.url);
          expect(OFFICIAL_ONBOARDING_HOSTS).toContain(url.hostname);
          expect(url.protocol).toBe('https:');
          expect(url.username + url.password + url.search + url.hash).toBe('');
        }
      }
    });
  }

  for (const locale of TOUR_LOCALES) {
    it(`${locale}: omits Cerebras from all onboarding copy and links while retaining budget warnings`, () => {
      const messages = ONBOARDING_MESSAGES[locale];
      expect(JSON.stringify(messages)).not.toMatch(/cerebras/i);
      const requiredWarnings = {
        en: [/zero cost estimate is NOT budget protection/, /may be zero even if your provider account is paid/, /cannot guarantee or prevent provider charges/, /No automatic paid upgrade or provider switch/],
        zh: [/零费用估算不等于预算保护/, /在服务商账号付费时，本站仍可能按零估算/, /无法保证或阻止上游扣费/, /不会自动升级付费或切换服务商/],
        'zh-TW': [/零費用估算不等於預算保護/, /在服務商帳號付費時，本站仍可能按零估算/, /無法保證或阻止上游扣款/, /不會自動升級付費或切換服務商/],
        vi: [/bằng không KHÔNG phải biện pháp bảo vệ ngân sách/, /bằng không dù tài khoản nhà cung cấp đang trả phí/, /không bảo đảm hoặc ngăn nhà cung cấp tính phí/, /Không tự nâng cấp trả phí hoặc đổi nhà cung cấp/],
      };
      for (const warning of requiredWarnings[locale]) expect(messages.help.costWarning).toMatch(warning);
    });
  }

  it('omits Cerebras from onboarding source, official hosts and the first-use guide', () => {
    const source = readFileSync(new URL('../shared/onboarding-messages.ts', import.meta.url), 'utf8');
    const doc = readFileSync(new URL('../docs/first-use-onboarding.md', import.meta.url), 'utf8');
    expect(source).not.toMatch(/cerebras/i);
    expect(OFFICIAL_ONBOARDING_HOSTS.join(' ')).not.toMatch(/cerebras/i);
    expect(doc).not.toMatch(/cerebras/i);
    expect(doc).toContain('A zero estimated rate is not budget protection.');
    expect(doc).toContain('cannot prevent an upstream bill');
    for (const host of ['cloud.cerebras.ai', 'inference-docs.cerebras.ai', 'www.cerebras.ai']) {
      expect(isOfficialOnboardingUrl(`https://${host}/`), host).toBe(false);
    }
  });

  it('rejects insecure, injected, lookalike and non-official help URLs', () => {
    for (const url of ['http://console.groq.com/keys', 'https://console.groq.com.evil.test/keys', 'https://evilconsole.groq.com/', 'javascript:alert(1)', 'https://console.groq.com@evil.test/', 'https://user:secret@console.groq.com/keys', 'https://console.groq.com:8443/', 'https://localhost/', '/api/keys', 'not a URL']) {
      expect(isOfficialOnboardingUrl(url), url).toBe(false);
    }
  });

  it('interpolates only named plain-text values without special replacement semantics', () => {
    expect(formatOnboardingMessage('Step {current} of {total}', { current: 2, total: 19 })).toBe('Step 2 of 19');
    expect(formatOnboardingMessage('{label}', { label: '$& <text>' })).toBe('$& <text>');
    expect(formatOnboardingMessage('{missing}', {})).toBe('{missing}');
    expect(formatOnboardingMessage('{constructor}', {})).toBe('{constructor}');
  });
});
