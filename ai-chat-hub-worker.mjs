const ORIGIN = 'https://fdhsailor-prog.github.io';
const OPENROUTER = 'https://openrouter.ai/api/v1';
const GROQ = 'https://api.groq.com/openai/v1';
const GEMINI = 'https://generativelanguage.googleapis.com/v1beta/openai';
const baseModels = [
 {id:'or:openrouter/free', name:'Free LLM Auto — OpenRouter', key:'OPENROUTER_API_KEY', url:OPENROUTER, model:'openrouter/free'},
 {id:'groq:openai/gpt-oss-120b', name:'GPT-OSS 120B — OpenAI / Groq', key:'GROQ_API_KEY', url:GROQ, model:'openai/gpt-oss-120b'},
 {id:'groq:openai/gpt-oss-20b', name:'GPT-OSS 20B — OpenAI / Groq', key:'GROQ_API_KEY', url:GROQ, model:'openai/gpt-oss-20b'},
 {id:'gemini:gemini-3.1-flash-lite', name:'Gemini 3.1 Flash-Lite — Google', key:'GEMINI_API_KEY', url:GEMINI, model:'gemini-3.1-flash-lite'}
];
function json(value, status=200) { return new Response(JSON.stringify(value), {status, headers:{'Content-Type':'application/json; charset=utf-8','Cache-Control':'no-store','Access-Control-Allow-Origin':ORIGIN,'Vary':'Origin','Access-Control-Allow-Methods':'GET, POST, OPTIONS','Access-Control-Allow-Headers':'Authorization, Content-Type'}}); }
function isZero(v) { return v !== null && v !== undefined && String(v).trim() !== '' && Number(v) === 0; }
async function catalog(env) {
 const list = baseModels.filter(m=>env[m.key]);
 if (env.OPENROUTER_API_KEY) {
  try {
   const res = await fetch(OPENROUTER+'/models', {signal:AbortSignal.timeout(10000)});
   if (res.ok) {
    const data = await res.json();
    for (const m of (data.data || [])) {
     if (typeof m.id !== 'string' || !m.id.endsWith(':free') || !isZero(m.pricing?.prompt) || !isZero(m.pricing?.completion) || !m.architecture?.input_modalities?.includes('text') || !m.architecture?.output_modalities?.includes('text')) continue;
     if (Object.values(m.pricing).some(v=>v != null && !isZero(v))) continue;
     list.push({id:'or:'+m.id,name:(m.name || m.id)+' — OpenRouter',key:'OPENROUTER_API_KEY',url:OPENROUTER,model:m.id});
    }
   }
  } catch (_) { /* The free router remains available. */ }
 }
 return list;
}
function providerError(status) {
 if (status===429) return 'Quota gratuit atteint ou modèle saturé. Choisis un autre modèle.';
 if (status===402) return 'Le fournisseur demande des crédits. Aucun repli payant ne sera tenté.';
 if (status===401 || status===403) return 'Clé API refusée ou modèle inaccessible. Vérifie le compte fournisseur.';
 if (status===404) return 'Ce modèle n’est plus disponible. Actualise les modèles.';
 return 'Erreur du fournisseur (HTTP '+status+').';
}
export default {async fetch(req,env) {
 const origin=req.headers.get('Origin');
 if (origin && origin!==ORIGIN) return json({error:'Origine non autorisée.'},403);
 if (req.method==='OPTIONS') return new Response(null,{status:204,headers:{'Access-Control-Allow-Origin':ORIGIN,'Access-Control-Allow-Methods':'GET, POST, OPTIONS','Access-Control-Allow-Headers':'Authorization, Content-Type','Vary':'Origin'}});
 if (!env.APP_TOKEN || env.APP_TOKEN.length<24) return json({error:'APP_TOKEN doit être configuré (24 caractères minimum).'},503);
 if (req.headers.get('Authorization')!==`Bearer ${env.APP_TOKEN}`) return json({error:'Code d’accès incorrect.'},401);
 const path=new URL(req.url).pathname;
 try {
  if (path==='/models' && req.method==='GET') return json({models:(await catalog(env)).map(({id,name})=>({id,name}))});
  if (path!=='/chat' || req.method!=='POST') return json({error:'Route inconnue.'},404);
  if (Number(req.headers.get('Content-Length')||0)>300000) return json({error:'Requête trop grande.'},413);
  const raw=await req.text(); if(raw.length>250000) return json({error:'Requête trop grande.'},413);
  let body; try {body=JSON.parse(raw);} catch (_) {return json({error:'JSON invalide.'},400);}
  if (!body || !Array.isArray(body.messages) || !body.messages.length || body.messages.length>20 || body.messages.some(m=>!m || !['user','assistant'].includes(m.role) || typeof m.content!=='string' || !m.content.trim() || m.content.length>12000) || body.messages.at(-1).role!=='user') return json({error:'Messages invalides.'},400);
  const messages=body.messages.map(({role,content})=>({role,content}));
  // Trim older turns to bound input size, keeping the latest question.
  while (messages.reduce((n,m)=>n+m.content.length,0)>24000 && messages.length>1) messages.shift();
  while(messages.length>1 && messages[0].role==='assistant') messages.shift();
  const selected=(await catalog(env)).find(m=>m.id===body.model);
  if (!selected) return json({error:'Modèle non autorisé ou indisponible. Actualise le catalogue.'},400);
  const params={model:selected.model,messages,stream:false};
  if(selected.key==='GROQ_API_KEY') {params.max_completion_tokens=2048;params.reasoning_effort='low';}
  else params.max_tokens=2048;
  const res=await fetch(selected.url+'/chat/completions',{method:'POST',headers:{Authorization:'Bearer '+env[selected.key],'Content-Type':'application/json'},body:JSON.stringify(params),signal:AbortSignal.timeout(65000)});
  if(!res.ok) return json({error:providerError(res.status)},res.status>=400 && res.status<500 ? res.status : 502);
  const result=await res.json(); const reply=result.choices?.[0]?.message?.content;
  if(typeof reply!=='string'||!reply.trim()) return json({error:'Aucune réponse textuelle reçue. Réessaie avec un autre modèle.'},502);
  return json({reply,model:typeof result.model==='string'?result.model:selected.name});
 } catch (_) {return json({error:'Serveur ou fournisseur momentanément indisponible.'},502);}
}};
