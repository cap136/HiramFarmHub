/* Hiram Farm Hub: lead hubs (Dec 30 2026)
   #hubs = the lead hubs, #hubs-<id> = one hub, #roles = the owner's screen (who leads what, what waits for an OK, what changed).
   - Titles, areas, controls and PINs live in the private Hiram Farm Supplies sheet (apps-script/supplies/Code.gs, last section).
   - A lead signs in with a PIN and uses the same page editor. Their own hub and areas go live right away; pages everyone uses wait for the owner.
   - Changes that are live are read from the sheet and laid over the site's own files, so no GitHub key is needed.
   - edit.js and pe-editor.js call mergeX (lay the changes on), stripX (take them off before saving a file) and saveX. */
(function(){
"use strict";
const API=()=>(window.YCH_SUP_CFG||{}).api||"",OWNER_NAME="Caitlin";
const AREAS=["Animal Care","Garden","Crafts","Retail","Home Base","Daily Living","Community","Vocational Skills"];
const CAN=[["pages","Their area's pages","Activities, daily schedule, lanyard cards and visuals"],["supplies","Supplies and land plans","Requests and counts for their area, crops and builds"],["tasks","Jobs and notices","Give jobs, post updates for staff"],["look","Look and layout","Colors, pictures, moving things on their pages"]];
const TINTS=["#d9ecd6","#fdeeb5","#fde0cf","#ead9f3","#d5e6fb","#cfeeed","#fbdbe6","#e9ecd0"];
const esc=s=>String(s==null?"":s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"})[c]);
const jg=(k,d)=>{try{const v=localStorage.getItem("hfh-"+k);return v?JSON.parse(v):d}catch(e){return d}},js=(k,v)=>{try{v==null?localStorage.removeItem("hfh-"+k):localStorage.setItem("hfh-"+k,JSON.stringify(v))}catch(e){}};
const cl=v=>v===undefined?undefined:JSON.parse(JSON.stringify(v));
const canon=v=>v===undefined?"none":JSON.stringify(v,(k,x)=>x&&typeof x==="object"&&!Array.isArray(x)?Object.keys(x).sort().reduce((o,y)=>(o[y]=x[y],o),{}):x);
const same=(a,b)=>canon(a)===canon(b);
const VISITOR=!!(window.CC&&window.CC.mode==="visitor");
let ME=VISITOR?null:jg("lead",null);            /* {token,me} */
let PUB=jg("hubpub",{hubs:[],edits:[],pics:{}}); /* last answer from the sheet, so pages open without waiting */
const ON=()=>!!(ME&&ME.token&&!ME.me.mustChange),L=()=>ME&&ME.me;
const QK=()=>ON()?"lead-q-"+L().lead:"owner-q";
let Q=jg(QK(),{}),MINE=jg("lead-wait",{}),PRE=null,OV={},SB={},PB={},KS={},KP={},T=0,BUSY=false,SENT=false;
const own=()=>jg("owner",null)||(()=>{const i=jg("sup-id",null);return i&&/^admin/i.test(i.code||"")?i:null})();
const theme=n=>{const s=(window.YCH_EDIT&&window.YCH_EDIT.site)||{},t=(s.themes||{})[n];return t&&t.name||AREAS[n-1]||""};
const today=()=>{const d=new Date();return d.getFullYear()+"-"+String(d.getMonth()+1).padStart(2,"0")+"-"+String(d.getDate()).padStart(2,"0")};
const dayTxt=s=>{const [y,m,d]=s.split("-").map(Number);return new Date(y,m-1,d).toLocaleDateString([],{weekday:"short",month:"short",day:"numeric"})};
const when=t=>new Date(t).toLocaleString([],{month:"short",day:"numeric",hour:"numeric",minute:"2-digit"});

async function call(action,body,who){
 const i=who||(ON()?{code:"lead:"+ME.token,name:L().title,site:L().site}:own())||jg("sup-id",null)||{};
 const r=await fetch(API(),{method:"POST",headers:{"Content-Type":"text/plain;charset=utf-8"},body:JSON.stringify(Object.assign({},body,{action,code:i.code||"",name:i.name||"",site:i.site||"Farm storage"}))}),j=await r.json();
 if(!j.ok){const e=new Error(j.error||"That didn't work.");e.signin=j.signin;throw e}return j}
const net=e=>/fetch|network|JSON|load failed/i.test(e.message)?"Can't reach the sheet right now. Check your internet and try again.":e.message;

/* ---------- the site in pieces: "site:plans|7", "pages:u2", "hub:L1|intro" ---------- */
const BYKEY=["plans","themes","unitBg"],WHOLE=["design","visuals","text","hide","order"];
function flatSite(s){const o={};BYKEY.forEach(k=>Object.keys(s[k]||{}).forEach(n=>o[k+"|"+n]=s[k][n]));WHOLE.forEach(k=>{if(s[k]!==undefined)o[k]=s[k]});const y=s.lanyard;if(y){["tpl","squares","emerg"].forEach(k=>{if(y[k]!==undefined)o["lanyard|"+k]=y[k]});(y.sites||[]).forEach(x=>o["lanyard|site|"+x.id]=x)}return o}
function putSite(s,p,v){const m=p.split("|"),set=(o,k)=>{if(v===undefined||v===null)delete o[k];else o[k]=cl(v)};
 if(m[0]!=="lanyard"){if(m.length<2)set(s,m[0]);else set(s[m[0]]=s[m[0]]||{},m[1]);return}
 const y=s.lanyard=s.lanyard||{v:1,sites:[]};y.sites=y.sites||[];if(m[1]!=="site"){set(y,m[1]);return}
 const i=y.sites.findIndex(x=>x.id===m[2]);if(v==null){if(i>=0)y.sites.splice(i,1)}else if(i>=0)y.sites[i]=cl(v);else y.sites.push(cl(v))}
function flatPages(P){const o={};for(const k in P){if(k!=="_site"){o[k]=P[k];continue}const s=P[k]||{};for(const a in s){if(a==="el"||a==="ord")for(const b in s[a])o["_site|"+a+"|"+b]=s[a][b];else if(!(Array.isArray(s[a])&&!s[a].length))o["_site|"+a]=s[a]}}return o}
function putPages(P,p,v){const m=p.split("|"),set=(o,k)=>{if(v===undefined||v===null)delete o[k];else o[k]=cl(v)};
 if(m[0]!=="_site"){set(P,p);return}const s=P._site=P._site||{el:{},ord:{},items:[]};if(m[1]==="el"||m[1]==="ord")set(s[m[1]]=s[m[1]]||{},m.slice(2).join("|"));else set(s,m[1])}
/* everything laid over the site right now: live, then this lead's waiting ones, then what hasn't been sent, then a preview */
function layers(){OV={};(PUB.edits||[]).forEach(([f,p,v])=>OV[f+":"+p]=v);if(ON())Object.keys(MINE).forEach(k=>OV[k]=MINE[k]);Object.keys(Q).forEach(k=>{if(k!=="_pics")Q[k].del?delete OV[k]:OV[k]=Q[k].value===undefined?null:Q[k].value});if(PRE){if(PRE.value===undefined)delete OV[PRE.key];else OV[PRE.key]=PRE.value}}
layers();
const mk=(file,flat,put,B,K)=>({
 merge(o){const f=flat(o);for(const k in B)delete B[k];for(const k in OV){if(!k.startsWith(file+":"))continue;const p=k.slice(file.length+1);B[p]=cl(f[p]);put(o,p,OV[k])}for(const k in K)delete K[k];Object.assign(K,cl(flat(o)));return o},
 strip(o){const c=cl(o);for(const p in B)put(c,p,B[p]);if(c.lanyard&&!c.lanyard.tpl&&!(c.lanyard.sites||[]).length)delete c.lanyard;return c},
 unmerge(o){for(const p in B)put(o,p,B[p]);return o},
 diff(o){const f=flat(o),out=[];new Set([...Object.keys(f),...Object.keys(K)]).forEach(p=>{if(same(f[p],K[p]))return;out.push([p,cl(f[p])])});return out}});
const SI=mk("site",flatSite,putSite,SB,KS),PG=mk("pages",flatPages,putPages,PB,KP);
function saveSide(file,X,K,B,o,imgs){if(PRE)return;const d=X.diff(o);if(!d.length)return;let n=0;const pics=[];
 d.forEach(([p,v])=>{const k=file+":"+p,was=K[p];if(v===undefined)delete K[p];else K[p]=cl(v);if(!ON()&&!(k in OV))return;n++;
  /* B keeps what the site's own file says, so a saved file never has these changes in it */
  if(!(p in B))B[p]=was;
  Q[k]=same(v,B[p])?{file,part:p,del:true}:{file,part:p,value:v===undefined?null:v};
  if(imgs&&v)(JSON.stringify(v).match(/"img":"([\w-]+)"/g)||[]).forEach(x=>{const id=x.slice(7,-1),s=imgs[id];if(s&&/^data:image/.test(s)&&!(PUB.pics||{})[id]&&!pics.some(y=>y.id===id))pics.push({id,data:s})})});
 if(!n)return;layers();js(QK(),Q);if(pics.length)PICS.push(...pics.filter(x=>!PICS.some(y=>y.id===x.id)));
 if(!ON()&&!own()){note("A lead has changed this too. Sign in on Roles so your change shows for everyone.");return}
 clearTimeout(T);T=setTimeout(send,1500);note("Saving...")}
let PICS=[];
async function send(){
 const keys=Object.keys(Q);if(BUSY||PRE||(!keys.length&&!PICS.length)||(!ON()&&!own()))return;BUSY=true;const sent=keys.slice(0,40).map(k=>Q[k]),pics=PICS.slice(0,4);let more=0;
 try{const r=await call("hubSave",{parts:sent,pics,first:!SENT});if(r.waiting)SENT=true;
  const bad={};r.bad.forEach(x=>bad[x.file+":"+x.part]=x.error);PICS=PICS.filter(x=>!pics.includes(x));Object.assign(PUB.pics=PUB.pics||{},r.pics);
  sent.forEach(p=>{const k=p.file+":"+p.part;if(Q[k]!==p)return;delete Q[k];if(bad[k])return;if(ON()&&!mineKey(k,p.value)){if(p.del)delete MINE[k];else MINE[k]=p.value;return}PUB.edits=PUB.edits.filter(e=>e[0]+":"+e[1]!==k);if(!p.del)PUB.edits.push([p.file,p.part,p.value])});
  js(QK(),Q);js("lead-wait",MINE);js("hubpub",PUB);layers();
  if(r.bad.length){note(r.bad[0].error);await refresh(true)}else note(r.waiting?(r.live?"Saved. The shared part went to "+OWNER_NAME+" to OK.":"Sent to "+OWNER_NAME+" to OK. Other people don't see it yet."):"Live for everyone.");
  if(Object.keys(Q).length||PICS.length)more=600;
 }catch(e){note("Not saved yet. "+(e.signin?e.message:net(e)));if(e.signin&&ON()){ME=null;js("lead",null);setTimeout(()=>location.reload(),2500)}else if(!e.signin)more=15000}
 BUSY=false;if(more){clearTimeout(T);T=setTimeout(send,more)}}
window.addEventListener("beforeunload",e=>{if(Object.keys(Q).length&&(ON()||own())&&!PRE&&!LEAVING){send();e.preventDefault();e.returnValue=""}});let LEAVING=false;
/* is it this lead's own? (the script decides for real; this is only for the messages) */
const areaOfPlan=(n,v)=>{n=+n;if(n<=48)return Math.ceil(n/6);const s=(window.YCH_EDIT&&window.YCH_EDIT.site)||{},o=v||(s.plans||{})[n];return n>=100000&&o?+o.cat:0};
function mineKey(k,v){if(!ON())return true;const A=L().areas,f=k.slice(0,k.indexOf(":")),p=k.slice(k.indexOf(":")+1),m=p.split("|");let x;
 if(f==="hub")return m[0]===L().lead;if(f==="site"){if(m[0]==="plans")return A.includes(areaOfPlan(m[1],v));if(m[0]==="themes"||m[0]==="unitBg")return A.includes(+m[1]);if(m[0]==="lanyard"&&m[1]==="site"){const n=(v||((((window.YCH_EDIT||{}).site||{}).lanyard||{}).sites||[]).find(y=>y.id===m[2])||{}).name;return A.includes(AREAS.indexOf(n)+1)}return false}
 if(m[0]==="_site")return !!(x=/^s\.c-u(\d)(\.|$)/.exec(m.slice(2).join("|")))&&A.includes(+x[1]);
 if((x=/^u(\d)(-|$)/.exec(p)))return A.includes(+x[1]);if((x=/^l(\d+)$/.exec(p)))return A.includes(areaOfPlan(x[1]));if((x=/^hubs-(\w+)$/.exec(p)))return x[1]===L().lead;
 if(/^_set-/.test(p))return !!v&&Array.isArray(v.on)&&v.on.length>0&&v.on.every(y=>A.includes(areaOfPlan(y.slice(1))));return false}

/* get the newest from the sheet, then redraw if something changed */
const typing=()=>{const a=document.activeElement;return !!a&&(a.isContentEditable||/^(INPUT|TEXTAREA|SELECT)$/.test(a.tagName))};
let LATE=0;
async function refresh(force){if(!API())return;
 try{const j=await(await fetch(API(),{method:"POST",headers:{"Content-Type":"text/plain;charset=utf-8"},body:'{"action":"hubPub"}'})).json();if(!j.ok||!j.hubs)return;const was=canon([PUB,MINE]);
  if(ON()){const m=await call("hubMine");ME.me=Object.assign({},m.me);js("lead",ME);MINE={};m.waiting.forEach(c=>{if(!c.big)MINE[c.file+":"+c.part]=c.after===undefined?null:c.after});js("lead-wait",MINE)}
  PUB={hubs:j.hubs,edits:j.edits,pics:j.pics};js("hubpub",PUB);if(force||canon([PUB,MINE])!==was)redo()}
 catch(e){if(e.signin&&ON()){note(e.message);ME=null;js("lead",null);LEAVING=true;setTimeout(()=>location.reload(),2500)}}}
function redo(){if(typing()&&!PRE){clearTimeout(LATE);LATE=setTimeout(redo,1500);return}layers();if(window.YCH_EDIT&&window.YCH_EDIT.remerge)window.YCH_EDIT.remerge();if(window.PageEditor&&window.PageEditor.remerge)window.PageEditor.remerge();if(window.YCH_APP&&window.YCH_APP.bar)window.YCH_APP.bar();ribbon()}

/* ---------- small message, bar at the top, boxes ---------- */
const css=document.createElement("style");css.textContent=`
.ld-note{position:fixed;left:50%;top:12px;transform:translateX(-50%);z-index:1200;background:#13201f;color:#fff;border-radius:12px;padding:10px 16px;font:800 15px/1.35 Nunito,system-ui,sans-serif;max-width:min(520px,calc(100vw - 24px));box-shadow:0 6px 20px #0006}.ld-note[hidden]{display:none}
.ld-bar{display:flex;flex-wrap:wrap;gap:6px 14px;align-items:center;justify-content:center;background:#13201f;color:#fff;padding:7px 14px;font:800 15px/1.35 Nunito,system-ui,sans-serif}.ld-bar.pre{position:sticky;top:0;z-index:900}
.ld-bar button{border:2px solid #fff;background:transparent;color:#fff;border-radius:9px;padding:4px 12px;font:inherit;min-height:40px;cursor:pointer}.ld-bar .w{background:#f6cf57;color:#13201f;border-radius:8px;padding:3px 10px}.ld-bar button.go{background:#f6cf57;color:#13201f;border-color:#f6cf57}
.ld-back{position:fixed;inset:0;z-index:1100;background:#13201f99;display:grid;place-items:center;padding:14px}.ld-box{background:#fff;color:#13201f;border:4px solid #13201f;border-radius:18px;box-shadow:7px 7px 0 #13201f;padding:20px;width:min(460px,100%);max-height:88vh;overflow:auto}
.ld-box label{display:block;margin:12px 0 0;font-weight:900}.ld-box input,.ld-box select,.ld input,.ld select,.ld textarea{border:2px solid #13201f;border-radius:10px;padding:8px 10px;font:700 16px Nunito,system-ui,sans-serif;min-height:44px;background:#fff;color:#13201f;max-width:100%}.ld-box input,.ld-box select{display:block;width:100%;margin-top:4px}
.ld-err{color:#a51d12;font-weight:800;margin:10px 0 0;min-height:1.3em}
.ld-hubs{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,280px),1fr));gap:18px;margin:14px 0 24px}.ld-hub{border:4px solid var(--line);border-radius:18px;box-shadow:6px 6px 0 var(--line);padding:18px;display:flex;flex-direction:column;gap:10px;color:#13201f}.ld-hub h3{font-size:28px;margin:0}.ld-hub .btn{margin-top:auto;align-self:flex-start}
.ld-chips{display:flex;flex-wrap:wrap;gap:6px}.ld-chips .chip{background:#fff}
.ld-two{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,430px),1fr));gap:18px;align-items:start}.ld-mine:empty+.ld-two{margin-top:18px}.ld-two>.card{margin:0;padding:18px}.ld-two .lsec{margin-top:0}
.ld-area{border:3px solid var(--line);border-radius:14px;padding:12px 14px;margin:10px 0;color:#13201f}.ld-area b{font-size:19px}.ld-area .row{margin-top:8px;gap:8px}.ld-area .btn{padding:7px 13px}
.ld-tx{outline:0;border-radius:6px;white-space:pre-wrap;overflow-wrap:anywhere}.ld-tx[contenteditable]{box-shadow:0 0 0 2px #13201f22;padding:3px 7px;cursor:text;min-height:1.5em}.ld-tx[contenteditable]:focus{box-shadow:0 0 0 3px var(--yel)}.ld-tx[contenteditable]:empty:before{content:attr(data-ph);opacity:.6;font-weight:600}
ul.ld-list.ld-list{list-style:none;margin:10px 0;padding:0;display:flex;flex-direction:column;align-items:stretch;gap:8px;columns:auto;width:100%;max-width:none}.ld-list>li{width:100%;max-width:none;margin:0}.ld-list>li{border:2px solid var(--line);border-radius:12px;padding:10px 12px;background:var(--card);display:flex;gap:10px;align-items:flex-start}.ld-list>li>div{flex:1;font-weight:700}.ld-list .done .ld-tx{text-decoration:line-through;opacity:.7}.ld-list input[type=checkbox]{width:26px;height:26px;min-height:0;flex:none;margin:1px 0 0}.ld-list small{display:block;font-weight:700;color:var(--mute);margin-top:3px}.ld-list .late{color:#a51d12}
.ld-opt{display:flex;flex-wrap:wrap;gap:8px;margin-top:8px;align-items:center;font-size:14px}.ld-opt label{font-weight:800;display:flex;gap:6px;align-items:center}.ld-opt input,.ld-opt select{padding:4px 8px;min-height:38px;font-size:15px}
.ld-x{border:2px solid var(--line);background:var(--card);color:var(--ink);border-radius:9px;min-width:38px;min-height:38px;font:900 15px Nunito,system-ui,sans-serif;cursor:pointer;padding:2px 9px}.ld-x.sure{background:#ffd9d4}
.ld-day{width:100%;border-collapse:collapse;margin:8px 0}.ld-day td{border-bottom:2px solid color-mix(in srgb,var(--line) 25%,transparent);padding:6px;font-weight:700;vertical-align:top}.ld-day td:first-child{width:32%;font-weight:900}.ld-day td.x{width:46px}
.ld-sw{display:inline-block;width:38px;height:38px;border-radius:50%;border:3px solid var(--line);cursor:pointer;padding:0}.ld-sw[aria-pressed=true]{outline:4px solid var(--yel);outline-offset:1px}
.ld-form{display:flex;flex-wrap:wrap;gap:8px;margin:10px 0}.ld-form input[name=t]{flex:1 1 220px}
.ld-role{border:4px solid var(--line);border-radius:18px;padding:16px;background:var(--card);box-shadow:6px 6px 0 var(--line);display:flex;flex-direction:column;gap:12px}.ld-role.off{opacity:.75}.ld-role>label,.ld-role .lab{font-weight:900;display:block}.ld-role>label input{display:block;width:100%;margin-top:4px}
.ld-drop{position:relative}.ld-drop summary{border:2px solid #13201f;border-radius:10px;padding:9px 34px 9px 11px;min-height:44px;font-weight:800;cursor:pointer;list-style:none;background:#fff;color:#13201f;position:relative}.ld-drop summary::-webkit-details-marker{display:none}.ld-drop summary:after{content:"";position:absolute;right:13px;top:15px;width:9px;height:9px;border:solid #13201f;border-width:0 3px 3px 0;transform:rotate(45deg)}.ld-drop[open] summary:after{transform:rotate(225deg);top:20px}
.ld-drop .in{border:2px solid #13201f;border-radius:10px;margin-top:4px;padding:6px;background:#fff;color:#13201f}.ld-drop label,.ld-can label{display:flex;gap:9px;align-items:flex-start;padding:6px;font-weight:800;cursor:pointer}.ld-drop input,.ld-can input{width:22px;height:22px;min-height:0;flex:none;margin:0}.ld-can small,.ld-drop small{display:block;font-weight:700;color:#51605e}
.ld-pin{border:3px dashed #13201f;border-radius:12px;padding:12px;background:#fff3cf;color:#13201f;font-weight:800}.ld-pin b{font:900 30px/1.2 ui-monospace,monospace;letter-spacing:.12em;display:block}
.ld-ch{border:3px solid var(--line);border-radius:14px;padding:12px 14px;margin:10px 0;background:var(--card);font-weight:700}.ld-ch.wait{background:#fff3cf;color:#13201f}.ld-ch .row{margin-top:10px;gap:8px}.ld-ch .btn{padding:7px 14px}.ld-ba{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,240px),1fr));gap:10px;margin-top:8px}.ld-ba>div{border:2px solid #13201f;border-radius:10px;padding:8px 10px;background:#fff;color:#13201f;white-space:pre-wrap;overflow-wrap:anywhere;font-size:15px;max-height:220px;overflow:auto}.ld-ba b{display:block;font-size:13px}
.ld-who{width:100%;border-collapse:collapse;font-weight:800}.ld-who td{border-bottom:2px solid color-mix(in srgb,var(--line) 25%,transparent);padding:7px}.ld-who .no{color:#a51d12}
@media print{.ld-bar,.ld-note,.ld-back{display:none!important}}`;
document.head.appendChild(css);
let nT;function note(m){let n=document.getElementById("ld-note");if(!n){n=document.createElement("div");n.id="ld-note";n.className="ld-note ych-ui ych-free";n.setAttribute("role","status");document.body.appendChild(n)}n.textContent=m;n.hidden=false;clearTimeout(nT);nT=setTimeout(()=>n.hidden=true,5200)}
const hub=id=>(PUB.hubs||[]).find(h=>h.id===id);
function ribbon(){let b=document.getElementById("ld-bar");if(!ON()&&!PRE){if(b)b.remove();return}
 if(!b){b=document.createElement("div");b.id="ld-bar";document.body.prepend(b);b.addEventListener("click",e=>{const a=e.target.dataset.a;if(a==="hub")location.hash="hubs-"+L().lead;if(a==="me")myChanges();if(a==="out")leave();if(a==="yes")decide(PRE.c,true);if(a==="stop")endPreview()})}
 b.className="ld-bar ych-ui ych-free noprint"+(PRE?" pre":"");
 if(PRE){b.innerHTML=`<span>Preview: ${esc(what(PRE.c))}, by ${esc(PRE.c.who)}. Only you can see this.</span>${PRE.c.status==="waiting"?`<button type="button" class="go" data-a="yes">Approve</button>`:""}<button type="button" data-a="stop">Back to Roles</button>`;return}
 const h=(location.hash||"").slice(1),tool=/^(hubs|roles|supplies|ta|land|help|find)/.test(h)&&h!=="hubs-"+L().lead,m=h==="lanyards"||mineKey("pages:"+(h||"home"));
 b.innerHTML=`<span>Signed in as ${esc(L().title)}${L().asOwner?" (you, as the owner)":""}</span>${!m&&!tool?`<span class="w">Not one of your pages. Changes here go to ${OWNER_NAME} first.</span>`:""}<button type="button" data-a="hub">My hub</button><button type="button" data-a="me">My changes</button><button type="button" data-a="out">Sign out</button>`}
window.addEventListener("hashchange",()=>{ribbon()});
function modal(html,label){const o=document.getElementById("ld-back");if(o)o.remove();const d=document.createElement("div");d.id="ld-back";d.className="ld-back ych-ui ych-free";d.innerHTML=`<div class="ld-box" role="dialog" aria-modal="true" aria-label="${label}">${html}</div>`;document.body.appendChild(d);d.addEventListener("click",e=>{if(e.target===d||e.target.dataset.x!=null)d.remove()});d.addEventListener("keydown",e=>{e.stopPropagation();if(e.key==="Escape")d.remove()});const i=d.querySelector("input,select,button");if(i)i.focus();return d}

/* ---------- lead sign in ---------- */
/* a hub gets its tab once it has an area or a name of its own (a brand new one is still called "Lead 4") */
const shownHubs=()=>(PUB.hubs||[]).filter(h=>h.areas.length||!/^Lead \d+$/.test(h.title));
/* the hub a page belongs to. When two hubs share an area, it's the one you were last in. */
let LAST="";try{LAST=sessionStorage.getItem("hfh-hub")||""}catch(e){}
function ctx(h,n){const m=/^hubs-(\w+)$/.exec(h),x=m&&hub(m[1]);if(x){LAST=x.id;try{sessionStorage.setItem("hfh-hub",LAST)}catch(e){}return x}if(!n)return null;const L_=shownHubs().filter(y=>y.areas.includes(n));return L_.find(y=>y.id===LAST)||(L_.length===1?L_[0]:null)}
async function rename(id,t){const h=hub(id);if(!h||!t||t===h.title)return;if(!own()){note("Open Lead hubs, then Roles, and sign in there to rename a hub.");if(window.YCH_APP)window.YCH_APP.bar();return}
 h.title=t;if(window.YCH_APP)window.YCH_APP.bar();note("Saving...");const j=await act("roleSave",{id,patch:{title:t}});await refresh(true);if(j)note("Renamed everywhere.")}
function signIn(id){const H=shownHubs();if(!H.length){note("No leads are set up yet.");return}
 const d=modal(`<h2 style="font-size:28px">Lead sign in</h2><p style="font-weight:700;margin:4px 0 0">For the people who look after a hub.</p><form><label>Your hub<select name="h">${H.map(h=>`<option value="${h.id}"${h.id===id?" selected":""}>${esc(h.title)}</option>`).join("")}</select></label><label>PIN<input name="p" type="password" inputmode="numeric" autocomplete="current-password" required></label><p class="ld-err" role="alert"></p><div class="row"><button class="btn">Sign in</button><button type="button" class="btn ghost" data-x>Cancel</button></div></form>`,"Lead sign in");
 d.querySelector("form").onsubmit=async e=>{e.preventDefault();const f=e.target,er=d.querySelector(".ld-err"),b=f.querySelector(".btn");b.disabled=true;b.textContent="Checking...";er.textContent="";
  try{const j=await call("hubLogin",{hub:f.h.value,pin:f.p.value},{});if(j.me.mustChange)newPin(j);else enter(j)}catch(x){er.textContent=net(x);b.disabled=false;b.textContent="Sign in"}}}
function newPin(j){const d=modal(`<h2 style="font-size:28px">Pick your own PIN</h2><p style="font-weight:700;margin:4px 0 0">Use 6 to 10 numbers that only you know.</p><form><label>New PIN<input name="a" type="password" inputmode="numeric" autocomplete="new-password" required></label><label>Type it again<input name="b" type="password" inputmode="numeric" autocomplete="new-password" required></label><p class="ld-err" role="alert"></p><div class="row"><button class="btn">Save my PIN</button></div></form>`,"Pick your own PIN");
 d.querySelector("form").onsubmit=async e=>{e.preventDefault();const f=e.target,er=d.querySelector(".ld-err");if(f.a.value!==f.b.value){er.textContent="Those don't match. Try again.";return}try{enter(await call("hubPin",{pin:f.a.value},{code:"lead:"+j.token}))}catch(x){er.textContent=net(x)}}}
function enter(j){const old=jg("sup-id",null);if(!ON()&&!(old&&/^lead:/.test(old.code||"")))js("lead-prev",old);ME={token:j.token,me:j.me};js("lead",ME);js("lead-wait",{});
 js("sup-id",{name:j.me.title,site:j.me.site,code:"lead:"+j.token});LEAVING=true;location.hash="hubs-"+j.me.lead;location.reload()}
let SURE=0;function leave(){if(Object.keys(Q).length&&Date.now()-SURE>6000){SURE=Date.now();note("Some changes haven't saved yet. Tap Sign out again to leave them behind.");return}
 js(QK(),null);["lead","lead-wait","pe-lead","pe-lead-dirty","pe-lead-picq"].forEach(k=>js(k,null));js("sup-id",jg("lead-prev",null));js("lead-prev",null);LEAVING=true;location.reload()}
async function myChanges(){const d=modal(`<h2 style="font-size:28px">My changes</h2><div class="l"><p>Loading...</p></div><div class="row"><button type="button" class="btn" data-x>Close</button></div>`,"My changes"),l=d.querySelector(".l"),W={live:"Live",waiting:"Waiting for "+OWNER_NAME,declined:"Not this time",undone:"Undone by "+OWNER_NAME};
 try{const j=await call("hubMine");l.innerHTML=j.changes.length?j.changes.map(c=>`<div class="ld-ch"><b>${esc(what(c))}</b><br>${esc(W[c.status]||c.status)}, ${esc(when(c.ts))}${c.status==="declined"&&c.note?`<br>${esc(c.note)}`:""}</div>`).join(""):"<p>No changes yet.</p>"}catch(e){l.innerHTML=`<p class="ld-err">${esc(net(e))}</p>`}}

/* ---------- what a piece is, in plain words ---------- */
const planT=(n,v)=>{const A=window.YCH_APP,l=A&&A.LN(+n);return (v&&v.title)||(l&&A.planTitle(l))||"an activity"};
const PNAME={home:"Home page",req:"Requirements",train:"Training",ref:"Reference",day:"Daily schedule",lanyards:"Lanyard cards",visuals:"Visuals",hubs:"Lead hubs",supplies:"Supplies",land:"Land planning",ta:"Task analysis",find:"Find",help:"Help"};
const pName=k=>{let x;if((x=/^u(\d)/.exec(k)))return theme(x[1])+" page";if((x=/^l(\d+)$/.exec(k)))return "Activity: "+planT(x[1]);if((x=/^hubs-(\w+)$/.exec(k)))return (hub(x[1])||{title:"A hub"}).title+" hub";if(/^_set-/.test(k))return "Several activity pages";return PNAME[k]||PNAME[k.replace(/-.*$/,"")]||"A page"};
function what(c){const m=c.part.split("|"),v=c.after||c.before;
 if(c.file==="hub")return (hub(m[0])||{title:"A hub"}).title+": "+({intro:"welcome words",sched:"our day",vis:"visuals list",color:"hub color"})[m[1]];
 if(c.file==="site")return m[0]==="plans"?"Activity: "+planT(m[1],v):m[0]==="themes"?theme(m[1])+": name and description":m[0]==="unitBg"?theme(m[1])+": color":m[0]==="lanyard"?(m[1]==="site"?"Lanyard cards: "+((v||{}).name||"an area"):"Lanyard cards: everyone's cards"):({design:"Colors and fonts for the whole site",visuals:"Visuals list",text:"Wording used around the site",hide:"What shows and what's hidden",order:"Order of cards and buttons"})[m[0]];
 if(m[0]==="_site"){const x=/^s\.c-(\w+)/.exec(m.slice(2).join("|"));return x?pName(x[1])+": top banner":m[1]==="tabs"?"Order of the tabs":"Top of every page, or a shared heading"}return pName(m[0])+": layout"}
function goTo(c){const m=c.part.split("|");if(c.file==="hub")return "hubs-"+m[0];if(c.file==="site")return m[0]==="plans"?(c.after==null?"":"l"+m[1]):m[0]==="themes"||m[0]==="unitBg"?"u"+m[1]+"-plans":m[0]==="lanyard"?"lanyards":m[0]==="visuals"?"visuals":"";if(m[0]==="_site"){const x=/^s\.c-(\w+)/.exec(m.slice(2).join("|"));return x&&x[1]!=="home"?x[1]:""}if(/^_set-/.test(m[0])){const v=c.after||c.before||{};return Array.isArray(v.on)?v.on[0]:"l1"}return m[0]==="home"?"":m[0]}
const FL={title:"Title",name:"Name",goal:"The job or skill",std:"Skills",time:"How long",mat:"Supplies",safety:"Safety",steps:"Steps",prompts:"Help and prompts",choices:"Choices",track:"How to track it",notes:"Notes",desc:"Description",when:"When",tag:"Tag"};
function base(c){return cl((c.file==="site"?SB:PB)[c.part])}
function beforeAfter(c){if(c.big)return "";const b=c.before===undefined?base(c):c.before,a=c.after===undefined?base(c):c.after,m=c.part.split("|");
 const box=(t,x,y)=>`<div><b>${esc(t)}: before</b>${esc(x||"(blank)")}</div><div><b>${esc(t)}: after</b>${esc(y||"(blank)")}</div>`,T=x=>Array.isArray(x)?x.map(y=>Array.isArray(y)?y.filter(Boolean).join("  "):typeof y==="object"?JSON.stringify(y):y).join("\n"):String(x==null?"":x);let h="";
 if(c.file==="site"&&(m[0]==="plans"||m[0]==="themes")){const smp=m[0]==="plans"&&(window.YCH_SAMPLES||{})[m[1]]||{};new Set([...Object.keys(b||{}),...Object.keys(a||{})]).forEach(k=>{if(k==="cat"||k==="nosample")return;const x=(b||{})[k]!=null?b[k]:smp[k],y=(a||{})[k]!=null?a[k]:smp[k];if(!same(x,y))h+=box(FL[k]||"Tags",T(x),T(y))})}
 else if(c.file==="hub"&&m[1]!=="color"&&m[1]!=="vis")h=box("Words",T(b),T(a));
 else if(c.file==="site"&&m[0]==="lanyard"&&m[1]==="tpl"){(a||[]).forEach(x=>{const y=(b||((window.YCH_LAN||{}).def||{}).tpl||[]).find(z=>z.id===x.id)||{};["t","sub","lines","fields"].forEach(k=>{if(!same(x[k],y[k]))h+=box(x.t,T(y[k]),T(x[k]))})})}
 else if(c.file==="pages"&&m[0]==="_site"&&a&&a.t!=null)h=box("Words",(b&&b.t)||a.o,a.t);
 return h?`<div class="ld-ba">${h}</div>`:""}

/* ---------- the hubs ---------- */
const HV=(id,k,d)=>{const v=OV["hub:"+id+"|"+k];return v==null?d:v};
const canEdit=(id,c)=>ON()?L().lead===id&&L().can.includes(c):!!own()&&ADMIN();
const ADMIN=()=>!!(window.YCH_EDIT&&window.YCH_EDIT.isAdmin&&window.YCH_EDIT.isAdmin());
function setHub(id,k,v){Q["hub:"+id+"|"+k]={file:"hub",part:id+"|"+k,value:v};js(QK(),Q);layers();clearTimeout(T);T=setTimeout(send,900);note("Saving...")}
const tint=h=>HV(h.id,"color",TINTS[(h.areas[0]||5)-1]);
function hubsPage(V){const H=PUB.hubs||[],S=shownHubs();
 V.innerHTML=`<section class="ucover" style="background:var(--soft)"><div class="unum long">Lead hubs</div><p>Only you see this tab. Each hub also has its own tab for all staff.</p></section>
 <div class="ld pe-free">${S.length?`<div class="ld-hubs">${S.map(h=>`<section class="ld-hub" style="background:${esc(tint(h))}"><h3>${esc(h.title)}</h3><div class="ld-chips">${h.areas.map(n=>`<span class="chip">${esc(theme(n))}</span>`).join("")||`<span class="chip">No areas yet</span>`}</div><button type="button" class="btn" data-go="hubs-${h.id}">Open this hub</button></section>`).join("")}</div>`:`<section class="card"><h3 class="lsec">${H.length?"No areas assigned yet":"Not set up yet"}</h3><p style="font-weight:700">Add a lead in Roles, then give it a name or a farm area.</p></section>`}
 <div class="row noprint">${ON()?`<button type="button" class="btn" data-go="hubs-${L().lead}">Open my hub</button>`:S.length?`<button type="button" class="btn alt" data-ld="in">Lead sign in</button>`:""}<button type="button" class="btn ghost" data-go="roles">Open Roles</button></div></div>`}
let PO={},PERR={};
function hubPage(V,id){const h=hub(id);if(!h){V.innerHTML=`<section class="card"><p>That hub isn't here. It may have been removed.</p><button type="button" class="btn" data-go="hubs">See the lead hubs</button></section>`;return}
 const me=ON()&&L().lead===id,ed=k=>canEdit(id,k),ce=(k,ph)=>`class="ld-tx pe-free" ${k?`contenteditable="true" spellcheck="true"`:""} data-ph="${esc(ph)}"`,p=ed("pages"),intro=HV(id,"intro",""),sup=["Animal Care","Garden","Crafts","Retail","Home Base"];
 const sched=HV(id,"sched",[]),vis=HV(id,"vis",[]),VL=((window.YCH_VIS_DATA||{}).list)||[],vlist=((((window.YCH_EDIT||{}).site||{}).visuals||{}).list)||VL;
 V.innerHTML=`<section class="ucover" style="background:${esc(tint(h))}"><div ${!ON()&&own()&&ADMIN()?`class="unum long ld-tx pe-free" contenteditable="true" spellcheck="true" data-ldt="title" aria-label="Hub name"`:`class="unum long pe-free"`} style="color:#13201f">${esc(h.title)}</div><p ${ce(p,"Tap to write a welcome or this week's focus")} data-ldt="intro" style="color:#13201f">${esc(intro)}</p></section>
 <div class="ld ld-mine pe-free noprint">${me||ed("look")?`<section class="card" style="padding:14px 18px;margin-bottom:18px"><div class="row" style="margin:0">${me?`<b>Your hub.</b><span style="font-weight:700">Tap words to change them, then tap off to save. Use Edit page at the top to move things or add pictures.</span>`:`<b>You're signed in as the owner,</b><span style="font-weight:700">so you can change this hub too.</span>`}</div>${ed("look")?`<div class="row" style="margin-top:10px"><b>Hub color</b>${TINTS.map((c,i)=>`<button type="button" class="ld-sw" style="background:${c}" data-ld="color" data-v="${c}" aria-pressed="${tint(h)===c}" aria-label="Color ${i+1}"></button>`).join("")}</div>`:""}</section>`:""}</div>
 <div class="ld-two">
 <section class="card"><h3 class="lsec">Our areas</h3><div class="ld pe-free">${h.areas.map(n=>`<div class="ld-area" style="background:${esc((((window.YCH_APP||{}).UT||{})[n]||{}).bg||"#fff")}"><b>${esc(theme(n))}</b><div class="row"><button type="button" class="btn" data-go="u${n}-plans">Activities</button><button type="button" class="btn ghost" data-go="u${n}">Supplies list</button><button type="button" class="btn ghost" data-ld="tas" data-v="${n}">Task analyses</button>${sup.includes(AREAS[n-1])?`<button type="button" class="btn ghost" data-ld="have" data-v="${n}">What we have</button>`:""}</div></div>`).join("")||`<p style="font-weight:700">No farm areas here yet.</p>${own()&&ADMIN()?`<button type="button" class="btn noprint" data-go="roles">Pick areas in Roles</button>`:""}`}<div class="row"><button type="button" class="btn ghost" data-ld="lan" data-v="${h.areas[0]||""}">Lanyard cards</button>${h.areas.some(n=>sup.includes(AREAS[n-1]))?`<button type="button" class="btn ghost" data-go="supplies-requests">Supply requests</button>`:""}${h.areas.includes(2)?`<button type="button" class="btn ghost" data-go="land">Land planning</button>`:""}</div></div></section>
 <section class="card"><h3 class="lsec">Notices</h3><div class="ld pe-free" data-posts="notice"></div></section>
 <section class="card"><h3 class="lsec">Jobs</h3><div class="ld pe-free" data-posts="job"></div></section>
 <section class="card"><h3 class="lsec">Our day</h3><div class="ld pe-free">${sched.length?`<table class="ld-day"><tbody>${sched.map((r,i)=>`<tr><td><div ${ce(p,"Time")} data-lds="${i}|0">${esc(r[0])}</div></td><td><div ${ce(p,"What we do")} data-lds="${i}|1">${esc(r[1])}</div></td>${p?`<td class="x noprint"><button type="button" class="ld-x" data-ld="srm" data-v="${i}" aria-label="Remove this row">x</button></td>`:""}</tr>`).join("")}</tbody></table>`:`<p class="note">${p?"Nothing here yet. Add your first row.":"The lead hasn't added a schedule yet."}</p>`}<div class="row noprint">${p?`<button type="button" class="btn" data-ld="sadd">Add a row</button>`:""}<button type="button" class="btn ghost" data-go="day">Sample days</button></div></div></section>
 <section class="card"><h3 class="lsec">Our visuals</h3><div class="ld pe-free">${vis.length?`<ul class="ld-list">${vis.map(v=>{const x=vlist.find(y=>y.id===v);return x?`<li><div><a href="#${esc(v)}" data-go="${esc(v)}">${esc(x.t)}</a></div>${p?`<button type="button" class="ld-x noprint" data-ld="vrm" data-v="${esc(v)}" aria-label="Take ${esc(x.t)} off">x</button>`:""}</li>`:""}).join("")}</ul>`:`<p class="note">${p?"Pick the pages your team prints most.":"None picked yet."}</p>`}${p?`<select data-ldv aria-label="Add a visual"><option value="">Add a visual...</option>${vlist.filter(x=>!vis.includes(x.id)).map(x=>`<option value="${esc(x.id)}">${esc(x.t)}</option>`).join("")}</select>`:""}</div></section>
 </div>${ON()||(own()&&ADMIN())?"":`<div class="row noprint pe-free"><button type="button" class="btn ghost" data-ld="in">Lead sign in</button></div>`}<p class="note pe-free">Please keep farmers' names and private details off this page. "Our day" and the welcome words can be seen by anyone with the link. Jobs and notices need the staff code.</p>`;
 drawPosts(id);if(!PO[id])loadPosts(id)}
const signed=()=>{const i=jg("sup-id",null);return ON()||!!own()||!!(i&&i.code)};
async function loadPosts(id){if(!signed())return;try{PO[id]=(await call("hubPosts",{hub:id})).posts;PERR[id]=""}catch(e){PERR[id]=e.signin?"signin":net(e)}drawPosts(id)}
function drawPosts(id){if(location.hash!=="#hubs-"+id)return;const V=document.getElementById("view"),t=canEdit(id,"tasks"),P=PO[id],d0=today();
 V.querySelectorAll("[data-posts]").forEach(b=>{if(b.contains(document.activeElement)&&typing()&&document.activeElement.isContentEditable)return;const k=b.dataset.posts;
  if(!signed()||PERR[id]==="signin"){b.innerHTML=`<p style="font-weight:700">For staff. Type the staff code once on this device.</p><form class="ld-form" data-ldin><input name="n" required maxlength="40" autocomplete="name" placeholder="Your name" aria-label="Your name"><input name="c" required autocomplete="off" autocapitalize="none" spellcheck="false" placeholder="Staff code" aria-label="Staff code"><button class="btn">Open</button></form>${PERR[id]==="signin"?`<p class="ld-err">That code didn't match.</p>`:""}`;return}
  if(!P){b.innerHTML=PERR[id]?`<p class="ld-err">${esc(PERR[id])}</p><button type="button" class="btn ghost" data-ld="again">Try again</button>`:`<p class="note" role="status">Loading...</p>`;return}
  const dn=x=>x.repeat==="day"?x.done===d0:!!x.done,X=P.filter(x=>x.kind===k).sort((a,b)=>k==="notice"?b.ts-a.ts:dn(a)-dn(b)||(a.due||"9").localeCompare(b.due||"9")||a.ts-b.ts);
  b.innerHTML=(t?`<form class="ld-form noprint" data-ldadd="${k}"><input name="t" required maxlength="1000" placeholder="${k==="job"?"Add a job":"Write a notice for staff"}" aria-label="${k==="job"?"Add a job":"Write a notice"}"><button class="btn">Add</button></form>`:"")+(X.length?`<ul class="ld-list">${X.map(x=>`<li class="${k==="job"&&dn(x)?"done":""}" data-pid="${x.id}">${k==="job"?`<input type="checkbox" data-ldk ${dn(x)?"checked":""} aria-label="Done: ${esc(x.text)}">`:""}<div><div class="ld-tx" ${t?`contenteditable="true" spellcheck="true" data-ldp="text"`:""}>${esc(x.text)}</div>${k==="job"?(dn(x)?`<small>Done by ${esc(x.doneBy)}${x.repeat?" today":", "+esc(dayTxt(x.done))}</small>`:""):`<small>${esc(x.by)}, ${esc(when(x.ts))}</small>`}${k==="job"&&t?`<div class="ld-opt noprint"><label>Who <input data-ldp="who" value="${esc(x.who)}" maxlength="60" size="10" placeholder="Anyone"></label><label>Due <input type="date" data-ldp="due" value="${esc(x.due)}"></label><label><select data-ldp="repeat" aria-label="How often"><option value="">Once</option><option value="day"${x.repeat==="day"?" selected":""}>Every day</option></select></label></div>`:k==="job"&&!dn(x)&&(x.who||x.due||x.repeat)?`<small class="${x.due&&x.due<d0?"late":""}">${esc([x.who,x.due&&(x.due<d0?"Late, was due ":"Due ")+dayTxt(x.due),x.repeat&&"Every day"].filter(Boolean).join(", "))}</small>`:""}</div>${t?`<button type="button" class="ld-x noprint" data-ld="prm" data-v="${x.id}" aria-label="Remove">x</button>`:""}</li>`).join("")}</ul>`:`<p class="note">${k==="job"?"No jobs right now.":"No notices right now."}</p>`)})}
async function post(action,body){const id=location.hash.slice(6);try{const j=await call(action,Object.assign({hub:id},body));PO[id]=j.posts;drawPosts(id);return true}catch(e){note(net(e));loadPosts(id);return false}}

/* ---------- Roles: the owner's screen ---------- */
let R=null,RERR="",PINS={},CONF={};
function rolesPage(V){const top=`<section class="ucover" style="background:var(--soft)"><div class="unum long">Roles</div><p>Who leads which areas, what they can control, and what's waiting for your OK.</p></section>`;
 if(!own()||RERR==="signin"){V.innerHTML=top+`<section class="card pe-free ld"><h3 class="lsec">Hub owner sign in</h3><p style="font-weight:700">Use the adminCode from the Settings tab of your Hiram Farm Supplies sheet. You do this once on each device.</p><form class="ld-form" data-ldown><input name="c" type="text" required autocomplete="off" autocapitalize="none" spellcheck="false" data-1p-ignore data-lpignore="true" style="-webkit-text-security:disc" placeholder="adminCode" aria-label="adminCode"><button class="btn">Open</button></form>${RERR==="signin"?`<p class="ld-err" role="alert">That code didn't match. It starts with admin- and isn't your Edit PIN.</p>`:""}</section>`;return}
 if(!R){V.innerHTML=top+`<section class="card pe-free ld"><p role="status" style="font-weight:800">${RERR?esc(RERR):"Loading..."}</p>${RERR?`<button type="button" class="btn" data-ld="rload">Try again</button>`:""}</section>`;if(!RERR)act("rolesLoad");return}
 const taken=n=>R.leads.filter(l=>l.areas.includes(n));
 V.innerHTML=top+`<div class="ld pe-free">
 <h3 class="lsec">Waiting for your OK${R.waiting.length?` (${R.waiting.length})`:""}</h3>${R.waiting.length?R.waiting.map(c=>`<div class="ld-ch wait"><b>${esc(what(c))}</b>, from ${esc(c.who)}, ${esc(when(c.ts))}${beforeAfter(c)}${CONF[c.id]?`<p class="ld-err">${esc(CONF[c.id])}</p>`:""}<div class="row"><button type="button" class="btn" data-ld="yes" data-v="${c.id}">${CONF[c.id]?"Approve anyway":"Approve"}</button><button type="button" class="btn ghost" data-ld="look" data-v="${c.id}">See it on the page</button><input data-why="${c.id}" maxlength="300" placeholder="Reason (optional)" aria-label="Reason"><button type="button" class="btn ghost" data-ld="no" data-v="${c.id}">Not this time</button></div></div>`).join(""):`<p class="note">Nothing right now. A lead's own hub and areas go live without waiting.</p>`}
 <h3 class="lsec">Leads</h3><div class="ld-hubs">${R.leads.map(l=>`<section class="ld-role${l.on?"":" off"}" data-lid="${l.id}">
  <label>Hub title (everyone sees this)<input data-rf="title" value="${esc(l.title)}" maxlength="60" placeholder="Like Garden lead"></label>
  <label>Person (only you see this)<input data-rf="person" value="${esc(l.person)}" maxlength="60" autocomplete="off"></label>
  <div><span class="lab">Areas</span><details class="ld-drop"${OPEN===l.id?" open":""} data-drop="${l.id}"><summary>${l.areas.length?esc(l.areas.map(theme).join(", ")):"Pick areas"}</summary><div class="in">${AREAS.map((a,i)=>{const o=taken(i+1).filter(x=>x!==l);return `<label><input type="checkbox" data-ra="${i+1}" ${l.areas.includes(i+1)?"checked":""}><span>${esc(theme(i+1))}${o.length?`<small>Also with ${esc(o.map(x=>x.title).join(", "))}</small>`:""}</span></label>`}).join("")}</div></details></div>
  <div class="ld-can"><span class="lab">Can control</span>${CAN.map(([k,t,s])=>`<label><input type="checkbox" data-rc="${k}" ${l.can.includes(k)?"checked":""}><span>${t}<small>${s}</small></span></label>`).join("")}</div>
  <div><span class="lab">Sign in</span><p style="margin:2px 0 8px;font-weight:700">${!l.on?"Paused. They can't sign in.":!l.pin?"No PIN yet.":l.newPin?"PIN made. They pick their own the first time they sign in.":"They have their own PIN."}${l.seen?` Last signed in ${esc(when(l.seen))}.`:""}</p>
  ${PINS[l.id]?`<div class="ld-pin">First PIN for ${esc(l.title)}. It only shows here once.<b>${esc(PINS[l.id])}</b><button type="button" class="ld-x" data-ld="copy" data-v="${esc(PINS[l.id])}">Copy</button></div>`:""}
  <div class="row" style="margin-top:8px;gap:8px"><button type="button" class="btn${l.pin?" ghost":""}" data-ld="pin" data-v="${l.id}">${l.pin?"New PIN":"Make a PIN"}</button><button type="button" class="btn ghost" data-ld="pause" data-v="${l.id}">${l.on?"Pause":"Turn back on"}</button></div></div>
  <div class="row" style="margin-top:auto;gap:8px">${l.areas.length?`<button type="button" class="btn ghost" data-go="hubs-${l.id}">Open hub</button>${l.on?`<button type="button" class="btn ghost" data-ld="as" data-v="${l.id}">Use it as this lead</button>`:""}`:""}<button type="button" class="ld-x" data-ld="rrm" data-v="${l.id}">Remove</button></div></section>`).join("")}</div>
 <div class="row"><button type="button" class="btn alt" data-ld="radd">Add another lead</button><button type="button" class="btn ghost" data-ld="rload">Refresh</button><button type="button" class="btn ghost" data-ld="rout">Sign out of Roles</button></div>
 <div class="ld-two" style="margin-top:24px"><section class="card"><h3 class="lsec">Who has each area</h3><table class="ld-who"><tbody>${AREAS.map((a,i)=>{const t=taken(i+1);return `<tr><td>${esc(theme(i+1))}</td><td class="${t.length?"":"no"}">${t.length?esc(t.map(x=>x.title).join(", ")):"Nobody yet"}</td></tr>`}).join("")}</tbody></table></section>
 <section class="card"><h3 class="lsec">Recent changes</h3>${R.changes.length?R.changes.slice(0,ALL?60:8).map(c=>`<div class="ld-ch"><b>${esc(what(c))}</b><br>${esc(c.who)}, ${esc(when(c.ts))}${c.status!=="live"?`. ${c.status==="undone"?"Undone":"Not approved"}`:c.note?". Approved by you":""}${beforeAfter(c)}${CONF[c.id]?`<p class="ld-err">${esc(CONF[c.id])}</p>`:""}${c.status==="live"&&!c.big?`<div class="row"><button type="button" class="btn ghost" data-ld="undo" data-v="${c.id}">${CONF[c.id]?"Undo anyway":"Undo"}</button></div>`:""}</div>`).join("")+(R.changes.length>8&&!ALL?`<button type="button" class="btn ghost" data-ld="all">Show more</button>`:""):`<p class="note">No changes yet.</p>`}</section></div></div>`}
let OPEN="",ALL=false;
const rdraw=()=>{if(location.hash==="#roles"&&!typing()){const y=scrollY;rolesPage(document.getElementById("view"));scrollTo(0,y)}};
async function act(action,body){try{const j=await call(action,body,own());if(j.conflict)return j;if(j.leads){R=j;RERR=""}if(j.madePin)PINS[j.madeFor]=j.madePin;rdraw();return j}catch(e){if(e.signin){RERR="signin";js("owner",null);const i=jg("sup-id",null);if(i&&/^admin/i.test(i.code||""))js("sup-id",null);R=null}else{RERR=net(e);note(RERR)}rdraw();return null}}
const chg=id=>R&&R.waiting.concat(R.changes).find(c=>c.id===id);
async function decide(c,yes,note_){const j=await act("hubDecide",{id:c.id,yes,note:note_||"",force:!!CONF[c.id]});if(!j)return;if(j.conflict){CONF[c.id]=j.conflict;if(PRE)endPreview();else rdraw();return}delete CONF[c.id];if(PRE)endPreview();await refresh(true);rdraw();note(yes?"Approved. It's live for everyone.":"Sent back.")}
function preview(c){if(window.PageEditor&&PageEditor.on)PageEditor.setOn(false);PRE={key:c.file+":"+c.part,value:c.after,c};redo();location.hash=goTo(c)}
function endPreview(){PRE=null;redo();location.hash="roles";ribbon()}

/* ---------- taps ---------- */
const sure=(b,t)=>{if(b.dataset.sure)return true;b.dataset.sure=1;b.dataset.t=b.textContent;b.textContent=t||"Tap again";b.classList.add("sure");setTimeout(()=>{if(b.isConnected){delete b.dataset.sure;b.textContent=b.dataset.t;b.classList.remove("sure")}},4000);return false};
document.addEventListener("click",async e=>{const b=e.target.closest&&e.target.closest("[data-ld]");if(!b)return;const a=b.dataset.ld,v=b.dataset.v,id=location.hash.slice(6);
 const again=()=>{const y=scrollY;hubPage(document.getElementById("view"),id);scrollTo(0,y)};
 if(a==="in")return signIn(id);
 if(a==="color"){setHub(id,"color",v);return again()}
 if(a==="tas"){if(window.YCH_TA&&window.YCH_TA.only)window.YCH_TA.only(AREAS[v-1]);location.hash="ta";return}
 if(a==="have"){if(window.YCH_SUP&&window.YCH_SUP.only)window.YCH_SUP.only(AREAS[v-1]);location.hash="supplies";return}
 if(a==="lan"){if(v)js("lansite-area",AREAS[v-1]);location.hash="lanyards";return}
 if(a==="sadd"){setHub(id,"sched",HV(id,"sched",[]).concat([["",""]]));again();const L_=document.querySelectorAll("[data-lds]");if(L_.length)L_[L_.length-2].focus();return}
 if(a==="srm"){if(!sure(b))return;setHub(id,"sched",HV(id,"sched",[]).filter((x,i)=>i!==+v));return again()}
 if(a==="vrm"){setHub(id,"vis",HV(id,"vis",[]).filter(x=>x!==v));return again()}
 if(a==="again"){PERR[id]="";PO[id]=null;drawPosts(id);return loadPosts(id)}
 if(a==="prm"){if(sure(b))post("postRemove",{id:v});return}
 if(a==="rload"){R=null;RERR="";PINS={};return rdraw()}
 if(a==="rout"){js("owner",null);const i=jg("sup-id",null);if(i&&/^admin/i.test(i.code||""))js("sup-id",null);R=null;PINS={};return rdraw()}
 if(a==="all"){ALL=true;return rdraw()}
 if(a==="copy"){try{await navigator.clipboard.writeText(v);b.textContent="Copied"}catch(x){note("Press and hold the PIN to copy it.")}return}
 if(a==="radd")return act("roleAdd");
 if(a==="rrm"){if(!sure(b,"Tap again to remove"))return;await act("roleRemove",{id:v});return refresh(true)}
 if(a==="pin"){const l=R.leads.find(x=>x.id===v);if(l.pin&&!sure(b,"Tap again: the old PIN stops working"))return;return act("rolePin",{id:v})}
 if(a==="pause"){const l=R.leads.find(x=>x.id===v);return act("roleSave",{id:v,patch:{on:!l.on}})}
 if(a==="as"){const j=await act("roleAs",{id:v});if(j){js("lead-prev",jg("sup-id",null));enter(j)}return}
 if(a==="yes"||a==="no"){b.disabled=true;const c=chg(v),w=document.querySelector(`[data-why="${v}"]`);if(c)await decide(c,a==="yes",w&&w.value);b.disabled=false;return}
 if(a==="look")return preview(chg(v));
 if(a==="undo"){b.disabled=true;const j=await act("hubUndo",{id:v,force:!!CONF[v]});if(j&&j.conflict){CONF[v]=j.conflict;return rdraw()}if(j){delete CONF[v];await refresh(true);rdraw();note("Undone.")}else b.disabled=false}
});
document.addEventListener("toggle",e=>{const d=e.target;if(d.dataset&&d.dataset.drop)OPEN=d.open?d.dataset.drop:OPEN===d.dataset.drop?"":OPEN},true);
document.addEventListener("change",async e=>{const t=e.target,c=t.closest&&t.closest("[data-lid]"),id=location.hash.slice(6);
 if(c){const lid=c.dataset.lid,l=R.leads.find(x=>x.id===lid);let patch;if(t.dataset.rf)patch={[t.dataset.rf]:t.value.trim()||(t.dataset.rf==="title"?l.title:"")};
  else if(t.dataset.ra){const n=+t.dataset.ra;patch={areas:t.checked?l.areas.concat(n).sort((a,b)=>a-b):l.areas.filter(x=>x!==n)};l.areas=patch.areas}
  else if(t.dataset.rc){patch={can:t.checked?l.can.concat(t.dataset.rc):l.can.filter(x=>x!==t.dataset.rc)};l.can=patch.can}else return;if(!t.dataset.rf)t.blur();const j=await act("roleSave",{id:lid,patch});if(j){note("Saved.");refresh()}return}
 if(t.dataset.ldv!==undefined&&t.value){const v=t.value;t.blur();setHub(id,"vis",HV(id,"vis",[]).concat(v));const y=scrollY;hubPage(document.getElementById("view"),id);scrollTo(0,y);return}
 const p=t.closest&&t.closest("[data-pid]");if(!p)return;
 if(t.dataset.ldk!==undefined){post("postDone",{id:p.dataset.pid,on:t.checked,day:today()});return}
 if(t.dataset.ldp){const k=t.dataset.ldp,v=t.value;post("postSave",{id:p.dataset.pid,patch:{[k]:v}})}});
/* tap off to save. Enter makes a new line, Esc finishes. */
document.addEventListener("focusout",e=>{const t=e.target;if(!t.matches||!t.matches(".ld-tx[contenteditable]"))return;const id=location.hash.slice(6),v=t.innerText.replace(/\u00a0/g," ").replace(/\n+$/,"").trim();
 if(t.dataset.ldt==="title"){if(v)rename(id,v.replace(/\s+/g," ").slice(0,60));else t.textContent=(hub(id)||{}).title}
 else if(t.dataset.ldt){if(v!==HV(id,t.dataset.ldt,""))setHub(id,t.dataset.ldt,v)}
 else if(t.dataset.lds){const [i,k]=t.dataset.lds.split("|").map(Number),S=cl(HV(id,"sched",[]));if(S[i]&&S[i][k]!==v){S[i][k]=v;setHub(id,"sched",S)}}
 else if(t.dataset.ldp){const p=t.closest("[data-pid]"),x=(PO[id]||[]).find(y=>y.id===p.dataset.pid);if(!x)return;if(!v){t.textContent=x.text;return}if(v!==x.text)post("postSave",{id:x.id,patch:{text:v}})}});
document.addEventListener("keydown",e=>{const t=e.target;if(!t.matches||!t.matches(".ld-tx[contenteditable]"))return;e.stopPropagation();if(e.key==="Escape")t.blur()},true);
document.addEventListener("paste",e=>{const t=e.target.closest&&e.target.closest(".ld-tx[contenteditable]");if(!t)return;e.preventDefault();document.execCommand("insertText",false,(e.clipboardData||window.clipboardData).getData("text/plain"))});
document.addEventListener("submit",async e=>{const f=e.target;
 if(f.matches("[data-ldown]")){e.preventDefault();js("owner",{code:f.c.value.trim(),name:OWNER_NAME,site:"Farm storage"});RERR="";R=null;document.activeElement.blur();rolesPage(document.getElementById("view"));setTimeout(()=>{if(R&&Object.keys(Q).length)send()},4000);return}
 if(f.matches("[data-ldin]")){e.preventDefault();const id=location.hash.slice(6),h=hub(id),S=["Animal Care","Garden","Crafts","Retail","Home Base"];js("sup-id",{name:f.n.value.trim(),site:(h.areas.map(n=>AREAS[n-1]).find(x=>S.includes(x)))||"Farm storage",code:f.c.value.trim()});PERR[id]="";document.activeElement.blur();drawPosts(id);loadPosts(id);return}
 if(f.matches("[data-ldadd]")){e.preventDefault();const v=f.t.value.trim(),b=f.querySelector("button");if(!v||b.disabled)return;b.disabled=true;document.activeElement.blur();if(await post("postSave",{kind:f.dataset.ldadd,patch:{text:v}})){const n=document.querySelector(`[data-ldadd="${f.dataset.ldadd}"] input`);if(n)n.focus()}else b.disabled=false}});

window.YCH_LEADS={tabs:shownHubs,ctx,tint,rename,on:ON,get me(){return L()},AREAS,note,signIn,myChanges,refresh,ribbon,what,
 hubsFor:n=>shownHubs().filter(h=>h.areas.includes(n)),any:()=>shownHubs().length>0,pics:()=>PUB.pics||{},
 mergeSite:SI.merge,stripSite:SI.strip,unmergeSite:SI.unmerge,saveSite:o=>saveSide("site",SI,KS,SB,o),
 mergePages:PG.merge,stripPages:PG.strip,unmergePages:PG.unmerge,savePages:(o,imgs)=>saveSide("pages",PG,KP,PB,o,imgs),
 page(V,h){if(h==="roles")rolesPage(V);else if(h==="hubs")hubsPage(V);else hubPage(V,h.slice(5))}};
document.addEventListener("DOMContentLoaded",()=>{ribbon();refresh();if(Object.keys(Q).length)setTimeout(send,1500)});
document.addEventListener("visibilitychange",()=>{if(document.visibilityState==="visible"&&!PRE&&!Object.keys(Q).length)refresh()});
})();
