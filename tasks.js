/* Hiram Farm Hub Task analysis tab: break a job into steps, then put jobs together as routines.
   #ta = the list, #ta-studio = routines from Visuals Studio, #ta-x... = one task analysis or routine.
   Saved on this device first (hfh-ta), then to the Routines tab of the Hiram Farm Supplies sheet once staff have signed in
   (the same name, area and code as the Supplies tab). Pictures and ready-made routines come from the assigned Visuals Studio (studio.html). */
(function(){
"use strict";
const API=()=>(window.YCH_SUP_CFG||{}).api||"",SV=window.HF_STUDIO||{path:""},A=()=>window.YCH_APP;
const esc=s=>String(s==null?"":s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"})[c]);
const jget=(k,d)=>{try{const v=localStorage.getItem(k);return v?JSON.parse(v):d}catch(e){return d}},jset=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v));return true}catch(e){return false}};
const view=()=>document.getElementById("view"),$=(s,r)=>(r||view()).querySelector(s),$$=(s,r)=>[...(r||view()).querySelectorAll(s)];
const uid=()=>"x"+Date.now().toString(36)+Math.random().toString(36).slice(2,6);
const on=()=>/^#ta(-|$)/.test(location.hash),CUR=()=>(location.hash.match(/^#ta-(x[a-z0-9]+)$/)||[])[1]||"";
const HOW={total:["Whole job","Teach every step, every time. Good when most steps are already going well."],forward:["First step first","Teach the first step, help with the rest. Move on when that step is solid."],backward:["Last step first","Help with everything but the last step, so each try ends with the person finishing the job."]};
const KEY=[["I","On their own"],["P","Gesture or picture"],["W","Words"],["S","Show"],["H","Hands-on"],["X","Did not try"]];
const AREAS=()=>A().PE.map(u=>u.name);
let T;function toast(m,undo){let t=document.getElementById("sup-toast");if(!t){t=document.createElement("div");t.id="sup-toast";t.className="lan-toast";t.setAttribute("role","status");document.body.appendChild(t)}t.textContent=m;if(undo){const b=document.createElement("button");b.type="button";b.textContent="Undo";b.className="ta-undo";b.onclick=()=>{t.classList.remove("on");undo()};t.append(" ",b)}t.classList.add("on");clearTimeout(T);T=setTimeout(()=>t.classList.remove("on"),undo?8000:3800)}

/* ---------- saved things ---------- */
/* o.d = changed here and not in the sheet yet, o.v = goes up with every change, o.base = when the sheet last saved it, o.off = removed here */
let M=jget("hfh-ta",{}),F={q:"",kind:"",area:""},busy=0,err="",signin=false,loaded=false;
const ID=()=>jget("hfh-sup-id",null);
const keep=()=>{if(!jset("hfh-ta",M))toast("This device is out of space, so that may not be kept here.")};
addEventListener("storage",e=>{if(e.key==="hfh-ta"){M=jget("hfh-ta",{});draw()}});
const all=()=>Object.values(M).filter(o=>!o.off).sort((a,b)=>a.t.localeCompare(b.t));
const FIELDS=["kind","t","pic","area","goal","cue","mat","safety","how","track","notes","afls","ef","sel","items","steps"];
const data=o=>{const d={};FIELDS.forEach(k=>{if(o[k]!==undefined&&o[k]!==""&&!(Array.isArray(o[k])&&!o[k].length&&k!=="steps"))d[k]=o[k]});return d};
function touch(o){o.d=1;o.v=(o.v||0)+1;o.up=Date.now();const i=ID();if(i)o.by=i.name;keep();dot();clearTimeout(touch.t);touch.t=setTimeout(sync,1200)}
function make(p){const o=Object.assign({id:uid(),kind:"ta",t:"",steps:[]},p);M[o.id]=o;touch(o);location.hash="ta-"+o.id;return o}
function drop(o){o.off=1;if(!o.base)o.d=0;touch(o);toast((o.t||"That one")+" was removed.",()=>{delete o.off;o.back=1;M[o.id]=o;touch(o);draw(true)});location.hash="ta"}

/* ---------- the sheet ---------- */
async function post(action,body){const i=ID();const r=await fetch(API(),{method:"POST",headers:{"Content-Type":"text/plain;charset=utf-8"},body:JSON.stringify(Object.assign({},body,{action,code:i.code,name:i.name,site:i.site}))});const j=await r.json();if(!j.ok){const e=new Error(j.error||"That didn't save.");e.signin=j.signin;throw e}return j}
let chain=Promise.resolve(),NOGO=0;
function sync(){chain=chain.then(run,run);return chain}
async function run(){
 if(!API()||!ID()||NOGO)return;busy=1;dot();let changed=false;
 try{
  for(const o of Object.values(M).filter(o=>o.d)){
   const v=o.v;
   if(o.off){if(o.base)await post("taskRemove",{id:o.id}).catch(e=>{if(e.signin||!/already gone/.test(e.message))throw e});delete M[o.id];keep();continue}
   if(o.back&&o.base){await post("taskRemove",{id:o.id,back:true}).catch(()=>{});const L=(await post("taskLoad",{})).tasks.find(x=>x.id===o.id);if(L)o.base=L.ts;delete o.back}
   const j=await post("taskSave",{task:{id:o.id,base:o.base||0,data:data(o)}});
   if(j.conflict){const c=Object.assign({},o,{id:uid(),t:(o.t||"Untitled")+" (my copy)",d:1});delete c.base;M[c.id]=c;M[o.id]=take(j.conflict);keep();changed=true;
    if(CUR()===o.id)location.hash="ta-"+c.id;toast("Someone else changed this one too. Your version is saved as a copy.");clearTimeout(touch.t);touch.t=setTimeout(sync,300);continue}
   o.base=j.saved.ts;if(o.v===v)o.d=0;keep()}
  /* land plans share this tab of the sheet: land.js shows those */
  const L=(await post("taskLoad",{})).tasks.filter(x=>!x.data||x.data.kind!=="land"),got={};
  L.forEach(x=>{got[x.id]=1;const o=M[x.id];if(o&&(o.d||o.off))return;if(!o||o.base!==x.ts){M[x.id]=take(x);changed=true}});
  Object.values(M).forEach(o=>{if(!o.d&&o.base&&!got[o.id]){delete M[o.id];changed=true}});
  keep();loaded=true;err="";signin=false;
 }catch(e){err=e.signin?e.message:/Unknown action/.test(e.message)?"The sheet isn't ready for this tab yet.":/fetch|network|JSON|load failed/i.test(e.message)?"Can't reach the sheet right now. Your changes are safe on this device.":e.message;signin=!!e.signin;if(e.signin)NOGO=1;changed=true}
 busy=0;if(changed)draw();dot()}
const take=x=>Object.assign({kind:"ta",t:"",steps:[]},x.data,{id:x.id,by:x.by,base:x.ts,up:x.ts,d:0,v:0});
function stat(){const i=ID(),n=Object.values(M).filter(o=>o.d&&!o.off).length;if(!i||signin)return n?"Saved on this device only":"";return busy?"Saving...":err?err:n?"Waiting to save":loaded?"All saved":""}
function dot(){$$(".ta-dot").forEach(d=>d.textContent=stat())}

/* ---------- Visuals Studio ---------- */
let SF=null,SP=null;
function studio(){return SP||(SP=new Promise(res=>{const f=document.createElement("iframe");f.src="studio.html";f.title="Visuals Studio pictures";f.className="ta-frame noprint";f.hidden=true;document.body.appendChild(f);SF=f;const t=setTimeout(()=>res(null),15000);
 addEventListener("message",e=>{if(e.source===f.contentWindow&&e.data&&"hfStudio" in e.data){clearTimeout(t);res(e.data.hfStudio?f.contentWindow.STUDIO:null)}})}))}
/* pictures: an emoji, a web link, a small photo (data:), or one of the hub's own files */
const isImg=p=>/^(https?:|data:image|data\/pics\/)/i.test(p||"");
const pic=(p,c)=>p?isImg(p)?`<img class="ta-pi ${c||""}" src="${esc(p)}" alt="">`:`<span class="ta-pi em ${c||""}" aria-hidden="true">${esc(p)}</span>`:"";
const small=p=>!/^data:/.test(p||"")?Promise.resolve(p):new Promise(r=>{const i=new Image();i.onload=()=>{const k=Math.min(1,180/Math.max(i.width,i.height)),c=document.createElement("canvas");c.width=Math.round(i.width*k);c.height=Math.round(i.height*k);c.getContext("2d").drawImage(i,0,0,c.width,c.height);r(c.toDataURL("image/jpeg",.75))};i.onerror=()=>r(p);i.src=p});
const word=s=>(String(s||"").split("\n")[0].toLowerCase().replace(/[^a-z\s-]/g," ").split(/\s+/).filter(w=>w.length>2&&!STOP.has(w))[0])||"";
const STOP=new Set("the and for with into your you get put take make check all one two three each that this from off out its are them then when until after before have has use any new time let next what how who over turn start keep look done same their person farmer staff open close carry show tell ask say pick them back".split(" "));
async function pickPic(q,done){const S=await studio();if(!S){toast("Visuals Studio didn't open, so here are the hub's own pictures.");hubPics(done);return}
 SF.hidden=false;S.pick(q,p=>{SF.hidden=true;if(p!==undefined)small(p).then(done)});SF.contentWindow.focus()}
/* only if Visuals Studio can't be reached */
function hubPics(done){const L=["gloves","hiking-boot","soap","droplet","bucket","basket","egg","chicken","goat","horse","seedling","carrot","leafy-green","broom","wastebasket","cooking","t-shirt","label","package","shopping-cart","coin","clipboard","check-mark-button","stop-sign","timer-clock","hourglass-not-done","toilet","potable-water","locked","waving-hand"];
 const d=box("Pick a picture",`<div class="ta-pgrid">${L.map(n=>`<button type="button" data-p="data/pics/${n}.svg" aria-label="${n.replace(/-/g," ")}"><img src="data/pics/${n}.svg" alt=""></button>`).join("")}</div>`);d.addEventListener("click",e=>{const b=e.target.closest("[data-p]");if(b){d.close();done(b.dataset.p)}})}
function box(t,h,c){document.querySelectorAll("dialog.ta-box").forEach(x=>x.remove());const d=document.createElement("dialog");d.className="ta-box noprint "+(c||"");d.innerHTML=`<div class="ta-bh"><h3>${esc(t)}</h3><button type="button" class="btn ghost" data-x>Close</button></div>${h}`;document.body.appendChild(d);d.addEventListener("click",e=>{if(e.target===d||e.target.closest("[data-x]"))d.close()});d.addEventListener("close",()=>d.remove());d.showModal();return d}
/* a picture for a step, from the studio's own ready-made steps first, then its symbol search */
let DICT=null;
async function guess(w){const S=await studio();if(!S)return "";if(!DICT){DICT=[];S.bank().forEach(b=>b.steps.forEach(s=>s.pic&&DICT.push([words(s.what),s.pic])))}
 const a=words(w);let best=null,bs=0;DICT.forEach(([k,p])=>{const hit=k.filter(x=>a.includes(x)).length,sc=hit/Math.max(1,k.length)+hit*.1;if(hit&&hit/k.length>=.6&&sc>bs){bs=sc;best=p}});
 return best||await S.find(a.slice(0,1).join(" "))||await S.find(a.slice(1,2).join(" "))||""}
const words=s=>String(s).toLowerCase().replace(/[^a-z\s]/g," ").split(/\s+/).map(x=>x.replace(/(?<=..)(es|s)$/,"")).filter(x=>x.length>2&&!STOP.has(x));
const fromStudio=(b,kind)=>({kind,t:b.name,pic:b.emoji&&b.emoji!=="⭐"?b.emoji:"",steps:b.steps.map(s=>Object.assign({w:s.what||"",p:s.pic||""},s.min?{m:+s.min}:{}))});

/* ---------- pieces ---------- */
const nm=o=>o.t||(o.kind==="ro"?"Untitled routine":"Untitled task analysis");
const ref=s=>s.r&&M[s.r]&&!M[s.r].off?M[s.r]:null;
const sname=s=>{const r=ref(s);return r?nm(r):s.w||(s.r?"(this task analysis was removed)":"")},spic=s=>{const r=ref(s);return (r&&r.pic)||s.p||(r&&(r.steps.find(x=>x.p)||{}).p)||""};
/* every step in order, with the job it belongs to */
function flat(o){const out=[];o.steps.forEach(s=>{const r=o.kind==="ro"&&ref(s);if(r&&r.steps.length)r.steps.forEach((x,i)=>out.push({w:x.w,p:x.p,m:x.m,h:x.h,job:nm(r),i:i+1,n:r.steps.length}));else if(sname(s)||spic(s))out.push({w:sname(s),p:spic(s),m:s.m,h:s.h})});return out}
const mins=o=>flat(o).reduce((a,s)=>a+(+s.m||0),0);
const dur=m=>{m=Math.round(m*4)/4;if(!m)return "";if(m<1)return Math.round(m*60)+" sec";if(m<60)return (m%1?m.toFixed(2).replace(/0$/,""):m)+" min";const r=Math.round(m),h=Math.floor(r/60);return h+" hr"+(r%60?" "+r%60+" min":"")};
const n_=(n,w)=>n+" "+w+(n===1?"":"s");
const tags=o=>A().TK.map(K=>(o[K.k]||[]).map(t=>`<span class="hft tg-${K.k}">${esc(t.replace(/^(Basic Living|Community): /,""))}</span>`).join("")).join("");
const areaName=a=>a||"";
const cover=(h,p)=>`<section class="ucover noprint" style="background:var(--soft,#e6f3fb)"><div class="unum long">Task analysis</div><h2>${h}</h2><p>${p}</p></section>`;
const tabs=h=>`<nav class="sup-tabs noprint pe-free" aria-label="Task analysis">${[["ta","My task analyses and routines"],["ta-studio","From Visuals Studio"]].map(([k,l])=>`<button type="button" data-go="${k}"${h===k?' class="on" aria-current="page"':""}>${l}</button>`).join("")}</nav>`;
function who(){if(!API())return "";const i=ID();
 if(i&&!signin)return `<div class="sup-who noprint"><span><b>${esc(i.name)}</b>, ${esc(i.site)}</span><span class="ta-dot" role="status">${esc(stat())}</span></div>`;
 return `<details class="ta-in noprint"${signin?" open":""}><summary>${signin?esc(err):"Sign in to save for everyone"}</summary><p>Until you sign in, what you make stays on this device. Use the same staff code as the <span data-tn="supplies">Supplies</span> tab. You only do this once on each phone or computer.</p><form data-tain><label><b>Your name</b><input name="n" autocomplete="name" required maxlength="40" value="${esc(i?i.name:"")}"></label><label><b>Your area</b><select name="s" required><option value="">Pick one</option>${(SITES||AREAS()).map(s=>`<option${i&&i.site===s?" selected":""}>${esc(s)}</option>`).join("")}</select></label><label><b>Staff code</b><input name="c" required autocomplete="off" autocapitalize="none" spellcheck="false"></label><button class="btn">Sign in</button></form></details>`}
let SITES=null;async function hello(){if(SITES||!API())return;SITES=AREAS();try{const j=await(await fetch(API(),{method:"POST",headers:{"Content-Type":"text/plain;charset=utf-8"},body:'{"action":"hello"}'})).json();if(j.ok&&j.sites.length){SITES=j.sites.map(x=>x[0]);const s=$("[data-tain] select");if(s&&!s.value)s.innerHTML=`<option value="">Pick one</option>`+SITES.map(x=>`<option>${esc(x)}</option>`).join("")}}catch(e){}}

/* ---------- the list ---------- */
function list(V){
 const q=F.q.trim().toLowerCase(),L=all().filter(o=>(!F.kind||o.kind===F.kind)&&(!F.area||o.area===F.area)&&(!q||(nm(o)+" "+o.steps.map(sname).join(" ")+" "+["afls","ef","sel"].map(k=>(o[k]||[]).join(" ")).join(" ")).toLowerCase().includes(q)));
 V.innerHTML=cover("Break a job into steps","Build it once, then show it, print it, or put it in a routine.")+tabs("ta")+`<div class="pe-free ta">${who()}
 <section class="tbox noprint"><h3 class="lsec" style="margin-top:0">Make a new one</h3><div class="row"><button type="button" class="btn" data-t="new" data-k="ta">New task analysis</button><button type="button" class="btn" data-t="new" data-k="ro">New routine</button><select data-t="from" aria-label="Start from an activity"><option value="">Start from an activity</option>${A().PE.map(u=>`<optgroup label="${esc(u.name)}">${u.lessons.filter(l=>(A().PLN(l).steps||"").trim()).map(l=>`<option value="${l.n}">${esc(A().PLN(l).title||"")}</option>`).join("")}</optgroup>`).join("")}</select></div><p class="note" style="margin-bottom:0">A task analysis is one job, step by step. A routine is a few jobs in a row, like Morning chores. Leave out farmers' names and private details.</p></section>
 ${all().length?`<div class="tgbar noprint"><input type="search" data-f="q" placeholder="Search" aria-label="Search" value="${esc(F.q)}"><select data-f="kind" aria-label="Kind"><option value="">Task analyses and routines</option><option value="ta"${F.kind==="ta"?" selected":""}>Task analyses</option><option value="ro"${F.kind==="ro"?" selected":""}>Routines</option></select><select data-f="area" aria-label="Area"><option value="">All areas</option>${AREAS().map(a=>`<option${a===F.area?" selected":""}>${esc(a)}</option>`).join("")}</select></div>
 <div class="ta-list">${L.map(o=>`<a class="ta-card" href="#ta-${o.id}" data-go="ta-${o.id}"><span class="ta-ci">${pic(o.pic||(o.steps.map(spic).find(Boolean)))||""}</span><span class="ta-cb"><b>${esc(nm(o))}</b><small>${[o.kind==="ro"?"Routine, "+n_(o.steps.length,"part"):n_(o.steps.length,"step"),areaName(o.area),dur(mins(o)),o.by?"by "+o.by:""].filter(Boolean).map(esc).join(" · ")}</small><span class="tgs">${tags(o)}</span></span></a>`).join("")||`<p class="lede">Nothing matches. Clear the search to see them all.</p>`}</div>`
 :`<p class="lede">${busy&&ID()?"Getting the saved ones...":"Nothing saved yet. Start a new one above, or bring one in from Visuals Studio."}</p>`}</div>`}

/* ---------- from Visuals Studio ---------- */
let SQ="";
function studioPage(V){
 V.innerHTML=cover("Ready-made routines","From the Visuals Studio set up for Hiram Farm. Use one as it is, or change it here.")+tabs("ta-studio")+`<div class="pe-free ta">${who()}<div class="tgbar noprint"><input type="search" data-sq placeholder="Search, like eggs or laundry" aria-label="Search Visuals Studio" value="${esc(SQ)}"><a class="btn ghost" href="${esc(SV.path)}hubs/timers/" target="_blank" rel="noopener">Open Visuals Studio</a></div><div data-slist><p class="lede" role="status">Opening Visuals Studio...</p></div></div>`;
 studio().then(S=>{if(location.hash==="#ta-studio")slist(S)})}
function slist(S){const D=$("[data-slist]");if(!D)return;if(!S){D.innerHTML=`<p class="lede">Visuals Studio didn't open. Check your internet, then refresh the page.</p>`;return}
 const q=SQ.trim().toLowerCase(),G=new Map();S.mine().forEach((b,i)=>add("Made in Visuals Studio on this device",b,"m"+i));S.bank().forEach((b,i)=>add(b.g,b,"b"+i));
 function add(g,b,k){if(q&&!(b.name+" "+b.steps.map(s=>s.what).join(" ")).toLowerCase().includes(q))return;if(!G.has(g))G.set(g,[]);G.get(g).push([b,k])}
 D.innerHTML=[...G].map(([g,L])=>`<h3 class="lsec">${esc(g)}</h3><div class="ta-list">${L.map(([b,k])=>`<div class="ta-card"><span class="ta-ci">${pic(b.emoji)}</span><span class="ta-cb"><b>${esc(b.name)}</b><small>${b.steps.map(s=>esc(s.what)).join(", ")}</small><span class="row"><button type="button" class="btn ghost" data-t="use" data-k="ta" data-b="${k}">Use as a task analysis</button><button type="button" class="btn ghost" data-t="use" data-k="ro" data-b="${k}">Use as a routine</button></span></span></div>`).join("")}</div>`).join("")||`<p class="lede">No routine matches that.</p>`}

/* ---------- one task analysis or routine: everything is changed right in place ---------- */
const ed=(k,v,ph,tag,cls)=>`<${tag||"div"} class="ta-ed ${cls||""}" contenteditable="plaintext-only" role="textbox" aria-multiline="true" aria-label="${esc(ph)}" data-ph="${esc(ph)}" data-e="${k}" spellcheck="true">${esc(v||"")}</${tag||"div"}>`;
function row(o,s,i){const r=ref(s),ro=o.kind==="ro";
 return `<li class="ta-row" data-i="${i}"><button type="button" class="ta-grip" data-grip aria-label="Move step ${i+1}. Drag, or use the up and down arrow keys" title="Drag to move"><svg viewBox="0 0 12 20" aria-hidden="true"><g fill="currentColor"><circle cx="3" cy="4" r="1.7"/><circle cx="9" cy="4" r="1.7"/><circle cx="3" cy="10" r="1.7"/><circle cx="9" cy="10" r="1.7"/><circle cx="3" cy="16" r="1.7"/><circle cx="9" cy="16" r="1.7"/></g></svg></button><b class="ta-n">${i+1}</b><button type="button" class="ta-pic" data-t="pic" aria-label="Picture for step ${i+1}">${pic(r?spic(s):s.p)||"<small>Add a picture</small>"}</button>
 <div class="ta-w">${r?`<a class="ta-ref" href="#ta-${r.id}" data-go="ta-${r.id}">${esc(nm(r))}</a><small>${n_(r.steps.length,"step")}: ${esc(r.steps.map(x=>x.w).filter(Boolean).join(", "))}</small>`:ed("w",s.w||(s.r?sname(s):""),ro?"What happens":"What to do","div","ta-sw")}${ed("h",s.h,ro?"Time or note":"Cue or hint","div","ta-sh")}</div>
 ${r?`<span class="ta-min">${dur(mins(r))}</span>`:`<label class="ta-min"><input type="number" min="0" max="600" step="any" inputmode="decimal" data-e="m" value="${s.m||""}" aria-label="Minutes for step ${i+1}"> min</label>`}<button type="button" class="ta-x" data-t="del" aria-label="Remove step ${i+1}">&times;</button></li>`}
function page1(V,o){
 const ro=o.kind==="ro",st=flat(o),others=all().filter(x=>x.kind==="ta"&&x!==o),used=ro?[]:all().filter(x=>x.kind==="ro"&&x.steps.some(s=>s.r===o.id));
 V.innerHTML=`<div class="pe-free ta" data-item="${o.id}"><p class="noprint" style="margin:6px 0"><a style="color:inherit;font-weight:800" href="#ta" data-go="ta">All task analyses and routines</a></p>${who()}
 <section class="ta-head"><button type="button" class="ta-pic big" data-t="pic" aria-label="Picture for the title">${pic(o.pic)||"<small>Add a picture</small>"}</button><div><span class="ta-kind">${ro?"Routine":"Task analysis"}</span>${ed("t",o.t,ro?"Name this routine":"Name this job","h2","ta-t")}<div class="row ta-meta"><select data-e="area" aria-label="Area"><option value="">Pick an area</option>${AREAS().map(a=>`<option${a===o.area?" selected":""}>${esc(a)}</option>`).join("")}</select><span data-sum>${sum(o)}</span></div></div></section>
 <div class="row noprint ta-go"><button type="button" class="btn" data-t="show">Show step by step</button><button type="button" class="btn ghost" data-t="print">Print</button><button type="button" class="btn ghost" data-t="vs">Open with timers in Visuals Studio</button><button type="button" class="btn ghost" data-t="copy">Make a copy</button></div>
 <section class="pbox"><h3 class="lsec">${ro?"What happens, in order":"Steps"}</h3><ol class="ta-steps">${o.steps.map((s,i)=>row(o,s,i)).join("")}</ol>
 <div class="row noprint">${ro?`<select data-t="addref" aria-label="Add a task analysis"><option value="">Add a task analysis</option>${others.map(x=>`<option value="${x.id}">${esc(nm(x))}</option>`).join("")}</select>`:""}<button type="button" class="btn" data-t="add">${ro?"Add something else":"Add a step"}</button><button type="button" class="btn ghost" data-t="many">Add a list</button><button type="button" class="btn ghost" data-t="guess">Find pictures for me</button></div>
 <p class="note noprint">Tap words to change them and a picture to swap it. Drag the dots to move a step. Everything saves when you tap off.</p></section>
 <section class="pbox"><h3 class="lsec">${ro?"About this routine":"How to teach it"}</h3>${ro?"":`<div class="ta-how" role="radiogroup" aria-label="Which step to teach first">${Object.entries(HOW).map(([k,[t,d]])=>`<label class="${(o.how||"total")===k?"on":""}"><input type="radio" name="ta-how" data-e="how" value="${k}"${(o.how||"total")===k?" checked":""}><b>${t}</b><small>${d}</small></label>`).join("")}</div>`}
 <div class="pgrid">${(ro?[["cue","When it starts","The time, or what tells everyone to begin"],["mat","What you need","One per line"],["safety","Safety","What to watch for"],["notes","Notes","Anything staff should know"]]:[["goal","Goal","What finished looks like"],["cue","What tells them to start","Like: the feed bucket is out"],["mat","What you need","One per line"],["safety","Safety","What to watch for"],["track","Count it as learned when","Like: all steps on their own, 3 days in a row"],["notes","Notes","Anything staff should know"]]).map(([k,l,p])=>`<div class="pf"><b>${l}</b>${ed(k,o[k],p)}</div>`).join("")}</div></section>
 <section class="pbox"><h3 class="lsec">Tags</h3><div class="tgedit">${A().TK.map(K=>tagPick(o,K)).join("")}</div><div class="pgrid" style="margin-top:14px"><div class="pf"><b>AFLS item codes</b>${ed("items",o.items,"Like BC2, SH8")}<div class="tgs" data-codes style="margin-top:6px">${codes(o)}</div></div></div></section>
 ${used.length?`<p class="note">Used in ${used.map(x=>`<a href="#ta-${x.id}" data-go="ta-${x.id}">${esc(nm(x))}</a>`).join(", ")}. Changes here show there too.</p>`:""}
 <p class="noprint"><button type="button" class="btn ghost" data-t="gone">Remove this ${ro?"routine":"task analysis"}</button></p></div>`;
 studio()}
const sum=o=>[o.kind==="ro"?n_(o.steps.length,"part")+", "+n_(flat(o).length,"step"):n_(o.steps.length,"step"),dur(mins(o))].filter(Boolean).join(", ");
const topts=k=>{const L=A().tagOpts(k);all().forEach(o=>(o[k]||[]).forEach(t=>{if(!L.some(x=>x.toLowerCase()===t.toLowerCase()))L.push(t)}));return L};
function tagPick(o,K){const on=o[K.k]||[];return `<details class="tgpick" data-tk="${K.k}"><summary><b>${K.t}</b> <span class="tgs">${on.map(t=>`<span class="hft tg-${K.k}">${esc(t)}</span>`).join("")||"Pick tags"}</span></summary><div class="tglist">${topts(K.k).map(t=>`<label><input type="checkbox" data-e="tag" value="${esc(t)}"${on.some(x=>x.toLowerCase()===t.toLowerCase())?" checked":""}> ${esc(t)}</label>`).join("")}<label class="tgnew">New tag <input type="text" data-e="newtag" placeholder="Type it, then press Enter"></label></div></details>`}
/* a code the hub knows shows its short name */
const codes=o=>String(o.items||"").split(/[,;\s]+/).map(x=>x.trim().toUpperCase()).filter(Boolean).map(c=>{const n=((window.HF_TAGS||{}).items||{})[c];return n?`<span class="hft tg-it">${esc(c+" "+n)}</span>`:""}).join("");
const item=()=>M[CUR()]&&!M[CUR()].off?M[CUR()]:null;
function steps(o,f){$(".ta-steps").innerHTML=o.steps.map((s,i)=>row(o,s,i)).join("");$("[data-sum]").textContent=sum(o);if(f!==undefined){const e=$(`.ta-row[data-i="${f}"] .ta-sw`);if(e)e.focus()}}

/* ---------- drawing ---------- */
const typing=()=>{const a=document.activeElement;return a&&view().contains(a)&&(a.isContentEditable||/INPUT|SELECT|TEXTAREA/.test(a.tagName))};
let PEND=false,DRAG=null;
function draw(force){if(!on())return;if(DRAG||document.querySelector("dialog[open]")||(!force&&typing())){PEND=true;return}PEND=false;const y=scrollY;page(view(),location.hash.slice(1));scrollTo(0,y)}
document.addEventListener("focusout",()=>setTimeout(()=>{if(PEND&&!typing())draw()},150));
let LAST=0;
function page(V,h){
 const o=item();if(o)page1(V,o);else if(h==="ta-studio")studioPage(V);else if(CUR())V.innerHTML=tabs("")+`<div class="pe-free ta">${who()}<p class="lede">${ID()&&!signin&&!loaded&&!err?"Getting it from the sheet...":"This one isn't here. It may have been removed, or it was made on another device and you need to sign in to see it."}</p><button type="button" class="btn" data-go="ta">See them all</button></div>`;else list(V);
 if(!ID()||signin)hello();if(ID()&&Date.now()-LAST>30000){LAST=Date.now();sync()}}

/* ---------- typing and choosing ---------- */
const clean=s=>s.replace(/\u00a0/g," ").replace(/[ \t]+$/gm,"").replace(/^\n+|\n+$/g,"");
document.addEventListener("focusin",e=>{const t=e.target;if(on()&&t.matches&&t.matches(".ta-ed")&&t.contentEditable!=="plaintext-only")t.contentEditable="true"});
document.addEventListener("paste",e=>{const t=e.target.closest&&e.target.closest(".ta-ed");if(!t)return;e.preventDefault();document.execCommand("insertText",false,e.clipboardData.getData("text/plain"))});
document.addEventListener("keydown",e=>{const t=e.target;if(!on()||!t.closest)return;
 if(t.matches(".ta-ed")){e.stopPropagation();if(e.key==="Escape"){e.preventDefault();t.blur()}return}
 if(t.dataset.grip!==undefined&&(e.key==="ArrowUp"||e.key==="ArrowDown")){e.preventDefault();const o=item(),i=+t.closest(".ta-row").dataset.i,j=i+(e.key==="ArrowUp"?-1:1);if(j<0||j>=o.steps.length)return;o.steps.splice(j,0,o.steps.splice(i,1)[0]);touch(o);steps(o);$(`.ta-row[data-i="${j}"] [data-grip]`).focus()}},true);
function commit(t){const o=item();if(!o)return;const k=t.dataset.e,v=clean(t.innerText||""),r=t.closest(".ta-row");
 if(r){const s=o.steps[+r.dataset.i];if(!s||(s[k]||"")===v)return;if(v)s[k]=v;else delete s[k];if(k==="w")delete s.r}else{if((o[k]||"")===v)return;o[k]=v;if(k==="items"){const c=$("[data-codes]");if(c)c.innerHTML=codes(o)}}
 if(!v)t.textContent="";touch(o)}
document.addEventListener("focusout",e=>{const t=e.target;if(on()&&t.matches&&t.matches(".ta-ed"))commit(t)});
/* leaving the page or switching apps keeps what's being typed */
addEventListener("pagehide",()=>{const a=document.activeElement;if(on()&&a&&a.matches&&a.matches(".ta-ed"))commit(a)});
document.addEventListener("input",e=>{const t=e.target;if(!on()||!t.dataset)return;if(t.dataset.f==="q"){F.q=t.value;const p=t.selectionStart;list(view());const n=$('[data-f="q"]');if(n){n.focus();n.setSelectionRange(p,p)}}else if(t.dataset.sq!==undefined){SQ=t.value;studio().then(slist)}});
document.addEventListener("change",e=>{const t=e.target;if(!on()||!t.dataset)return;const o=item(),k=t.dataset.e;
 if(t.dataset.f==="kind"||t.dataset.f==="area"){F[t.dataset.f]=t.value;list(view());return}
 if(t.dataset.t==="from"&&t.value){fromAct(+t.value);return}
 if(!o)return;
 if(t.dataset.t==="addref"){if(t.value){o.steps.push({r:t.value,w:nm(M[t.value])});touch(o);t.value="";steps(o)}return}
 if(k==="area"||k==="how"){o[k]=t.value;touch(o);if(k==="how")$$(".ta-how label").forEach(l=>l.classList.toggle("on",l.contains(t)))}
 else if(k==="m"){const s=o.steps[+t.closest(".ta-row").dataset.i],v=Math.max(0,Math.min(600,parseFloat(t.value)||0));if(v)s.m=v;else delete s.m;touch(o);$("[data-sum]").textContent=sum(o)}
 else if(k==="tag"||k==="newtag"){const b=t.closest("[data-tk]"),K=A().TK.find(x=>x.k===b.dataset.tk);let L=$$('[data-e="tag"]:checked',b).map(x=>x.value);if(k==="newtag"){const v=t.value.replace(/\s+/g," ").trim();if(!v)return;const s=topts(K.k).find(x=>x.toLowerCase()===v.toLowerCase())||v;if(!L.includes(s))L.push(s)}o[K.k]=L;touch(o);const d=document.createElement("div");d.innerHTML=tagPick(o,K);d.firstChild.open=true;b.replaceWith(d.firstChild)}});
document.addEventListener("submit",e=>{const f=e.target;if(!f.matches("[data-tain]"))return;e.preventDefault();jset("hfh-sup-id",{name:f.n.value.trim(),site:f.s.value,code:f.c.value.trim()});NOGO=0;signin=false;err="";document.activeElement.blur();draw(true);sync().then(()=>{if(!err)toast("Signed in. What you make is saved for everyone.")})});
function fromAct(n){const l=A().LN(n);if(!l)return;const P=A().PLN(l),L=v=>A().lines(v);make({t:P.title||"",area:l.u.name,goal:P.goal||"",mat:L(P.mat).join("\n"),safety:L(P.safety).join("\n"),afls:L(P.afls),ef:L(P.ef),sel:L(P.sel),items:P.items||"",steps:L(P.steps).map(w=>({w}))})}

/* ---------- taps ---------- */
document.addEventListener("click",e=>{const b=e.target.closest&&e.target.closest("[data-t]");if(!b||b.tagName==="SELECT")return;const a=b.dataset.t;
 if(a==="fromact"){fromAct(+b.dataset.n);return}
 if(!on())return;
 if(a==="new"){make({kind:b.dataset.k});setTimeout(()=>{const t=$(".ta-t");if(t)t.focus()},80);return}
 if(a==="use"){studio().then(S=>{const k=b.dataset.b,x=(k[0]==="m"?S.mine():S.bank())[+k.slice(1)];if(x)make(fromStudio(x,b.dataset.k))});return}
 const o=item();if(!o)return;const r=b.closest(".ta-row"),i=r?+r.dataset.i:-1;
 if(a==="add"){o.steps.push({w:""});touch(o);steps(o,o.steps.length-1)}
 else if(a==="del"){const s=o.steps.splice(i,1)[0];touch(o);steps(o);toast("Step removed.",()=>{o.steps.splice(i,0,s);touch(o);if(item()===o)steps(o)})}
 else if(a==="pic"){const s=r?o.steps[i]:null;pickPic(word(s?sname(s):o.t),p=>{if(s){if(p)s.p=p;else delete s.p}else o.pic=p;touch(o);if(item()!==o)return;if(s)steps(o);else b.innerHTML=pic(o.pic)||"<small>Add a picture</small>"})}
 else if(a==="many"){const d=box("Add a list",`<p>Type or paste the steps, one on each line.</p><textarea rows="9" aria-label="Steps, one on each line"></textarea><button type="button" class="btn" data-ok>Add these</button>`);d.querySelector("textarea").focus();d.querySelector("[data-ok]").onclick=()=>{const L=d.querySelector("textarea").value.split("\n").map(x=>x.replace(/^\s*(\d+[.)]|[-*\u2022])\s*/,"").trim()).filter(Boolean);d.close();if(!L.length)return;o.steps=o.steps.filter(s=>s.w||s.p||s.r).concat(L.map(w=>({w})));touch(o);steps(o)}}
 else if(a==="guess")guessAll(o,b)
 else if(a==="copy"){const c=JSON.parse(JSON.stringify(data(o)));c.t=nm(o)+" copy";make(c);toast("This is the copy.")}
 else if(a==="gone"){if(!b.dataset.sure){b.dataset.sure=1;b.textContent="Tap again to remove it";return}drop(o)}
 else if(a==="show")show(o)
 else if(a==="vs")openVS(o)
 else if(a==="print")printBox(o)});
async function guessAll(o,b){const L=o.steps.filter(s=>!s.p&&!ref(s)&&s.w);if(!L.length){toast("Every step already has a picture.");return}const t=b.textContent;b.disabled=true;b.textContent="Looking...";let n=0;
 for(const s of L){const p=await guess(s.w).catch(()=>"");if(p&&!s.p){s.p=p;n++}}
 b.disabled=false;b.textContent=t;if(n)touch(o);if(item()===o)steps(o);toast(n?`Added ${n_(n,"picture")}. Check them, and tap any that don't fit.`:"No pictures found. Tap a step's picture to search for one.")}

/* drag to move: the row follows the finger, the others make room */
document.addEventListener("pointerdown",e=>{const g=e.target.closest&&e.target.closest("[data-grip]");if(!g||!on()||e.button)return;e.preventDefault();const r=g.closest(".ta-row");DRAG={r,id:e.pointerId};try{g.setPointerCapture(e.pointerId)}catch(x){}r.classList.add("drag")});
document.addEventListener("pointermove",e=>{if(!DRAG||e.pointerId!==DRAG.id)return;const r=DRAG.r,y=e.clientY;if(y<70)scrollBy(0,-12);else if(y>innerHeight-70)scrollBy(0,12);
 const L=[...r.parentNode.children],i=L.indexOf(r),p=L[i-1],n=L[i+1];if(p){const b=p.getBoundingClientRect();if(y<b.top+b.height/2){p.before(r);return}}if(n){const b=n.getBoundingClientRect();if(y>b.top+b.height/2)n.after(r)}});
const dragEnd=e=>{if(!DRAG||e.pointerId!==DRAG.id)return;const r=DRAG.r;DRAG=null;r.classList.remove("drag");const o=item();if(!o)return;const ord=$$(".ta-row").map(x=>+x.dataset.i);if(ord.some((x,i)=>x!==i)){o.steps=ord.map(i=>o.steps[i]);touch(o)}steps(o)};
document.addEventListener("pointerup",dragEnd);document.addEventListener("pointercancel",dragEnd);

/* ---------- show step by step ---------- */
function show(o){const L=flat(o);if(!L.length){toast("Add a step first.");return}let i=0;const d=box(nm(o),`<div class="ta-show"></div>`,"full");
 const paint=()=>{const s=L[i],end=i>=L.length;d.querySelector(".ta-show").innerHTML=end?`<div class="ta-sp">${pic("data/pics/check-mark-button.svg")}</div><h2>All done</h2><div class="row"><button type="button" class="btn ghost" data-s="-1">Back</button><button type="button" class="btn" data-s="0">Start over</button></div>`:`<p class="ta-prog">${s.job?esc(s.job)+": step "+s.i+" of "+s.n:"Step "+(i+1)+" of "+L.length}</p><div class="ta-bar"><i style="width:${(i/L.length)*100}%"></i></div><div class="ta-sp">${pic(s.p)}</div><h2>${esc(s.w).replace(/\n/g,"<br>")}</h2>${s.h?`<p class="ta-hint">${esc(s.h)}</p>`:""}<div class="row">${i?`<button type="button" class="btn ghost" data-s="-1">Back</button>`:""}${window.speechSynthesis?`<button type="button" class="btn ghost" data-s="say">Read it to me</button>`:""}<button type="button" class="btn" data-s="1">Done</button></div>`;const n=d.querySelector('[data-s="1"],[data-s="0"]');if(n)n.focus()};
 d.addEventListener("click",e=>{const b=e.target.closest("[data-s]");if(!b)return;const v=b.dataset.s;if(v==="say"){speechSynthesis.cancel();speechSynthesis.speak(new SpeechSynthesisUtterance(L[i].w));return}i=v==="0"?0:Math.max(0,i+ +v);paint()});
 d.addEventListener("keydown",e=>{if(e.key==="ArrowRight"&&i<L.length){i++;paint()}else if(e.key==="ArrowLeft"&&i){i--;paint()}});d.addEventListener("close",()=>{if(window.speechSynthesis)speechSynthesis.cancel();if(PEND)draw()});paint()}

/* ---------- open in Visuals Studio: the link carries the routine, the same way the studio's own links do ---------- */
function vsLink(o){const abs=p=>/^data\/pics/.test(p)?new URL(p,location.href).href:/^data:/.test(p||"")?"":p||"",L=flat(o);
 const P={id:o.id,name:nm(o),emoji:o.pic&&!isImg(o.pic)?o.pic:"",source:"routine",style:"steps",steps:L.map(s=>({what:s.w,pic:abs(s.p),min:+s.m||2})),opts:{autoNext:false,names:true}};
 const b=btoa(unescape(encodeURIComponent(JSON.stringify(P)))).replace(/\+/g,"-").replace(/\//g,"_").replace(/=+$/,"");return b.length<7000?SV.path+"hubs/timers/?run="+o.id+"&share=1#t="+b:""}
function openVS(o){if(!flat(o).length){toast("Add a step first.");return}const u=vsLink(o);if(!u){toast("This one is too long for a Visuals Studio link. Open its task analyses one at a time.");return}window.open(u,"_blank","noopener");if(flat(o).some(s=>/^data:/.test(s.p||"")))toast("Your own photos don't go along to Visuals Studio. The other pictures do.")}

/* ---------- print ---------- */
function printBox(o){if(!flat(o).length){toast("Add a step first.");return}
 const d=box("Print",`<div class="ta-pr">${[["list","Step list","Pictures and words, with a box to check off"],["cards","Picture cards","Big cards to cut apart or put on a strip"],["data","Data sheet","Every step, with room for 10 tries and how much help was needed"]].map(([k,t,x])=>`<button type="button" data-p="${k}"><b>${t}</b><small>${x}</small></button>`).join("")}</div>`);
 d.addEventListener("click",e=>{const b=e.target.closest("[data-p]");if(b){d.close();printIt(o,b.dataset.p)}})}
function sheet(o,k){const L=flat(o),ro=o.kind==="ro",ara=L.concat([{p:o.pic}]).some(s=>/arasaac/.test(s.p||"")),cred=ara?`<p class="c">Picture symbols by Sergio Palao, ARASAAC (arasaac.org), CC BY-NC-SA, property of the Government of Aragón, Spain.</p>`:"";
 const P=p=>p?isImg(p)?`<img src="${esc(p)}" alt="">`:`<span class="e">${esc(p)}</span>`:"",W=s=>esc(s.w).replace(/\n/g,"<br>"),head=`<h1>${P(o.pic)}${esc(nm(o))}</h1>`;
 const job=(s,n)=>s.job&&s.i===1?`<tr><th colspan="${n}" class="j">${esc(s.job)}</th></tr>`:"";
 if(k==="cards")return head+`<div class="cards">${L.map((s,i)=>`<div><i>${i+1}</i>${P(s.p)}<b>${W(s)}</b></div>`).join("")}</div>`+cred;
 const facts=[["goal","Goal"],["cue",ro?"When it starts":"Start when"],["mat","You need"],["safety","Safety"]].filter(([f])=>o[f]).map(([f,t])=>`<p><b>${t}:</b> ${esc(o[f]).replace(/\n/g,", ")}</p>`).join("");
 if(k==="list")return head+facts+`<table class="l">${L.map((s,i)=>job(s,4)+`<tr><td class="n">${i+1}</td><td class="p">${P(s.p)}</td><td class="w"><b>${W(s)}</b>${s.h?`<small>${esc(s.h)}</small>`:""}</td><td class="k"><span></span></td></tr>`).join("")}</table>`+cred;
 const T10=Array(10).fill("<td></td>").join("");
 return head+`<p class="f"><b>Who:</b> <u></u> <b>Month:</b> <u></u></p>${o.goal?`<p><b>Goal:</b> ${esc(o.goal)}</p>`:""}<p>${ro?"":`<b>Teach:</b> ${HOW[o.how||"total"][0]}. `}${o.track?`<b>Learned when:</b> ${esc(o.track)}`:""}</p><table class="d"><thead><tr><th class="s">Date</th>${T10}</tr><tr><th class="s">Staff initials</th>${T10}</tr></thead><tbody>${L.map((s,i)=>job(s,11)+`<tr><th class="s">${i+1}. ${W(s)}</th>${T10}</tr>`).join("")}<tr><th class="s t">Steps on their own, out of ${L.length}</th>${T10}</tr></tbody></table><p class="key">${KEY.map(([a,b])=>`<span><b>${a}</b> ${b}</span>`).join("")}</p><p class="c">Write one letter in each box. Once it's filled in, keep this page with the person's own records, not with the shared papers.</p>`+(ara&&/arasaac/.test(o.pic||"")?cred:"")}
function printIt(o,k){const w=window.open("","_blank");if(!w){toast("Allow pop-ups to print.");return}
 w.document.write(`<!DOCTYPE html><html><head><base href="${esc(location.href.split("#")[0])}"><title>${esc(nm(o))}</title><style>@page{size:letter ${k==="data"?"landscape":"portrait"};margin:.5in}*{box-sizing:border-box;-webkit-print-color-adjust:exact;print-color-adjust:exact}body{margin:0;font:600 15px/1.35 Nunito,Arial,sans-serif;color:#13201f}h1{font-size:28px;margin:0 0 8px;display:flex;align-items:center;gap:12px}h1 img{width:52px;height:52px;object-fit:contain}h1 .e{font-size:44px;line-height:1}p{margin:3px 0}table{border-collapse:collapse;width:100%;margin-top:10px}tr,.cards>div{break-inside:avoid}.j{text-align:left;font-size:18px;padding:12px 4px 4px}.l td{border-bottom:2px solid #b8c2bf;padding:7px 6px;vertical-align:middle}.l .n{width:34px;font-size:20px;font-weight:900}.l .p{width:84px;text-align:center}.l .p img{width:70px;height:70px;object-fit:contain;display:block;margin:auto}.l .p .e{font-size:54px;line-height:1.15}.l .w{font-size:20px}.l small{display:block;font-size:14px;color:#4d6260}.l .k{width:48px}.l .k span{display:block;width:32px;height:32px;border:3px solid #13201f;border-radius:6px}.cards{display:grid;grid-template-columns:repeat(3,1fr);gap:0}.cards>div{border:1.5px dashed #7c8a87;height:2.95in;padding:10px;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:8px;text-align:center;position:relative;font-size:19px;overflow:hidden}.cards i{position:absolute;left:10px;top:6px;font:900 18px Arial}.cards img{width:150px;height:150px;object-fit:contain}.cards .e{font-size:112px;line-height:1.1}.d td,.d th{border:1.5px solid #13201f;height:30px}.d .s{width:34%;text-align:left;padding:3px 7px;font-size:14px}.d .j{border:0}.d .t{background:#eef3ec}.d thead{display:table-header-group}.key{display:flex;flex-wrap:wrap;gap:4px 18px;margin-top:10px}.f u{display:inline-block;width:200px;border-bottom:1.5px solid #13201f;text-decoration:none;margin-right:18px}.c{font-size:11px;color:#4d6260;margin-top:8px}</style></head><body>${sheet(o,k)}</body></html>`);
 w.document.close();Promise.race([Promise.all([...w.document.images].map(i=>i.complete?0:new Promise(r=>{i.onload=i.onerror=r}))),new Promise(r=>setTimeout(r,6000))]).then(()=>setTimeout(()=>{w.focus();w.print()},200))}

window.YCH_TA={only(a){F.area=a;F.kind=F.q=""},page,sheet,flat,vsLink};
})();
