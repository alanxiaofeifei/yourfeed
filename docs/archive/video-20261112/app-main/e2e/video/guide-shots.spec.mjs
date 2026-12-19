import {test,expect} from 'playwright/test';
import {mkdir,writeFile} from 'node:fs/promises';
import {guideFixture} from './guide-fixture.mjs';
const dir='/workspace/yourfeed-video-20261112/guide/shots';
const boxes={},entries=[];
async function settle(page){if(await page.locator('.theme-toggle').isVisible() && await page.locator('html').getAttribute('data-theme')!=='light')await page.locator('.theme-toggle').click();await expect(page.locator('html')).toHaveAttribute('data-theme','light');await page.evaluate(async()=>{await document.fonts.ready;await new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve)));});}
async function snap(page,file,description,targets,caveat='无。'){
 await settle(page);const mapped={},labels=[];
 for(const [name,[locator,labelLocator]] of Object.entries(targets)){
  await expect(locator).toBeVisible();const b=await locator.boundingBox();
  expect(b.x,`${file}:${name} left`).toBeGreaterThanOrEqual(-1);expect(b.y,`${file}:${name} top`).toBeGreaterThanOrEqual(-1);expect(b.x+b.width,`${file}:${name} right`).toBeLessThanOrEqual(1601);expect(b.y+b.height,`${file}:${name} bottom`).toBeLessThanOrEqual(901);
  mapped[name]={x:Math.round(b.x*1.2*100)/100,y:Math.round(b.y*1.2*100)/100,w:Math.round(b.width*1.2*100)/100,h:Math.round(b.height*1.2*100)/100};
  const source=labelLocator||locator;const text=await source.evaluateAll(els=>els.map(el=>el instanceof HTMLSelectElement?el.selectedOptions[0].textContent:el instanceof HTMLInputElement?(el.value||el.placeholder):(el.innerText||el.getAttribute('aria-label')||'')).join('；'));labels.push(`${name}：${text.trim().replace(/\s+/g,' ')}`);
  if(await locator.evaluate(el=>el.matches('button,input,select')))expect(await locator.evaluate(el=>{const b=el.getBoundingClientRect();const hit=document.elementFromPoint(b.x+b.width/2,b.y+b.height/2);return !!hit && (el===hit||el.contains(hit));}),`${file}:${name} is not obscured`).toBe(true);
 }
 expect(await page.locator('[role=alert]').count(),`${file}: no error alerts`).toBe(0);
 expect(await page.locator('body').innerText()).not.toMatch(/Synthetic|[^\s@]+@[^\s@]+\.[a-z]{2,}/i);
 for(const input of await page.locator('input[type=password]').all())expect(await input.inputValue()).toMatch(/^[•]*$/);
 await page.screenshot({path:`${dir}/${file}`,animations:'disabled',fullPage:false,scale:'device'});boxes[file]=mapped;
 entries.push({file,description,labels,caveat});await writeFile(`${dir}/boxes.json`,JSON.stringify(boxes,null,2)+'\n');
 console.log(`Captured ${file}`);
}
async function settingsTab(page,index){await page.locator('.primary-nav').nth(1).locator('button').nth(1).click();await page.locator('.settings-tabs button').nth(index).click();}
async function aligned(page,locator,top=115){await locator.evaluate((el,top)=>{el.scrollIntoView({block:'start'});window.scrollBy(0,-top);},top);await settle(page);}
async function closeTour(page){await page.keyboard.press('Escape');await expect(page.locator('.tour-region')).toHaveCount(0);}
test('capture fifteen Chinese configuration-guide frames using synthetic APIs',async({page})=>{
 await mkdir(dir,{recursive:true});const f=await guideFixture(page);
 await snap(page,'01-home.png','已填充的首页：三个人工示例来源、六篇中文 RSS 文章。',{
  launcher:[page.locator('[data-tour=tour-launcher]')],update:[page.locator('[data-tour=feed-update]')],
 });
 await page.locator('[data-tour=tour-launcher]').click();
 await snap(page,'02-tour-menu.png','点击「新手引导」后的菜单。',{
  primary:[page.locator('.tour-actions button').first()],region:[page.locator('.tour-region'),page.locator('.tour-region h2')],
 },'实际菜单首项为「继续上次」，另有「从头查看」和章节选择；没有额外伪造「开始配置」按钮。');
 await page.locator('.tour-chapters select').selectOption('feed');await expect(page.locator('.tour-region')).toHaveAttribute('data-step','feed.update');
 await page.locator('.tour-region').getByRole('button',{name:'前往此处',exact:true}).click();await expect(page.locator('.tour-spotlight')).toBeVisible();
 await snap(page,'03-tour-step.png','feed.update 引导步骤：更新来源高亮、浮层及导航按钮。',{
  spotlight:[page.locator('.tour-spotlight'),page.locator('[data-tour=feed-update]')],popover:[page.locator('.tour-region'),page.locator('.tour-region h2')],goto:[page.locator('.tour-region').getByRole('button',{name:'前往此处',exact:true})],next:[page.locator('.tour-region').getByRole('button',{name:'下一步',exact:true})],
 });await closeTour(page);
 await page.locator('[data-preference-entry]').first().click();await expect(page.locator('.preference-dialog')).toHaveAttribute('aria-busy','false');
 await page.locator('[data-pref-choice=A]').click();await expect(page.locator('progress')).toHaveAttribute('value','1');await expect(page.locator('.preference-dialog')).toHaveAttribute('aria-busy','false');
 await page.locator('[data-pref=back]').click();await expect(page.locator('[data-pref-choice=A]')).toHaveAttribute('aria-pressed','true');
 await snap(page,'04-pref-card.png','偏好卡片第一题：已选择第一个选项，并返回本题展示选中态。',{
  card:[page.locator('.preference-dialog'),page.locator('.preference-dialog h3')],options:[page.locator('.preference-choices')],skip:[page.locator('[data-pref=skip]')],progress:[page.locator('.preference-progress')],
 },'选择会自动进入下一题；通过真实「上一题」操作返回，因此显示第 1 张卡，同时保留选中态。');
 for(let i=0;i<10;i++){await page.locator('[data-pref-choice=A]').click();await expect(page.locator('.preference-dialog')).toHaveAttribute('aria-busy','false');}
 await expect(page.locator('[data-pref=confirm]')).toBeVisible();
 await snap(page,'05-pref-sources.png','完成十题后的免费 RSS 来源推荐及确认按钮，尚未添加来源。',{
  list:[page.locator('.preference-source-list'),page.locator('.preference-source-list strong').nth(0).or(page.locator('.preference-source-list strong').nth(1)).or(page.locator('.preference-source-list strong').nth(2))],confirm:[page.locator('[data-pref=confirm]')],
 },'偏好推荐由应用内置题库和公开来源目录计算，保留真实名称与公开 RSS 地址；未执行确认添加，不会访问这些地址。');
 await page.locator('[data-pref=close]').click();await page.locator('[data-tour=sources-nav]').click();await page.locator('[data-tour=source-add]').first().click();await page.locator('#source-locator').fill('https://example.com/feed.xml');await page.locator('#source-name').fill('示例科学周刊');
 await snap(page,'06-sources.png','内容来源的添加表单，已填写演示 RSS 地址。',{
  add:[page.locator('.source-editor-modal form'),page.locator('#source-editor-title')],url:[page.locator('#source-locator')],
 });
 page.once('dialog',dialog=>dialog.accept());await page.getByRole('button',{name:'关闭来源编辑',exact:true}).click();await page.locator('[data-tour=source-discover]').click();await page.locator('.source-discovery-card input[type=checkbox]').first().check();
 await snap(page,'07-curated.png','发现与导入 → 精选推荐：选中一项示例 RSS 来源。',{
  item:[page.locator('.source-discovery-card').first(),page.locator('.source-discovery-card').first().locator('strong')],addSelected:[page.locator('.source-discovery .source-import-confirm button')],
 },'精选推荐数据由本地 API fixture 返回，仅有一个人工示例来源；选择尚未添加。');
 // Reload discards unsaved source choices and restores the home feed without saving.
 await page.reload();await expect(page.locator('.content-card')).toHaveCount(6);
 const card=page.locator('[data-item-id=demo-article-0]');await card.hover();
 await snap(page,'08-dislike.png','首页第一篇科学文章及「不喜欢」操作。',{
  dislike:[card.getByRole('button',{name:'不喜欢',exact:true})],card:[card,card.locator('.card-title')],
 });await card.getByRole('button',{name:'不喜欢',exact:true}).click();await expect(card).toHaveCount(0);
 await snap(page,'09-dislike-undo.png','点击不喜欢后，原文章卡片已隐藏，撤销提示可见。',{
  undo:[page.locator('.dislike-toast').getByRole('button',{name:'撤销',exact:true})],
 });
 await page.locator('.dislike-toast').getByRole('button',{name:'撤销',exact:true}).click();await expect(card).toBeVisible();await settingsTab(page,1);await aligned(page,page.locator('.free-ai-channel'),130);
 await snap(page,'10-free-ai.png','AI 与接口：默认免费公开通道、服务可能失败说明和恢复默认按钮。',{
  notice:[page.locator('.free-ai-channel > p').first()],restore:[page.locator('[data-free-ai=restore]')],channel:[page.locator('.free-ai-channel'),page.locator('.free-ai-channel h2')],
 },'免费通道已选中，因此「恢复默认」按钮按真实界面逻辑处于禁用状态；密码框仅为界面自带的掩码占位符。');
 await page.locator('.ai-provider-tabs button').filter({hasText:'Groq'}).click();await aligned(page,page.locator('.ai-provider-tabs'),80);
 await snap(page,'11-own-key.png','在下方配置自己的连接：选择 Groq，密钥为空，保存按钮及费用说明可见。',{
  provider:[page.locator('.ai-provider-tabs'),page.locator('.ai-provider-tabs .selected')],key:[page.locator('#ai-key')],save:[page.locator('.ai-save-button')],
 },'当前版本以服务商按钮组切换预设，没有提供商下拉菜单或独立「使用自己的连接」切换开关。固定 1600×900 视口下，按钮组与测试连接无法同时完整入镜；本帧不提供屏外 test 坐标，见补充帧 11-own-key-test.png。仅编辑 Groq 草稿；未填密钥，未测试、未保存。');
 await aligned(page,page.locator('#ai-key'),100);
 await snap(page,'11-own-key-test.png','补充细节：Groq 空密钥、费用说明、测试连接与保存并应用。',{
  key:[page.locator('#ai-key')],test:[page.locator('[data-tour=ai-test] button')],save:[page.locator('.ai-save-button')],cost:[page.locator('#ai-explanation'),page.locator('#ai-explanation h3')],
 },'补充 11-own-key.png 无法同时入镜的测试按钮；未配置密钥，所以「测试连接」按真实逻辑禁用。服务商按钮组在本帧上方。');
 await aligned(page,page.locator('.settings-card').filter({has:page.locator('#youtube-key')}),130);
 await snap(page,'12-youtube.png','YouTube 数据接口卡片，密钥为空。',{
  card:[page.locator('.settings-card').filter({has:page.locator('#youtube-key')}),page.locator('.settings-card').filter({has:page.locator('#youtube-key')}).locator('h2')],key:[page.locator('#youtube-key')],
 });
 page.once('dialog',dialog=>dialog.accept());await page.locator('.settings-tabs button').nth(2).click();await aligned(page,page.locator('.refresh-settings'),60);
 await snap(page,'13-refresh.png','存储与归档 → 刷新方式：打开首页时更新及 AI 费用提醒。',{
  mode:[page.locator('#refresh-mode')],cost:[page.locator('#refresh-cost')],section:[page.locator('.refresh-settings'),page.locator('#refresh-title')],
 },'本地合成策略 schedulerConfigured=true，仅说明 UI 中后台定时选项可用，不代表本机或任何远程实例已配置定时器。');
 await page.locator('#refresh-mode').selectOption('scheduled');await expect(page.locator('#refresh-mode')).toBeEnabled();await expect(page.locator('#refresh-mode')).toHaveValue('scheduled');
 await snap(page,'14-refresh-scheduled.png','后台定时更新已选中，显示六小时刷新间隔。',{
  mode:[page.locator('#refresh-mode')],interval:[page.locator('#refresh-interval')],
 },'保存请求由本地 API fixture 接收；没有更改任何真实实例。');
 await page.reload();await expect(page.locator('.content-card')).toHaveCount(6);await page.locator('[data-tour=tour-launcher]').click();await page.locator('.tour-chapters select').selectOption('finish');await expect(page.locator('.tour-region')).toHaveAttribute('data-step','finish');await page.locator('.tour-help summary').click();
 await snap(page,'15-finish.png','引导完成步骤，展开「查看完整教程」以展示配置清单。',{
  region:[page.locator('.tour-region'),page.locator('.tour-region h2, .tour-checklist')],
 },'清单按真实合成证据展示：偏好与来源已配置，AI 与 YouTube 未配置；不将浏览引导视为配置完成。');
 expect(f.errors).toEqual([]);expect(f.unsupported).toEqual([]);
 const intro='# YourFeed 中文配置指南截图\n\n基线：main d0d093d（包版本 0.4.1）。本地真实 React 界面，全部 API 由合成 fixture 拦截；无真实账号、邮箱、密钥、用户内容或远程 API 调用。简体中文、浅色、1600×900 CSS px、deviceScaleFactor=1.2；PNG 为 1920×1080，完整视口。reducedMotion=reduce，截图 animations=disabled，每帧等待 document.fonts.ready 与两次 requestAnimationFrame。\n\nboxes.json 坐标原点为图片左上角，单位为 PNG 像素，来自截图时元素 getBoundingClientRect × 1.2，保留两位小数。\n\n复现：\n\n```sh\nPLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH=/usr/bin/google-chrome npx playwright test e2e/video/guide-shots.spec.mjs --config=e2e/video/playwright.video.config.mjs --workers=1\n```\n\n';
 await writeFile(`${dir}/SHOTS.md`,intro+entries.map(e=>`## ${e.file}\n\n${e.description}\n\n${e.labels.map(label=>`- ${label}`).join('\n')}\n\n备注：${e.caveat}\n`).join('\n')+'\n状态：15 个指定帧与 1 个补充帧已生成并通过目标可见性、视口边界、空密钥/掩码、无英文 Synthetic 与无邮箱检查。视觉检查待逐张完成。\n');
});
