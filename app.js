const $=s=>document.querySelector(s),{MODULES,MODES}=MS;
const el=(t,text,c)=>{const e=document.createElement(t);if(text)e.textContent=text;if(c)e.className=c;return e};
const btn=(text,fn,c)=>{const b=el('button',text,c);b.type='button';b.onclick=fn;return b};
let S={chats:[],current:null,mode:'standard',endpoint:'',smoke:true,beast:40,dark:0},busy=null,error='';
try{Object.assign(S,JSON.parse(localStorage.getItem('ms'))||{})}catch{}
S.endpoint||='https://mens-standard.acouvex-ai.workers.dev/api/chat';
const save=()=>{try{localStorage.setItem('ms',JSON.stringify(S))}catch{error='Browser storage is full or blocked. History is not being saved.'}};
const chat=()=>S.chats.find(c=>c.id===S.current)||fresh();
function fresh(module='general'){let c=S.chats.find(c=>!c.messages.length);if(!c){c={id:Date.now()+'',title:'New conversation',messages:[]};S.chats.unshift(c)}c.module=module;S.current=c.id;return c}
// Shows **bold**, *italic*, bullets and headings from AI replies. Text nodes only, never innerHTML.
function rich(d,text){d.append(...text.replace(/^[ \t]*[*-][ \t]+/gm,'• ').replace(/^#{1,6}[ \t]+(.+)$/gm,'**$1**').split(/(\*\*[^*\n]+\*\*|\*[^*\s](?:[^*\n]*[^*\s])?\*)/).map(p=>/^\*\*.+\*\*$/.test(p)?el('b',p.slice(2,-2)):/^\*.+\*$/.test(p)?el('em',p.slice(1,-1)):p))}
function render(){
 const c=chat();save();
 $('#title').textContent=MODULES[c.module][0];
 $('#status').textContent=S.endpoint?'Backend configured':'AI not connected';
 $('#mods').replaceChildren(...Object.entries(MODULES).map(([k,m])=>{const b=btn(m[0],()=>{c.module=k;$('#side').classList.remove('open');render()},k===c.module?'on':'');b.append(el('small',m[1]));return b}));
 $('#modes').replaceChildren(...Object.keys(MODES).map(k=>btn(k[0].toUpperCase()+k.slice(1),()=>{S.mode=k;render()},k===S.mode?'on':'')));
 $('#history').replaceChildren(...S.chats.map(h=>{const r=el('div','','row');r.append(btn(h.title,()=>{S.current=h.id;error='';$('#side').classList.remove('open');render()},h===c?'on':''),
  btn('✎',()=>{const t=prompt('Rename conversation',h.title);if(t?.trim()){h.title=t.trim().slice(0,60);render()}}),
  btn('✕',()=>{if(confirm('Delete this conversation?')){S.chats=S.chats.filter(x=>x!==h);render()}}));return r}));
 const log=$('#log');log.replaceChildren();
 if(!c.messages.length){const h=el('div','','hero');h.append(el('h1',"Men's Standard"),el('b','The Beast is listening.'),el('p','You are here to think, confront reality and make better decisions. No family privilege. No empty loyalty. No manipulation. No excuses. You will not receive automatic agreement. You will receive honest analysis.'),
  el('p','Not a crisis service. If you are in danger, phone 112, or SADAG on 0800 567 567. Your messages are processed by Google Gemini.'),
  ...['Someone is exploiting my loyalty.','I am struggling financially.','I am being disrespected in my relationship.','I need to rebuild my life.','I am facing a difficult family situation.','I need to make a serious decision.'].map(t=>btn(t,()=>{$('#input').value=t;$('#input').focus()})));log.append(h)}
 for(const m of c.messages.slice(-100)){const d=el('div','','msg '+m.role);m.role==='model'?rich(d,m.text):d.append(m.text);d.append(el('small',new Date(m.at).toLocaleString()),btn('Copy',e=>navigator.clipboard.writeText(m.text).then(()=>e.target.textContent='Copied',()=>e.target.textContent='Copy failed')));log.append(d)}
 if(busy===c.id)log.append(el('div','The Beast is thinking…','msg'));
 else{if(error)log.append(el('div',error,'msg'));if(c.messages.at(-1)?.role==='user')log.append(btn('Retry',()=>ask(c)))}
 log.scrollTop=c.messages.length?log.scrollHeight:0;
}
async function ask(c){
 if(busy)return;error='';
 if(!S.endpoint){error='No AI backend is set. Open Settings and add your backend URL. See README.md.';return render()}
 busy=c.id;render();
 try{
  const messages=c.messages.slice(-30).map(({role,text})=>({role,text}));
  while(messages[0]?.role!=='user')messages.shift();
  const r=await fetch(S.endpoint,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({module:c.module,mode:S.mode,messages}),signal:AbortSignal.timeout(60000)});
  const d=await r.json().catch(()=>({}));
  if(!r.ok)throw Error(r.status===429?'Rate limit reached. Wait a minute, then retry.':d.error||'Server error '+r.status);
  if(!d.reply?.trim())throw Error('The AI returned an empty response. Retry.');
  c.messages.push({role:'model',text:d.reply,at:Date.now()});
 }catch(e){error=e.name==='TimeoutError'?'The request timed out. Retry.':e instanceof TypeError?'Network failure. Check your connection and backend URL.':e.message}
 busy=null;render();
}
const input=$('#input'),grow=()=>{input.style.height='auto';input.style.height=input.scrollHeight+'px'};
input.oninput=grow;
input.onkeydown=e=>{if(e.key==='Enter'&&!e.shiftKey&&!e.isComposing){e.preventDefault();$('#form').requestSubmit()}};
$('#form').onsubmit=e=>{e.preventDefault();const text=input.value.trim(),c=chat();if(!text||busy)return;if(!c.messages.length)c.title=text.slice(0,40);c.messages.push({role:'user',text,at:Date.now()});input.value='';grow();ask(c)};
$('#new').onclick=()=>{fresh(chat().module);error='';$('#side').classList.remove('open');render()};
$('#menu').onclick=()=>$('#side').classList.toggle('open');
$('#log').onclick=()=>$('#side').classList.remove('open');
function look(){$('#bg').classList.toggle('still',!S.smoke);document.querySelectorAll('#bg i').forEach(i=>i.hidden=!S.smoke);document.body.style.setProperty('--beast',S.beast/100);document.body.style.setProperty('--dark',S.dark/100)}
for(const k of['endpoint','smoke','beast','dark']){const i=$('#'+k),p=i.type==='checkbox'?'checked':'value';i[p]=S[k];i.oninput=()=>{
 if(k==='endpoint'){const v=i.value.trim();if(v&&!/^(https:\/\/|http:\/\/localhost[:/])/.test(v))return;S[k]=v}else S[k]=i[p];look();render()}}
$('#gear').onclick=()=>$('#settings').showModal();$('#close').onclick=()=>$('#settings').close();
$('#clear').onclick=()=>{if(confirm('Clear all messages in this conversation?')){chat().messages=[];error='';$('#settings').close();render()}};
$('#code').append(...['Blood does not guarantee unlimited access.','Family titles do not cancel accountability.','Loyalty does not require accepting abuse.','Money does not create entitlement.','Respect must be mutual.','Boundaries must have consequences.','Repeated exploitation can justify ending contact.','Reconciliation requires meaningful behavioural change.','No person receives permanent immunity.','The same rules apply to you.'].map(t=>el('li',t)));
look();render();
if('serviceWorker'in navigator)navigator.serviceWorker.register('sw.js');
