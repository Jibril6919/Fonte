// Robot de test : clique au hasard (mais toujours dans le même ordre grâce à une graine)
// et enregistre ce que l'app affiche et stocke à chaque étape.
const { chromium } = require('playwright');
const http=require('http'),handler=require('serve-handler'),fs=require('fs'),path=require('path'),crypto=require('crypto');

function rng(a){return()=>{a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
module.exports=async function run(dir,seed,STEPS,PORT,out){
 const css='';
 if(out)fs.mkdirSync(out,{recursive:true});
 const srv=http.createServer((q,r)=>handler(q,r,{public:dir,rewrites:[]})).listen(PORT);
 const b=await chromium.launch();
 const ctx=await b.newContext({viewport:{width:390,height:844},deviceScaleFactor:1,locale:'fr-FR',timezoneId:'Europe/Paris',serviceWorkers:'block'});
 await ctx.addInitScript(`(()=>{let a=12345;Math.random=()=>{a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
   navigator.vibrate=()=>true; window.open=()=>null;
   if(!localStorage.getItem('fonte-auth'))localStorage.setItem('fonte-auth',JSON.stringify({access_token:'tok',token_type:'bearer',expires_in:3600,expires_at:1900000000,refresh_token:'ref',user:{id:'11111111-1111-4111-8111-111111111111',email:'test@fonte.app',aud:'authenticated',role:'authenticated'}}));})()`);
 const pg=await ctx.newPage();
 await pg.clock.install({time:new Date('2026-12-01T10:00:00+01:00')});
 await pg.clock.pauseAt(new Date('2026-12-01T10:00:01+01:00'));
 const settle=async(ms)=>{const stable=async()=>{let last='',same=0;for(let k=0;k<40&&same<3;k++){await new Promise(r=>setTimeout(r,30));
     const h=await pg.evaluate(()=>document.body.innerHTML).catch(()=>'');if(h===last)same++;else{same=0;last=h}}};
   for(let k=0;k<6;k++){await stable();await pg.clock.runFor(Math.round(ms/6));}await stable();};
 const log=[]; const errs=[];
 pg.on('pageerror',e=>errs.push('PAGEERR '+e.message));
 pg.on('console',m=>{if(m.type()==='error')errs.push('CONSOLE '+m.text().slice(0,300))});
 pg.on('dialog',d=>d.accept().catch(()=>{}));
 pg.on('filechooser',()=>{});
 pg.on('download',()=>{});
 await ctx.route('https://cdn.tailwindcss.com/**',rt=>rt.fulfill({contentType:'text/javascript',body:`(function(){var s=document.createElement('style');s.textContent=${JSON.stringify(css)};document.head.appendChild(s)})()`}));
 const UID='11111111-1111-4111-8111-111111111111',USER={id:UID,email:'test@fonte.app',aud:'authenticated',role:'authenticated'};
 await ctx.route(/supabase\.co/,rt=>{const q=rt.request(),u=new URL(q.url()),m=q.method();
   const J=(b,st=200)=>rt.fulfill({status:st,contentType:'application/json',body:JSON.stringify(b)});
   if(u.pathname.startsWith('/auth/v1/user'))return J(USER);
   if(u.pathname.startsWith('/auth/v1/token'))return J({access_token:'tok',token_type:'bearer',expires_in:3600,expires_at:1900000000,refresh_token:'ref',user:USER});
   if(u.pathname.startsWith('/auth/v1/'))return J({});
   if(u.pathname.startsWith('/storage/'))return J({Key:'x',path:'x'});
   if(u.pathname==='/rest/v1/profiles'&&m==='GET')return J([{id:UID,username:'jibril',avatar:null}]);
   if(m==='GET'||m==='HEAD')return J([]);
   return J([],201);});
 await ctx.routeWebSocket(/supabase\.co/,ws=>{});
 await ctx.route(u=>!u.href.startsWith('http://localhost:'+PORT)&&!/supabase\.co|cdn\.tailwindcss/.test(u.href),rt=>rt.abort());
 await pg.goto('http://localhost:'+PORT+'/');
 await settle(1500);
 // préfixe fixe : France + Commencer
 try{await pg.selectOption('select',{value:'FR'}).catch(()=>{});await pg.getByText('Commencer',{exact:true}).click({timeout:2000});await settle(1500);}catch(e){}
 const R=rng(seed);
 const snap=async(i,desc)=>{
   const txt=await pg.evaluate(()=>document.body.innerText);
   const html=await pg.evaluate(()=>{const c=document.getElementById('root').cloneNode(true);return c.innerHTML.replace(/__react\w+\$\w+/g,'')});
   if(out)await pg.screenshot({path:`${out}/${String(i).padStart(3,'0')}.png`,animations:'disabled',caret:'hide'});
   log.push({i,desc,txt:crypto.createHash('md5').update(txt).digest('hex'),html:crypto.createHash('md5').update(html).digest('hex')});
 };
 await snap(0,'start');
 for(let i=1;i<=STEPS;i++){
   const cands=await pg.evaluate(()=>{
     const els=[...document.querySelectorAll('body *')];const res=[];
     for(const el of els){
       const k=Object.keys(el).find(k=>k.startsWith('__reactProps$'));const p=k&&el[k];
       const tag=el.tagName;
       const interactive=(p&&(p.onClick||p.onChange||p.onPointerDown||p.onMouseDown||p.onTouchStart))||tag==='SELECT'||(tag==='INPUT'&&el.type!=='file')||tag==='TEXTAREA';
       if(!interactive)continue;
       if(tag==='INPUT'&&el.type==='file')continue;
       const r=el.getBoundingClientRect();if(r.width<2||r.height<2)continue;
       const cs=getComputedStyle(el);if(cs.visibility==='hidden'||cs.display==='none'||+cs.opacity===0)continue;
       const cx=r.left+r.width/2,cy=r.top+r.height/2;if(cx<0||cy<0||cx>innerWidth||cy>innerHeight)continue;
       const top=document.elementFromPoint(cx,cy);if(!top||!(el===top||el.contains(top)))continue;
       res.push({tag,type:el.type||'',x:cx,y:cy,label:(el.innerText||el.placeholder||el.getAttribute('aria-label')||el.value||'').trim().slice(0,40),n:tag==='SELECT'?el.options.length:0});
     }
     return res;});
   if(!cands.length){await snap(i,'aucun élément');continue}
   const c=cands[Math.floor(R()*cands.length)];
   let desc=`${c.tag}:${c.label}`;
   try{
     if(c.tag==='SELECT'){const idx=Math.floor(R()*c.n);await pg.mouse.click(c.x,c.y).catch(()=>{});
       await pg.evaluate(({x,y,idx})=>{const el=document.elementFromPoint(x,y);const s=el.closest('select')||el;s.selectedIndex=idx;const set=Object.getOwnPropertyDescriptor(HTMLSelectElement.prototype,'value').set;set.call(s,s.options[idx].value);s.dispatchEvent(new Event('change',{bubbles:true}))},{x:c.x,y:c.y,idx});desc+=` =>#${idx}`}
     else if((c.tag==='INPUT'&&!['checkbox','radio','range','button','submit','color','date','time'].includes(c.type))||c.tag==='TEXTAREA'){
       const v=(c.type==='number'||/decimal|numeric/.test(c.type))?String(Math.floor(R()*120)+1):['Squat','Banc','test','80','Jibril','Push'][Math.floor(R()*6)];
       await pg.mouse.click(c.x,c.y);await pg.keyboard.press('Control+A');await pg.keyboard.type(v);desc+=` <= ${v}`}
     else await pg.mouse.click(c.x,c.y);
   }catch(e){desc+=' ERR '+e.message.slice(0,80)}
   await settle(800);
   await snap(i,desc);
 }
 const idb=await pg.evaluate(async()=>{try{const db=await new Promise((a,r)=>{const q=indexedDB.open('fonte-db',1);q.onsuccess=()=>a(q.result);q.onerror=()=>r(q.error)});
   const st=db.transaction('kv','readonly').objectStore('kv');const keys=await new Promise(a=>{const q=st.getAllKeys();q.onsuccess=()=>a(q.result)});
   const o={};for(const k of keys){o[k]=await new Promise(a=>{const q=db.transaction('kv','readonly').objectStore('kv').get(k);q.onsuccess=()=>a(q.result)})}return o}catch(e){return{err:String(e)}}});
 const ls=await pg.evaluate(()=>Object.fromEntries(Object.entries(localStorage)));
 await b.close();srv.close();
 const h=x=>crypto.createHash('md5').update(JSON.stringify(x)).digest('hex');
 return {log,errs,idb:h(idb),ls:h(ls)};
};
