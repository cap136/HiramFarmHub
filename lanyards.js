/* Hiram Farm Hub lanyard cards: one template, plus each area's own copy.
   - List cards are the same everywhere unless an area changes its own copy. Fill-in cards save per area.
   - The Emergency card is never saved online. It prints blank to fill in by hand.
   - Editing happens in edit mode (Admin PIN). Saved in data/site.js (lanyard) through edit.js. */
(function(){
"use strict";
const esc=s=>String(s==null?"":s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"})[c]);
const EDITING=()=>document.documentElement.classList.contains("pe-on");
const SITE=()=>(window.YCH_EDIT&&window.YCH_EDIT.site)||window.YCH_SITE||{};
const lget=(k,d)=>{try{const v=localStorage.getItem("hfh-"+k);return v?JSON.parse(v):d}catch(e){return d}};
const lset=(k,v)=>{try{localStorage.setItem("hfh-"+k,JSON.stringify(v))}catch(e){}};
const FILL="FILL IN FOR YOUR AREA";
const DEF={
 "v": 1,
 "squares": true,
 "tpl": [
  {
   "id": "prompt",
   "k": "list",
   "t": "Help and Prompts",
   "sub": "LEAST HELP FIRST",
   "lines": [
    "Set up the space, then wait 5 to 10 seconds",
    "Point or use a picture before words",
    "Say it short. One direction at a time",
    "Show one, then hand it over",
    "Hands-on: ask first, and only if their plan allows it",
    "Success? Help less next time"
   ]
  },
  {
   "id": "choice",
   "k": "list",
   "t": "Choices All Day",
   "sub": "REAL OPTIONS, EVERY TIME",
   "lines": [
    "Offer at least 2 real choices",
    "Use objects, photos or words",
    "Wait quietly for the answer",
    "No means no. Offer something else",
    "Anyone can change their mind",
    "Breaks, food and belongings are never earned"
   ]
  },
  {
   "id": "calm",
   "k": "list",
   "t": "When Someone Is Upset",
   "sub": "CALM, QUIET, SPACE",
   "lines": [
    "Stay to the side. Leave the way out open",
    "Fewer words, soft voice",
    "Take away the demand",
    "Move others away, not the upset person",
    "Follow the person's plan",
    "Call for help early",
    "Talk about it later, not now"
   ]
  },
  {
   "id": "report",
   "k": "list",
   "t": "Something Happened",
   "sub": "SAFE FIRST, THEN REPORT",
   "lines": [
    "Keep people safe. Call 911 in an emergency",
    "Tell your supervisor right away",
    "Some incidents go to the county board within 4 hours",
    "Suspected crime: law enforcement, right away",
    "Write facts, with times. No guesses",
    "Don't investigate it yourself"
   ]
  },
  {
   "id": "rights",
   "k": "list",
   "t": "Rights on the Job",
   "sub": "EVERY PERSON, EVERY DAY",
   "lines": [
    "Respect, privacy and dignity",
    "Their choice, their pace",
    "A safe place, with room for some risk",
    "Their own way to communicate",
    "Being part of the community",
    "Complaining without getting in trouble",
    "Staff can't take rights away"
   ]
  },
  {
   "id": "notes",
   "k": "list",
   "t": "Service Notes",
   "sub": "12 PIECES",
   "lines": [
    "Service, date and place",
    "Person's name and Medicaid number",
    "Provider name and number",
    "What you did, tied to the plan",
    "Start and stop times, units",
    "Group size",
    "Your signature or initials",
    "Finish it the same day"
   ]
  },
  {
   "id": "animals",
   "k": "list",
   "t": "Around the Animals",
   "sub": "GATE, GEAR, HANDS",
   "lines": [
    "One animal, one farmer, staff beside them",
    "Check the gate twice",
    "Stand at the side, never behind",
    "Stop when the animal walks away",
    "Looks sick or upset? Stay out and get staff",
    "Wash hands after, every time"
   ]
  },
  {
   "id": "tools",
   "k": "list",
   "t": "Tools and Kitchen",
   "sub": "BEFORE YOU START",
   "lines": [
    "Right gear, right fit",
    "Count sharp tools out and back in",
    "Points down, two big steps apart",
    "Staff stay at the heat",
    "Check diet, allergy and swallowing plans",
    "Never mix cleaners",
    "Stop if anyone is unsure"
   ]
  },
  {
   "id": "town",
   "k": "list",
   "t": "Out in the Community",
   "sub": "STAND BACK",
   "lines": [
    "Farmers pick the place",
    "Small group, quieter time",
    "Look at the farmer so others do too",
    "Keep private information private",
    "Agree on a signal to leave",
    "Check ride, medicine times and phones"
   ]
  },
  {
   "id": "farm",
   "k": "fill",
   "t": "My Area",
   "sub": "FILL IN FOR YOUR AREA",
   "fields": [
    "Area",
    "Lead staff",
    "Work phone",
    "Open hours",
    "Tools kept",
    "Gear kept",
    "Quiet spot",
    "Restroom"
   ]
  },
  {
   "id": "team",
   "k": "fill",
   "t": "Who to Call",
   "sub": "WORK NUMBERS ONLY",
   "fields": [
    "Program director",
    "On-call supervisor",
    "Front office",
    "Maintenance",
    "Animal vet",
    "Rides"
   ]
  },
  {
   "id": "emerg",
   "k": "fill",
   "safety": true,
   "t": "Emergency",
   "sub": "FILL IN BY HAND",
   "fields": [
    "Address for 911",
    "Fire meeting spot",
    "Tornado shelter",
    "First aid kit",
    "AED",
    "County board 24-hour line",
    "Poison help",
    "On-call supervisor"
   ]
  },
  {
   "id": "sched",
   "k": "sched",
   "t": "Our Day",
   "sub": "FILL IN FOR YOUR AREA",
   "rows": 8
  }
 ],
 "sites": []
};
const clone=o=>JSON.parse(JSON.stringify(o));
const LEAD=()=>window.YCH_LEADS&&window.YCH_LEADS.on()?window.YCH_LEADS:null;
function data(){const L=SITE().lanyard;const d=clone(L&&L.tpl?L:Object.assign({},DEF,L||{}));d.sites=d.sites||[];
 /* a lead's own areas are always there to fill in */
 if(LEAD()&&LEAD().me.can.includes("pages"))LEAD().me.areas.forEach(n=>{const a=LEAD().AREAS[n-1];if(!d.sites.some(x=>x.name===a))d.sites.push({id:"a"+n,name:a,vals:{farm:{Area:a}},sched:[],over:{},off:[],emerg:"hand"})});
 /* add any new default cards */DEF.tpl.forEach(c=>{if(!d.tpl.find(x=>x.id===c.id))d.tpl.push(clone(c))});return d}
function save(d,msg){if(!(window.YCH_EDIT&&window.YCH_EDIT.setLanyard)){toast("Turn on edit mode (Admin) to save.");return false}/* cards that still match the starter set aren't saved, so they don't count as a change */if(LEAD())d.sites=d.sites.filter(x=>!/^a\d$/.test(x.id)||((SITE().lanyard||{}).sites||[]).some(y=>y.id===x.id)||JSON.stringify(x)!==JSON.stringify({id:x.id,name:x.name,vals:{farm:{Area:x.name}},sched:[],over:{},off:[],emerg:"hand"}));["tpl","squares"].forEach(k=>{if(!(SITE().lanyard||{})[k]&&JSON.stringify(d[k])===JSON.stringify(DEF[k]))delete d[k]});window.YCH_EDIT.setLanyard(d);if(msg)toast(msg);return true}
let PICKED=0,TMP_EMERG=null,SEL=lget("lansite",""),SCOPE=lget("lanscope","one"),T=null;
function toast(m){let t=document.getElementById("lan-toast");if(!t){t=document.createElement("div");t.id="lan-toast";t.className="lan-toast";document.body.appendChild(t)}t.textContent=m;t.classList.add("on");clearTimeout(T);T=setTimeout(()=>t.classList.remove("on"),2600)}
const siteOf=(d,id)=>d.sites.find(s=>s.id===id)||null;
function cardFor(d,c,s){if(!s||!s.over||!s.over[c.id])return c;return Object.assign({},c,s.over[c.id],{_own:true})}
const uid=()=>Date.now().toString(36)+Math.random().toString(36).slice(2,5);

/* ---------- one card ---------- */
function cardHTML(d,c,s,ed){
 const own=c._own,edT=ed,isTpl=!s;
 const ce=(f,extra)=>edT?` contenteditable="true" spellcheck="true" data-f="${f}"${extra||""}`:"";
 let body="";
 if(c.k==="list")body=`<div class="lan-lines"${ce("lines")}>${(c.lines||[]).map(x=>`<div>${esc(x)}</div>`).join("")||"<div><br></div>"}</div>`;
 else if(c.k==="fill"){const vals=(s&&s.vals&&s.vals[c.id])||{};
  body=`<div class="lan-fill">${(c.fields||[]).map((lab,i)=>{const v=c.safety?"":(vals[lab]||"");const canVal=ed&&s&&!c.safety;
   return `<div class="lan-row"><span class="lan-lab"${ed?` contenteditable="true" data-f="lab" data-i="${i}"`:""}>${esc(lab)}</span><span class="lan-val${v?"":" blank"}"${canVal?` contenteditable="true" data-v="${esc(lab)}"`:""}>${esc(v)}</span></div>`}).join("")}</div>`}
 else if(c.k==="sched"){const rows=(s&&s.sched)||[];const n=Math.max(c.rows||8,rows.length);let r="";for(let i=0;i<n;i++){const x=rows[i]||["",""];const cv=ed&&s;r+=`<div class="lan-srow"><span class="lan-val lan-time${x[0]?"":" blank"}"${cv?` contenteditable="true" data-s="${i}" data-c="0"`:""}>${esc(x[0])}</span><span class="lan-val${x[1]?"":" blank"}"${cv?` contenteditable="true" data-s="${i}" data-c="1"`:""}>${esc(x[1])}</span></div>`}
  body=`<div class="lan-sched"><div class="lan-srow lan-shead"><b>Time</b><b>Activity</b></div>${r}</div>`}
 return `<div class="lan-card${c.safety?" lan-safe":""}" data-card="${c.id}"><h3${ce("t")}>${esc(c.t)}</h3>${c.sub||ed?`<div class="lan-sub"${ce("sub")}>${esc(c.sub||"")}</div>`:""}${body}${ed&&s&&own?`<button type="button" class="lan-mini pe-free" data-act-lan="reset" data-id="${c.id}">Use the all-areas version again</button>`:""}</div>`;
}
function cardsFor(d,s){const emerg=TMP_EMERG||(s?s.emerg:d.emerg)||"hand";return d.tpl.filter(c=>!(s&&(s.off||[]).includes(c.id))&&!(c.safety&&emerg==="off")).map(c=>cardFor(d,c,s))}
function sheets(d,s,ed){const all=cardsFor(d,s),pages=[];const gen=all.filter(c=>c.k==="list"),loc=all.filter(c=>c.k!=="list");for(let i=0;i<gen.length;i+=6)pages.push({big:false,c:gen.slice(i,i+6)});for(let i=0;i<loc.length;i+=4)pages.push({big:true,c:loc.slice(i,i+4)});
 return pages.map(P=>{const p=P.c;return `<div class="lan-page${P.big?" big":""}">${p.map(c=>`<div class="lan-slot"><div class="lan-tab" aria-hidden="true"><span class="lan-hole"></span></div>${cardHTML(d,c,s,ed)}</div>`).join("")}</div>`}).join("")}

/* ---------- the page ---------- */
function page(V){
 const d=data();{const a=lget("lansite-area","")||(LEAD()&&!PICKED&&LEAD().AREAS[LEAD().me.areas[0]-1])||"",x=a&&d.sites.find(y=>y.name===a);if(x)SEL=x.id;if(lget("lansite-area",""))lset("lansite-area","");PICKED=1}if(SEL&&!siteOf(d,SEL))SEL="";const s=siteOf(d,SEL),ed=EDITING();
 const opts=`<option value="">All areas (template)</option>`+d.sites.map(x=>`<option value="${x.id}"${x.id===SEL?" selected":""}>${esc(x.name)}</option>`).join("");
 const emerg=TMP_EMERG||(s?s.emerg:d.emerg)||"hand";
 V.innerHTML=`<section class="ucover" style="background:var(--soft,#e6f3fb)"><div class="unum long">Lanyard cards</div><h2>Cards staff can carry</h2><p>The same cards for everyone, plus a few to fill in for each area. Print, cut them out and add them to lanyards.</p></section>
 <section class="card lan-bar pe-free noprint">
  <div class="lan-controls"><label class="lan-pick"><b>Area</b><select data-lan="site">${opts}</select></label>
   <div><b>Emergency card</b><div class="row">${[["hand","Fill in by hand"],["off","Leave it off"]].map(([k,l])=>`<button type="button" class="btn ${emerg===k?"":"ghost"}" data-lan="emerg" data-v="${k}" aria-pressed="${emerg===k}">${l}</button>`).join("")}</div></div>
   <div class="lan-actions"><button type="button" class="btn" data-lan="print">Print these cards</button></div></div>
  <p class="note">The Emergency card is never saved on the site. It always prints with blank lines so staff fill it in on site.${s?"":" Pick an area to see and fill in its own cards."}</p>
  ${ed?`<div class="lan-edit"><div><b>When I change a card, change it for</b><div class="row">${s?[["one","This area only"],["all","All areas"]].map(([k,l])=>`<button type="button" class="btn ${SCOPE===k?"":"ghost"}" data-lan="scope" data-v="${k}" aria-pressed="${SCOPE===k}">${l}</button>`).join(""):`<span class="chip">All areas (you are editing the template)</span>`}</div></div>
   ${s?`<div><b>This area</b><div class="row">${LEAD()?`<span class="chip">${esc(s.name)}</span>`:`<span class="lan-name" contenteditable="true" data-lan-name="1">${esc(s.name)}</span><button type="button" class="btn ghost" data-lan="del">${DELQ===s.id?"Tap again to delete":"Delete area"}</button>`}</div>
    <div class="row lan-offs">${d.tpl.filter(c=>!c.safety).map(c=>{const on=!(s.off||[]).includes(c.id);return `<button type="button" class="btn ${on?"":"ghost"}" data-lan="card" data-v="${c.id}" aria-pressed="${on}">${on?"Printing":"Not printing"}: ${esc(cardFor(d,c,s).t)}</button>`}).join("")}</div></div>`:""}
   ${LEAD()?"":`<div><b>Add an area</b><div class="row"><input class="lan-in" data-lan-new placeholder="Area name, like Garden"><button type="button" class="btn" data-lan="add">Add</button></div></div>`}
   <p class="note">Tap any words on a card to change them, then tap off to save. On list cards, each line is one bullet.${s?" Fill-in answers and the schedule always save for this area only.":""}</p></div>`:`<p class="note">To change cards or fill in an area, turn on edit mode (Admin).</p>`}
 </section>
 ${HOWTO}
 <div class="lan-sheets pe-free">${sheets(d,s,ed)}</div>`;
 wire(V);
 fitAll(V);
}
let DELQ="";
function wire(V){
 V.querySelector('[data-lan="site"]').addEventListener("change",e=>{SEL=e.target.value;lset("lansite",SEL);DELQ="";redraw()});
 V.querySelectorAll("[data-lan]").forEach(b=>{if(b.tagName!=="BUTTON")return;b.addEventListener("click",()=>act(b.dataset.lan,b.dataset.v))});
 V.querySelectorAll("[data-act-lan]").forEach(b=>b.addEventListener("click",()=>{const d=data(),s=siteOf(d,SEL);if(s&&s.over){delete s.over[b.dataset.id];save(d,"This card matches all areas again.");redraw()}}));
 const nm=V.querySelector("[data-lan-name]");if(nm)nm.addEventListener("blur",()=>{const d=data(),s=siteOf(d,SEL),v=nm.innerText.trim();if(s&&v&&v!==s.name){s.name=v;save(d,"Area renamed.");redraw()}});
 const ni=V.querySelector("[data-lan-new]");if(ni)ni.addEventListener("keydown",e=>{if(e.key==="Enter"){e.preventDefault();act("add")}});
 V.querySelectorAll(".lan-card [contenteditable]").forEach(el=>{el.classList.add("pe-free");el.addEventListener("blur",()=>edit(el))});
}
function redraw(){const v=document.getElementById("view");if(v&&/^#lanyards/.test(location.hash))page(v)}
function act(a,v){const d=data(),s=siteOf(d,SEL);
 if(a==="print")return print(d,s);
 if(!EDITING()&&a!=="emerg"){toast("Turn on edit mode (Admin) to change this.");return}
 if(a==="scope"){SCOPE=v;lset("lanscope",v);return redraw()}
 if(a==="emerg"){TMP_EMERG=null;if(!EDITING()){/* viewing: only changes what shows and prints on this device */TMP_EMERG=v;return redraw()}if(s)s.emerg=v;else d.emerg=v;save(d,v==="off"?"Emergency card left off.":"Emergency card prints blank to fill in by hand.");return redraw()}
 if(a==="add"){const i=document.querySelector("[data-lan-new]"),n=i&&i.value.trim();if(!n){toast("Type the area's name first.");return}const id=uid();d.sites.push({id,name:n,vals:{farm:{Area:n}},sched:[],over:{},off:[],emerg:"hand"});SEL=id;lset("lansite",id);save(d,n+" added.");return redraw()}
 if(a==="del"&&s){if(DELQ!==s.id){DELQ=s.id;return redraw()}d.sites=d.sites.filter(x=>x.id!==s.id);DELQ="";SEL="";lset("lansite","");save(d,"Area deleted.");return redraw()}
 if(a==="card"&&s){s.off=s.off||[];s.off=s.off.includes(v)?s.off.filter(x=>x!==v):s.off.concat(v);save(d);return redraw()}
}
function edit(el){if(!EDITING())return;const d=data(),s=siteOf(d,SEL);const cardEl=el.closest("[data-card]");if(!cardEl)return;const id=cardEl.dataset.card,base=d.tpl.find(c=>c.id===id);if(!base)return;
 const txt=el.innerText.replace(/ /g," ").trim();
 /* per-location answers */
 if(el.dataset.v!=null&&s){s.vals=s.vals||{};const o=s.vals[id]=s.vals[id]||{};if(txt)o[el.dataset.v]=txt;else delete o[el.dataset.v];if((o[el.dataset.v]||"")===txt&&!txt&&!Object.keys(o).length)delete s.vals[id];save(d);return}
 if(el.dataset.s!=null&&s){s.sched=s.sched||[];const r=+el.dataset.s,c=+el.dataset.c;while(s.sched.length<=r)s.sched.push(["",""]);s.sched[r][c]=txt;while(s.sched.length&&!s.sched[s.sched.length-1][0]&&!s.sched[s.sched.length-1][1])s.sched.pop();save(d);return}
 /* card wording */
 const f=el.dataset.f;const all=!s||SCOPE==="all";
 const cur=cardFor(d,base,s);const val=f==="lines"?el.innerText.split(/\n+/).map(x=>x.replace(/ /g," ").trim()).filter(Boolean):txt;
 if(f==="lab"){const i=+el.dataset.i;const fields=(cur.fields||[]).slice();if(!txt||fields[i]===txt)return;const old=fields[i];fields[i]=txt;
  if(all){base.fields=fields;d.sites.forEach(x=>{if(x.vals&&x.vals[id]&&old in x.vals[id]){x.vals[id][txt]=x.vals[id][old];delete x.vals[id][old]}if(x.over&&x.over[id]&&x.over[id].fields)x.over[id].fields=x.over[id].fields.map(y=>y===old?txt:y)})}
  else{s.over=s.over||{};s.over[id]=Object.assign(s.over[id]||{},{fields});if(s.vals&&s.vals[id]&&old in s.vals[id]){s.vals[id][txt]=s.vals[id][old];delete s.vals[id][old]}}
  save(d,all?"Changed for all areas.":"Changed for this area only.");return redraw()}
 if(JSON.stringify(cur[f]||(f==="lines"?[]:""))===JSON.stringify(val))return;
 if(all){base[f]=val;if(s&&s.over&&s.over[id]){delete s.over[id][f];if(!Object.keys(s.over[id]).length)delete s.over[id]}save(d,s?"Changed for all areas.":"Template changed for all areas.")}
 else{s.over=s.over||{};s.over[id]=Object.assign(s.over[id]||{},{[f]:val});save(d,"Changed for this area only.")}
 redraw();
}
function print(d,s){
 const html=sheets(d,s,false),title=(s?s.name+" ":"")+"lanyard cards";const w=window.open("","_blank");if(!w){toast("Allow pop-ups to print.");return}
 w.document.write(`<!DOCTYPE html><html><head><title>${esc(title)}</title><link href="https://fonts.googleapis.com/css2?family=Lilita+One&family=Nunito:wght@600;800;900&display=swap" rel="stylesheet"><style>${PRINTCSS}</style></head><body>${html}</body></html>`);w.document.close();w.focus();const fit=()=>{try{(new Function(FITJS+";lanFit(arguments[0])"))(w.document)}catch(e){}};fit();setTimeout(()=>{fit();w.print()},1200)}
const PRINTCSS=`@page{size:letter;margin:0}body{margin:0;font-family:Nunito,Arial,sans-serif;color:#13201f}
.lan-page{width:8.5in;height:11in;box-sizing:border-box;padding:.3in .55in;display:grid;grid-template-columns:repeat(2,2.95in);grid-template-rows:repeat(3,3.35in);column-gap:.4in;row-gap:.18in;justify-content:center;align-content:center;page-break-after:always;break-after:page}
.lan-slot{position:relative;display:flex;flex-direction:column;align-items:center}
.lan-tab{width:.9in;height:.42in;border:3px solid #13201f;border-bottom:0;border-radius:.16in .16in 0 0;background:#fff;display:grid;place-items:center;box-sizing:border-box;margin-bottom:-3px;position:relative;z-index:1}
.lan-hole{width:.2in;height:.2in;border:2px dashed #13201f;border-radius:50%;box-sizing:border-box}
.lan-card{width:2.95in;height:2.95in;border:4px solid #13201f;padding:.12in .15in;box-sizing:border-box;overflow:hidden;font-size:11px;line-height:1.25;display:flex;flex-direction:column;background:#fff}
.lan-card h3{font-family:Nunito,Arial,sans-serif;font-weight:900;font-size:1.55em;text-align:center;margin:0;line-height:1.1}
.lan-sub{text-align:center;color:#2f6fb3;font-weight:900;font-size:.82em;letter-spacing:.12em;margin:2px 0 4px}
.lan-lines,.lan-fill,.lan-sched{flex:1;display:flex;flex-direction:column;justify-content:space-evenly;min-height:0}
.lan-lines>div{position:relative;padding:2px 0 2px 12px;border-bottom:1px dotted #b9c3c2}.lan-lines>div:last-child{border-bottom:0}.lan-lines>div:before{content:"";position:absolute;left:2px;top:.6em;width:5px;height:5px;border-radius:50%;background:#13201f}
.lan-row{display:flex;gap:5px;align-items:flex-end}.lan-lab{white-space:nowrap}.lan-lab:after{content:":"}
.lan-val{flex:1;border-bottom:1px solid #13201f;min-height:1.1em;font-weight:800}
.lan-sched .lan-srow{display:grid;grid-template-columns:.8in 1fr;gap:8px;align-items:end}
.lan-page.big{grid-template-columns:repeat(2,3.65in);grid-template-rows:repeat(2,4.9in);column-gap:.35in;row-gap:.2in}
.lan-page.big .lan-card{width:3.65in;height:4.45in;padding:.16in .2in}
.lan-page.big .lan-sched .lan-srow{grid-template-columns:1in 1fr}`;
const FITJS=`function lanFit(root){(root||document).querySelectorAll(".lan-card").forEach(c=>{let f=c.closest(".big")?17:13;c.style.fontSize=f+"px";const body=c.querySelector(".lan-lines,.lan-fill,.lan-sched");const over=()=>{if(!body)return c.scrollHeight>c.clientHeight+1;const kids=[...body.children];const need=kids.reduce((a,k)=>a+k.offsetHeight,0);return need>body.clientHeight+1||c.scrollHeight>c.clientHeight+1};while(f>8&&over()){f-=.5;c.style.fontSize=f+"px"}})}`;
const HOWTO=`<section class="card lan-how noprint"><h3 class="lsec">How to print and put them together</h3><div class="lan-steps">${[
 ["Print",'<rect x="14" y="30" width="72" height="34" rx="6" fill="#e6f3fb" stroke="#13201f" stroke-width="4"/><rect x="26" y="10" width="48" height="22" fill="#fff" stroke="#13201f" stroke-width="4"/><rect x="26" y="56" width="48" height="30" fill="#fff" stroke="#13201f" stroke-width="4"/><path d="M34 66h32M34 74h22" stroke="#13201f" stroke-width="3"/>',"Print at actual size (100%, not Fit to page) on cardstock. Each page holds 6 cards."],
 ["Cut",'<rect x="20" y="24" width="44" height="52" fill="#fff" stroke="#13201f" stroke-width="4" stroke-dasharray="7 5"/><rect x="33" y="12" width="18" height="12" fill="#fff" stroke="#13201f" stroke-width="3" stroke-dasharray="5 4"/><circle cx="74" cy="70" r="8" fill="none" stroke="#ff5a5f" stroke-width="4"/><circle cx="84" cy="54" r="8" fill="none" stroke="#ff5a5f" stroke-width="4"/><path d="M70 62l16-28M78 62L62 36" stroke="#13201f" stroke-width="4" stroke-linecap="round"/>',"Cut around the outside edge of each card, keeping the tab on top."],
 ["Laminate",'<rect x="16" y="14" width="68" height="72" rx="8" fill="#bfe6ff" fill-opacity=".6" stroke="#4b8bff" stroke-width="4"/><rect x="28" y="30" width="44" height="46" fill="#fff" stroke="#13201f" stroke-width="4"/><rect x="41" y="20" width="18" height="10" fill="#fff" stroke="#13201f" stroke-width="3"/>',"Laminate, then trim with a thin clear edge left around each card and tab."],
 ["Punch",'<rect x="30" y="38" width="40" height="48" fill="#fff" stroke="#13201f" stroke-width="4"/><rect x="40" y="22" width="20" height="16" fill="#fff" stroke="#13201f" stroke-width="4"/><circle cx="50" cy="30" r="4" fill="#13201f"/><path d="M50 4v14" stroke="#ff5a5f" stroke-width="4" stroke-linecap="round"/><path d="M44 12l6 6 6-6" fill="none" stroke="#ff5a5f" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>',"Punch a hole in the circle on each tab. The tabs all sit in the same spot, so the cards line up."],
 ["Ring",'<circle cx="50" cy="22" r="13" fill="none" stroke="#9aa5a4" stroke-width="5"/><rect x="26" y="34" width="48" height="52" fill="#ffd23f" stroke="#13201f" stroke-width="4"/><rect x="30" y="30" width="48" height="52" fill="#fff" stroke="#13201f" stroke-width="4"/><path d="M38 48h32M38 58h32M38 68h22" stroke="#13201f" stroke-width="3"/>',"Put the cards in order on a 1-inch binder ring and clip it to the lanyard."]
].map(([t,svg,d],i)=>`<div class="lan-step"><svg viewBox="0 0 100 96" aria-hidden="true">${svg}</svg><b>${i+1}. ${t}</b><p>${d}</p></div>`).join("")}</div><p class="note">Fill in the Emergency card by hand before laminating, or use a dry-erase marker after.</p></section>`;
function fitAll(V){try{(new Function(FITJS+";lanFit(arguments[0])"))(V)}catch(e){}}
window.YCH_LAN={page,redraw,def:DEF};
{const st=document.createElement("style");st.textContent=PRINTCSS.replace(/@page\{[^}]*\}body\{[^}]*\}/,"").replace(/(^|\})\s*([^{}]+)\{/g,(m,a,sel)=>a+sel.split(",").map(x=>".lan-sheets "+x.trim()).join(",")+"{")+`.lan-sheets{overflow-x:auto;padding:6px 0 30px}.lan-sheets .lan-page{background:#fff;margin:0 auto 24px;box-shadow:0 4px 18px #0002;font-family:Nunito,Arial,sans-serif;color:#13201f}.lan-sheets [contenteditable]{outline:2px dashed #ff4fa366;outline-offset:2px;border-radius:3px;cursor:text}.lan-sheets [contenteditable]:focus{outline:3px solid #ffd60a}.lan-sheets .lan-val.blank[contenteditable]:empty:before{content:"tap to fill";opacity:.35;font-weight:600}.lan-mini{position:absolute;bottom:4px;left:50%;transform:translateX(-50%);font:800 11px Nunito,sans-serif;border:2px solid #13201f;border-radius:8px;background:#fff7c2;padding:3px 8px;cursor:pointer}.lan-sheets .lan-card{position:relative}.lan-how .lan-steps{display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:12px}.lan-step{border:2px solid #13201f;border-radius:14px;padding:10px;background:#fff;text-align:center}.lan-step svg{width:80px;height:78px}.lan-step b{display:block;font-size:16px}.lan-step p{margin:4px 0 0;font-weight:700;font-size:13px;line-height:1.35}.lan-sheets .lan-safe{background:repeating-linear-gradient(45deg,#fff 0 12px,#fff8e6 12px 24px)}`;document.head.appendChild(st)}
let was=EDITING();new MutationObserver(()=>{const n=EDITING();if(n!==was){was=n;redraw()}}).observe(document.documentElement,{attributes:true,attributeFilter:["class"]});
})();
