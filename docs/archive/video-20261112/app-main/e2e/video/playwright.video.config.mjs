import {defineConfig} from 'playwright/test';
import base from '../../playwright.config.mjs';
export default defineConfig({
 ...base,
 testDir: '.',
 testMatch: 'guide-shots.spec.mjs',
 timeout: 180_000,
 outputDir: '/workspace/yourfeed-video-20261112/guide/shots/test-results',
 reporter: [['list']],
 use: {...base.use, viewport:{width:1600,height:900},deviceScaleFactor:1.2,colorScheme:'light',locale:'zh-CN',timezoneId:'Asia/Taipei'},
 webServer: {...base.webServer,cwd:new URL('../..',import.meta.url).pathname,command:'node e2e/server.mjs'},
});
