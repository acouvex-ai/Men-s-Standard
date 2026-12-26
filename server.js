const http=require('http'),MS=require('./prompts.js');
const{GEMINI_API_KEY:KEY,GEMINI_MODEL:MODEL,ALLOWED_ORIGIN:ORIGIN,PORT=8787}=process.env;
if(!KEY||!MODEL||!ORIGIN){console.error('Set GEMINI_API_KEY, GEMINI_MODEL and ALLOWED_ORIGIN');process.exit(1)}
const hits=new Map();setInterval(()=>hits.clear(),60000);
http.createServer(async(req,res)=>{
 const send=(s,o)=>{res.writeHead(s,{'Content-Type':'application/json','Access-Control-Allow-Origin':ORIGIN,'Access-Control-Allow-Headers':'Content-Type'});res.end(JSON.stringify(o))};
 if(req.method==='OPTIONS')return send(204,{});
 if(req.method!=='POST'||req.url!=='/api/chat')return send(404,{error:'Not found'});
 if(req.headers.origin!==ORIGIN)return send(403,{error:'Origin not allowed. Check ALLOWED_ORIGIN.'});
 const ip=req.socket.remoteAddress,n=(hits.get(ip)||0)+1;hits.set(ip,n);if(n>20)return send(429,{error:'Rate limited'});
 let body,data;
 try{let raw='';for await(const c of req){raw+=c;if(raw.length>400000)return send(413,{error:'Conversation too large'})}
  body=JSON.parse(raw);
  if(!Array.isArray(body.messages)||!body.messages.length||body.messages.length>30||!body.messages.every(m=>['user','model'].includes(m.role)&&typeof m.text==='string'&&m.text))throw 0}
 catch{return send(400,{error:'Invalid request'})}
 try{const r=await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(MODEL)}:generateContent`,{method:'POST',headers:{'Content-Type':'application/json','x-goog-api-key':KEY},signal:AbortSignal.timeout(55000),
   body:JSON.stringify({systemInstruction:{parts:[{text:MS.system(body.module,body.mode)}]},contents:body.messages.map(m=>({role:m.role,parts:[{text:m.text}]}))})});
  data=await r.json();
  if(!r.ok){console.error('Gemini',r.status);return send(r.status===429?429:502,{error:'Gemini request failed ('+r.status+'). Check the key and model.'})}}
 catch{return send(502,{error:'Could not reach Gemini'})}
 const reply=data.candidates?.[0]?.content?.parts?.map(p=>p.text||'').join('');
 reply?send(200,{reply}):send(502,{error:'Gemini returned no text (it may have been blocked).'});
}).listen(PORT,()=>console.log('Listening on '+PORT));
