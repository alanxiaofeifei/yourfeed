// Requested provider path, ready for use when the environment supplies its key.
// Does not silently replace the verified cached voice or its aligned timeline.
import fs from 'node:fs/promises';
const key=process.env.OPENAI_API_KEY;
if(!key){console.error('OPENAI_API_KEY is absent. No request sent, no cost incurred. See REPORT.md for explicit fallback.');process.exit(2);}
const target=new URL('../public/narration-openai.wav',import.meta.url);
try{await fs.access(target);console.error('Cached OpenAI WAV exists; refusing a duplicate paid call.');process.exit(2);}catch(e){if(e.code!=='ENOENT')throw e;}
const scenes=JSON.parse(await fs.readFile(new URL('../src/narration.json',import.meta.url),'utf8'));
const response=await fetch('https://api.openai.com/v1/audio/speech',{
  method:'POST',headers:{Authorization:`Bearer ${key}`,'Content-Type':'application/json'},
  body:JSON.stringify({model:'gpt-4o-mini-tts',voice:'cedar',response_format:'wav',input:scenes.map(s=>s.sentences.join('')).join('\n\n'),instructions:'请用沉稳、现代、清晰的普通话旁白。自然、不夸张、不推销。平静地朗读，句间略作停顿，全文约55到60秒。YourFeed自然读作英文品牌名。'})
});
if(!response.ok){console.error(`OpenAI speech request failed: HTTP ${response.status}. Response body omitted to avoid logging sensitive data.`);process.exit(1);}
await fs.writeFile(target,Buffer.from(await response.arrayBuffer()));
console.log('Cached public/narration-openai.wav. Before replacing the current narration, realign src/timing.json to the NEW audio and verify duration.');
