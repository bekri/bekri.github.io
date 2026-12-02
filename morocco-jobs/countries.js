/* Country selector and comparison for the main page. Reads countries.json next to this file. */
(() => {
const host = document.getElementById("mkOut");
if (!host) return;
const root = host.attachShadow({mode: "open"});
root.innerHTML = `<style>:host{--c0:#e6c36a;--c1:#e89a8a;--c2:#7fd1b0;--c3:#b99ae8;--c4:#9fc7e8;display:block}
.controls{display:flex;flex-wrap:wrap;gap:8px;align-items:center;padding:16px 0;margin:20px 0 24px;border-top:1px solid var(--line);border-bottom:1px solid var(--line)}
.controls span{font-size:13px;color:var(--muted);margin-right:4px}
.controls button{font:600 14px Manrope,sans-serif;color:var(--text);background:var(--panel);border:1px solid var(--line);border-radius:999px;padding:8px 14px;min-height:40px;cursor:pointer}
.controls button[aria-pressed="true"]{background:var(--accent,#d5ea92);color:var(--bg);border-color:var(--accent,#d5ea92)}
.grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,420px),1fr));gap:16px}
.panel{background:var(--panel);border:1px solid var(--line);border-radius:10px;padding:20px 22px;min-width:0}
.wide{grid-column:1/-1}
h2{font-size:22px;font-weight:500;margin-bottom:4px}
.sub{font-size:13px;color:var(--muted);margin-bottom:16px}
.key{display:flex;flex-wrap:wrap;gap:6px 16px;font-size:13px;color:var(--muted);margin-bottom:14px}
.key i,.bar i{display:inline-block;width:10px;height:10px;border-radius:2px;margin-right:6px}
.row{display:grid;grid-template-columns:minmax(110px,24%) 1fr;gap:6px 12px;align-items:start;padding:8px 0;border-top:1px solid var(--line);font-size:14px}
.row:first-of-type{border-top:0}
.bars{display:grid;gap:4px}
.bar{display:grid;grid-template-columns:1fr 6.5em;gap:10px;align-items:center}
.bar .track{height:10px;background:rgba(240,240,231,.06);border-radius:4px;overflow:hidden}
.bar .track b{display:block;height:100%;border-radius:4px}
.bar span{font-variant-numeric:tabular-nums;color:var(--muted);text-align:right;font-size:13px}
.big{display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:12px}
.big div{border:1px solid var(--line);border-radius:8px;padding:12px 14px}
.big b{display:block;font-size:30px;font-weight:600;line-height:1.1}
.big span{font-size:13px;color:var(--muted)}
.note{font-size:13px;color:var(--muted);margin-top:14px;max-width:80ch}
.tablewrap{overflow-x:auto}.dot{display:inline-block;width:10px;height:10px;border-radius:50%;margin-right:8px}.stats{display:grid;grid-template-columns:repeat(auto-fit,minmax(200px,1fr));gap:16px;margin-bottom:16px}.stats b{display:block;font-size:34px;font-weight:600;line-height:1.1}.stats>div{background:var(--panel);border:1px solid var(--line);border-radius:10px;padding:16px 18px}.stats small{display:block;font-size:12px;color:var(--muted);margin-top:6px}.foot{margin-top:16px}.foot .note{margin-top:8px;max-width:90ch}
table{width:100%;border-collapse:collapse;font-size:14px}
th,td{text-align:left;padding:8px 12px 8px 0;border-bottom:1px solid var(--line)}
th{font-size:12px;letter-spacing:.06em;text-transform:uppercase;color:var(--muted);font-weight:600}
td.n{font-variant-numeric:tabular-nums}
.go{font:600 14px Manrope,sans-serif;color:var(--bg);background:#d5ea92;border:0;border-radius:999px;padding:8px 18px;min-height:40px;cursor:pointer;margin-left:auto}.go:disabled{opacity:.4;cursor:not-allowed}
details.panel>summary{cursor:pointer;font-size:18px;font-weight:500}
.sr{position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0 0 0 0)}

.big{margin-bottom:0}.two{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,420px),1fr));gap:16px;margin-bottom:16px}[hidden],:host([hidden]){display:none!important}</style>
<div class="controls" id="picker" role="group" aria-label="Countries to compare" hidden><span>Countries (2 or more)</span></div>
<div class="controls" id="period" role="group" aria-label="Period" style="margin-top:-24px;border-top:0" hidden><span>Posted in the last</span><button type="button" data-days="30" aria-pressed="false">30 days</button><button type="button" data-days="90" aria-pressed="true">90 days</button></div>
<div id="out" aria-live="polite"></div>
<section class="panel foot"><h2>How the numbers are made</h2><p class="note">The same ad listed by several sources counts once. Ads dated outside the selected period are left out, and so are ads with no posting date, because they cannot be placed in a period. Ads whose location points to another country, and remote ads with no clear local location, are left out and counted as held for review. Skills and years come from the ad title and the short text the source returns, not from full descriptions, so a missing skill or missing years means the text did not say, not that none is required. Morocco is searched in more sources and collected more often than the other markets, so the number of postings reflects the collection and not the size of the job market: compare shares of postings rather than raw counts. <span id="updated"></span></p></section>`;
const $ = id => root.getElementById(id);
// One colour per country, the same wherever the country appears.
const COLOR_OF = {Morocco: "var(--c0)", France: "var(--c1)", "Middle East (UAE + Saudi Arabia)": "var(--c2)", "United Arab Emirates": "var(--c4)", "Saudi Arabia": "var(--c3)"};
const colorOf = c => COLOR_OF[c.name];
const short = n => n.startsWith("Middle East") ? "Middle East" : n;
const BANDS = {"0-1": "0–1 years", "2-3": "2–3 years", "4-5": "4–5 years", "6+": "6+ years"};
const pct = (n, d) => d ? Math.round(100 * n / d) : 0;
const TITLES = {Morocco: "Who hires <em>data people</em> in Morocco?", compare: "Who hires <em>data people</em> in each country?",
  "Middle East (UAE + Saudi Arabia)": "Who hires <em>data people</em> in the Middle East?"};
const MIDDLE = "Middle East (UAE + Saudi Arabia)";
let data, picked = [], days = 90;
const RAW = {};
let tabDays;
const sync = () => { for (const b of $("period").querySelectorAll("button")) b.setAttribute("aria-pressed", b.dataset.days === String(days)); };
const dayText = () => `${days} days`;
const when = iso => new Date(iso).toLocaleDateString(undefined, {day: "numeric", month: "short", year: "numeric"});

const el = (tag, attrs = {}, ...kids) => {
  const e = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs)) e.setAttribute(k, v);
  e.append(...kids);
  return e;
};
const NS = "http://www.w3.org/2000/svg";
const sv = (tag, attrs = {}, ...kids) => {
  const e = document.createElementNS(NS, tag);
  for (const [k, v] of Object.entries(attrs)) e.setAttribute(k, v);
  e.append(...kids);
  return e;
};
const key = cs => el("div", {class: "key"}, ...cs.map((c, i) => el("span", {}, Object.assign(el("i"), {style: `background:${colorOf(c)}`}), short(c.name))));
const panel = (title, sub, ...kids) => el("section", {class: "panel", style: "margin-bottom:16px"}, el("h2", {}, title), el("p", {class: "sub"}, sub), ...kids);
const list = lines => el("ul", {style: "padding-left:18px;color:var(--muted)"}, ...lines.map(l => el("li", {}, l)));
const top = (c, f, n = 3) => Object.entries(f(c)).filter(([, v]) => v).sort((a, b) => b[1] - a[1]).slice(0, n);

// Sum the UAE and Saudi Arabia summaries into one Middle East entry.
function merge(list) {
  const out = {undated: list.reduce((t, c) => t + c.undated, 0), start: list.map(c => c.start).filter(Boolean).sort()[0], name: MIDDLE, postings: 0, records: 0, held_for_review: 0, with_skills: 0, experience_stated: 0, roles: {}, sources: {}, skills: {}, experience: {}, cities: []};
  const cities = {};
  for (const c of list) {
    for (const k of ["postings", "records", "held_for_review", "with_skills", "experience_stated"]) out[k] += c[k] || 0;
    for (const k of ["roles", "sources", "skills", "experience"]) for (const [n, v] of Object.entries(c[k])) out[k][n] = (out[k][n] || 0) + v;
    for (const [n, v] of c.cities) cities[n] = (cities[n] || 0) + v;
  }
  out.cities = Object.entries(cities).sort((a, b) => b[1] - a[1]).slice(0, 8);
  return out;
}

function columns(cs, cats, value, label) {
  const W = 720, H = 300, L = 40, B = 56, T = 14, topv = Math.max(5, Math.ceil(Math.max(...cats.flatMap(k => cs.map(c => value(c, k)))) / 5) * 5);
  const gw = (W - L) / cats.length, bw = Math.min(26, gw / (cs.length + 1)), y = v => T + (H - T - B) * (1 - v / topv);
  const svg = sv("svg", {viewBox: `0 0 ${W} ${H}`, role: "img", "aria-label": label, style: "width:100%;height:auto"});
  for (let g = 0; g <= topv; g += topv / 5) svg.append(sv("line", {x1: L, x2: W, y1: y(g), y2: y(g), stroke: "rgba(217,229,205,.16)"}),
    sv("text", {x: L - 6, y: y(g) + 4, "text-anchor": "end", fill: "#a0a89e", "font-size": 11}, `${Math.round(g)}%`));
  cats.forEach((k, ci) => {
    const x0 = L + ci * gw + (gw - bw * cs.length) / 2;
    cs.forEach((c, i) => {
      const v = value(c, k);
      svg.append(sv("rect", {x: x0 + i * bw, y: y(v), width: bw - 3, height: H - B - y(v), rx: 3, fill: colorOf(c)}, sv("title", {}, `${short(c.name)}: ${v}%`)));
      if (v) svg.append(sv("text", {x: x0 + i * bw + (bw - 3) / 2, y: y(v) - 4, "text-anchor": "middle", fill: "#f0f0e7", "font-size": 10}, `${v}%`));
    });
    svg.append(sv("text", {x: L + ci * gw + gw / 2, y: H - B + 20, "text-anchor": "middle", fill: "#f0f0e7", "font-size": 12}, k));
  });
  return svg;
}

function postingsChart(cs) {
  const W = 720, row = 46, H = cs.length * row + 10, L = 150, R = 230, max = Math.max(...cs.map(c => c.postings)), x = v => (W - L - R) * v / max;
  const svg = sv("svg", {viewBox: `0 0 ${W} ${H}`, role: "img", "aria-label": "Postings per country", style: "width:100%;height:auto"});
  cs.forEach((c, i) => {
    const a = c.roles["Data Analyst"] || 0, s = c.roles["Data Scientist"] || 0, yy = 8 + i * row;
    svg.append(sv("text", {x: 0, y: yy + 20, fill: "#f0f0e7", "font-size": 13}, short(c.name)),
      sv("rect", {x: L, y: yy, width: x(c.postings), height: 28, rx: 3, fill: colorOf(c)}, sv("title", {}, `${short(c.name)}: ${a} Data Analyst, ${s} Data Scientist`)),
      sv("text", {x: L + x(c.postings) + 8, y: yy + 20, fill: "#f0f0e7", "font-size": 14}, `${c.postings}  (${a} analyst, ${s} scientist)`));
  });
  return svg;
}

function bars(items, color, total) {
  const max = Math.max(1, ...items.map(i => i[1]));
  return el("div", {class: "bars"}, ...items.map(([n, v]) => el("div", {class: "bar"}, el("div", {}, el("div", {style: "font-size:13px"}, n),
    el("div", {class: "track"}, Object.assign(el("b"), {style: `width:${100 * v / max}%;background:${color}`}))), el("span", {}, total ? `${pct(v, total)}% · ${v}` : String(v)))));
}

// One country: headline numbers, skills, years, cities and sources.
function single(c) {
  const sk = top(c, x => x.skills, 10), yrs = Object.keys(BANDS).map(b => [BANDS[b], c.experience[b] || 0]);
  const a = c.roles["Data Analyst"] || 0, s = c.roles["Data Scientist"] || 0;
  const big = (n, l) => el("div", {}, el("b", {}, String(n)), el("span", {}, l));
  $("out").replaceChildren(
    panel(c.name, "Data analyst and data scientist postings from the last ${dayText()}, after removing repeats and held-for-review ads",
      el("div", {class: "big"}, big(c.postings, "postings"), big(a, "Data Analyst"), big(s, "Data Scientist"), big(c.with_skills, "postings with a skill found"), big(c.experience_stated, "postings stating years"))),
    el("div", {class: "two"},
      panel("Skills asked", `Share of all ${c.postings} postings naming the skill`, sk.length ? bars(sk, "var(--c0)", c.postings) : el("p", {class: "note"}, "No skills were found in the ad text for this selection.")),
      panel("Years of experience", `Stated in ${c.experience_stated} of ${c.postings} postings (lower bound of any range)`, c.experience_stated ? bars(yrs, "var(--c1)") : el("p", {class: "note"}, "No posting states years of experience, so there is nothing to show."))),
    el("div", {class: "two"},
      panel("Cities", "Postings with a city found", bars(c.cities, "var(--c2)")),
      panel("Sources", "Where the ads were found", bars(Object.entries(c.sources).sort((x, y) => y[1] - x[1]), "var(--c3)"))));
}

function compare(cs) {
  const topSkills = c => top(c, x => x.skills).map(([s, n]) => `${s} ${pct(n, c.with_skills)}%`).join(", ") || "none found";
  const yearsText = c => c.experience_stated ? `${c.experience_stated} of ${c.postings}, most often ${BANDS[top(c, x => x.experience)[0][0]]}` : "none stated";
  const table = el("div", {class: "tablewrap"}, el("table", {},
    el("thead", {}, el("tr", {}, ...["Country", "Postings", "Most named skills (share of ads with skills)", "Years of experience stated"].map(h => el("th", {scope: "col"}, h)))),
    el("tbody", {}, ...cs.map(c => el("tr", {}, el("td", {}, Object.assign(el("i", {class: "dot"}), {style: `background:${colorOf(c)}`}), short(c.name)),
      el("td", {class: "n"}, String(c.postings)), el("td", {}, topSkills(c)), el("td", {}, yearsText(c)))))));
  const big = (c) => el("div", {}, el("b", {style: `color:${colorOf(c)}`}, String(c.postings)), el("span", {}, `job ads · ${short(c.name)}`),
    el("small", {}, `${c.roles["Data Analyst"] || 0} data analyst · ${c.roles["Data Scientist"] || 0} data scientist`));
  const share = (c, k) => pct(c.skills[k], c.with_skills);
  const core = ["Excel", "Power BI", "SQL", "Python"];
  const skills = [...new Set([...core, ...Object.keys(data.countries[0].skills).filter(k => cs.some(c => c.skills[k])).sort((x, y) => cs.reduce((t, c) => t + share(c, y) - share(c, x), 0))])].slice(0, 8);
  // Skills whose share differs by 20 points or more between two selected countries, with the method reasons that may explain it.
  const gaps = skills.map(k => { const v = cs.map(c => [c, share(c, k)]).sort((x, y) => y[1] - x[1]); return {k, hi: v[0], lo: v[v.length - 1]}; }).filter(g => g.hi[1] - g.lo[1] >= 20);
  const few = c => c.with_skills < 10 ? ` ${short(c.name)} has only ${c.with_skills} ads with a readable skill, so one ad moves its share by ${Math.round(100 / Math.max(1, c.with_skills))} points.` : "";
  const skillNotes = el("div", {class: "note"}, el("p", {}, gaps.length ? "Skills that differ by 20 points or more between countries:" : "No skill in this chart differs by 20 points or more between the selected countries."),
    ...(gaps.length ? [list(gaps.map(g => `${g.k}: ${short(g.hi[0].name)} ${g.hi[1]}% against ${short(g.lo[0].name)} ${g.lo[1]}%.${few(g.hi[0])}${g.lo[0] === g.hi[0] ? "" : few(g.lo[0])}`)),
      el("p", {}, "Possible method reasons, besides real differences between the job markets: the countries are collected from different sources, skills are read only from the ad title and a short text so most ads list none, ads may name tools in French or not at all, and the samples are small.")] : []));
  const lead = c => top(c, x => x.skills).map(([s]) => s);
  const shared = lead(cs[0]).filter(s => cs.every(c => lead(c).includes(s)));
  const thin = cs.filter(c => c.with_skills < 10).map(c => `${short(c.name)} (${c.with_skills} of ${c.postings})`);
  const sizes = cs.map(c => c.postings), most = Math.max(...sizes), small = Math.min(...sizes);
  const verdict = [
    `Size: the markets differ. ${short(cs.find(c => c.postings === most).name)} has ${most} postings and ${short(cs.find(c => c.postings === small).name)} has ${small}, about ${(most / Math.max(1, small)).toFixed(1)} times as many.`,
    shared.length ? `Skills: the most named skills overlap (${shared.join(", ")} ${shared.length > 1 ? "are" : "is"} in every selected top three), so the markets look similar in what they ask for.`
      : "Skills: the three most named skills are different in each selected country, so the markets look different in what they ask for.",
    thin.length ? `Reliability: few postings carry a skill (${thin.join(", ")}), so skill differences are indicative only.` : "Reliability: every selected country has at least 10 postings with a skill found.",
    cs.filter(c => c.experience_stated >= 5).length > 1 ? "Years of experience: stated in several countries, see the chart for the bands."
      : "Years of experience: stated in too few postings (under 5) to compare more than one country.",
  ];
  $("out").replaceChildren(
    el("div", {class: "stats"}, ...cs.map(big)),
    panel("Differences", "Postings, most named skills and years of experience stated, per country", table),
    panel("Are the markets similar or different?", "", list(verdict)),
    panel("Postings", `Data analyst and data scientist postings dated within the last ${dayText()}, after removing repeats`, postingsChart(cs),
      el("p", {class: "note"}, "Collection started on: " + cs.map(c => `${short(c.name)} ${c.start ? when(c.start) : "unknown"}`).join(", ") + ". All countries use the same period of posting dates, but ads posted before a country's collection started appear only if they were still listed then, so a longer period favours the country collected for longer. Ads with no posting date are not counted: " + cs.map(c => `${short(c.name)} ${c.undated}`).join(", ") + ".")),
    panel("Skills asked", `Share of each country's postings with a readable skill that name the skill, posted in the last ${dayText()} (top 8)`,
      el("div", {class: "key"}, ...cs.map(c => el("span", {}, Object.assign(el("i"), {style: `background:${colorOf(c)}`}), `${short(c.name)} (${c.with_skills} ads with skills)`))),
      columns(cs, skills, (c, k) => share(c, k), "Skills asked by country"), skillNotes),
    panel("Years of experience", "Share of postings stating that minimum number of years", key(cs),
      columns(cs, Object.values(BANDS), (c, label) => pct(c.experience[Object.keys(BANDS).find(b => BANDS[b] === label)], c.postings), "Years of experience by country"),
      el("p", {class: "note"}, "Years were stated in " + cs.map(c => `${c.experience_stated} of ${c.postings} ${short(c.name)} postings`).join(", ") + ". Small numbers: read the bands as examples, not as a typical requirement.")));
}

const named = n => n === MIDDLE ? data.middle : data.countries.find(c => c.name === n);
const run = () => picked.length > 1 && compare(picked.map(named));
function pick(name) {
  const i = picked.indexOf(name);
  if (i >= 0) picked.splice(i, 1); else picked.push(name);
  for (const b of $("picker").querySelectorAll("button[data-name]")) b.setAttribute("aria-pressed", picked.includes(b.dataset.name));
  if (picked.length < 2) $("out").replaceChildren(el("p", {class: "note"}, "Select two or more countries to compare."));
  else run();
}

// The page's market buttons call this: a country name, or "compare".
const KEYS = {Morocco: "morocco", France: "france", [MIDDLE]: "middle-east", "United Arab Emirates": "uae", "Saudi Arabia": "saudi-arabia"};
function lede() {
  const l = document.querySelector(".hero .lede");
  if (l) l.textContent = `Data analyst and data scientist job ads posted in the last ${dayText()}, the same period for every country below.`;
}
function show(choice) {
  const cmp = choice === "compare";
  document.body.classList.toggle("mk-other", cmp);
  host.hidden = !cmp;
  const h1 = document.querySelector(".hero h1");
  if (!cmp) return window.setMarket && window.setMarket(KEYS[choice]);
  if (h1) h1.innerHTML = TITLES.compare;
  // Start from the period chosen on the market tabs, once per change there.
  if (typeof state !== "undefined" && state.days !== tabDays && (state.days === 30 || state.days === 90)) { days = tabDays = state.days; build(); sync(); }
  tabDays = typeof state !== "undefined" ? state.days : tabDays;
  if (!data) return;
  lede();
  $("picker").hidden = $("period").hidden = false;
  for (const b of $("picker").querySelectorAll("button[data-name]")) b.setAttribute("aria-pressed", picked.includes(b.dataset.name));
  run();
}

// The same files the market tabs use, so the comparison always agrees with them. Only ads with a posting date inside the selected period are counted.
const FILES = {Morocco: "postings.json", France: "postings-france.json", "United Arab Emirates": "postings-uae.json", "Saudi Arabia": "postings-saudi-arabia.json"};
const SKILLS = ["SQL", "Power BI", "Python", "Excel", "DAX", "Tableau", "R", "Spark", "Machine Learning", "Statistics", "Pandas", "Azure", "AWS", "ETL", "Looker", "SAS", "Snowflake", "dbt", "Qlik Sense", "BigQuery"];
// Skill names are matched without case or accents, so English and French spellings count as the same skill.
const ALIAS = {"powerbi": "Power BI", "power-bi": "Power BI", "microsoft power bi": "Power BI", "ml": "Machine Learning", "apprentissage automatique": "Machine Learning", "apprentissage machine": "Machine Learning",
  "statistiques": "Statistics", "statistique": "Statistics", "stats": "Statistics", "ms excel": "Excel", "microsoft excel": "Excel", "pyspark": "Spark", "apache spark": "Spark", "microsoft azure": "Azure", "amazon web services": "AWS", "looker studio": "Looker", "qlik": "Qlik Sense", "qlikview": "Qlik Sense"};
const norm = t => String(t).normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().trim();
const canon = t => ALIAS[norm(t)] || SKILLS.find(k => norm(k) === norm(t)) || t;
const skillsOf = p => [...new Set((p.skills || []).map(canon))];
const band = e => { const y = /^\d+/.exec(e || ""); return y ? (+y[0] < 2 ? "0-1" : +y[0] < 4 ? "2-3" : +y[0] < 6 ? "4-5" : "6+") : null; };
const tally = (rows, f) => { const m = {}; rows.forEach(r => [].concat(f(r)).forEach(k => { if (k) m[k] = (m[k] || 0) + 1; })); return m; };
// Rebuild every summary for the selected period; the Middle East entry is the UAE and Saudi Arabia together.
function build() {
  const countries = Object.entries(RAW).map(([n, rows]) => summary(n, rows));
  data = {countries, updated_at: new Date().toISOString()};
  data.middle = merge(countries.filter(c => c.name !== "Morocco" && c.name !== "France"));
}
function summary(name, all) {
  const rows = all.filter(p => { const t = Date.parse(p.posted_at); return !isNaN(t) && Math.floor((Date.now() - t) / 864e5) <= days; });  // same day count as the market tabs
  const sk = tally(rows, skillsOf), ex = tally(rows, p => band(p.experience));
  return {name, undated: all.filter(p => isNaN(Date.parse(p.posted_at))).length, start: all.map(p => (p.fetched_at || "").slice(0, 10)).filter(Boolean).sort()[0], postings: rows.length, held_for_review: 0, roles: tally(rows, p => p.role_family), sources: tally(rows, p => p.source),
    cities: Object.entries(tally(rows, p => p.city)).sort((x, y) => y[1] - x[1]).slice(0, 8), with_skills: rows.filter(p => skillsOf(p).length).length,
    skills: Object.fromEntries(SKILLS.map(s => [s, sk[s] || 0])), experience_stated: Object.values(ex).reduce((t, v) => t + v, 0),
    experience: Object.fromEntries(Object.keys(BANDS).map(b => [b, ex[b] || 0])), updated: all.updated};
}
Promise.all(Object.entries(FILES).map(([n, f]) => fetch(f + "?t=" + Date.now(), {cache: "no-store"}).then(r => r.json()).then(j => { RAW[n] = j.postings; return n; }))).then(() => {
  build();
  $("updated").textContent = "Counted from the market pages, for the period selected above.";
  for (const n of [...data.countries.map(c => c.name), MIDDLE]) $("picker").append(el("button", {type: "button", "data-name": n, "aria-pressed": "false"}, short(n)));
  $("picker").addEventListener("click", e => e.target.dataset.name && pick(e.target.dataset.name));
  $("period").addEventListener("click", e => {
    if (!e.target.dataset.days) return;
    days = +e.target.dataset.days;
    if (window.setFilter) setFilter("days", days);  // the market tabs and the Dashboard share this period
    tabDays = days;
    sync(); build(); lede(); run();
  });
  picked = ["Morocco", "France", MIDDLE];
  show(document.querySelector("#mkSeg [aria-pressed=true]").dataset.mk);
  fromHash();
}).catch(() => { $("out").replaceChildren(el("p", {class: "lede"}, "The country data could not be loaded.")); });

const seg = document.getElementById("mkSeg");
function fromHash() {
  const b = location.hash === "#compare" && seg.querySelector('[data-mk="compare"]');
  if (b) b.click();
}
addEventListener("hashchange", fromHash);
seg.addEventListener("click", e => {
  const b = e.target.closest("button[data-mk]");
  if (!b) return;
  for (const x of seg.querySelectorAll("button")) x.setAttribute("aria-pressed", x === b);
  show(b.dataset.mk);
});
})();
