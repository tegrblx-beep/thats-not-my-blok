const E=(t,a,...c)=>{const e=document.createElement(t);for(const k in a||{}){const v=a[k];if(v==null||v===false)continue;if(k=='class')e.className=v;else if(k.startsWith('on')||k=='value')e[k]=v;else if(k=='checked')e.checked=true;else e.setAttribute(k,v===true?'':v)}c.flat(9).forEach(x=>x!=null&&x!==false&&e.append(x.nodeType?x:document.createTextNode(x)));return e};
const $=s=>document.querySelector(s),root=$('#app');
let db,ME=null,HOST=false,tab='Gate',sub='main',REPLY=null,seen={};
const DEF=()=>({gate:{lives:3,n:0,draft:{},round:null,chans:[]},info:{lists:[{t:'Bloks',rows:[]}],items:[{n:'',a:''},{n:'',a:''},{n:'',a:''}],upg:[]},shop:{cur:[],secs:[]},index:{secs:[]},folders:{floors:[]},badges:{list:[]}});
let S=DEF(),IM={},BG={},PRE=[],MSG=[],CALLS=[],VOTES=[],ACC={};
const toast=t=>{let c=$('#toasts');if(!c){c=E('div',{id:'toasts'});document.body.append(c)}const d=E('div',{class:'toast'},t);c.append(d);setTimeout(()=>d.remove(),4500)};
let EDITON=true;try{EDITON=localStorage.getItem('tnmb_edit')!=='0'}catch(e){}
const ED=()=>HOST&&(tab=='Gate'||EDITON);
const etog=E('button',{id:'edtog',onclick:()=>{EDITON=!EDITON;try{localStorage.setItem('tnmb_edit',EDITON?'1':'0')}catch(e){}draw()}});document.body.append(etog);
const updTog=()=>{etog.style.display=ME&&HOST&&tab!='Gate'?'block':'none';etog.textContent=EDITON?'✏️ Editing: ON':'🔒 Editing: OFF'};
let SET={snd:true,pop:true,bdg:true,theme:'auto'},GOK=false,QS={index:'',shop:''},SEEN={},INIT=Date.now(),MSGLOADED=false,AC=null;
try{Object.assign(SET,JSON.parse(localStorage.getItem('tnmb_set')));SEEN=JSON.parse(localStorage.getItem('tnmb_seen'))||{};const i0=localStorage.getItem('tnmb_init');if(i0)INIT=+i0;else localStorage.setItem('tnmb_init',INIT)}catch(e){}
const applyTheme=()=>{const t=SET.theme;if(t=='light'||t=='dark')document.documentElement.dataset.theme=t;else delete document.documentElement.dataset.theme};
applyTheme();
const gAlert=t=>{beep();if(SET.pop)toast(t)};
const hit=(q,...t)=>!q||t.some(x=>String(x||'').replace(/<[^>]*>/g,' ').toLowerCase().includes(q.toLowerCase()));
const searchBox=k=>E('input',{class:'srch',type:'search',placeholder:'🔍 Search…','data-k':'q'+k,value:QS[k],oninput:e=>{QS[k]=e.target.value;draw()}});
async function backup(){const out={s:S,img:{...IM},pre:PRE.map(p=>({k:p.k,v:p.v}))},a=E('a',{href:URL.createObjectURL(new Blob([JSON.stringify(out)],{type:'application/json'})),download:'blok-backup-'+new Date().toISOString().slice(0,10)+'.json'});document.body.append(a);a.click();a.remove()}
function restore(){const f=E('input',{type:'file',accept:'.json',style:'display:none',onchange:async e=>{try{const j=JSON.parse(await e.target.files[0].text());if(!confirm('Replace the current game data with this backup?'))return;for(const k of Object.keys(j.s||{}))if(DEF()[k]){S[k]=j.s[k];await db.doc('s/'+k).set(S[k])}for(const id of Object.keys(j.img||{}))await db.doc('img/'+id).set({d:j.img[id]});for(const p of j.pre||[])if(!PRE.some(x=>x.k==p.k&&x.v==p.v))await db.collection('pre').doc().set(p);toast('Backup restored');draw()}catch(er){toast('Restore failed: '+(er.code||er.message))}f.remove()}});document.body.append(f);f.click()}
const saveSet=()=>{try{localStorage.setItem('tnmb_set',JSON.stringify(SET));localStorage.setItem('tnmb_seen',JSON.stringify(SEEN))}catch(e){}};
const beep=()=>{if(!SET.snd)return;try{AC=AC||new AudioContext();AC.resume();const o=AC.createOscillator(),g=AC.createGain();o.connect(g);g.connect(AC.destination);o.frequency.value=880;g.gain.setValueAtTime(.15,AC.currentTime);g.gain.exponentialRampToValueAtTime(.001,AC.currentTime+.25);o.start();o.stop(AC.currentTime+.26)}catch(e){}};
document.addEventListener('pointerdown',()=>{try{AC=AC||new AudioContext();AC.resume()}catch(e){}},{once:true});
const unread=ch=>ME?MSG.filter(m=>m.ch==ch&&m.by!=ME.name&&m.t>(SEEN[ch]||INIT)).length:0;
const curCh=()=>tab=='Discussion'?'disc':tab=='Gate'&&sub!='main'?sub:null;
const markRead=()=>{const ch=curCh();if(!ch||document.visibilityState!='visible')return;const t=Math.max(0,...MSG.filter(m=>m.ch==ch).map(m=>m.t));if(t>(SEEN[ch]||0)){SEEN[ch]=t;saveSet()}};
const gateUn=()=>chans().filter(c=>c.id!='main').reduce((a,c)=>a+unread(c.id),0);
const bd=n=>SET.bdg&&n?E('span',{class:'bd'},n):null;
function notify(m){if(!HOST&&m.ch=='disc'&&LK().Discussion)return;const mn=mentioned(m);if(!mn&&m.ch==curCh()&&document.visibilityState=='visible'&&document.hasFocus())return;const lb=m.ch=='disc'?'Discussion':(chans().find(c=>c.id==m.ch)||{}).label||'chat',tx=(mn?'📣 ':'💬 ')+(m.nm||m.by)+(mn?' mentioned you':'')+' ('+lb+'): '+String(m.text).slice(0,80);
 beep();if(SET.pop){toast(tx);try{if(document.hidden&&window.Notification&&Notification.permission=='granted')new Notification('THATS NOT MY BLOK',{body:tx})}catch(e){}}}
function settings(){const o=E('div',{class:'ov',onclick:e=>{if(e.target==o)o.remove()}}),row=(k,t)=>E('label',{class:'row'},E('input',{type:'checkbox',checked:SET[k],onchange:e=>{SET[k]=e.target.checked;saveSet();if(k=='pop'&&SET.pop&&window.Notification&&Notification.permission=='default')Notification.requestPermission();draw()}}),t);
 o.append(E('div',{class:'box'},E('h3',{},'Settings'),row('snd','🔔 Message sound'),row('pop','💬 Message pop-up notifications'),row('bdg','🔴 Unread number badges'),E('label',{class:'row'},'🎨 Theme ',E('select',{onchange:e=>{SET.theme=e.target.value;saveSet();applyTheme()}},['auto','dark','light'].map(x=>E('option',{value:x,selected:SET.theme==x},x)))),HOST&&E('div',{class:'row'},B('⬇ Backup game',backup),B('⬆ Restore backup',restore)),E('div',{class:'row'},B('Test sound',()=>{const x=SET.snd;SET.snd=true;beep();SET.snd=x}),B('Close',()=>o.remove()))));document.body.append(o)}
function changePic(){const f=E('input',{type:'file',accept:'image/*',style:'display:none',onchange:async e=>{try{const x=e.target.files[0];if(!x)return;const d=await shrink(x,128,.8);await db.doc('v/av~'+ME.name.toLowerCase()).set({d});toast('Profile picture updated')}catch(er){toast('Could not change picture: '+(er.code||er.message))}f.remove()}});document.body.append(f);f.click()}
const sv=k=>db.doc('s/'+k).set(S[k]).catch(e=>toast('Could not save: '+(e.code||e.message)));
const M=(k,f)=>{f(S[k]);sv(k);draw()};
const col=n=>'hsl('+([...n].reduce((a,c)=>a+c.charCodeAt(0)*7,0)%360)+',45%,40%)';
const hash=async s=>[...new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(s)))].map(b=>b.toString(16).padStart(2,'0')).join('');
async function shrink(file,max,q){const b=await createImageBitmap(file),s=Math.min(1,max/Math.max(b.width,b.height)),c=document.createElement('canvas');c.width=b.width*s;c.height=b.height*s;c.getContext('2d').drawImage(b,0,0,c.width,c.height);return file.type=='image/jpeg'?c.toDataURL('image/jpeg',q):c.toDataURL('image/webp',q)}
async function up(f){let d=await shrink(f,900,.88);if(d.length>900000)d=await shrink(f,600,.75);if(d.length>900000)d=await shrink(f,420,.7);const id='i'+Date.now().toString(36)+Math.random().toString(36).slice(2,5);IM[id]=d;await db.doc('img/'+id).set({d});return id}
const I=(v,f,ph,k,o)=>ED()?E('input',{value:v??'',placeholder:ph,'data-k':k,onchange:e=>f(e.target.value),...o}):E('span',{class:o&&o.class},v||'');
const grow=e=>{const t=e.target;t.style.height='auto';t.style.height=Math.max(80,t.scrollHeight)+'px'};
const T=(v,f,ph,k)=>{if(!ED())return E('div',{class:'pre'},v||'');const t=E('textarea',{value:v??'',placeholder:ph,'data-k':k,onchange:e=>f(e.target.value),oninput:grow});setTimeout(()=>grow({target:t}));return t};
const B=(t,f,c)=>E('button',{class:c,onclick:f},t),HB=(t,f,c)=>ED()?B(t,f,c):null,HR=(t,f,c)=>HOST?B(t,f,c):null,X=f=>HB('✕',f,'x');
const img=(id,c='')=>IM[id]?E('img',{class:'im '+c,src:IM[id],'data-id':id,style:BG[id]?'--ibg:'+BG[id]:null}):E('div',{class:'im ph '+c,title:'Tap to add an image'},ED()?'+':'');
const imgEd=(id,set)=>E('span',{class:'ie',onclick:()=>{if(ED()&&!id)pick(set)}},img(id),ED()&&id&&E('button',{title:'Change image',onclick:()=>pick(set)},'🖼'));
const CK=(v,f)=>E('input',{type:'checkbox',checked:v,disabled:!ED(),onchange:e=>f(e.target.checked)});
function pick(cb){const o=E('div',{class:'ov',onclick:e=>{if(e.target==o)o.remove()}}),f=E('input',{type:'file',accept:'image/*',hidden:true,onchange:async e=>{const x=e.target.files[0];if(x){try{const id=await up(x);o.remove();cb(id)}catch(err){toast('Upload failed: '+(err.code||err.message))}}}});
 o.append(E('div',{class:'box'},E('h3',{},'Pick image (previous ones are saved)'),B('Upload new',()=>f.click(),'pri'),f,E('div',{class:'grid'},Object.keys(IM).map(id=>E('div',{style:'position:relative'},E('img',{class:'im big',src:IM[id],onclick:()=>{o.remove();cb(id)}}),E('button',{class:'x',style:'position:absolute;top:0;right:0',onclick:e=>{e.stopPropagation();if(confirm('Delete this saved image?')){delete IM[id];db.doc('img/'+id).delete();o.remove();pick(cb)}}},'✕')))),B('Close',()=>o.remove())));document.body.append(o)}
const preSel=(k,cb)=>HOST&&PRE.some(p=>p.k==k)?B('Presets…',()=>presets(k,cb)):null;
function presets(k,cb){const o=E('div',{class:'ov',onclick:e=>{if(e.target==o)o.remove()}});o.append(E('div',{class:'box'},E('h3',{},'Presets (tap to use, ✕ to remove)'),PRE.filter(p=>p.k==k).map(p=>E('div',{class:'row'},E('button',{onclick:()=>{o.remove();cb(p.v)}},p.v.replace(/\n/g,' / ').slice(0,50)),B('✕',()=>{db.doc('pre/'+p.id).delete();PRE=PRE.filter(x=>x.id!=p.id);o.remove();presets(k,cb)},'x'))),B('Close',()=>o.remove())));document.body.append(o)}

/* ---------- auth ---------- */
function authView(){let u,p;const go=async reg=>{const n=u.value.trim(),h=await hash(p.value);if(!n||!p.value)return toast('Fill both fields');if(n.toLowerCase()==HOSTN){if(reg)return toast('That name is reserved');try{await firebase.auth().signInWithEmailAndPassword(HOSTN+'@blok.game',p.value)}catch(e){return toast('Wrong name or password')}return login(HOSTN)}
 const r=await db.doc('acc/'+n.toLowerCase()).get();
 if(reg){if(r.exists)return toast('Name taken');await db.doc('acc/'+n.toLowerCase()).set({n,h,av:''})}else if(!r.exists||r.data().h!==h)return toast('Wrong name or password');
 try{localStorage.setItem('tnmb',JSON.stringify({u:n.toLowerCase(),h}))}catch(e){}login(n)};
 u=E('input',{placeholder:'Username'});p=E('input',{type:'password',placeholder:'Password',onkeydown:e=>{if(e.key=='Enter')go(false)}});
 return E('div',{class:'card','data-auth':1},E('h1',{},'THATS NOT MY BLOK'),E('p',{class:'mu'},'Log in, or create an account to join the game'),E('div',{class:'row'},u),E('div',{class:'row'},p),E('div',{class:'row'},B('Log in',()=>go(false),'pri'),B('Create account',()=>go(true))))}
function login(n){ME={name:n};beat();HOST=n.toLowerCase()=='tegbestyay';draw()}

/* ---------- chat ---------- */
const react=(m,e)=>{const rx=structuredClone(m.rx||{}),a=rx[e]||[],i=a.indexOf(ME.name);i<0?a.push(ME.name):a.splice(i,1);a.length?rx[e]=a:delete rx[e];db.doc('msg/'+m.id).update({rx})};
const EMO=['👍','❤️','😂','😮','😢','🔥','🎉','👀','💀','😭','🙏','😡','👎','✅','❌','🤔','😎','🥶','😱','🫡'];
function emojiPick(cb){const o=E('div',{class:'ov',onclick:e=>{if(e.target==o)o.remove()}});o.append(E('div',{class:'box'},E('div',{class:'grid'},EMO.map(e=>E('button',{class:'em',onclick:()=>{o.remove();cb(e)}},e)))));document.body.append(o)}
const avOf=n=>{const x=VOTES.find(v=>v.id=='av~'+n.toLowerCase());return(x&&x.d)||(ACC[n.toLowerCase()]||{}).av||''};
const online=()=>[...new Set(VOTES.filter(v=>v.id.startsWith('pres~')&&Date.now()-v.t<75000).map(v=>v.n))];
const beat=()=>{if(ME&&db)db.doc('v/pres~'+ME.name.toLowerCase()).set({t:Date.now(),n:ME.name}).catch(()=>{})};
setInterval(()=>{beat();if(ME)draw()},30000);
const mentioned=m=>!!ME&&(String(m.text).match(/@[\w.-]+/g)||[]).some(x=>x.slice(1).toLowerCase()==ME.name.toLowerCase());
const rich=t=>String(t).split(/(@[\w.-]+)/g).map(p=>/^@[\w.-]+$/.test(p)?E('span',{class:'mn'+(ME&&p.slice(1).toLowerCase()==ME.name.toLowerCase()?' me':'')},p):p);
function msgEl(m,prev){if(m.it)return E('div',{class:'ital'},m.text,HOST&&B('✕',()=>db.doc('msg/'+m.id).delete(),'x'));
 const grp=prev&&!prev.it&&prev.by==m.by&&(prev.nm||'')==(m.nm||'')&&m.t-prev.t<300000&&!m.re,pic=m.av?img(m.av,'av'):avOf(m.by)?E('img',{class:'av',src:avOf(m.by)}):E('div',{class:'av',style:'background:'+col(m.by)},m.by[0].toUpperCase()),
 rx=m.rx||{},mine=m.by==ME.name;
 return E('div',{class:'msg'+(grp?' grp':'')+(mentioned(m)?' ment':'')},grp?E('div',{class:'av sp'}):pic,
  E('div',{class:'mb'},!grp&&E('div',{},E('b',{},m.nm||m.by),' ',E('small',{},new Date(m.t).toLocaleTimeString([],{hour:'2-digit',minute:'2-digit'}))),m.re&&E('div',{class:'re'},'↪ '+m.re),
   E('div',{class:'tx'},rich(m.text),m.ed&&E('small',{class:'mu'},' (edited)')),
   Object.keys(rx).length?E('div',{class:'rxs'},Object.keys(rx).map(e=>E('button',{class:'rxb'+(rx[e].includes(ME.name)?' mine':''),title:rx[e].join(', '),onclick:()=>react(m,e)},e+' '+rx[e].length))):null),
  E('div',{class:'tools'},['👍','❤️','😂'].map(e=>B(e,()=>react(m,e))),B('😀',()=>emojiPick(e=>react(m,e))),B('↪',()=>{REPLY={nm:m.nm||m.by,text:m.text};draw()}),
   mine&&B('✏️',()=>{const t=prompt('Edit message',m.text);if(t&&t.trim())db.doc('msg/'+m.id).update({text:t.trim(),ed:1})}),(mine||HOST)&&B('🗑',()=>db.doc('msg/'+m.id).delete())))}
function chatView(ch,o={}){const ms=MSG.filter(m=>m.ch==ch),list=E('div',{class:'list','data-ch':ch},ms.length?ms.map((m,i)=>msgEl(m,ms[i-1])):E('p',{class:'empty'},'No messages yet. Say something!')),on=online();
 const send=()=>{const i=$('#ci'),t=i.value.trim();if(!t||o.ended)return;const m={ch,t:Date.now(),text:t,by:ME.name};
  if(HOST&&o.type=='blok'){m.nm=o.label;m.av=o.img}else if(HOST&&o.type=='call')m.it=1;if(REPLY)m.re=REPLY.nm+': '+REPLY.text.slice(0,60);
  REPLY=null;i.value='';db.collection('msg').doc().set(m);draw()};
 return E('div',{},o.type=='disc'&&E('div',{class:'mu'},'🟢 Online ('+on.length+'): '+on.join(', ')+'   ·   type @name to mention someone'),list,REPLY&&E('div',{class:'re'},'Replying to '+REPLY.nm+': '+REPLY.text.slice(0,60)+' ',B('✕',()=>{REPLY=null;draw()},'x')),
  o.ended?E('p',{class:'mu'},'Call ended. This tab closes soon.'):E('div',{class:'row'},B('😀',()=>emojiPick(e=>{const i=$('#ci');i.value+=e;i.focus()})),E('input',{id:'ci','data-k':'ci'+ch,placeholder:'Message…  (@name to mention)',onkeydown:e=>{if(e.key=='Enter')send()}}),B('Send',send,'pri')))}

/* ---------- gate ---------- */
const chans=()=>[{id:'main',label:'Gate'},...S.gate.chans.map(c=>({id:c.id,label:c.label,type:'blok',img:c.img})),...CALLS.filter(c=>c.st=='on'||(c.st=='end'&&c.end>Date.now())).map(c=>({id:'c'+c.id,label:'Call '+c.num,type:'call',c,ended:c.st=='end'}))];
function startRound(){const d=S.gate.draft;M('gate',g=>{if(g.round)(g.history=g.history||[]).push(hist(g.round));g.n++;const nm=(d.nm||(d.req||'').split('\n')[0]||d.id||'Blok '+g.n).trim();g.round={n:g.n,img:d.img||'',id:d.id||'',req:d.req||'',nm,vote:false,closed:false};g.chans.push({id:'b'+g.n,label:nm,img:d.img||''})});
 [['nm',d.nm],['id',d.id],['req',d.req]].forEach(([k,v])=>v&&!PRE.some(p=>p.k==k&&p.v==v)&&db.collection('pre').doc().set({k,v}));sub='b'+S.gate.n;draw()}
const hist=r=>({n:r.n,nm:r.nm,id:r.id,im:r.img,in:VOTES.filter(v=>v.r==r.n&&v.c=='in').length,no:VOTES.filter(v=>v.r==r.n&&v.c=='no').length});
const ANN=G=>HOST&&E('div',{class:'card'},E('h3',{},'📢 Announcement (shows on every tab)'),E('div',{class:'row'},E('input',{value:G.banner||'',placeholder:'Type a message for everyone…','data-k':'ann',onchange:e=>M('gate',g=>g.banner=e.target.value)}),B('Clear',()=>M('gate',g=>g.banner=''))));
const HIST=G=>HOST&&(G.history||[]).length?E('div',{class:'card'},E('h3',{},'📜 Round history'),G.history.slice().reverse().map((h,ri)=>{const i=G.history.length-1-ri;return E('div',{class:'row'},img(h.im),E('div',{},E('b',{},'Round '+h.n+(h.nm?' · '+h.nm:'')),h.id&&E('div',{class:'mu'},h.id),E('div',{class:'mu'},'Let in '+h.in+' · Deny '+h.no)),X(()=>M('gate',g=>g.history.splice(i,1))))})):null;
const PROBS=G=>E('div',{class:'card'},E('h3',{},'⚠️ Problems'),(G.problems||[]).length?null:E('p',{class:'mu'},HOST?'No problems. Add one below.':'No problems right now.'),
 (G.problems||[]).map((p,i)=>E('div',{class:'row prob'+(p.f?' fixed':''),'data-dg':'gate:problems','data-di':i},HOST?E('input',{type:'checkbox',checked:p.f,title:'Mark fixed',onchange:e=>M('gate',g=>g.problems[i].f=e.target.checked)}):(p.f?'✅':'⚠️'),I(p.t,v=>M('gate',g=>g.problems[i].t=v),'Describe the problem…','pb'+i),X(()=>M('gate',g=>g.problems.splice(i,1))))),
 HB('+ Add problem',()=>M('gate',g=>{(g.problems=g.problems||[]).push({t:'',f:false})})));
function gateView(){const G=S.gate,r=G.round,d=G.draft,cs=chans(),cur=cs.find(c=>c.id==sub)||cs[0];
 const bar=E('div',{class:'tabs sub'},cs.map(c=>E('button',{class:c.id==cur.id?'on':'',onclick:()=>{sub=c.id;draw()}},c.label,c.id!='main'&&bd(unread(c.id)))));
 if(cur.id!='main'){const c=cur.c;return E('div',{},bar,E('div',{class:'row'},E('b',{},cur.label),cur.type=='call'&&!cur.ended&&(HOST||c.by==ME.name)&&B('📵 Hang up',()=>db.doc('calls/'+c.id).update({st:'end',end:Date.now()+60000}),'pri'),cur.type=='blok'&&HB('Remove tab',()=>M('gate',g=>g.chans=g.chans.filter(x=>x.id!=cur.id)),'x')),chatView(cur.id,cur))}
 const mine=VOTES.find(v=>v.id==ME.name.toLowerCase()&&r&&v.r==r.n),cnt=c=>VOTES.filter(v=>r&&v.r==r.n&&v.c==c).length;
 return E('div',{},bar,
  HOST&&E('div',{class:'card'},E('h3',{},'Next blok'),E('div',{class:'row'},img(d.img),B('Pick / upload image',()=>pick(id=>M('gate',g=>g.draft.img=id)))),
   E('div',{class:'row'},I(d.nm,v=>M('gate',g=>g.draft.nm=v),'Name (becomes the tab name)','dnm'),preSel('nm',v=>M('gate',g=>g.draft.nm=v))),
   E('div',{class:'row'},I(d.id,v=>M('gate',g=>g.draft.id=v),'ID: (Name) (Number)','did'),preSel('id',v=>M('gate',g=>g.draft.id=v))),
   T(d.req,v=>M('gate',g=>g.draft.req=v),'Entry Request:\n(Name)\n(Floor #, Room #)\n(Description)','dreq'),preSel('req',v=>M('gate',g=>g.draft.req=v)),E('div',{class:'row'},B('▶ Start round',startRound,'pri'),B('Clear draft',()=>M('gate',g=>g.draft={})))),
  r?E('div',{class:'card'},E('h3',{},'Round '+r.n),r.img&&img(r.img,'huge'),r.id&&E('div',{class:'id'},r.id),r.req&&E('div',{class:'pre'},r.req),
   E('div',{class:'row'},E('b',{},r.vote?'🟢 Voting open':'🔴 Voting closed'),HOST&&B(r.vote?'Close voting':'Open voting',()=>M('gate',g=>{g.round.vote=!g.round.vote;g.round.closed=!g.round.vote}),'pri'),HB('End round',()=>M('gate',g=>{if(g.round)(g.history=g.history||[]).push(hist(g.round));g.round=null}),'x')),
   r.vote&&E('div',{class:'row'},B('✅ Let in',()=>db.doc('v/'+ME.name.toLowerCase()).set({r:r.n,c:'in'}),mine&&mine.c=='in'?'pri':''),B('🚫 Deny',()=>db.doc('v/'+ME.name.toLowerCase()).set({r:r.n,c:'no'}),mine&&mine.c=='no'?'pri':'')),
   (HOST||r.closed)&&E('div',{},'Votes → Let in: '+cnt('in')+' · Deny: '+cnt('no'))):E('p',{class:'empty'},'No round yet.'),
  ANN(G),PROBS(G),HIST(G),E('div',{class:'card'},E('h3',{},'📞 Phone'),E('div',{class:'row'},E('input',{id:'num','data-k':'num',placeholder:'Phone number'}),B('Call',()=>{const n=$('#num').value.trim();if(!n)return;db.collection('calls').doc().set({num:n,by:ME.name,st:'ring',t:Date.now()});toast('Calling '+n+'…');$('#num').value=''}))))}

/* ---------- info / shop / index / folders ---------- */
function infoView(){const s=S.info,num=v=>/^-?\d+$/.test(String(v).trim()),step=(i,d)=>M('info',s=>s.items[i].a=String((+s.items[i].a)+d));
 return E('div',{},
  s.lists.map((L,li)=>E('section',{'data-dg':'info:lists','data-di':li},E('div',{class:'sech'},I(L.t,v=>M('info',s=>s.lists[li].t=v),'List title','lt'+li,{class:'secname'}),E('span',{class:'cnt'},L.rows.filter(r=>r.c).length+' / '+L.rows.length+' checked'),HB('Delete list',()=>M('info',s=>s.lists.splice(li,1)),'x')),
   E('div',{class:'chips'},L.rows.map((r,i)=>E('div',{class:'chip'+(r.c?' done':''),'data-dg':'info:lists.'+li+'.rows','data-di':i,'data-h':1},imgEd(r.im,id=>M('info',s=>s.lists[li].rows[i].im=id)),E('div',{class:'cn'},I(r.n,v=>M('info',s=>s.lists[li].rows[i].n=v),'Name','ln'+li+'_'+i,{class:'cname'})),
     E('label',{class:'cb',title:'Checked off'},E('input',{type:'checkbox',checked:r.c,disabled:!HOST,onchange:e=>M('info',s=>s.lists[li].rows[i].c=e.target.checked)})),X(()=>M('info',s=>s.lists[li].rows.splice(i,1))))),
    ED()?E('button',{class:'chip add',onclick:()=>pick(id=>M('info',s=>s.lists[li].rows.push({im:id,n:'',c:false})))},'+ Add blok'):null))),
  HB('+ Add another list',()=>M('info',s=>s.lists.push({t:'New list',rows:[]}))),
  E('section',{},E('div',{class:'sech'},E('span',{class:'secname'},'🎒 Items'),E('span',{class:'cnt'},s.items.filter(x=>x.n||x.a).length+' used')),
   E('div',{class:'inv'},s.items.map((it,i)=>(ED()||it.n||it.a)&&E('div',{class:'slot','data-dg':'info:items','data-di':i,'data-h':1},I(it.n,v=>M('info',s=>s.items[i].n=v),'Item name','in'+i,{class:'iname'}),
     E('div',{class:'amt2'},HOST&&num(it.a)&&B('−',()=>step(i,-1)),I(it.a,v=>M('info',s=>s.items[i].a=v),'Amount','ia'+i,{class:'amtin'}),HOST&&num(it.a)&&B('+',()=>step(i,1))),X(()=>M('info',s=>s.items.splice(i,1)))))),HB('+ Add item slot',()=>M('info',s=>s.items.push({n:'',a:''})))),
  E('section',{},E('div',{class:'sech'},E('span',{class:'secname'},'⬆️ Upgrades'),E('span',{class:'cnt'},s.upg.filter(Boolean).length+' upgrades')),
   s.upg.map((u,i)=>(ED()||u)&&E('div',{class:'upg','data-dg':'info:upg','data-di':i},I(u,v=>M('info',s=>s.upg[i]=v),'Upgrade','up'+i,{class:'uname'}),X(()=>M('info',s=>s.upg.splice(i,1))))),HB('+ Add upgrade',()=>M('info',s=>s.upg.push('')))))}
const qOf=it=>it.q??(it.b?1:0),bump=(si,i,d)=>M('shop',s=>{const t=s.secs[si].items[i],c=Math.max(0,qOf(t)+d);t.q=c;t.b=c>0});
const OKT=new Set(['B','STRONG','I','EM','U','S','STRIKE','UL','OL','LI','BR','DIV','P','SPAN','H3','H4','FONT','MARK']);
const STY=/^\s*(color|background-color|font-weight|font-style|text-decoration|text-decoration-line)\s*:\s*[#\w\s(),.%-]+$/i;
function clean(h){const t=document.createElement('template');t.innerHTML=h;const w=n=>{[...n.childNodes].forEach(c=>{if(c.nodeType==3)return;if(c.nodeType!=1){c.remove();return}w(c);if(!OKT.has(c.tagName)){c.replaceWith(...c.childNodes);return}
 [...c.attributes].forEach(a=>{if(a.name=='style'){const v=a.value.split(';').filter(d=>STY.test(d)&&!/url|expression/i.test(d)).join(';');v?c.setAttribute('style',v):c.removeAttribute('style')}else if(!(a.name=='color'&&c.tagName=='FONT'&&/^#?\w+$/.test(a.value)))c.removeAttribute(a.name)})})};w(t.content);return t.innerHTML}
const RT=(v,f,k)=>{if(!ED()){const d=E('div',{class:'rt'});d.innerHTML=clean(v||'');return d}
 const ed=E('div',{class:'rt ed',contenteditable:'true','data-k':k,'data-ph':'Description…',onblur:()=>{const h=clean(ed.innerHTML);if(h!==clean(v||''))f(h)}});ed.innerHTML=clean(v||'');
 const cm=(l,c,a,t)=>E('button',{type:'button',title:t,onmousedown:e=>e.preventDefault(),onclick:()=>{ed.focus();try{document.execCommand('styleWithCSS',false,true);document.execCommand(c,false,a)}catch(e){}}},l),
 sw=(c,t)=>cm(E('span',{class:'cd',style:'background:'+c}),'foreColor',c,t);
 return E('div',{class:'rtw'},E('div',{class:'rtb'},cm(E('b',{},'B'),'bold',null,'Bold'),cm(E('i',{},'I'),'italic',null,'Italic'),cm(E('u',{},'U'),'underline',null,'Underline'),cm(E('s',{},'S'),'strikeThrough',null,'Strikethrough'),cm('• List','insertUnorderedList',null,'Bullet list'),
  sw('#e0b341','Gold'),sw('#ff5555','Red'),sw('#4cd964','Green'),sw('#5aa9ff','Blue'),cm('🖍','hiliteColor','#e0b34166','Highlight'),cm('✖','removeFormat',null,'Clear formatting')),ed)};
function shopView(){const s=S.shop;return E('div',{},searchBox('shop'),
 !s.cur.length&&!s.secs.length&&E('p',{class:'empty'},ED()?'Nothing here yet. Add a currency or a shop section below.':'The shop is empty.'),
 E('div',{class:'wallet'},s.cur.map((c,i)=>E('div',{class:'coin','data-dg':'shop:cur','data-di':i,'data-h':1},ED()?I(c.s,v=>M('shop',s=>s.cur[i].s=v),'Sym','cs'+i,{style:'width:60px'}):E('span',{class:'sym'},c.s),E('b',{class:'amt'},c.a),
  ED()&&E('input',{type:'number',placeholder:'amount',id:'cd'+i,'data-k':'cd'+i,style:'width:90px'}),HB('Add',()=>{const n=+$('#cd'+i).value||0;M('shop',s=>s.cur[i].a+=n)}),HB('Remove',()=>{const n=+$('#cd'+i).value||0;M('shop',s=>s.cur[i].a-=n)}),X(()=>M('shop',s=>s.cur.splice(i,1))))),HB('+ Currency',()=>M('shop',s=>s.cur.push({s:'🪙',a:0})))),
 s.secs.map((sc,si)=>(!QS.shop||sc.items.some(it=>hit(QS.shop,it.n,it.d,it.c)))&&E('section',{'data-dg':'shop:secs','data-di':si},E('div',{class:'sech'},I(sc.t,v=>M('shop',s=>s.secs[si].t=v),'Section name','st'+si,{class:'secname'}),E('span',{class:'cnt'},sc.items.length+(sc.items.length==1?' item':' items')),HB('Delete section',()=>M('shop',s=>s.secs.splice(si,1)),'x')),
  E('div',{class:'shgrid'},sc.items.map((it,i)=>hit(QS.shop,it.n,it.d,it.c)&&E('div',{class:'item'+(qOf(it)?' bought':''),'data-dg':'shop:secs.'+si+'.items','data-di':i,'data-h':1},
   E('div',{class:'ih'},I(it.n,v=>M('shop',s=>s.secs[si].items[i].n=v),'Item name','sn'+si+'_'+i,{class:'iname'}),I(it.c,v=>M('shop',s=>s.secs[si].items[i].c=v),'Cost','sc'+si+'_'+i,{class:'price'})),
   RT(it.d,v=>M('shop',s=>s.secs[si].items[i].d=v),'sd'+si+'_'+i),
   E('div',{class:'if'},E('div',{class:'qty'},HOST&&B('−',()=>bump(si,i,-1)),E('span',{class:qOf(it)?'sold':'mu'},qOf(it)?'✓ Bought ×'+qOf(it):'Not bought yet'),HOST&&B('+',()=>bump(si,i,1))),X(()=>M('shop',s=>s.secs[si].items.splice(i,1))))))),
  HB('+ Add item',()=>M('shop',s=>s.secs[si].items.push({n:'',d:'',c:'',b:false}))))),HB('+ Add section',()=>M('shop',s=>s.secs.push({t:'Section',items:[]}))))}
function indexView(){const s=S.index;return E('div',{},searchBox('index'),!s.secs.length&&E('p',{class:'empty'},ED()?'The index is empty. Add a section below.':'The index is empty.'),
 s.secs.map((sc,si)=>(!QS.index||sc.items.some(it=>hit(QS.index,it.n,it.d)))&&E('section',{'data-dg':'index:secs','data-di':si},E('div',{class:'sech'},I(sc.t,v=>M('index',s=>s.secs[si].t=v),'Section name','xt'+si,{class:'secname'}),E('span',{class:'cnt'},sc.items.length+(sc.items.length==1?' entry':' entries')),HB('Delete section',()=>M('index',s=>s.secs.splice(si,1)),'x')),
  sc.items.map((it,i)=>hit(QS.index,it.n,it.d)&&E('div',{class:'entry','data-dg':'index:secs.'+si+'.items','data-di':i},E('div',{class:'eh'},I(it.n,v=>M('index',s=>s.secs[si].items[i].n=v),'Entry name','xn'+si+'_'+i,{class:'ename'}),X(()=>M('index',s=>s.secs[si].items.splice(i,1)))),RT(it.d,v=>M('index',s=>s.secs[si].items[i].d=v),'xd'+si+'_'+i))),
  HB('+ Add entry',()=>M('index',s=>s.secs[si].items.push({n:'',d:''}))))),HB('+ Add section',()=>M('index',s=>s.secs.push({t:'Section',items:[]}))))}
function badgesView(){const s=S.badges,list=s.list||[],got=list.filter(b=>b.e).length;
 return E('div',{},E('div',{class:'sech'},E('span',{class:'secname'},'🏅 Badges'),E('span',{class:'cnt'},got+' / '+list.length+' earned')),
  !list.length&&E('p',{class:'empty'},ED()?'No badges yet. Add one below.':'No badges yet.'),
  E('div',{class:'bgrid'},list.map((b,i)=>E('div',{class:'badge'+(b.e?' got':''),'data-dg':'badges:list','data-di':i,'data-h':1},
   E('div',{class:'bicon'},b.im||ED()?imgEd(b.im,id=>M('badges',s=>s.list[i].im=id)):E('span',{class:'emo'},b.ic||'🏅'),ED()&&!b.im&&I(b.ic,v=>M('badges',s=>s.list[i].ic=v),'🏅','bi'+i,{class:'emoin'})),
   I(b.n,v=>M('badges',s=>s.list[i].n=v),'Badge name','bn'+i,{class:'iname'}),
   RT(b.d,v=>M('badges',s=>s.list[i].d=v),'bd'+i),
   E('div',{class:'if'},HOST?E('label',{class:'chk'},E('input',{type:'checkbox',checked:b.e,onchange:e=>M('badges',s=>s.list[i].e=e.target.checked)}),' Earned'):(b.e?E('span',{class:'sold'},'✓ Earned'):E('span',{class:'mu'},'🔒 Locked')),X(()=>M('badges',s=>s.list.splice(i,1))))))),
  HB('+ Add badge',()=>M('badges',s=>s.list.push({n:'',d:'',ic:'',im:'',e:false}))))}
function notesView(){const K='tnmb_notes_'+ME.name.toLowerCase();let v='';try{v=localStorage.getItem(K)||''}catch(e){}
 return E('div',{class:'card'},E('h3',{},'📝 My notes'),E('p',{class:'mu'},'Private. Saved on this device only. The host and other players cannot see these.'),E('textarea',{class:'notes','data-k':'notes',value:v,placeholder:'Your theories: who seemed suspicious, which floor, what the problems were…',oninput:e=>{try{localStorage.setItem(K,e.target.value)}catch(er){}}}))}
function foldersView(){const s=S.folders,F=(l,el)=>E('div',{class:'fld'},E('label',{},l),el);
 return E('div',{},!s.floors.length&&E('p',{class:'empty'},ED()?'No floors yet. Add one below.':'No floors yet.'),s.floors.map((f,fi)=>E('div',{class:'floor','data-dg':'folders:floors','data-di':fi},
  E('div',{class:'fh'},E('span',{class:'tag'},'FLOOR'),I(f.n,v=>M('folders',s=>s.floors[fi].n=v),'#','fn'+fi,{class:'big'}),HB('Delete floor',()=>M('folders',s=>s.floors.splice(fi,1)),'x')),
  f.rooms.map((r,ri)=>E('div',{class:'room','data-dg':'folders:floors.'+fi+'.rooms','data-di':ri},
   E('div',{class:'rh'},E('span',{class:'tag'},'ROOM'),I(r.n,v=>M('folders',s=>s.floors[fi].rooms[ri].n=v),'#','rn'+fi+'_'+ri,{class:'big'}),E('span',{class:'mu'},'📞 Phone'),I(r.ph,v=>M('folders',s=>s.floors[fi].rooms[ri].ph=v),'Room phone number','rp'+fi+'_'+ri),X(()=>M('folders',s=>s.floors[fi].rooms.splice(ri,1)))),
   E('div',{class:'sec'},'Bloks in this room ('+r.bl.length+')'),
   r.bl.map((b,bi)=>{const P=k=>I(b[k],v=>M('folders',s=>s.floors[fi].rooms[ri].bl[bi][k]=v),'',k+fi+'_'+ri+'_'+bi);
    return E('div',{class:'blok','data-dg':'folders:floors.'+fi+'.rooms.'+ri+'.bl','data-di':bi},E('div',{class:'bimg'},imgEd(b.im,id=>M('folders',s=>s.floors[fi].rooms[ri].bl[bi].im=id))),
     E('div',{class:'bf'},E('div',{class:'g3'},F('Name',P('n')),F('ID',P('id')),F('Job',P('job'))),F('Description',RT(b.d,v=>M('folders',s=>s.floors[fi].rooms[ri].bl[bi].d=v),'d'+fi+'_'+ri+'_'+bi))),
     X(()=>M('folders',s=>s.floors[fi].rooms[ri].bl.splice(bi,1))))}),
   HB('+ Add blok',()=>M('folders',s=>s.floors[fi].rooms[ri].bl.push({im:'',n:'',id:'',job:'',d:''}))))),
  HB('+ Add room',()=>M('folders',s=>s.floors[fi].rooms.push({n:'',ph:'',bl:[]}))))),HB('+ Add floor',()=>M('folders',s=>s.floors.push({n:'',rooms:[]}))))}

/* ---------- shell ---------- */
const TI={Gate:'🚪',Discussion:'💬',Info:'ℹ️',Shop:'🛒',Index:'📖',Folders:'📁',Badges:'🏅',Notes:'📝'};
const TABS={Gate:gateView,Discussion:()=>chatView('disc',{type:'disc'}),Info:infoView,Shop:shopView,Index:indexView,Badges:badgesView,Folders:foldersView,Notes:notesView};
let DQ=0,PD=false,PEND=false,EDF=false;
document.addEventListener('focusout',e=>{if(EDF&&e.target.isContentEditable){EDF=false;setTimeout(draw,60)}});
function draw(){if(DQ)return;DQ=setTimeout(()=>{DQ=0;updTog();if(PD||DG){PEND=true;return}drawNow()},16)}
const pup=()=>{PD=false;setTimeout(()=>{if(PEND){PEND=false;draw()}},0)};
addEventListener('pointerdown',()=>{PD=true},true);addEventListener('pointerup',pup,true);addEventListener('pointercancel',pup,true);
document.addEventListener('visibilitychange',()=>draw());addEventListener('focus',()=>draw());
let DG=null;
function sortable(el,grp,i,mv,o={}){if(!ED())return el;el.classList.add('dg');el.dataset.h=o.horiz?'1':'0';
 if(o.bare)el.draggable=true;else el.prepend(E('span',{class:'grip',title:'Drag to reorder',onmousedown:()=>{el.draggable=true},onmouseup:()=>{if(!DG)el.draggable=false}},'⠿'));
 const after=e=>{const r=el.getBoundingClientRect();return o.horiz?e.clientX>r.left+r.width/2:e.clientY>r.top+r.height/2};
 el.addEventListener('dragstart',e=>{if(!el.draggable)return;e.stopPropagation();DG={grp,i};e.dataTransfer.effectAllowed='move';try{e.dataTransfer.setData('text/plain','x')}catch(_){}el.classList.add('dragging')});
 el.addEventListener('dragend',()=>{el.draggable=!!o.bare;el.classList.remove('dragging');DG=null;document.querySelectorAll('[data-ins]').forEach(n=>n.removeAttribute('data-ins'));setTimeout(()=>{if(PEND){PEND=false;draw()}},0)});
 el.addEventListener('dragover',e=>{if(!DG||DG.grp!=grp)return;e.preventDefault();e.stopPropagation();document.querySelectorAll('[data-ins]').forEach(n=>n!==el&&n.removeAttribute('data-ins'));el.dataset.ins=after(e)?'a':'b'});
 el.addEventListener('drop',e=>{if(!DG||DG.grp!=grp)return;e.preventDefault();e.stopPropagation();const f=DG.i;let t=i+(after(e)?1:0);if(f<t)t--;DG=null;document.querySelectorAll('[data-ins]').forEach(n=>n.removeAttribute('data-ins'));if(f!=t)mv(f,t)});
 return el}
function initSortEl(el){const g=el.dataset.dg,c=g.indexOf(':'),key=g.slice(0,c),path=g.slice(c+1);sortable(el,g,+el.dataset.di,(f,t)=>M(key,s=>{const a=path.split('.').reduce((x,p)=>x[p],s);a.splice(t,0,a.splice(f,1)[0])}),{horiz:el.dataset.h=='1'})}
const tabNames=()=>{const o=(S.gate.tabOrder||[]).filter(t=>TABS[t]);return[...o,...Object.keys(TABS).filter(t=>!o.includes(t))]};
const LK=()=>S.gate.locks||{};
function tabBtn(t,i){return sortable(tabBtn0(t),'tabs',i,(f,to)=>M('gate',g=>{const a=tabNames();a.splice(to,0,a.splice(f,1)[0]);g.tabOrder=a}),{bare:1,horiz:1})}
function tabBtn0(t){const lk=!HOST&&t!='Gate'&&LK()[t],b=E('button',{class:(t==tab?'on':'')+(lk?' lk':''),disabled:lk,onclick:()=>{tab=t;draw()}},(lk?'🔒 ':'')+(TI[t]||'')+' '+t,lk?null:t=='Discussion'?bd(unread('disc')):t=='Gate'?bd(gateUn()):null);
 return HOST&&t!='Gate'?E('span',{class:'tg'},b,E('button',{class:'lkb',title:LK()[t]?'Locked for players (click to unlock)':'Unlocked (click to lock for players)',onclick:()=>M('gate',g=>{g.locks=g.locks||{};g.locks[t]=!g.locks[t]})},LK()[t]?'🔒':'🔓')):b}
function drawNow(){if(ME&&document.activeElement&&document.activeElement.isContentEditable){EDF=true;return}if(!ME){if(!db)return root.replaceChildren(E('p',{},'Could not connect to the database. Check the Firebase config.'));if(!root.querySelector('[data-auth]'))root.replaceChildren(authView());return}
 const a=document.activeElement,k=a&&a.dataset&&a.dataset.k,v=a&&a.value,p=a&&a.selectionStart,y=scrollY,L=S.gate.lives;if(!HOST&&tab!='Gate'&&LK()[tab]){tab='Gate';toast('The host locked that tab')}markRead();const ol=root.querySelector('.list'),atB=!ol||ol.scrollHeight-ol.scrollTop-ol.clientHeight<40,ot=ol?ol.scrollTop:0;
 root.replaceChildren(E('header',{},E('h1',{},'THATS NOT MY BLOK'),E('div',{class:'row'},E('span',{class:'lives',title:L+' lives'},L>0?'❤️'.repeat(Math.min(L,10))+(L>10?' ×'+L:''):'💀 0'),HR('−',()=>M('gate',g=>g.lives=Math.max(0,g.lives-1))),HR('+',()=>M('gate',g=>g.lives++)),avOf(ME.name)?E('img',{class:'av',src:avOf(ME.name)}):null,E('small',{},ME.name+(HOST?' (host)':'')),B('⚙',settings),
  B('📷 Profile',changePic),B('Log out',()=>{try{localStorage.removeItem('tnmb')}catch(e){}firebase.auth().signOut().then(()=>firebase.auth().signInAnonymously());ME=null;HOST=false;draw()}))),
  S.gate.banner&&E('div',{class:'banner'},'📢 '+S.gate.banner),E('div',{class:'tabs'},tabNames().map(tabBtn)),TABS[tab]());if(ED())root.querySelectorAll('[data-dg]').forEach(initSortEl);
 if(k){const n=root.querySelector('[data-k="'+k+'"]');if(n){n.value=v;n.focus();try{n.setSelectionRange(p,p)}catch(e){}}}{const nl=root.querySelector('.list');if(nl)nl.scrollTo({top:(atB||!ol||ol.dataset.ch!=nl.dataset.ch)?nl.scrollHeight:ot,behavior:'instant'})}scrollTo({top:y,behavior:'instant'});{const n=SET.bdg?unread('disc')+gateUn():0;document.title=(n?'('+n+') ':'')+'THATS NOT MY BLOK'}
 const pop=$('#pop');pop.replaceChildren();if(HOST)CALLS.filter(c=>c.st=='ring').forEach(c=>{const rm=S.folders.floors.flatMap(f=>f.rooms.map(r=>({r,f}))).find(x=>x.r.ph&&x.r.ph==c.num);
  pop.append(E('div',{class:'card'},E('b',{},'📞 '+c.by+' is calling '+c.num),rm&&E('div',{class:'mu'},'Room '+rm.r.n+', floor '+rm.f.n),E('div',{class:'row'},B('Accept',()=>db.doc('calls/'+c.id).update({st:'on'}),'pri'),B('Decline',()=>db.doc('calls/'+c.id).update({st:'no'})))))})}
setInterval(()=>{if(ME&&CALLS.some(c=>c.st=='end'))draw()},5000);

(async()=>{try{firebase.initializeApp(FB);const au=firebase.auth(),fs=firebase.firestore();
 if(!await new Promise(ok=>au.onAuthStateChanged(u=>ok(u),()=>ok(null))))await au.signInAnonymously();
 const sn=d=>({id:d.id,data:()=>d.data()}),wd=x=>({id:x.id,set:(d,o)=>x.set(d,o),update:d=>x.update(d),delete:()=>x.delete(),get:async()=>{const g=await x.get();return{exists:g.exists,data:()=>g.data()}}}),
 wq=q=>({orderBy:f=>wq(q.orderBy(f)),onSnapshot:(cb,er)=>q.onSnapshot(g=>cb({docs:g.docs.map(sn),metadata:{fromCache:g.metadata.fromCache}}),er)}),wc=c=>({...wq(c),doc:id=>wd(id?c.doc(id):c.doc())});
 db={doc:p=>wd(fs.doc(p)),collection:p=>wc(fs.collection(p))}}catch(e){console.error(e);root.replaceChildren(E('p',{},'Firebase error: '+(e.code||e.message)));return}let first=true;
 const ss=(q,f)=>q.onSnapshot(f,e=>toast('Database error: '+(e.code||e.message)));
 ss(db.collection('s'),sn=>{const pr=GOK?S.gate:null;S=DEF();sn.docs.forEach(d=>S[d.id]={...S[d.id],...structuredClone(d.data())});const g=S.gate;
 if(pr&&ME&&!HOST){if(g.round&&(!pr.round||pr.round.n!=g.round.n))gAlert('🚪 A new blok is at the gate!');else if(g.round&&pr.round&&pr.round.vote!=g.round.vote)gAlert(g.round.vote?'🗳️ Voting is open!':'🔒 Voting closed');if(g.banner&&g.banner!=pr.banner)gAlert('📢 '+g.banner)}GOK=true;draw()});
 ss(db.collection('img'),sn=>{IM={};BG={};sn.docs.forEach(d=>{IM[d.id]=d.data().d;BG[d.id]=d.data().bg||''});draw()});
 ss(db.collection('pre'),sn=>{PRE=sn.docs.map(d=>({...d.data(),id:d.id}));draw()});
 ss(db.collection('msg').orderBy('t'),sn=>{const old=new Set(MSG.map(m=>m.id)),was=MSGLOADED;MSG=sn.docs.map(d=>({...d.data(),id:d.id}));MSGLOADED=true;if(was&&ME)MSG.filter(m=>!old.has(m.id)&&m.by!=ME.name).forEach(notify);draw()});
 ss(db.collection('v'),sn=>{const sg=()=>JSON.stringify(VOTES.filter(v=>!v.id.startsWith('pres~')))+online().sort().join();const b=sg();VOTES=sn.docs.map(d=>({...d.data(),id:d.id}));if(sg()!==b)draw()});
 ss(db.collection('calls'),sn=>{CALLS=sn.docs.map(d=>({...d.data(),id:d.id}));CALLS.forEach(c=>{if(ME&&c.by==ME.name&&seen[c.id]=='ring'&&c.st!='ring'){if(c.st=='on'){toast('Call accepted');sub='c'+c.id}else if(c.st=='no')toast('Call declined')}seen[c.id]=c.st});draw()});
 ss(db.collection('acc'),async sn=>{ACC={};sn.docs.forEach(d=>ACC[d.id]=d.data());if(first&&!sn.metadata.fromCache){first=false;const fu=firebase.auth().currentUser;if(fu&&fu.email==HOSTN+'@blok.game')return login(HOSTN);try{const s=JSON.parse(localStorage.getItem('tnmb'));if(s&&ACC[s.u]&&ACC[s.u].h==s.h)return login(ACC[s.u].n||s.u)}catch(e){}}draw()});
 setTimeout(()=>{if(first){first=false;draw()}},4000)})();

/* click an image to zoom in (not inside the picker/preset windows) */
const zo=E('div',{id:'zoomov'}),zi=E('img',{id:'zoomimg'}),zw=E('div',{id:'zoomwrap'},zi);document.body.append(zo,zw);
const unzoom=()=>{zo.classList.remove('on');zw.classList.remove('on')};
document.addEventListener('click',e=>{if(zo.classList.contains('on'))return;const t=e.target.closest&&e.target.closest('img.im,img.av');if(!t||!t.src||t.closest('.ov'))return;zi.src=t.src;zo.classList.add('on');zw.classList.add('on')});
zo.onclick=unzoom;document.addEventListener('keydown',e=>{if(e.key=='Escape')unzoom()});
