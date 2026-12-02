/* Map of ads per city for the "Where" panel. Called from index.html with the same top cities as the bars. */
(() => {
const NS = "http://www.w3.org/2000/svg";
// Simplified outlines as [lat, lon]. Morocco runs south to Lagouira and includes the Sahara provinces.
const SHAPES = {"morocco":[[35.79,-5.92],[35.82,-5.69],[35.89,-5.35],[35.68,-5.3],[35.45,-5.09],[35.2,-4.68],[35.25,-3.93],[35.42,-3.2],[35.44,-2.96],[35.28,-2.92],[35.14,-2.43],[35.1,-2.21],[34.75,-1.95],[34.45,-1.75],[33.5,-1.6],[32.75,-1.4],[32.1,-1.2],[31.65,-2.2],[31.3,-3],[30.95,-3.85],[30.4,-5],[30,-5.65],[29.7,-6.6],[29.3,-7.8],[29.2,-8.67],[27.67,-8.67],[26.0,-8.67],[25.0,-12.0],[21.33,-12.0],[21.33,-13.1],[20.77,-17.05],[21.4,-16.97],[23.7,-15.9],[24.9,-14.8],[26.1,-14.5],[27.67,-13.2],[28.0,-12.4],[28.5,-11.3],[29.4,-10.18],[29.8,-9.8],[30.4,-9.65],[30.63,-9.87],[31,-9.8],[31.51,-9.78],[31.9,-9.35],[32.3,-9.24],[32.74,-9.04],[33.25,-8.52],[33.6,-7.65],[33.71,-7.38],[33.85,-7.03],[34.03,-6.84],[34.26,-6.67],[34.88,-6.29],[35.19,-6.15],[35.47,-6.03]],"france":[[51.05,2.5],[50.1,1.6],[49.4,0.2],[49.7,-1.6],[48.7,-1.6],[48.6,-3.4],[48.4,-4.7],[47.8,-4.3],[47.2,-2.5],[46.2,-1.2],[45.5,-1.15],[44.6,-1.25],[43.4,-1.8],[42.7,-0.7],[42.45,1.5],[42.45,3.2],[43.4,3.2],[43.35,4.8],[43.1,6.2],[43.6,7.1],[44.1,7.6],[45.2,6.8],[46.2,6.1],[47.5,7.5],[48.9,8.2],[49.5,6.4],[49.5,4.8],[50.3,4.2],[51.05,2.5]],"saudi-arabia":[[32.1,42.0],[31.5,39.2],[29.2,37.5],[29.4,36.0],[28.1,34.7],[26.5,36.0],[24.2,37.9],[21.5,39.1],[19.0,40.6],[16.4,42.8],[17.2,43.8],[17.4,47.0],[19.0,51.5],[19.9,52.8],[22.6,55.2],[22.9,52.0],[24.1,51.6],[26.1,50.1],[28.0,48.7],[28.5,48.5],[29.1,47.6],[29.1,46.55],[30.0,44.7],[31.0,42.1]],"uae":[[24.07,51.58],[24.4,52.6],[24.5,54.2],[25.0,54.95],[25.35,55.35],[25.8,55.95],[26.08,56.1],[25.4,56.35],[24.3,56.05],[24.0,55.8],[22.9,55.7],[22.65,55.05],[22.9,52.0]]};
const CITIES = {"Casablanca":[33.57,-7.59],"Rabat":[34.02,-6.84],"Fès":[34.03,-5.0],"Marrakech":[31.63,-8.0],"Agadir":[30.42,-9.6],"Tanger":[35.76,-5.83],"Kénitra":[34.26,-6.58],"Mohammedia":[33.69,-7.38],"El Jadida":[33.26,-8.5],"Paris":[48.86,2.35],"Lyon":[45.76,4.84],"Boulogne-Billancourt":[48.83,2.24],"Nantes":[47.22,-1.55],"Toulouse":[43.6,1.44],"Marseille":[43.3,5.37],"Strasbourg":[48.58,7.75],"Nanterre":[48.89,2.2],"Lille":[50.63,3.06],"Montpellier":[43.61,3.88],"Courbevoie":[48.9,2.26],"Dubai":[25.2,55.27],"Abu Dhabi":[24.45,54.38],"Ajman":[25.4,55.45],"Riyadh":[24.71,46.68],"Dammam":[26.43,50.1],"Medina":[24.47,39.61]};
const REGIONS = { morocco: ["morocco"], france: ["france"], uae: ["uae"], "saudi-arabia": ["saudi-arabia"], "middle-east": ["saudi-arabia", "uae"] };
const W = 380, PAD = 22;
const sv = (tag, attrs = {}, ...kids) => {
  const e = document.createElementNS(NS, tag);
  for (const [k, v] of Object.entries(attrs)) e.setAttribute(k, v);
  e.append(...kids);
  return e;
};

function region(name, items, max, picked, onPick) {
  const out = SHAPES[name];
  const k = Math.cos(out.reduce((t, p) => t + p[0], 0) / out.length * Math.PI / 180);
  const pr = (la, lo) => [lo * k, -la];
  const pts = out.map((p) => pr(...p));
  const xs = pts.map((p) => p[0]), ys = pts.map((p) => p[1]);
  const x0 = Math.min(...xs), y0 = Math.min(...ys), w = Math.max(...xs) - x0, h = Math.max(...ys) - y0;
  const S = (W - 2 * PAD) / w, H = h * S + 2 * PAD;
  const at = (la, lo) => { const [x, y] = pr(la, lo); return [PAD + (x - x0) * S, PAD + (y - y0) * S]; };
  const svg = sv("svg", { viewBox: `0 0 ${W} ${H.toFixed(0)}`, role: "group", "aria-label": `Map of ${name.replace("-", " ")}: ads per city` });
  svg.append(sv("path", { class: "cm-shape", d: "M" + out.map((p) => at(...p).map((v) => v.toFixed(1)).join(",")).join("L") + "Z" }));
  const here = items.filter((i) => CITIES[i.name] && region.of(i.name) === name);
  // Big bubbles first so small ones stay clickable on top.
  const sized = here.map((i) => ({ ...i, xy: at(...CITIES[i.name]), r: 4 + 14 * Math.sqrt(i.n / max) })).sort((a, b) => b.r - a.r);
  const placed = [];
  for (const c of sized) {
    const g = sv("g", { class: "cm-bub", role: "button", tabindex: 0, "aria-pressed": String(picked === c.name), "aria-label": `${c.name}: ${c.n} ads` },
      sv("title", {}, `${c.name}: ${c.n} ${c.n === 1 ? "ad" : "ads"}`),
      sv("circle", { cx: c.xy[0], cy: c.xy[1], r: c.r }));
    g.onclick = () => onPick(c.name);
    g.onkeydown = (e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); onPick(c.name); } };
    svg.append(g);
  }
  if (sized[0] && !matchMedia("(prefers-reduced-motion: reduce)").matches) svg.insertBefore(sv("circle", { class: "cm-ring", cx: sized[0].xy[0], cy: sized[0].xy[1], r: sized[0].r }), svg.querySelector(".cm-bub"));
  // Labels for the largest cities; a label that would overlap one already placed is left out (the name is still in the tooltip and the bars).
  for (const c of [...sized].sort((a, b) => b.n - a.n)) {
    const text = `${c.name} · ${c.n}`, tw = text.length * 6.6, left = c.xy[0] + c.r + 6 + tw > W - 4;
    const x = left ? c.xy[0] - c.r - 6 : c.xy[0] + c.r + 6, y = c.xy[1] + 4;
    const box = [left ? x - tw : x, y - 12, left ? x : x + tw, y + 4];
    if (placed.some((b) => box[0] < b[2] && box[2] > b[0] && box[1] < b[3] && box[3] > b[1])) continue;
    placed.push(box);
    svg.append(sv("text", { class: "cm-lab", x, y, "text-anchor": left ? "end" : "start" }, text));
  }
  return svg;
}

window.drawCityMap = (host, items, market, picked, onPick) => {
  const names = REGIONS[market] || [];
  region.of = (city) => names.find((n) => CITY_REGION[n].includes(city));
  host.replaceChildren();
  host.hidden = !names.length || !items.some((i) => CITIES[i.name]);
  if (host.hidden) return;
  const max = Math.max(...items.map((i) => i.n));
  host.className = "citymap" + (names.length > 1 ? " two" : "");
  for (const n of names) host.append(region(n, items, max, picked, onPick));
};
const CITY_REGION = {
  morocco: ["Casablanca", "Rabat", "Fès", "Marrakech", "Agadir", "Tanger", "Kénitra", "Mohammedia", "El Jadida"],
  france: ["Paris", "Lyon", "Boulogne-Billancourt", "Nantes", "Toulouse", "Marseille", "Strasbourg", "Nanterre", "Lille", "Montpellier", "Courbevoie"],
  uae: ["Dubai", "Abu Dhabi", "Ajman"],
  "saudi-arabia": ["Riyadh", "Dammam", "Medina"],
};
})();
