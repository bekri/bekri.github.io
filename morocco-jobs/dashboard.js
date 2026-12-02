/* Data jobs explorer, shown in a pop-up on the main page. Loads the market posting files the first time it opens. */
(() => {
const dlg = document.getElementById("dashDlg"), host = document.getElementById("dashHost");
if (!dlg) return;
const root = host.attachShadow({mode: "open"});
root.innerHTML = `<style>:host{display:block;font:400 15px/1.5 Manrope,system-ui,sans-serif;color:var(--ink);--bg:#111512;--card:#1f2721;--ink:#f0f0e7;--mute:#a0a89e;--line:rgba(217,229,205,.16);--acc:#d5ea92;--sci:#9fc7e8;--ma:#e6c36a;--fr:#e89a8a;--ae:#9fc7e8;--sa:#b99ae8}
[hidden]{display:none!important}
.intro{color:var(--mute);max-width:70ch;margin-bottom:14px}

*{box-sizing:border-box;margin:0}
h2{font-weight:500}
.bar{border-bottom:1px solid var(--line);margin-bottom:14px}
.bar>div{display:flex;flex-wrap:wrap;gap:10px 18px;align-items:center;padding:0 0 12px}
.chips{display:flex;gap:6px;flex-wrap:wrap}
.chip{border:1.5px solid var(--line);background:var(--card);color:var(--ink);border-radius:99px;padding:4px 12px;cursor:pointer;font:600 14px Manrope,sans-serif}
.chip[aria-pressed=true]{border-color:var(--c);box-shadow:inset 0 0 0 1px var(--c);font-weight:600}
.chip i{display:inline-block;width:9px;height:9px;border-radius:50%;background:var(--c);margin-right:6px}
select,input[type=search]{font:600 14px Manrope,sans-serif;padding:6px 12px;min-height:36px;border:1px solid var(--line);border-radius:999px;background:var(--card);color:var(--ink)}
select{appearance:none;padding-right:32px;background-image:url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='12' height='8' fill='none' stroke='%23a0a89e' stroke-width='1.6'%3E%3Cpath d='M1 1.5l5 5 5-5'/%3E%3C/svg%3E");background-repeat:no-repeat;background-position:right 12px center}
input[type=checkbox]{accent-color:var(--acc);width:16px;height:16px;vertical-align:-3px;margin-right:6px}
label{font-size:13px;color:var(--mute)}
.chip:focus-visible,select:focus-visible,input:focus-visible,th button:focus-visible{outline:2px solid var(--sci);outline-offset:2px}
.g{display:grid;gap:14px;grid-template-columns:repeat(12,1fr)}
.kpi{grid-column:span 3;background:var(--card);border:1px solid var(--line);border-radius:10px;padding:14px 16px}
.kpi b{font:600 30px Manrope,sans-serif;display:block}.kpi span{color:var(--mute);font-size:13px}
.p{background:var(--card);border:1px solid var(--line);border-radius:10px;padding:14px 16px;grid-column:span 6;min-width:0}
.p.w{grid-column:span 12}.p.t{grid-column:span 4}
.p h2{font-size:18px;font-weight:500}.p .n{color:var(--mute);font-size:12.5px;margin:2px 0 10px}
.row{display:grid;grid-template-columns:130px 1fr 78px;gap:8px;align-items:center;font-size:13px;margin:3px 0;cursor:default}
.row.k{cursor:pointer}.row.k:hover .lb{text-decoration:underline}
.lb{overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.tr{height:14px;background:var(--bg);border-radius:3px;display:flex;overflow:hidden}
.tr s{display:block;height:100%}
.v{white-space:nowrap;text-align:right;color:var(--mute);font-variant-numeric:tabular-nums}
.legend{display:flex;gap:12px;flex-wrap:wrap;font-size:12.5px;color:var(--mute);margin-bottom:6px}
.legend i{display:inline-block;width:10px;height:10px;border-radius:2px;margin-right:4px}
table{border-collapse:collapse;width:100%;font-size:13px}
th,td{padding:6px 8px;border-bottom:1px solid var(--line);text-align:left}
th button{all:unset;cursor:pointer;font-weight:600}
.tw{overflow:auto;max-height:420px}
.heat{display:grid;gap:2px;font-size:11.5px}.heat div{padding:4px 2px;text-align:center;border-radius:3px;min-height:24px}
.heat .h{color:var(--mute);background:none;writing-mode:horizontal-tb;overflow:hidden;text-overflow:ellipsis}
.empty{color:var(--mute);padding:10px 0;font-size:13.5px}
.foot{margin-top:16px;color:var(--mute);font-size:13px}
@media(max-width:900px){.bar{position:static}.kpi{grid-column:span 6}.p,.p.t{grid-column:span 12}.row{grid-template-columns:96px 1fr 70px}}
</style>
<p class="intro">Data Analyst and Data Scientist postings in Morocco, France, the UAE and Saudi Arabia. Pick markets, roles, sources or a skill; every panel recalculates. Click a bar to filter by it.</p>
<div class="bar"><div>
<div class="chips" id="mk" role="group" aria-label="Markets"></div>
<label>Role <select id="fam"></select></label>
<label>Source <select id="src"></select></label>
<label>City <select id="city"></select></label>
<label>Skill asked <select id="skill"></select></label>
<label>Posted <select id="per"><option value="">Any time</option><option value="365">Last 12 months</option><option value="90">Last 90 days</option><option value="30">Last 30 days</option></select></label>
<label><input type="checkbox" id="onlysk"> Only ads that list skills</label>
<button class="chip" id="reset" type="button">Reset</button>
</div></div>
<div class="g" id="m">
<div class="kpi"><b id="k1"></b><span>postings</span></div>
<div class="kpi"><b id="k2"></b><span id="k2l">employers named</span></div>
<div class="kpi"><b id="k3"></b><span id="k3l">list skills</span></div>
<div class="kpi"><b id="k4"></b><span id="k4l">state years of experience</span></div>
<section class="p"><h2>Postings by market</h2><p class="n">Split by role family</p><div id="c_mk"></div></section>
<section class="p"><h2>Postings by month posted</h2><p class="n">Only ads with a posting date; undated ads are excluded here</p><div id="c_mo"></div></section>
<section class="p"><h2>Skills asked</h2><p class="n" id="n_sk"></p><div id="c_sk"></div></section>
<section class="p"><h2>Years of experience asked</h2><p class="n" id="n_y"></p><div id="c_y"></div></section>
<section class="p t"><h2>Cities</h2><p class="n">Top 10 among filtered ads</p><div id="c_ci"></div></section>
<section class="p t"><h2>Sources</h2><p class="n">Where each ad was found</p><div id="c_sr"></div></section>
<section class="p t"><h2>Employers</h2><p class="n">Top 10 by number of postings</p><div id="c_co"></div></section>
<section class="p"><h2>Skills asked together</h2><p class="n" id="n_co"></p><div id="c_hm"></div></section>
<section class="p"><h2>Data completeness</h2><p class="n">Share of postings where each field is known. Low values limit what the charts can say.</p><div id="c_dq"></div></section>
<section class="p w"><h2>Postings</h2><p class="n"><input type="search" id="q" placeholder="Search title or employer" aria-label="Search"> <span id="tn"></span></p>
<div class="tw"><table><thead><tr id="th"></tr></thead><tbody id="tb"></tbody></table></div></section>
</div>
<p class="foot">Sources: public Morocco export (postings.json) and the private France, UAE and Saudi Arabia collections, with ads held for location review left out. Skills and years come from ad titles and text snippets, so most ads show none: percentages for skills and years use only the ads that state them, and the count behind each is shown. Totals can differ by one from the published comparison page because this file removes repeats with a simplified rule. Ads dated more than 90 days ago are left out. Snapshot of 1 December 2026, not live.</p>
`;
let started = false, syncPer = () => {};
async function open() {
  dlg.showModal();
  if (started) return syncPer();
  started = true;
  try {
    // The same posting files the market tabs use, so the totals agree with them.
    const FILES = {"Morocco": "postings.json", "France": "postings-france.json", "United Arab Emirates": "postings-uae.json", "Saudi Arabia": "postings-saudi-arabia.json"};
    const LABEL = {linkedin: "LinkedIn", "emploi.ma": "Emploi.ma", jooble: "Jooble", indeed: "Indeed", rekrute: "Rekrute", hasdata: "Indeed", tinyfish: "Web search"};
    const all = (await Promise.all(Object.entries(FILES).map(async ([m, f]) =>
      ((await (await fetch(f, {cache: "no-cache"})).json()).postings || []).map(p => ({m, co: p.company_name, city: p.city, role: p.role, fam: p.role_family, dt: p.posted_at || null,
        sk: Array.isArray(p.skills) ? p.skills : [], y: /^\d+/.test(p.experience || "") ? +/^\d+/.exec(p.experience)[0] : null, src: LABEL[p.source] || p.source}))))).flat();
    // Same rule as the rest of the page: ads dated more than 90 days ago are left out; undated ads stay.
    const rows = all.filter(r => !r.dt || (Date.now() - Date.parse(r.dt)) / 864e5 <= 90);
    start(rows);
    syncPer();
  } catch {
    started = false;
    const p = document.createElement("p");
    p.textContent = "The explorer data could not be loaded. Close this window and open it again.";
    root.replaceChildren(p);
  }
}
function start(ROWS) {


const MK={"Morocco":"--ma","France":"--fr","United Arab Emirates":"--ae","Saudi Arabia":"--sa"};
const SHORT={"United Arab Emirates":"UAE"};const sh=m=>SHORT[m]||m;
const css=v=>getComputedStyle(host).getPropertyValue(v).trim();
const S={mk:new Set(Object.keys(MK)),fam:"",src:"",city:"",skill:"",per:"",only:false,q:"",sort:["dt",-1]};
const $=id=>root.getElementById(id);
const esc=s=>String(s??"").replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
const today=new Date(Math.max(...ROWS.map(r=>r.dt?+new Date(r.dt):0)));
const pct=(a,b)=>b?Math.round(100*a/b)+"%":"–";
function uniq(f){return[...new Set(ROWS.map(f).flat().filter(Boolean))].sort()}
function fillSel(id,vals,all){$(id).innerHTML=`<option value="">${all}</option>`+vals.map(v=>`<option>${esc(v)}</option>`).join("")}
fillSel("fam",uniq(r=>r.fam),"All roles");fillSel("src",uniq(r=>r.src),"All sources");fillSel("city",uniq(r=>r.city),"All cities");fillSel("skill",uniq(r=>r.sk),"Any");
$("mk").innerHTML=Object.keys(MK).map(m=>`<button class="chip" type="button" data-m="${m}" aria-pressed="true" style="--c:var(${MK[m]})"><i></i>${sh(m)}</button>`).join("");
$("mk").onclick=e=>{const b=e.target.closest("button");if(!b)return;const m=b.dataset.m;S.mk.has(m)?S.mk.delete(m):S.mk.add(m);b.setAttribute("aria-pressed",S.mk.has(m));draw()};
for(const id of["fam","src","city","skill","per"])$(id).onchange=e=>{S[id]=e.target.value;if(id==="per"&&window.setFilter)setFilter("days",e.target.value?+e.target.value:"all");draw()};
// The period is shared with the market tabs and Compare: take the page's value each time the pop-up opens.
syncPer=()=>{const d=typeof state!=="undefined"&&state.days!=="all"?String(state.days):"";S.per=d;$("per").value=d;draw()};
$("onlysk").onchange=e=>{S.only=e.target.checked;draw()};$("q").oninput=e=>{S.q=e.target.value.toLowerCase();draw()};
$("reset").onclick=()=>{Object.assign(S,{mk:new Set(Object.keys(MK)),fam:"",src:"",city:"",skill:"",per:"",only:false,q:""});for(const id of["fam","src","city","skill","per"])$(id).value="";$("onlysk").checked=false;$("q").value="";root.querySelectorAll("#mk button").forEach(b=>b.setAttribute("aria-pressed",true));draw()};
function setF(k,v){S[k]=S[k]===v?"":v;$(k).value=S[k];draw()}
function filt(){return ROWS.filter(r=>S.mk.has(r.m)&&(!S.fam||r.fam===S.fam)&&(!S.src||r.src===S.src)&&(!S.city||r.city===S.city)&&(!S.skill||r.sk.includes(S.skill))&&(!S.only||r.sk.length)&&
 (!S.per||(r.dt&&Math.floor((Date.now()-new Date(r.dt))/864e5)<=+S.per))&&(!S.q||(r.role+" "+(r.co||"")).toLowerCase().includes(S.q)))}
function count(rows,f){const c={};rows.forEach(r=>{[].concat(f(r)).forEach(v=>{if(v!=null&&v!=="")c[v]=(c[v]||0)+1})});return Object.entries(c).sort((a,b)=>b[1]-a[1])}
// horizontal bars; segs optional: [[label,value,colour],...]
function bars(el,items,o={}){const mx=Math.max(1,...items.map(i=>i[1]));
 $(el).innerHTML=items.length?items.map(([l,v,seg])=>`<div class="row ${o.k?'k':''}" ${o.k?`data-k="${esc(l)}" tabindex=0 role=button`:""}><span class="lb" title="${esc(l)}">${esc(o.fmt?o.fmt(l):l)}</span><div class="tr">${(seg||[[l,v,o.col||css("--ink")]]).map(s=>`<s title="${esc(s[0])}: ${s[1]}" style="width:${100*s[1]/mx}%;background:${s[2]}"></s>`).join("")}</div><span class="v">${o.val?o.val(v,l):v}</span></div>`).join(""):'<div class="empty">No postings match these filters.</div>';
 if(o.k)$(el).querySelectorAll(".row.k").forEach(r=>{const go=()=>setF(o.k,r.dataset.k);r.onclick=go;r.onkeydown=e=>{if(e.key=="Enter")go()}})}
const FAMC={"Data Analyst":"--fr","Data Scientist":"--sa"};
function draw(){const R=filt(),N=R.length,cols=Object.fromEntries(Object.entries(MK).map(([m,v])=>[m,css(v)]));
 const sk=R.filter(r=>r.sk.length),yr=R.filter(r=>r.y!=null),co=new Set(R.map(r=>r.co).filter(Boolean));
 $("k1").textContent=N;$("k2").textContent=co.size;$("k3").textContent=pct(sk.length,N);$("k4").textContent=pct(yr.length,N);
 $("k2l").textContent=`employers named (${pct(R.filter(r=>r.co).length,N)} of ads)`;$("k3l").textContent=`list skills (${sk.length} ads)`;$("k4l").textContent=`state years (${yr.length} ads)`;
 // market bars split by family
 const mk=[...S.mk].map(m=>{const rr=R.filter(r=>r.m===m);return[m,rr.length,["Data Analyst","Data Scientist"].map((f,i)=>[f,rr.filter(r=>r.fam===f).length,i?css("--ink"):cols[m]])]}).sort((a,b)=>b[1]-a[1]);
 bars("c_mk",mk.map(([m,v,sg])=>[m,v,sg.map((s,i)=>[s[0],s[1],i?cols[m]+"88":cols[m]])]),{fmt:sh,k:"x"});
 $("c_mk").insertAdjacentHTML("afterbegin",`<div class="legend"><span>Darker part of each bar = Data Analyst, lighter part = Data Scientist</span></div>`);
 $("c_mk").querySelectorAll(".row").forEach(r=>{r.onclick=null;r.classList.remove("k")});
 // months
 const mo={};R.filter(r=>r.dt).forEach(r=>{const k=r.dt.slice(0,7);(mo[k]??={})[r.m]=(mo[k][r.m]||0)+1});
 const ks=Object.keys(mo).sort().filter(k=>k>="2025-12"),dated=R.filter(r=>r.dt).length;
 bars("c_mo",ks.map(k=>[k,Object.values(mo[k]).reduce((a,b)=>a+b,0),Object.entries(mo[k]).map(([m,v])=>[sh(m),v,cols[m]])]));
 $("c_mo").insertAdjacentHTML("afterbegin",`<div class="legend">${[...S.mk].map(m=>`<span><i style="background:${cols[m]}"></i>${sh(m)}</span>`).join("")}</div>`);
 // skills: share among ads that state skills
 const sc=count(sk,r=>r.sk).slice(0,12);
 $("n_sk").textContent=`Share of the ${sk.length} ads that list skills. Click a skill to filter.`;
 bars("c_sk",sc,{k:"skill",col:css("--acc"),val:v=>pct(v,sk.length)+" · "+v});
 // years
 const bk=y=>y<=1?"0–1 years":y<=3?"2–3 years":y<=5?"4–5 years":"6+ years";
 $("n_y").textContent=`${yr.length} of ${N} ads state a number (lower bound of any range).`;
 bars("c_y",["0–1 years","2–3 years","4–5 years","6+ years"].map(b=>[b,yr.filter(r=>bk(r.y)===b).length]),{col:css("--acc"),val:(v)=>v+" · "+pct(v,yr.length)});
 bars("c_ci",count(R,r=>r.city).slice(0,10),{k:"city",col:css("--acc")});
 bars("c_sr",count(R,r=>r.src),{k:"src",col:css("--acc")});
 bars("c_co",count(R,r=>r.co).slice(0,10),{col:css("--ink")});
 // co-occurrence
 const top=sc.slice(0,8).map(x=>x[0]);$("n_co").textContent=`Ads listing both skills, among the ${sk.length} that list any.`;
 if(top.length<2||!sk.length)$("c_hm").innerHTML='<div class="empty">Not enough ads with skills for this view.</div>';else{
 const cell=(a,b)=>sk.filter(r=>r.sk.includes(a)&&r.sk.includes(b)).length,mx=Math.max(1,...top.flatMap(a=>top.filter(b=>b!==a).map(b=>cell(a,b))));
 $("c_hm").innerHTML=`<div class="heat" style="grid-template-columns:90px repeat(${top.length},1fr)"><div class="h"></div>${top.map(t=>`<div class="h" title="${t}">${t.length>8?t.slice(0,7)+"…":t}</div>`).join("")}${top.map(a=>`<div class="h" style="text-align:left">${a}</div>`+top.map(b=>{const c=cell(a,b),op=a===b?0:c/mx;return`<div title="${a} + ${b}: ${c}" style="background:color-mix(in srgb,var(--sci) ${Math.round(op*85)}%,var(--bg));${op>.5?"color:#111512":""}">${a===b?"":c||""}</div>`}).join("")).join("")}</div>`}
 // completeness
 const fields=[["Employer",r=>r.co],["City",r=>r.city],["Date posted",r=>r.dt],["Skills",r=>r.sk.length],["Years",r=>r.y!=null]];
 bars("c_dq",fields.map(([l,f])=>[l,R.filter(f).length]).map(([l,v])=>[l,N?100*v/N:0]),{col:css("--ink"),val:v=>Math.round(v)+"%"});
 // table
 const cols_=[["m","Market"],["role","Title"],["co","Employer"],["city","City"],["dt","Posted"],["src","Source"],["sk","Skills"],["y","Years"]];
 $("th").innerHTML=cols_.map(([k,l])=>`<th><button data-k="${k}">${l}${S.sort[0]==k?(S.sort[1]>0?" ▲":" ▼"):""}</button></th>`).join("");
 $("th").onclick=e=>{const k=e.target.dataset.k;if(k){S.sort=[k,S.sort[0]==k?-S.sort[1]:1];draw()}};
 const [sk_,sd]=S.sort,val=r=>sk_=="sk"?r.sk.length:(r[sk_]??"");
 const T=[...R].sort((a,b)=>(val(a)<val(b)?-1:val(a)>val(b)?1:0)*sd);
 $("tn").textContent=`${Math.min(T.length,150)} of ${T.length} shown`;
 $("tb").innerHTML=T.slice(0,150).map(r=>`<tr><td>${sh(r.m)}</td><td>${esc(r.role)}</td><td>${esc(r.co||"–")}</td><td>${esc(r.city||"–")}</td><td>${r.dt||"–"}</td><td>${esc(r.src)}</td><td>${esc(r.sk.join(", ")||"–")}</td><td>${r.y??"–"}</td></tr>`).join("")}
draw();

}
document.getElementById("dashBtn").addEventListener("click", open);
document.getElementById("dashClose").addEventListener("click", () => dlg.close());
dlg.addEventListener("click", e => { if (e.target === dlg) dlg.close(); });
if (location.hash === "#dashboard") open();
})();
