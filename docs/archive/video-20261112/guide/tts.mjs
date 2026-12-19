// Per-scene OpenAI TTS (gpt-4o-mini-tts / cedar). Never logs the key. Skips cached scenes.
import fs from 'node:fs/promises';
const key=process.env.OPENAI_API_KEY; if(!key){console.error('OPENAI_API_KEY absent; no request sent');process.exit(2);}
const scenes=JSON.parse(await fs.readFile(new URL('./narration.json',import.meta.url),'utf8'));
const only=process.argv[2];
for(const s of scenes){
  if(only&&s.id!==only)continue;
  const out=new URL(`./audio/${s.id}.wav`,import.meta.url);
  const text=s.sentences.join('');
  const meta=new URL(`./audio/${s.id}.txt`,import.meta.url);
  try{ if((await fs.readFile(meta,'utf8'))===text){console.log('cached',s.id);continue;} }catch{}
  const r=await fetch('https://api.openai.com/v1/audio/speech',{method:'POST',headers:{Authorization:`Bearer ${key}`,'Content-Type':'application/json'},
    body:JSON.stringify({model:'gpt-4o-mini-tts',voice:'cedar',response_format:'wav',input:text,
      instructions:'用亲切、耐心、清晰的普通话讲解软件操作步骤，像在教朋友。语速适中偏慢，句间自然停顿。YourFeed、RSS、Key、AI、YouTube Data API v3 按英文读。引号里的按钮名读得清楚一点。'})});
  if(!r.ok){console.error(`TTS failed for ${s.id}: HTTP ${r.status}`);process.exit(1);}
  await fs.writeFile(out,Buffer.from(await r.arrayBuffer()));await fs.writeFile(meta,text);console.log('ok',s.id);
}
