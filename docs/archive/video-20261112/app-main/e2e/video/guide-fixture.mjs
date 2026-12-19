import {readFileSync} from 'node:fs';
import {expect} from 'playwright/test';
import {steps} from '../fixture.mjs';
const bank=JSON.parse(readFileSync(new URL('../../shared/preference-bank.json',import.meta.url),'utf8'));
export async function guideFixture(page){
 const errors=[],unsupported=[],feedback={};
 const sources=['示例科学周刊','示例城市观察','示例设计笔记'].map((name,i)=>({id:`demo-source-${i}`,name,platform:'rss',locator:`https://example.com/feeds/${i}.xml`,topics:[['science','humanities','making'][i]],enabled:true,status:'ok',lastSuccess:new Date().toISOString()}));
 const titles=['从一杯清水开始，观察光的折射','把旧街区变成可以散步的生活地图','留白的力量：让日常记录更易读','阳台上的微型花园，藏着哪些生态线索','一条河流与城市的四季','从一张纸开始，设计自己的阅读角落'];
 const summaries=['不需要复杂器材，用玻璃杯和铅笔做一个小实验。让好奇心带着我们，发现光线经过水面时的细微变化。','沿着树荫、书店与街角小园走一走，重新认识熟悉的社区，也为每天的生活留一点探索的空间。','信息并非越多越好。从字号、间距与层次开始，整理一页清晰舒适的笔记，让重要的想法自然浮现。','从种子发芽到昆虫来访，记录一个小花园的变化。每天几分钟，也能看见植物与环境之间的联系。','跟随水流穿过桥梁、步道与湿地，观察城市如何在季节更替中，为自然和人们留下共享的空间。','用简单的材料、温暖的光线和顺手的收纳，布置一个属于自己的阅读角落，把好习惯融入日常。'];
 const rows=titles.map((title,i)=>({id:`demo-article-${i}`,kind:'article',platform:'RSS',sourceId:sources[i%3].id,sourceName:sources[i%3].name,title,summary:summaries[i],body:summaries[i],url:`https://example.com/articles/${i+1}`,topics:sources[i%3].topics,publishedAt:new Date(Date.now()-(i+1)*3600000).toISOString(),reason:['因为你喜欢「科学探索」','因为你喜欢「文化与历史」','因为你喜欢「设计与创作」'][i%3]}));
 const state={schemaVersion:1,tourVersion:1,revision:0,status:'not_started',currentStep:steps[0],skippedSteps:[],viewedSteps:[],updatedAt:new Date().toISOString()};
 const evidence={hasSavedProfile:true,profileReady:true,hasRssSource:true,hasRssContent:true,rssReady:true,aiConfigured:false,aiEnabled:false,aiTested:false,aiVerification:'not_recorded',youtubeConfigured:false,hasYoutubeSource:false,hasYoutubeContent:false,youtubeReady:false,sources:[]};
 let profile={version:1,preset:'explorer',displayName:'演示读者',language:'zh',summaryLanguage:'zh',timezone:'Asia/Taipei',goals:['发现科学与日常生活中的新鲜事','学习设计，记录身边的城市'],topicWeights:{science:1,humanities:0.8,making:0.7}};
 let prefs={revision:0,answers:{},source:'curated',questions:structuredClone(bank.zh),language:'zh',position:0,manualInterest:'',manualTopics:[]};
 let settings={provider:'openai',model:'gpt-6.1-sol',enabled:false,monthlyBudget:10,dailyLimit:10,configured:false,providers:[],freeAiAvailable:true,usingFreeAi:true,aiChannel:'free',youtubeConfigured:false};
 const policy={refreshMode:'on_open',effectiveRefreshMode:'on_open',enabled:false,aiEnabled:false,intervalHours:6,schedulerConfigured:true};
 page.on('pageerror',error=>errors.push(error.message));
 await page.addInitScript(()=>{localStorage.setItem('yourfeed-language','zh');localStorage.setItem('yourfeed-theme','light');});
 await page.route('**/*',async route=>{
  const req=route.request(),url=new URL(req.url()),p=url.pathname,method=req.method();
  if(url.origin!=='http://127.0.0.1:4175')return route.abort();
  if(!p.startsWith('/api/'))return route.continue();
  const body=method==='GET'?null:req.postDataJSON();let data;
  if(p==='/api/session')data={authenticated:true,user:{id:'demo-reader',name:'演示读者'},authMode:'standalone',recentAuth:true};
  else if(p==='/api/profile'){if(method==='PUT')profile={...profile,...body,version:profile.version+1};data=profile;}
  else if(p==='/api/settings'){if(method==='PUT'){settings={...settings,...body,usingFreeAi:body.restoreDefaultAi||body.aiChannel==='free',aiChannel:body.restoreDefaultAi?'free':body.aiChannel||settings.aiChannel};}data=settings;}
  else if(p==='/api/onboarding'){
   if(body){const i=steps.indexOf(state.currentStep);if(body.expectedRevision!==state.revision)return route.fulfill({status:409,json:{error:'演示进度已更新'}});if(body.action==='skip')state.skippedSteps.push(state.currentStep);if(body.action==='next')state.viewedSteps.push(state.currentStep);if(['skip','next'].includes(body.action))state.currentStep=steps[Math.min(i+1,steps.length-1)];if(body.action==='back')state.currentStep=steps[Math.max(i-1,0)];if(body.action==='restart')state.currentStep=steps[0];if(body.action==='resume'&&body.step)state.currentStep=body.step;state.status=body.action==='dismiss'?'dismissed':body.action==='finish'?'completed':'in_progress';state.revision++;}
   data={state,evidence,autoOffer:false,storage:state.revision?'saved':'new'};
  }
  else if(p==='/api/preference-cards'){if(body)prefs={...body.state,revision:prefs.revision+1};data=prefs;}
  else if(p==='/api/preference-cards/generate')data={source:'curated',questions:bank.zh};
  else if(p==='/api/sources')data={sources};
  else if(p==='/api/sources/recommendations')data={recommendations:[{id:'demo-curated-science',name:'示例科学手记',platform:'rss',locator:'https://example.com/science/feed.xml',topics:['science'],enabled:true,language:'zh',contentType:'article',starter:true,description:{zh:'从身边的小实验出发，发现自然与生活中的科学。免费 RSS 订阅，无需 API Key。',en:'演示科学阅读来源'},verification:{status:'unverified',coverage:'unknown'}}]};
  else if(p==='/api/feedback'){feedback[body.id]={...feedback[body.id],...body.patch};data={ok:true,feedback:feedback[body.id]};}
  else if(['/api/feed','/api/feed/batch','/api/library'].includes(p)){const items=rows.map(row=>({...row,...feedback[row.id]})).filter(row=>url.searchParams.get('filter')==='disliked'?row.disliked:!row.disliked&&!row.dismissed);data={items,total:items.length,sources:3,nextCursor:null,lastUpdated:new Date().toISOString()};}
  else if(p==='/api/background'){if(body){Object.assign(policy,body);policy.effectiveRefreshMode=policy.refreshMode;policy.enabled=policy.refreshMode==='scheduled';}data=policy;}
  else if(p==='/api/storage')data={enabled:false,days:90,expiringCount:0,expiredCount:0,estimatedBytes:0,limitBytes:null};
  else if(p==='/api/deployment')data={hostname:'',currentOrigin:url.origin,hostingMode:'standalone'};
  else if(p==='/api/briefing')data={date:new Date().toISOString().slice(0,10),timeZone:'Asia/Taipei',window:'today',items:[{item:rows[0],reason:'从小实验开始，满足你对日常科学的好奇心。',signal:'科学新知'}]};
  else if(p==='/api/usage')data={month:'2026-11',cost:0,inputTokens:0,outputTokens:0,analyzedToday:0};
  else if(p==='/api/sync')data={processed:0,pending:0,results:[]};
  else if(p==='/api/maintenance')data={ok:true};
  else if(p==='/api/auth/config')data={};
  else{unsupported.push(`${method} ${p}`);return route.fulfill({status:501,json:{error:'未配置的演示接口'}});}
  return route.fulfill({json:data});
 });
 await page.goto('/');await expect(page.locator('.content-card')).toHaveCount(6);await expect(page.locator('[data-tour=tour-launcher]')).toBeEnabled();
 return {errors,unsupported,state};
}
