const STORAGE_KEY = "tne_v1_entries";

const els = {
  date: document.getElementById("date"),

  // tabs
  tabs: Array.from(document.querySelectorAll(".tab")),
  panels: Array.from(document.querySelectorAll(".panel")),

  // training
  btnTraining: document.getElementById("btnTraining"),
  btnRest: document.getElementById("btnRest"),
  plan: document.getElementById("plan"),
  burnedKcal: document.getElementById("burnedKcal"),
  steps: document.getElementById("steps"),

  // nutrition
  kcal: document.getElementById("kcal"),
  protein: document.getElementById("protein"),
  carbs: document.getElementById("carbs"),
  fat: document.getElementById("fat"),
  sugar: document.getElementById("sugar"),

  // body
  weight: document.getElementById("weight"),
  scaleNote: document.getElementById("scaleNote"),

  // measures
  armL: document.getElementById("armL"),
  armR: document.getElementById("armR"),
  chest: document.getElementById("chest"),
  torso: document.getElementById("torso"),
  waist: document.getElementById("waist"),
  belly: document.getElementById("belly"),
  hips: document.getElementById("hips"),
  thighL: document.getElementById("thighL"),
  thighR: document.getElementById("thighR"),
  calfL: document.getElementById("calfL"),
  calfR: document.getElementById("calfR"),

  // buttons
  save: document.getElementById("save"),
  copyYesterday: document.getElementById("copyYesterday"),
  clearDay: document.getElementById("clearDay"),
  status: document.getElementById("status"),

  // progress
  avgWeight7: document.getElementById("avgWeight7"),
  avgSteps: document.getElementById("avgSteps"),
  avgKcal: document.getElementById("avgKcal"),
  chartWeight: document.getElementById("chartWeight"),
  chartSteps: document.getElementById("chartSteps"),
  chartKcal: document.getElementById("chartKcal"),
  metaWeight: document.getElementById("metaWeight"),
  metaSteps: document.getElementById("metaSteps"),
  metaKcal: document.getElementById("metaKcal"),
  latestMeasures: document.getElementById("latestMeasures"),

  // history
  historyList: document.getElementById("historyList"),

  // settings
  exportBtn: document.getElementById("exportBtn"),
  importFile: document.getElementById("importFile"),
  wipeAll: document.getElementById("wipeAll"),
  settingsStatus: document.getElementById("settingsStatus"),
};

function todayISO(){
  const d = new Date();
  const yyyy = d.getFullYear();
  const mm = String(d.getMonth()+1).padStart(2,"0");
  const dd = String(d.getDate()).padStart(2,"0");
  return `${yyyy}-${mm}-${dd}`;
}

function parseNum(value){
  if (value == null) return null;
  const v = String(value).trim().replace(",", ".");
  if (!v) return null;
  const n = Number(v);
  return Number.isFinite(n) ? n : null;
}

function loadAll(){
  const raw = localStorage.getItem(STORAGE_KEY);
  if (!raw) return {};
  try { return JSON.parse(raw) || {}; } catch { return {}; }
}

function saveAll(data){
  localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
}

function getEntry(date){
  const all = loadAll();
  return all[date] || null;
}

function setEntry(date, entry){
  const all = loadAll();
  all[date] = entry;
  saveAll(all);
}

function deleteEntry(date){
  const all = loadAll();
  delete all[date];
  saveAll(all);
}

function listDatesDesc(){
  const all = loadAll();
  return Object.keys(all).sort((a,b)=> b.localeCompare(a));
}

function setStatus(msg){
  els.status.textContent = msg;
  setTimeout(()=>{ if(els.status.textContent === msg) els.status.textContent = ""; }, 2500);
}

function setSettingsStatus(msg){
  els.settingsStatus.textContent = msg;
  setTimeout(()=>{ if(els.settingsStatus.textContent === msg) els.settingsStatus.textContent = ""; }, 3000);
}

function setTrainingMode(mode){
  const isTraining = mode === "training";
  els.btnTraining.classList.toggle("active", isTraining);
  els.btnRest.classList.toggle("active", !isTraining);
  els.btnTraining.setAttribute("aria-pressed", String(isTraining));
  els.btnRest.setAttribute("aria-pressed", String(!isTraining));
}

function readForm(){
  const mode = els.btnTraining.classList.contains("active") ? "training" : "restday";

  const measures = {
    armL: parseNum(els.armL.value),
    armR: parseNum(els.armR.value),
    chest: parseNum(els.chest.value),
    torso: parseNum(els.torso.value),
    waist: parseNum(els.waist.value),
    belly: parseNum(els.belly.value),
    hips: parseNum(els.hips.value),
    thighL: parseNum(els.thighL.value),
    thighR: parseNum(els.thighR.value),
    calfL: parseNum(els.calfL.value),
    calfR: parseNum(els.calfR.value),
  };

  return {
    date: els.date.value,
    mode,
    plan: els.plan.value.trim(),
    burnedKcal: parseNum(els.burnedKcal.value),
    steps: parseNum(els.steps.value),
    nutrition: {
      kcal: parseNum(els.kcal.value),
      protein: parseNum(els.protein.value),
      carbs: parseNum(els.carbs.value),
      fat: parseNum(els.fat.value),
      sugar: parseNum(els.sugar.value),
    },
    body: {
      weight: parseNum(els.weight.value),
      note: els.scaleNote.value.trim(),
    },
    measures,
    updatedAt: Date.now(),
  };
}

function fillForm(entry){
  if (!entry){
    setTrainingMode("training");
    els.plan.value = "";
    els.burnedKcal.value = "";
    els.steps.value = "";
    els.kcal.value = "";
    els.protein.value = "";
    els.carbs.value = "";
    els.fat.value = "";
    els.sugar.value = "";
    els.weight.value = "";
    els.scaleNote.value = "";

    for (const k of Object.keys(entryEmptyMeasures())){
      const el = els[k];
      if (el) el.value = "";
    }
    return;
  }

  setTrainingMode(entry.mode || "training");
  els.plan.value = entry.plan || "";
  els.burnedKcal.value = entry.burnedKcal ?? "";
  els.steps.value = entry.steps ?? "";

  els.kcal.value = entry.nutrition?.kcal ?? "";
  els.protein.value = entry.nutrition?.protein ?? "";
  els.carbs.value = entry.nutrition?.carbs ?? "";
  els.fat.value = entry.nutrition?.fat ?? "";
  els.sugar.value = entry.nutrition?.sugar ?? "";

  els.weight.value = entry.body?.weight ?? "";
  els.scaleNote.value = entry.body?.note ?? "";

  const m = entry.measures || {};
  for (const [k,v] of Object.entries(entryEmptyMeasures())){
    const el = els[k];
    if (!el) continue;
    el.value = (m[k] ?? "") === null ? "" : (m[k] ?? "");
  }
}

function entryEmptyMeasures(){
  return {
    armL:null, armR:null, chest:null, torso:null, waist:null, belly:null, hips:null,
    thighL:null, thighR:null, calfL:null, calfR:null
  };
}

function switchTab(tabId){
  for (const t of els.tabs){
    const on = t.dataset.tab === tabId;
    t.classList.toggle("active", on);
    t.setAttribute("aria-selected", String(on));
  }
  for (const p of els.panels){
    p.classList.toggle("active", p.id === tabId);
  }

  if (tabId === "tab-progress"){
    renderProgress();
  }
  if (tabId === "tab-history"){
    renderHistory();
  }
}

function clamp01(x){ return Math.max(0, Math.min(1, x)); }

function drawLineChart(svg, points){
  // points: [{xLabel, y}] with fixed order
  while (svg.firstChild) svg.removeChild(svg.firstChild);

  const W = 300, H = 120;
  const padX = 10, padY = 14;

  const ys = points.map(p=>p.y).filter(v => v != null && Number.isFinite(v));
  if (ys.length < 2){
    const text = document.createElementNS("http://www.w3.org/2000/svg","text");
    text.setAttribute("x","12"); text.setAttribute("y","64");
    text.setAttribute("fill","rgba(15,23,42,0.55)");
    text.setAttribute("font-size","12");
    text.textContent = "Noch zu wenig Daten";
    svg.appendChild(text);
    return {min:null, max:null, last:null};
  }

  const min = Math.min(...ys);
  const max = Math.max(...ys);
  const range = (max - min) || 1;

  const pts = points.map((p,i)=>{
    const x = padX + (i * (W - 2*padX) / (points.length - 1));
    const yVal = p.y;
    if (yVal == null || !Number.isFinite(yVal)) return null;
    const t = (yVal - min) / range;
    const y = (H - padY) - (t * (H - 2*padY));
    return {x,y,yVal};
  }).filter(Boolean);

  // soft grid lines
  for (let k=1;k<=2;k++){
    const y = padY + k*(H-2*padY)/3;
    const ln = document.createElementNS("http://www.w3.org/2000/svg","line");
    ln.setAttribute("x1","10"); ln.setAttribute("x2","290");
    ln.setAttribute("y1",String(y)); ln.setAttribute("y2",String(y));
    ln.setAttribute("stroke","rgba(15,23,42,0.08)");
    svg.appendChild(ln);
  }

  // path
  const path = document.createElementNS("http://www.w3.org/2000/svg","path");
  const d = pts.map((p,idx)=> `${idx===0?"M":"L"} ${p.x.toFixed(1)} ${p.y.toFixed(1)}`).join(" ");
  path.setAttribute("d", d);
  path.setAttribute("fill","none");
  path.setAttribute("stroke","rgba(124,58,237,0.85)");
  path.setAttribute("stroke-width","3");
  path.setAttribute("stroke-linecap","round");
  path.setAttribute("stroke-linejoin","round");
  svg.appendChild(path);

  // dots
  for (const p of pts){
    const c = document.createElementNS("http://www.w3.org/2000/svg","circle");
    c.setAttribute("cx", String(p.x));
    c.setAttribute("cy", String(p.y));
    c.setAttribute("r", "3.3");
    c.setAttribute("fill", "rgba(6,182,212,0.85)");
    c.setAttribute("stroke", "rgba(255,255,255,0.9)");
    c.setAttribute("stroke-width", "1.5");
    svg.appendChild(c);
  }

  const last = pts[pts.length-1]?.yVal ?? null;
  return {min, max, last};
}

function avg(nums){
  const xs = nums.filter(v => v != null && Number.isFinite(v));
  if (!xs.length) return null;
  return xs.reduce((a,b)=>a+b,0) / xs.length;
}

function rollingAvg(values, window){
  const out = [];
  for (let i=0;i<values.length;i++){
    const start = Math.max(0, i-window+1);
    const slice = values.slice(start, i+1);
    out.push(avg(slice));
  }
  return out;
}

function lastNEntries(n){
  const dates = listDatesDesc().slice(0,n).sort((a,b)=> a.localeCompare(b)); // ascending for charts
  const all = loadAll();
  return dates.map(d => ({date: d, entry: all[d]}));
}

function renderProgress(){
  const items = lastNEntries(30);

  const weights = items.map(it => it.entry?.body?.weight ?? null);
  const steps = items.map(it => it.entry?.steps ?? null);
  const kcals = items.map(it => it.entry?.nutrition?.kcal ?? null);

  const weight7 = rollingAvg(weights, 7);

  els.avgWeight7.textContent = (avg(weight7)?.toFixed(1) ?? "—") + (avg(weight7) ? " kg" : "");
  els.avgSteps.textContent = (avg(steps)?.toFixed(0) ?? "—") + (avg(steps) ? "" : "");
  els.avgKcal.textContent = (avg(kcals)?.toFixed(0) ?? "—") + (avg(kcals) ? " kcal" : "");

  const pointsW = items.map((it,i)=>({xLabel: it.date, y: weight7[i]}));
  const pointsS = items.map(it=>({xLabel: it.date, y: it.entry?.steps ?? null}));
  const pointsK = items.map(it=>({xLabel: it.date, y: it.entry?.nutrition?.kcal ?? null}));

  const resW = drawLineChart(els.chartWeight, pointsW);
  const resS = drawLineChart(els.chartSteps, pointsS);
  const resK = drawLineChart(els.chartKcal, pointsK);

  els.metaWeight.textContent = resW.last != null ? `Letzter 7T-Ø: ${resW.last.toFixed(1)} kg (Min ${resW.min.toFixed(1)} / Max ${resW.max.toFixed(1)})` : "—";
  els.metaSteps.textContent = resS.last != null ? `Letzter: ${resS.last.toFixed(0)} (Min ${resS.min.toFixed(0)} / Max ${resS.max.toFixed(0)})` : "—";
  els.metaKcal.textContent = resK.last != null ? `Letzter: ${resK.last.toFixed(0)} kcal (Min ${resK.min.toFixed(0)} / Max ${resK.max.toFixed(0)})` : "—";

  // latest measures (find most recent entry that has any measure filled)
  const all = loadAll();
  const datesDesc = listDatesDesc();
  let latest = null;
  for (const d of datesDesc){
    const e = all[d];
    const m = e?.measures || {};
    const hasAny = Object.values(m).some(v => v != null && Number.isFinite(v));
    if (hasAny){
      latest = {date: d, measures: m};
      break;
    }
  }

  if (!latest){
    els.latestMeasures.textContent = "Noch keine Maße gespeichert.";
  } else {
    const lines = [];
    const order = [
      ["armL","Arm L"],["armR","Arm R"],["chest","Brust"],["torso","Corpus"],
      ["waist","Taille"],["belly","Bauch"],["hips","Hüfte"],
      ["thighL","Oberschenkel L"],["thighR","Oberschenkel R"],
      ["calfL","Wade L"],["calfR","Wade R"],
    ];
    for (const [k,label] of order){
      const v = latest.measures[k];
      if (v != null && Number.isFinite(v)) lines.push(`${label}: ${v} cm`);
    }
    els.latestMeasures.innerHTML = `
      <div><b>Datum:</b> ${latest.date}</div>
      <div class="kv">${lines.map(s=>`<span>${escapeHtml(s)}</span>`).join("")}</div>
    `;
  }
}

function escapeHtml(s){
  return String(s).replace(/[&<>"']/g, c => ({
    "&":"&amp;","<":"&lt;",">":"&gt;","\"":"&quot;","'":"&#39;"
  }[c]));
}

function renderHistory(){
  const all = loadAll();
  const dates = listDatesDesc();
  if (!dates.length){
    els.historyList.innerHTML = `<div class="muted">Noch kein Verlauf. Speichere deinen ersten Tag unter “Heute”.</div>`;
    return;
  }

  els.historyList.innerHTML = dates.map(d=>{
    const e = all[d];
    const badgeClass = e.mode === "restday" ? "badge rest" : "badge";
    const badgeText = e.mode === "restday" ? "Restday" : "Training";
    const w = e.body?.weight;
    const s = e.steps;
    const k = e.nutrition?.kcal;
    const p = e.nutrition?.protein;

    const meta = [];
    if (w != null) meta.push(`<span>${w.toFixed(1)} kg</span>`);
    if (s != null) meta.push(`<span>${Math.round(s)} Schritte</span>`);
    if (k != null) meta.push(`<span>${Math.round(k)} kcal</span>`);
    if (p != null) meta.push(`<span>${Math.round(p)} g Protein</span>`);

    const plan = (e.plan || "").trim();
    const planLine = plan ? `<div><b>Plan:</b> ${escapeHtml(plan.slice(0,90))}${plan.length>90?"…":""}</div>` : "";

    return `
      <div class="day" data-date="${d}">
        <div class="dayTop">
          <div class="dayDate">${d}</div>
          <div class="${badgeClass}">${badgeText}</div>
        </div>
        <div class="dayMeta">
          <div class="kv">${meta.join("")}</div>
          ${planLine}
        </div>
      </div>
    `;
  }).join("");

  // click handlers
  for (const card of Array.from(document.querySelectorAll(".day"))){
    card.addEventListener("click", ()=>{
      const date = card.getAttribute("data-date");
      els.date.value = date;
      loadDate(date);
      switchTab("tab-today");
      setStatus(`Geladen: ${date}`);
    });
  }
}

function loadDate(date){
  const entry = getEntry(date);
  fillForm(entry);
}

function copyFromYesterday(){
  const d = new Date(els.date.value);
  if (Number.isNaN(d.getTime())) return;
  d.setDate(d.getDate() - 1);
  const yyyy = d.getFullYear();
  const mm = String(d.getMonth()+1).padStart(2,"0");
  const dd = String(d.getDate()).padStart(2,"0");
  const y = `${yyyy}-${mm}-${dd}`;
  const e = getEntry(y);
  if (!e){
    setStatus("Gestern gibt es noch keinen Eintrag.");
    return;
  }

  // Copy everything except date + updatedAt
  const clone = structuredClone(e);
  clone.date = els.date.value;
  clone.updatedAt = Date.now();
  // Fill the form but do not auto-save (so you can adjust)
  fillForm(clone);
  setStatus("Von gestern übernommen (noch nicht gespeichert).");
}

function clearDay(){
  const date = els.date.value;
  deleteEntry(date);
  fillForm(null);
  setStatus("Tag geleert.");
}

function saveDay(){
  const entry = readForm();
  if (!entry.date){
    setStatus("Bitte Datum wählen.");
    return;
  }
  setEntry(entry.date, entry);
  setStatus("Gespeichert ✅");
}

function exportData(){
  const data = loadAll();
  const blob = new Blob([JSON.stringify(data, null, 2)], {type:"application/json"});
  const url = URL.createObjectURL(blob);

  const a = document.createElement("a");
  a.href = url;
  a.download = `training-ernaehrung-backup-${todayISO()}.json`;
  document.body.appendChild(a);
  a.click();
  a.remove();

  URL.revokeObjectURL(url);
  setSettingsStatus("Export erstellt ✅");
}

function importData(file){
  const reader = new FileReader();
  reader.onload = () => {
    try{
      const parsed = JSON.parse(String(reader.result || "{}"));
      if (!parsed || typeof parsed !== "object"){
        setSettingsStatus("Import fehlgeschlagen: ungültiges Format.");
        return;
      }
      saveAll(parsed);
      setSettingsStatus("Import erfolgreich ✅");
      // refresh current date view
      loadDate(els.date.value);
      renderHistory();
      renderProgress();
    } catch {
      setSettingsStatus("Import fehlgeschlagen: Datei konnte nicht gelesen werden.");
    }
  };
  reader.readAsText(file);
}

function wipeAll(){
  localStorage.removeItem(STORAGE_KEY);
  fillForm(null);
  renderHistory();
  renderProgress();
  setSettingsStatus("Alles gelöscht.");
}

/* ---------- event wiring ---------- */

els.tabs.forEach(t=>{
  t.addEventListener("click", ()=> switchTab(t.dataset.tab));
});

els.btnTraining.addEventListener("click", ()=> setTrainingMode("training"));
els.btnRest.addEventListener("click", ()=> setTrainingMode("restday"));

els.save.addEventListener("click", ()=>{
  saveDay();
  renderHistory();
  renderProgress();
});

els.copyYesterday.addEventListener("click", copyFromYesterday);
els.clearDay.addEventListener("click", clearDay);

els.date.addEventListener("change", ()=>{
  loadDate(els.date.value);
});

els.exportBtn.addEventListener("click", exportData);
els.importFile.addEventListener("change", (e)=>{
  const f = e.target.files && e.target.files[0];
  if (f) importData(f);
  e.target.value = "";
});
els.wipeAll.addEventListener("click", wipeAll);

/* ---------- init ---------- */
(function init(){
  els.date.value = todayISO();
  loadDate(els.date.value);
  renderHistory();
  renderProgress();
})();