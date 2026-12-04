"use strict";
/* Tagesrapport 7.–13. Dezember 2026 · Web-App ohne Build */

const STORE_KEY = "tagesrapport-2026-12-07-v1";
let view = "rapport";
let planDay = "Mo";


// ---------- Hilfen ----------
const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
const num = (s) => {
  const v = parseFloat(String(s).replace(",", "."));
  return Number.isFinite(v) ? v : 0;
};
const fmt = (v, d = 0) => {
  const s = v.toFixed(d);
  const parts = s.split(".");
  const i = parts[0].replace(/\B(?=(\d{3})+(?!\d))/g, "'");
  return parts[1] ? i + "." + parts[1] : i;
};
const $ = (sel, root) => (root || document).querySelector(sel);

// ---------- Zustand ----------
const emptyDay = () => ({
  sets: {}, blocks: {}, trained: false, water: "", shakeN: "0", shakeG: "30",
  crea: false, creaG: "5", mag: false, magMg: "300", vitd: false, vitdIE: "1000",
  other: "", meals: [], bw: "", sleep: "", steps: "", mood: "", energy: "", note: "",
});
const initialState = () => {
  const days = {};
  for (const d of DAY_KEYS) days[d] = emptyDay();
  return { weight: "80", day: "Mo", days, nextId: 1, exSel: "" };
};
function normalize(raw) {
  if (!raw || typeof raw !== "object" || !raw.days || typeof raw.days !== "object") return null;
  const base = initialState();
  for (const d of DAY_KEYS) {
    const s = raw.days[d];
    if (s && typeof s === "object") base.days[d] = Object.assign(emptyDay(), s);
  }
  if (typeof raw.weight === "string") base.weight = raw.weight;
  if (typeof raw.day === "string" && DAY_KEYS.indexOf(raw.day) >= 0) base.day = raw.day;
  if (typeof raw.nextId === "number") base.nextId = raw.nextId;
  if (typeof raw.exSel === "string") base.exSel = raw.exSel;
  return base;
}
function getStore() {
  try {
    const s = window.localStorage;
    if (!s) return null;
    s.setItem("__t", "1"); s.removeItem("__t");
    return s;
  } catch (e) { return null; }
}
const STORE = getStore();
function loadState() {
  if (!STORE) return initialState();
  try {
    const t = STORE.getItem(STORE_KEY);
    return t ? normalize(JSON.parse(t)) || initialState() : initialState();
  } catch (e) { return initialState(); }
}
let st = loadState();
let saveTimer = 0;
let savedAt = null;
function saveNow() {
  if (!STORE) return;
  try {
    STORE.setItem(STORE_KEY, JSON.stringify(st));
    savedAt = new Date();
    const el = $("#savedAt");
    if (el) el.textContent = "Gespeichert " + savedAt.toLocaleTimeString("de-CH", { hour: "2-digit", minute: "2-digit", second: "2-digit" });
  } catch (e) {
    const el = $("#savedAt");
    if (el) el.textContent = "Speichern fehlgeschlagen";
  }
}
function save() {
  clearTimeout(saveTimer);
  saveTimer = setTimeout(saveNow, 120);
}
window.addEventListener("pagehide", saveNow);
document.addEventListener("visibilitychange", () => { if (document.visibilityState === "hidden") saveNow(); });

// ---------- Rechnen ----------
function setsOf(rec, ex) {
  const have = rec.sets[ex.id] || [];
  const n = Math.max(ex.sets, have.length);
  const out = [];
  for (let i = 0; i < n; i++) out.push(have[i] || { reps: "", kg: "", rir: "", done: false });
  return out;
}
function dayStats(rec, plan) {
  let planned = 0, done = 0, vol = 0, legSets = 0, upSets = 0, otherSets = 0, legVol = 0, upVol = 0;
  for (const ex of plan.ex) {
    planned += ex.sets;
    for (const s of setsOf(rec, ex)) {
      if (!s.done) continue;
      done += 1;
      const v = ex.unit === "Wdh." ? num(s.reps) * num(s.kg) : 0;
      vol += v;
      if (ex.grp === "leg") { legSets += 1; legVol += v; }
      else if (ex.grp === "upper") { upSets += 1; upVol += v; }
      else otherSets += 1;
    }
  }
  let mealsProt = 0, kcal = 0;
  for (const m of rec.meals) { mealsProt += num(m.prot); kcal += num(m.kcal); }
  const shakeProt = num(rec.shakeN) * num(rec.shakeG);
  return { planned, done, vol, legSets, upSets, otherSets, legVol, upVol, mealsProt, shakeProt, prot: mealsProt + shakeProt, kcal, water: num(rec.water) };
}
function setLine(ex, s, i) {
  const hasData = s.reps !== "" || s.kg !== "";
  if (!hasData && !s.done) return "S" + (i + 1) + " –";
  const w = s.kg !== "" ? s.kg + " kg × " : "";
  const r = s.reps !== "" ? s.reps : "?";
  const unit = ex.unit === "Sek." ? " Sek." : "";
  const rir = s.rir !== "" ? " (RIR " + s.rir + ")" : "";
  return "S" + (i + 1) + " " + w + r + unit + rir + (s.done ? "" : " (offen)");
}
function targets() {
  const bw = num(st.weight) > 0 ? num(st.weight) : 80;
  return {
    bw,
    pLow: Math.round(bw * 1.8), pHigh: Math.round(bw * 2.2), pTarget: Math.round(bw * 2.0),
    waterTarget: Math.round(bw * 0.035 * 10) / 10,
    kcalLow: Math.round((bw * 30) / 50) * 50, kcalHigh: Math.round((bw * 33) / 50) * 50,
  };
}
function allStats() {
  const stats = DAY_KEYS.map((d) => dayStats(st.days[d], PLAN[d]));
  const sum = (f) => stats.reduce((a, s) => a + f(s), 0);
  const W = {
    stats,
    sessionsPlanned: DAY_KEYS.filter((d) => PLAN[d].train).length,
    sessionsDone: DAY_KEYS.filter((d) => PLAN[d].train && st.days[d].trained).length,
    totalPlanned: sum((s) => s.planned), totalDone: sum((s) => s.done), totalVol: sum((s) => s.vol),
    legSets: sum((s) => s.legSets), upSets: sum((s) => s.upSets), legVol: sum((s) => s.legVol), upVol: sum((s) => s.upVol),
  };
  const avg = (arr) => (arr.length ? arr.reduce((a, b) => a + b, 0) / arr.length : 0);
  W.avgProt = avg(stats.filter((s) => s.prot > 0).map((s) => s.prot));
  W.avgWater = avg(stats.filter((s) => s.water > 0).map((s) => s.water));
  W.avgKcal = avg(stats.filter((s) => s.kcal > 0).map((s) => s.kcal));
  W.avgSteps = avg(DAY_KEYS.filter((d) => num(st.days[d].steps) > 0).map((d) => num(st.days[d].steps)));
  W.avgSleep = avg(DAY_KEYS.filter((d) => num(st.days[d].sleep) > 0).map((d) => num(st.days[d].sleep)));
  W.bwDays = DAY_KEYS.filter((d) => num(st.days[d].bw) > 0);
  // Gewichtsentwicklung
  const exNames = {};
  for (const d of DAY_KEYS) for (const ex of PLAN[d].ex) if (ex.unit === "Wdh.") exNames[ex.id] = ex.name.replace(/ \(.*\)/, "").replace(/, .*/, "");
  const prog = {};
  for (const d of DAY_KEYS) for (const ex of PLAN[d].ex) {
    if (ex.unit !== "Wdh.") continue;
    setsOf(st.days[d], ex).forEach((s, i) => {
      if (s.done && num(s.kg) > 0) {
        (prog[ex.id] = prog[ex.id] || []).push({ label: d + " S" + (i + 1), kg: num(s.kg) });
      }
    });
  }
  W.exNames = exNames; W.prog = prog; W.progIds = Object.keys(prog);
  W.sel = W.progIds.indexOf(st.exSel) >= 0 ? st.exSel : W.progIds[0] || "";
  W.selPts = W.sel ? prog[W.sel] : [];
  const best = [];
  for (const id of W.progIds) {
    let kg = 0, reps = 0, sets = 0, vol = 0;
    for (const d of DAY_KEYS) for (const ex of PLAN[d].ex) {
      if (ex.id !== id) continue;
      for (const s of setsOf(st.days[d], ex)) {
        if (!s.done) continue;
        sets += 1; vol += num(s.reps) * num(s.kg);
        if (num(s.kg) > kg || (num(s.kg) === kg && num(s.reps) > reps)) { kg = num(s.kg); reps = num(s.reps); }
      }
    }
    best.push({ id, name: exNames[id], kg, reps, sets, vol });
  }
  best.sort((a, b) => b.kg - a.kg);
  W.best = best;
  const pct = W.totalPlanned > 0 ? Math.round((W.totalDone / W.totalPlanned) * 100) : 0;
  W.cheer = W.totalDone === 0 ? "Los geht's, Ferry. Der erste Satz ist der wichtigste."
    : pct >= 90 ? "Wahnsinn, Ferry. Fast die ganze Woche durchgezogen. Deine Beine werden es dir danken."
    : pct >= 60 ? "Starke Woche, Ferry. Mehr als die Hälfte steht, mach so weiter."
    : "Guter Anfang, Ferry. Jeder erledigte Satz zählt, bleib dran.";
  return W;
}

// ---------- Berichte ----------
function dayReport(d, T) {
  const p = PLAN[d], r = st.days[d], s = dayStats(r, p);
  const L = [];
  L.push("TAGESRAPPORT " + DAY_LONG[d] + " 2026 · " + p.title);
  const body = [];
  if (num(r.bw) > 0) body.push("Körpergewicht " + r.bw + " kg");
  if (num(r.sleep) > 0) body.push("Schlaf " + r.sleep + " h");
  if (num(r.steps) > 0) body.push("Schritte " + fmt(num(r.steps)));
  if (r.mood) body.push("Stimmung " + r.mood);
  if (r.energy) body.push("Energie " + r.energy);
  if (body.length) L.push(body.join(" · "));
  if (p.ex.length) {
    L.push("");
    L.push("TRAINING (" + s.done + " von " + s.planned + " Sätzen erledigt, Volumen " + fmt(s.vol) + " kg)");
    for (const ex of p.ex) {
      const ss = setsOf(r, ex);
      L.push("- " + ex.name + " [Ziel " + ex.sets + "×" + ex.reps + (ex.unit === "Sek." ? " Sek." : "") + (ex.per ? " " + ex.per : "") + ", RIR " + ex.rir + "]: " + ss.map((x, i) => setLine(ex, x, i)).join(" | "));
    }
    if (s.legSets + s.upSets > 0) L.push("Beine/Oberkörper (Sätze): " + Math.round((s.legSets / (s.legSets + s.upSets)) * 100) + " / " + Math.round((s.upSets / (s.legSets + s.upSets)) * 100));
  }
  const blocks = p.pre.concat(p.post).map((b) => b.label + ": " + (r.blocks[b.id] ? "ja" : "nein"));
  if (blocks.length) L.push("Zusätzlich: " + blocks.join(" · "));
  if (p.train) L.push("Einheit abgeschlossen: " + (r.trained ? "ja" : "nein"));
  L.push("");
  L.push("TRINKEN UND SUPPLEMENTS");
  const dr = [];
  dr.push("Wasser " + (r.water !== "" ? r.water : "0") + " L (Ziel " + T.waterTarget + " L)");
  dr.push("Shakes " + (num(r.shakeN) > 0 ? r.shakeN + " × " + r.shakeG + " g Protein" : "keine"));
  dr.push("Kreatin " + (r.crea ? r.creaG + " g" : "nein"));
  dr.push("Magnesium " + (r.mag ? r.magMg + " mg" : "nein"));
  dr.push("Vitamin D " + (r.vitd ? r.vitdIE + " IE" : "nein"));
  if (r.other.trim()) dr.push("Sonstiges: " + r.other.trim());
  L.push(dr.join(" · "));
  L.push("");
  L.push("ESSEN");
  if (r.meals.length === 0) L.push("(nichts erfasst)");
  for (const m of r.meals) L.push("- " + m.type + ": " + (m.desc || "–") + (m.amount ? " (" + m.amount + ")" : "") + " · " + (m.prot || "0") + " g Protein · " + (m.kcal || "0") + " kcal");
  L.push("Total: " + Math.round(s.prot) + " g Protein (Ziel " + T.pTarget + " g, davon Shakes " + Math.round(s.shakeProt) + " g), " + fmt(s.kcal) + " kcal erfasst");
  if (r.note.trim()) { L.push(""); L.push("Notiz: " + r.note.trim()); }
  return L.join("\n");
}
function weekReport(W, T) {
  const L = [];
  L.push("WOCHENRESULTAT 7.–13. Dezember 2026");
  L.push("Einheiten: " + W.sessionsDone + " von " + W.sessionsPlanned + " · Sätze: " + W.totalDone + " von " + W.totalPlanned + " · Gesamtvolumen: " + fmt(W.totalVol) + " kg");
  if (W.legSets + W.upSets > 0) L.push("Beine/Oberkörper (Sätze): " + Math.round((W.legSets / (W.legSets + W.upSets)) * 100) + " / " + Math.round((W.upSets / (W.legSets + W.upSets)) * 100) + " (Ziel 70 / 30)");
  L.push("Ø Protein " + Math.round(W.avgProt) + " g (Ziel " + T.pTarget + " g) · Ø Wasser " + W.avgWater.toFixed(1) + " L (Ziel " + T.waterTarget + " L)" + (W.avgSteps > 0 ? " · Ø Schritte " + fmt(W.avgSteps) : "") + (W.avgSleep > 0 ? " · Ø Schlaf " + W.avgSleep.toFixed(1) + " h" : ""));
  if (W.best.length) {
    L.push(""); L.push("BESTE LIFTS");
    for (const b of W.best.slice(0, 8)) L.push("- " + b.name + ": " + b.kg + " kg × " + b.reps);
  }
  const notes = DAY_KEYS.filter((d) => st.days[d].note.trim() !== "");
  if (notes.length) { L.push(""); L.push("NOTIZEN"); for (const d of notes) L.push("- " + d + ": " + st.days[d].note.trim()); }
  return L.join("\n");
}

// ---------- SVG-Diagramme ----------
const C1 = "#4cc2ff", C2 = "#ffcf5a", GRID = "#2a3340", TXT = "#9aa6b5";
function ring(value, total, label, detail) {
  const r = 48, c = 2 * Math.PI * r;
  const frac = total > 0 ? Math.min(1, value / total) : 0;
  return `<div class="ring"><svg viewBox="0 0 120 120" role="img" aria-label="${esc(label + ": " + detail)}">
    <circle cx="60" cy="60" r="${r}" fill="none" stroke="${GRID}" stroke-width="12"/>
    <circle cx="60" cy="60" r="${r}" fill="none" stroke="${C1}" stroke-width="12" stroke-linecap="round" stroke-dasharray="${(c * frac).toFixed(1)} ${c.toFixed(1)}" transform="rotate(-90 60 60)"/>
    <text x="60" y="67" text-anchor="middle" font-size="24" fill="#e8edf3">${Math.round(frac * 100)} %</text></svg>
    <div class="ring-l">${esc(label)}</div><div class="muted small">${esc(detail)}</div></div>`;
}
function colChart(labels, vals, o) {
  o = o || {};
  const W = 700, H = 230, L = 36, R = 12, T = 22, B = 30;
  const max = Math.max(o.ceil || 0, ...vals, o.ref || 0, 1);
  const bw = (W - L - R) / labels.length;
  const y = (v) => T + (H - T - B) * (1 - v / max);
  const f = o.fmt || ((v) => String(v));
  let s = `<svg viewBox="0 0 ${W} ${H}" class="chart" role="img" aria-label="${esc(o.title || "Diagramm")}">`;
  for (let k = 0; k <= 4; k++) {
    const v = (max * k) / 4;
    s += `<line x1="${L}" x2="${W - R}" y1="${y(v).toFixed(1)}" y2="${y(v).toFixed(1)}" stroke="${GRID}" stroke-width="1"/>`;
    s += `<text x="${L - 6}" y="${(y(v) + 4).toFixed(1)}" text-anchor="end" font-size="11" fill="${TXT}">${f(Math.round(v * 10) / 10)}</text>`;
  }
  vals.forEach((v, i) => {
    const x = L + i * bw + bw * 0.2, w = bw * 0.6, yy = y(v);
    s += `<rect x="${x.toFixed(1)}" y="${yy.toFixed(1)}" width="${w.toFixed(1)}" height="${Math.max(0, H - B - yy).toFixed(1)}" rx="4" fill="${C1}"/>`;
    if (v > 0) s += `<text x="${(x + w / 2).toFixed(1)}" y="${(yy - 5).toFixed(1)}" text-anchor="middle" font-size="12" fill="#e8edf3">${f(v)}</text>`;
    s += `<text x="${(x + w / 2).toFixed(1)}" y="${H - 10}" text-anchor="middle" font-size="12" fill="${TXT}">${esc(labels[i])}</text>`;
  });
  if (o.ref) {
    s += `<line x1="${L}" x2="${W - R}" y1="${y(o.ref).toFixed(1)}" y2="${y(o.ref).toFixed(1)}" stroke="${C2}" stroke-width="2" stroke-dasharray="6 5"/>`;
    s += `<text x="${W - R}" y="${(y(o.ref) - 6).toFixed(1)}" text-anchor="end" font-size="12" fill="${C2}">${esc(o.refLabel || "")}</text>`;
  }
  return s + "</svg>";
}
function lineChart(pts, labels, floor, ceil, unit) {
  const W = 700, H = 230, L = 44, R = 16, T = 18, B = 34;
  const x = (i) => L + (pts.length === 1 ? (W - L - R) / 2 : (i * (W - L - R)) / (pts.length - 1));
  const y = (v) => T + (H - T - B) * (1 - (v - floor) / (ceil - floor || 1));
  let s = `<svg viewBox="0 0 ${W} ${H}" class="chart" role="img" aria-label="Gewichtsentwicklung">`;
  for (let k = 0; k <= 4; k++) {
    const v = floor + ((ceil - floor) * k) / 4;
    s += `<line x1="${L}" x2="${W - R}" y1="${y(v).toFixed(1)}" y2="${y(v).toFixed(1)}" stroke="${GRID}"/>`;
    s += `<text x="${L - 6}" y="${(y(v) + 4).toFixed(1)}" text-anchor="end" font-size="11" fill="${TXT}">${fmt(v, v % 1 === 0 ? 0 : 1)}</text>`;
  }
  s += `<polyline fill="none" stroke="${C1}" stroke-width="3" stroke-linejoin="round" points="${pts.map((p, i) => x(i).toFixed(1) + "," + y(p.kg).toFixed(1)).join(" ")}"/>`;
  pts.forEach((p, i) => {
    s += `<circle cx="${x(i).toFixed(1)}" cy="${y(p.kg).toFixed(1)}" r="4.5" fill="${C1}"/>`;
    if (labels[i]) s += `<text x="${x(i).toFixed(1)}" y="${H - 10}" text-anchor="middle" font-size="11" fill="${TXT}">${esc(labels[i])}</text>`;
  });
  return s + `<text x="${L}" y="12" font-size="11" fill="${TXT}">${esc(unit)}</text></svg>`;
}
function shareBars(rows) {
  let s = `<div class="share">`;
  for (const r of rows) {
    s += `<div class="share-row"><div class="share-l">${esc(r.label)}</div><div class="share-bar"><div style="width:${r.a}%;background:${C1}"></div><div style="width:${100 - r.a}%;background:${C2}"></div></div><div class="share-v">${esc(r.display)}</div></div>`;
  }
  s += `<div class="legend"><span><i style="background:${C1}"></i>Beine</span><span><i style="background:${C2}"></i>Oberkörper</span></div></div>`;
  return s;
}

// ---------- HTML-Bausteine ----------
const RIRS = [["", "RIR wählen"], ["0", "0 · nichts mehr drin"], ["1", "1 · noch 1 möglich"], ["2", "2 · noch 2 möglich"], ["3", "3 · noch 3 möglich"], ["4+", "4+ · locker"]];
const MEAL_TYPES = ["Frühstück", "Mittag", "Abend", "Snack"];
const MOODS = ["", "Super", "Gut", "Okay", "Müde", "Platt"];
const ENERGY = ["", "Hoch", "Mittel", "Tief"];
const SHAKE_N = [["0", "Keiner"], ["1", "1 Shake"], ["2", "2 Shakes"]];
const SHAKE_G = ["20", "25", "30", "35", "40"].map((g) => [g, g + " g Protein"]);

const selHTML = (attrs, opts, val) =>
  `<select ${attrs}>` + opts.map((o) => { const v = Array.isArray(o) ? o[0] : o, l = Array.isArray(o) ? o[1] : (o === "" ? "–" : o); return `<option value="${esc(v)}"${v === val ? " selected" : ""}>${esc(l)}</option>`; }).join("") + `</select>`;
const numHTML = (attrs, val, ph) => `<input type="text" inputmode="decimal" autocomplete="off" ${attrs} value="${esc(val)}" placeholder="${esc(ph || "")}">`;
const txtHTML = (attrs, val, ph) => `<input type="text" autocomplete="off" ${attrs} value="${esc(val)}" placeholder="${esc(ph || "")}">`;
const field = (label, inner, cls) => `<label class="field ${cls || ""}"><span class="lab">${esc(label)}</span>${inner}</label>`;
const toggle = (attrs, label, on) => `<label class="tgl"><input type="checkbox" ${attrs}${on ? " checked" : ""}><span class="sw"></span><span>${esc(label)}</span></label>`;
const metrics = (arr) => `<div class="metrics">` + arr.map((m) => `<div class="metric"><div class="mv">${esc(m.value)}</div><div class="ml">${esc(m.label)}</div><div class="md muted small">${esc(m.detail || "")}</div></div>`).join("") + `</div>`;

function exCard(day, ex, rec) {
  const meta = EXIMG[ex.id];
  const ss = setsOf(rec, ex);
  const doneN = ss.filter((s) => s.done).length;
  const img = meta
    ? `<figure class="exfig"><img data-img="${meta.a}" alt="${esc(meta.alt)}" loading="lazy" decoding="async"><figcaption class="small muted">${esc(meta.cap)}</figcaption></figure>`
    : "";
  const rows = ss.map((s, i) => `
    <div class="setrow">
      <div class="setn">Satz ${i + 1}</div>
      ${field(ex.unit === "Sek." ? "Sekunden" : "Wdh.", numHTML(`data-k="set" data-ex="${ex.id}" data-i="${i}" data-f="reps" aria-label="${esc(ex.name)} Satz ${i + 1} Wiederholungen"`, s.reps, ex.reps.split("–")[0]), "c")}
      ${field("Gewicht (kg)", numHTML(`data-k="set" data-ex="${ex.id}" data-i="${i}" data-f="kg" aria-label="${esc(ex.name)} Satz ${i + 1} Gewicht"`, s.kg, "kg"), "c")}
      ${field("Reserve (RIR)", selHTML(`data-k="set" data-ex="${ex.id}" data-i="${i}" data-f="rir" aria-label="${esc(ex.name)} Satz ${i + 1} RIR"`, RIRS, s.rir), "c")}
      <div class="setdone">${toggle(`data-k="setdone" data-ex="${ex.id}" data-i="${i}"`, "erledigt", s.done)}</div>
    </div>`).join("");
  return `<article class="card ex" id="ex-${ex.id}">
    <h3>${esc(ex.name)}</h3>
    ${img}
    <div class="target">Ziel: ${ex.sets} Sätze × ${esc(ex.reps)} ${esc(ex.unit)}${ex.per ? " " + esc(ex.per) : ""} · RIR ${esc(ex.rir)} · Pause ${esc(ex.rest)}</div>
    <div class="muted">${esc(ex.tip)}</div>
    ${rows}
    <p class="rirnote small muted"><b>RIR = Wiederholungen in Reserve.</b> Wie viele saubere Wiederholungen hättest du nach dem Satz noch geschafft? RIR 2 heisst: noch zwei im Tank.</p>
    <div class="btnrow">
      <button class="btn" data-act="addset" data-ex="${ex.id}">Satz hinzufügen</button>
      ${ss.length > ex.sets ? `<button class="btn" data-act="rmset" data-ex="${ex.id}">Zusatzsatz entfernen</button>` : ""}
      <span class="small muted" data-cnt="${ex.id}">${doneN} von ${ss.length} Sätzen erledigt</span>
    </div>
  </article>`;
}

function blockToggles(list, rec) {
  return list.map((b) => `<div class="blk">${toggle(`data-k="block" data-b="${b.id}"`, b.label, !!rec.blocks[b.id])}<div class="muted small">${esc(b.detail)}</div></div>`).join("");
}

function renderTraining() {
  const day = st.day, plan = PLAN[day], rec = st.days[day];
  return `<h2>Training · ${esc(DAY_LONG[day])}</h2>
    <p class="muted">${esc(plan.title)}</p>
    <p>${esc(plan.intro)}</p>
    ${plan.ex.length ? `<details class="rirbox"><summary>Was bedeutet RIR?</summary><p><b>RIR = Wiederholungen in Reserve.</b> Es zeigt, wie nah du am Limit warst. RIR 0: es ging nichts mehr. RIR 1: eine saubere Wiederholung wäre noch gegangen. RIR 2: zwei. Trage nach jedem Satz ehrlich ein, wie es sich angefühlt hat. Wähle einfach im Menü «Reserve (RIR)».</p></details>` : ""}
    ${plan.pre.length ? `<div class="card">${blockToggles(plan.pre, rec)}</div>` : ""}
    ${plan.ex.map((ex) => exCard(day, ex, rec)).join("")}
    ${plan.post.length ? `<div class="card">${blockToggles(plan.post, rec)}</div>` : ""}
    ${plan.train ? `<div class="card">${toggle(`data-k="trained"`, "Einheit abgeschlossen (zählt für den Fortschrittsring)", rec.trained)}</div>` : ""}`;
}

function renderDrink(T) {
  const r = st.days[st.day];
  return `<h2>Trinken und Supplements</h2>
    <div class="card">
    <div class="grid3">
      ${field("Wasser heute (Liter)", numHTML(`data-k="d" data-f="water" aria-label="Wasser in Litern"`, r.water, "Ziel " + T.waterTarget.toFixed(1)))}
      ${field("Proteinshakes", selHTML(`data-k="d" data-f="shakeN" aria-label="Anzahl Proteinshakes"`, SHAKE_N, r.shakeN))}
      ${field("Protein pro Shake", selHTML(`data-k="d" data-f="shakeG" aria-label="Protein pro Shake"`, SHAKE_G, r.shakeG))}
    </div>
    <div class="btnrow">
      <button class="btn" data-act="water" data-v="0.25">+ 0.25 L</button><button class="btn" data-act="water" data-v="0.5">+ 0.5 L</button><button class="btn" data-act="water" data-v="1">+ 1 L</button><button class="btn" data-act="water" data-v="-0.25">− 0.25 L</button>
    </div>
    <div class="grid3 supp">
      <div>${toggle(`data-k="dc" data-f="crea"`, "Kreatin genommen", r.crea)}${field("Kreatin (g)", numHTML(`data-k="d" data-f="creaG" aria-label="Kreatin in Gramm"`, r.creaG))}</div>
      <div>${toggle(`data-k="dc" data-f="mag"`, "Magnesium genommen", r.mag)}${field("Magnesium (mg)", numHTML(`data-k="d" data-f="magMg" aria-label="Magnesium in Milligramm"`, r.magMg))}</div>
      <div>${toggle(`data-k="dc" data-f="vitd"`, "Vitamin D genommen", r.vitd)}${field("Vitamin D (IE)", numHTML(`data-k="d" data-f="vitdIE" aria-label="Vitamin D in IE"`, r.vitdIE))}</div>
    </div>
    ${field("Sonstiges (z. B. Koffein, Omega-3)", txtHTML(`data-k="d" data-f="other" aria-label="Sonstige Supplements"`, r.other, "z. B. 1 Kaffee vor dem Training"))}
    <p class="muted" id="drinkLine"></p>
    </div>`;
}

function mealRow(m) {
  return `<div class="meal" data-meal="${m.id}">
    <div class="grid2">
      ${field("Mahlzeit", selHTML(`data-k="meal" data-id="${m.id}" data-f="type" aria-label="Mahlzeit"`, MEAL_TYPES, m.type))}
      ${field("Menge", txtHTML(`data-k="meal" data-id="${m.id}" data-f="amount" aria-label="Menge"`, m.amount, "z. B. 250 g"))}
    </div>
    ${field("Was hast du gegessen?", txtHTML(`data-k="meal" data-id="${m.id}" data-f="desc" aria-label="Beschreibung"`, m.desc, "z. B. Poulet, Reis, Gemüse"))}
    <div class="grid2">
      ${field("Protein (g)", numHTML(`data-k="meal" data-id="${m.id}" data-f="prot" aria-label="Protein in Gramm"`, m.prot, "g"))}
      ${field("kcal", numHTML(`data-k="meal" data-id="${m.id}" data-f="kcal" aria-label="Kalorien"`, m.kcal, "kcal"))}
    </div>
    <button class="btn" data-act="rmmeal" data-id="${m.id}">Entfernen</button>
  </div>`;
}
function renderFood() {
  const r = st.days[st.day];
  return `<h2>Essen</h2>
    <div class="card">
      <div id="meals">${r.meals.map(mealRow).join("")}</div>
      <div class="btnrow"><button class="btn primary" data-act="addmeal">Mahlzeit hinzufügen</button></div>
      <div id="foodMetrics"></div>
      <p class="muted small">Die Werte sind Schätzungen. Schau bei deinem Produkt auf die Packung oder nimm Richtwerte aus dem Beispieltag des Plans.</p>
    </div>`;
}
function renderBody() {
  const r = st.days[st.day];
  return `<h2>Körper und Befinden</h2>
    <div class="card">
      <div class="grid3">
        ${field("Körpergewicht heute (kg), optional", numHTML(`data-k="d" data-f="bw" aria-label="Körpergewicht heute"`, r.bw, "kg"))}
        ${field("Schlaf (Stunden)", numHTML(`data-k="d" data-f="sleep" aria-label="Schlaf in Stunden"`, r.sleep, "7.5"))}
        ${field("Schritte", numHTML(`data-k="d" data-f="steps" aria-label="Schritte"`, r.steps, "9000"))}
        ${field("Stimmung", selHTML(`data-k="d" data-f="mood" aria-label="Stimmung"`, MOODS, r.mood))}
        ${field("Energie", selHTML(`data-k="d" data-f="energy" aria-label="Energie"`, ENERGY, r.energy))}
      </div>
      ${field("Notiz zum Tag", `<textarea rows="3" data-k="d" data-f="note" aria-label="Notiz zum Tag" placeholder="Was lief gut? Was zwickt? Was ändern wir?">${esc(r.note)}</textarea>`)}
    </div>`;
}

function renderTabs(W) {
  return DAY_KEYS.map((d, i) => `<button class="tab${d === st.day ? " on" : ""}" data-act="day" data-d="${d}"><span>${d}</span><small>${PLAN[d].train ? W.stats[i].done + "/" + W.stats[i].planned : "Ruhe"}</small></button>`).join("");
}

function renderZiele(T) {
  return metrics([
    { value: T.pLow + "–" + T.pHigh + " g", label: "Protein pro Tag", detail: "1.8–2.2 g pro kg, Ziel " + T.pTarget + " g" },
    { value: T.waterTarget.toFixed(1) + " L", label: "Wasser pro Tag", detail: "ca. 35 ml pro kg plus Schweiss" },
    { value: fmt(T.kcalLow) + "–" + fmt(T.kcalHigh), label: "Kalorien (Start)", detail: "30–33 kcal pro kg" },
    { value: "3–5 g", label: "Kreatin täglich", detail: "auch am Ruhetag" },
  ]);
}

function renderSummary(W, T) {
  const day = st.day, ds = W.stats[DAY_KEYS.indexOf(day)];
  const pct = ds.planned > 0 ? Math.min(100, Math.round((ds.done / ds.planned) * 100)) : 0;
  return metrics([
    { value: ds.done + " / " + ds.planned, label: "Sätze erledigt", detail: ds.planned > 0 ? pct + " % vom Plan" : "Ruhetag" },
    { value: fmt(ds.vol) + " kg", label: "Volumen", detail: "Sätze × Wdh. × kg" },
    { value: Math.round(ds.prot) + " g", label: "Protein", detail: "Ziel " + T.pTarget + " g" },
    { value: ds.water.toFixed(1) + " L", label: "Wasser", detail: "Ziel " + T.waterTarget.toFixed(1) + " L" },
  ]);
}

function renderCharts(W, T) {
  const day = st.day, ds = W.stats[DAY_KEYS.indexOf(day)];
  let h = `<div class="rings">${ring(W.sessionsDone, W.sessionsPlanned, "Einheiten abgeschlossen", W.sessionsDone + " von " + W.sessionsPlanned)}${ring(W.totalDone, W.totalPlanned, "Sätze der Woche", W.totalDone + " von " + W.totalPlanned)}${ring(ds.done, ds.planned, "Sätze heute (" + day + ")", ds.done + " von " + ds.planned)}</div>`;
  h += `<h3>Volumen pro Tag</h3>` + colChart(DAY_KEYS, W.stats.map((s) => Math.round(s.vol)), { fmt: (v) => fmt(v), title: "Volumen pro Tag in kg" });
  h += `<p class="muted small">Kilogramm: erledigte Sätze × Wiederholungen × Gewicht.</p>`;
  const rows = [{ label: "Ziel", a: 70, display: "70 / 30" }];
  if (W.legSets + W.upSets > 0) { const a = Math.round((W.legSets / (W.legSets + W.upSets)) * 100); rows.push({ label: "Sätze (Ist)", a, display: a + " / " + (100 - a) }); }
  if (W.legVol + W.upVol > 0) { const a = Math.round((W.legVol / (W.legVol + W.upVol)) * 100); rows.push({ label: "Volumen (Ist)", a, display: a + " / " + (100 - a) }); }
  h += `<h3>Beine gegen Oberkörper</h3>` + shareBars(rows);
  h += `<p class="muted small">Zählen tun Beine- und Oberkörperübungen. Core und Haltung (Face Pull, Reverse Pec-Deck, Crunch, Plank) bleiben aussen vor, wie im Plan.</p>`;
  if (W.progIds.length) {
    h += `<h3>Gewichtsentwicklung</h3><label class="field"><span class="lab">Übung</span>${selHTML(`data-k="exsel"`, W.progIds.map((id) => [id, W.exNames[id]]), W.sel)}</label>`;
    if (W.selPts.length >= 2) {
      const kgs = W.selPts.map((p) => p.kg), maxKg = Math.max(...kgs), minKg = Math.min(...kgs);
      const n = W.selPts.length;
      const marks = [0, 1, 2, 3, 4, 5].map((k) => Math.round((k * (n - 1)) / 5));
      const labels = W.selPts.map((p, i) => (n <= 8 || marks.indexOf(i) >= 0 ? p.label : ""));
      h += lineChart(W.selPts, labels, Math.max(0, Math.floor((minKg * 0.8) / 5) * 5), Math.max(5, Math.ceil((maxKg * 1.1) / 5) * 5), "kg");
    } else {
      h += `<p class="muted">Bisher ein Satz mit Gewicht erfasst (${W.selPts[0].kg} kg). Ab dem zweiten Satz zeichne ich die Gewichtsentwicklung.</p>`;
    }
  }
  h += `<h3>Wasser pro Tag</h3>` + colChart(DAY_KEYS, W.stats.map((s) => Math.round(s.water * 10) / 10), { ref: T.waterTarget, refLabel: "Ziel " + T.waterTarget.toFixed(1) + " L", ceil: Math.max(5, Math.ceil(T.waterTarget + 1)), fmt: (v) => v.toFixed(1), title: "Wasser in Litern" });
  h += `<h3>Protein pro Tag</h3>` + colChart(DAY_KEYS, W.stats.map((s) => Math.round(s.prot)), { ref: T.pTarget, refLabel: "Ziel " + T.pTarget + " g", ceil: Math.max(100, Math.ceil((T.pHigh + 20) / 20) * 20), fmt: (v) => fmt(v), title: "Protein in Gramm" });
  return h;
}

function renderWeek(W, T) {
  const statusOf = (d, s) => { const r = st.days[d]; return !PLAN[d].train ? (r.blocks.mobility || r.blocks.walk ? "erledigt" : "–") : r.trained ? "abgeschlossen" : s.done > 0 ? "angefangen" : "offen"; };
  let h = `<p>${esc(W.cheer)}</p>` + metrics([
    { value: W.sessionsDone + " / " + W.sessionsPlanned, label: "Einheiten", detail: "abgeschlossen" },
    { value: fmt(W.totalVol) + " kg", label: "Gesamtvolumen", detail: W.totalDone + " von " + W.totalPlanned + " Sätzen" },
    { value: W.legSets + W.upSets > 0 ? Math.round((W.legSets / (W.legSets + W.upSets)) * 100) + " / " + Math.round((W.upSets / (W.legSets + W.upSets)) * 100) : "–", label: "Beine / Oberkörper", detail: "Sätze, Ziel 70 / 30" },
    { value: W.avgProt > 0 ? Math.round(W.avgProt) + " g" : "–", label: "Ø Protein", detail: "Ziel " + T.pTarget + " g" },
    { value: W.avgWater > 0 ? W.avgWater.toFixed(1) + " L" : "–", label: "Ø Wasser", detail: "Ziel " + T.waterTarget.toFixed(1) + " L" },
    { value: W.avgKcal > 0 ? fmt(W.avgKcal) : "–", label: "Ø kcal erfasst", detail: "an Tagen mit Eintrag" },
  ]);
  h += `<div class="tablewrap"><table><thead><tr><th>Tag</th><th>Einheit</th><th class="r">Sätze</th><th class="r">Volumen</th><th class="r">Protein</th><th class="r">Wasser</th><th>Status</th></tr></thead><tbody>` +
    DAY_KEYS.map((d, i) => { const s = W.stats[i]; return `<tr><td>${d}</td><td>${esc(PLAN[d].title)}</td><td class="r">${s.planned > 0 ? s.done + "/" + s.planned : "–"}</td><td class="r">${s.vol > 0 ? fmt(s.vol) + " kg" : "–"}</td><td class="r">${s.prot > 0 ? Math.round(s.prot) + " g" : "–"}</td><td class="r">${s.water > 0 ? s.water.toFixed(1) + " L" : "–"}</td><td>${statusOf(d, s)}</td></tr>`; }).join("") + `</tbody></table></div>`;
  if (W.best.length) {
    h += `<h3>Beste Lifts</h3><div class="tablewrap"><table><thead><tr><th>Übung</th><th class="r">Bestes Gewicht</th><th class="r">Wdh.</th><th class="r">Sätze</th><th class="r">Volumen</th></tr></thead><tbody>` +
      W.best.map((b) => `<tr><td>${esc(b.name)}</td><td class="r">${fmt(b.kg, b.kg % 1 === 0 ? 0 : 1)} kg</td><td class="r">${b.reps}</td><td class="r">${b.sets}</td><td class="r">${fmt(b.vol)} kg</td></tr>`).join("") + `</tbody></table></div>`;
  }
  if (W.avgSteps > 0 || W.avgSleep > 0 || W.bwDays.length) {
    h += `<h3>Körper</h3><div class="tablewrap"><table><tbody>` +
      (W.avgSteps > 0 ? `<tr><td>Ø Schritte</td><td class="r">${fmt(W.avgSteps)}</td></tr>` : "") +
      (W.avgSleep > 0 ? `<tr><td>Ø Schlaf</td><td class="r">${W.avgSleep.toFixed(1)} h</td></tr>` : "") +
      (W.bwDays.length ? `<tr><td>Körpergewicht</td><td class="r">${esc(W.bwDays.map((d) => d + " " + st.days[d].bw).join(" · "))} kg</td></tr>` : "") + `</tbody></table></div>`;
  }
  const notes = DAY_KEYS.filter((d) => st.days[d].note.trim() !== "");
  if (notes.length) h += `<h3>Notizen</h3>` + notes.map((d) => `<p><b>${d}</b> · ${esc(PLAN[d].title)}<br>${esc(st.days[d].note.trim())}</p>`).join("");
  h += `<div class="btnrow"><button class="btn primary" data-act="copyweek">Wochenresultat kopieren</button><span class="small muted" id="copyWeekMsg"></span></div><pre class="code" id="weekText">${esc(weekReport(W, T))}</pre>`;
  return h;
}

function renderCredits() {
  return CREDITS.map((c) => `<li><b>${esc(c.ex)}</b><br>` + c.src.map((s) => `<a href="${esc(s.url)}" target="_blank" rel="noopener">${esc(s.who)}</a>, ${esc(s.lic)}`).join("<br>") + `</li>`).join("");
}

// ---------- Seite aufbauen ----------
const isIOS = /iphone|ipad|ipod/i.test(navigator.userAgent) || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
const isStandalone = window.navigator.standalone === true || (window.matchMedia && window.matchMedia("(display-mode: standalone)").matches);
const A2HS_KEY = "tagesrapport-a2hs-dismissed";

function a2hsHTML() {
  if (isStandalone) return `<div class="card info small">App-Modus aktiv. Deine Eingaben werden in dieser App auf deinem Gerät gespeichert.</div>`;
  let dismissed = false;
  try { dismissed = !!(STORE && STORE.getItem(A2HS_KEY)); } catch (e) {}
  if (dismissed) return "";
  return `<div class="card info" id="a2hs">
    <h3>Zum Home-Bildschirm hinzufügen</h3>
    <p class="small">So öffnest du den Tagesrapport wie eine App, ohne Adressleiste:</p>
    <ol class="small">
      <li>Tippe in Safari unten auf das Teilen-Symbol (Quadrat mit Pfeil nach oben).</li>
      <li>Wähle «Zum Home-Bildschirm».</li>
      <li>Tippe oben rechts auf «Hinzufügen».</li>
    </ol>
    <p class="small warn">Wichtig: Safari und die Home-Bildschirm-App speichern getrennt. Entscheide dich für eine Variante und bleib dabei. Wechselst du, übertrage deine Daten mit dem Sicherungscode ganz unten.</p>
    <div class="btnrow"><button class="btn" data-act="hidea2hs">Hinweis ausblenden</button></div>
  </div>`;
}


function plainTable(cols, rows, emphasis) {
  return `<div class="tablewrap"><table><thead><tr>${cols.map((c) => "<th>" + esc(c) + "</th>").join("")}</tr></thead><tbody>` +
    rows.map((r, i) => `<tr${emphasis === i ? ' class="emrow"' : ""}>` + r.map((c) => {
      if (c && typeof c === "object") return `<td><span class="pill ${c.tone || ""}">${esc(c.text)}</span></td>`;
      return "<td>" + esc(c) + "</td>";
    }).join("") + "</tr>").join("") + `</tbody></table></div>`;
}
function renderNutBox(T) {
  const bw = T.bw;
  const fatL = Math.round(bw * 0.8), fatH = Math.round(bw * 1);
  const carb = Math.round(bw * 4);
  const mealL = Math.round(bw * 0.3), mealH = Math.round(bw * 0.4);
  const cafL = Math.round(bw * 3), cafH = Math.round(bw * 6);
  const load = (Math.round(bw * 0.3 * 10) / 10).toFixed(1).replace(/\.0$/, "");
  const rows = [
    ["Protein", "1.8–2.2 g pro kg", T.pLow + "–" + T.pHigh + " g, Ziel " + T.pTarget + " g"],
    ["Pro Mahlzeit", "0.3–0.4 g pro kg", mealL + "–" + mealH + " g, 4 bis 5 Mal"],
    ["Kalorien (Start)", "30–33 kcal pro kg", "ca. " + fmt(T.kcalLow) + "–" + fmt(T.kcalHigh)],
    ["Fett", "0.8–1 g pro kg", fatL + "–" + fatH + " g"],
    ["Kohlenhydrate", "der Rest, ca. 4 g pro kg", "ca. " + carb + " g"],
    ["Wasser", "ca. 35 ml pro kg plus Schweiss", "ca. " + T.waterTarget.toFixed(1) + " Liter"],
  ];
  return `<p class="small muted">Die Spalte «Bei dir» rechnet mit deinem Körpergewicht von <b>${esc(String(bw).replace(".", ","))} kg</b> (änderbar oben im Rapport oder hier). Die Formeln gelten für jeden, das ursprüngliche Beispiel war 80 kg.</p>
    ${plainTable(["Was", "Formel", "Bei dir (" + bw + " kg)"], rows)}
    <p class="small muted" id="planCaffNote">Koffein bei deinem Gewicht: 3–6 mg/kg sind rund ${cafL}–${cafH} mg. Starte mit etwa 100–200 mg. Kreatin-Aufladen wäre ${load} g pro Tag an 5 bis 7 Tagen, ist aber nicht nötig.</p>`;
}
function renderPlanSession() {
  const s = GUIDE_SESSIONS[planDay];
  return `<div class="tabs" id="planTabs">${DAY_KEYS.map((d) => `<button class="tab${d === planDay ? " on" : ""}" data-act="planday" data-d="${d}"><span>${d}</span><small>${esc(GUIDE_WEEK[DAY_KEYS.indexOf(d)][1].split("·")[0].trim())}</small></button>`).join("")}</div>
    <h3>${esc(s.heading)}</h3>
    <p>${esc(s.intro)}</p>
    <div class="plan-list">${s.items.map((it) => `<div class="plan-item"><div class="plan-lead">${esc(it.lead)}</div><div><div class="plan-title">${esc(it.title)}</div><div class="muted small">${esc(it.detail || "")}</div></div></div>`).join("")}</div>`;
}
function renderWochenplan(T) {
  const emgMax = Math.max(...GUIDE_EMG.map((b) => b.value));
  const emg = GUIDE_EMG.map((b) => `<div class="emgrow${b.emphasis ? " em" : ""}"><div class="emgl">${esc(b.label)}</div><div class="track"><div class="fill" style="width:${(b.value / emgMax) * 100}%"></div></div><div class="emgv">${esc(b.display)}</div></div>`).join("");
  const links = (arr) => `<ul class="srclist">` + arr.map((s) => `<li><a href="${esc(s[2])}" target="_blank" rel="noopener">${esc(s[0])}</a><small>${esc(s[1])}</small></li>`).join("") + `</ul>`;
  return `
  <nav class="jump small">
    <a href="#p-woche">Woche</a><a href="#p-einheiten">Einheiten</a><a href="#p-volumen">Volumen</a><a href="#p-ruecken">Rücken</a><a href="#p-steigern">Steigerung</a><a href="#p-essen">Essen</a><a href="#p-beispiel">Beispieltag</a><a href="#p-supp">Supplements</a><a href="#p-bauch">Bauch</a><a href="#p-tipps">Tipps</a><a href="#p-konsens">Konsens</a><a href="#p-quellen">Quellen</a>
  </nav>
  ${metrics([
    { value: "6", label: "Einheiten", detail: "plus 1 Ruhetag" },
    { value: "ca. 90 Min.", label: "pro Einheit", detail: "Sonntag etwas kürzer" },
    { value: "69 / 32", label: "Sätze Beine / Oberkörper", detail: "rund 70 / 30" },
  ])}
  <div class="card warnbox small"><b>Vor dem Start.</b> Bei Herz-, Kreislauf-, Nieren- oder Gelenkproblemen, Medikamenten oder Beschwerden frag vorher kurz deine Ärztin oder deinen Arzt. Stoppe eine Übung bei stechendem Gelenkschmerz, Schwindel oder Druck auf der Brust. Sind deine Beine nach Montag so wund, dass Treppen kaum gehen, streiche am Freitag je einen Satz pro Übung und lass den Sonntag zur Ruhe werden. Ein brennender Muskel ist normal, ein stechendes Gelenk nicht.</div>

  <section id="p-woche"><h2>Die Woche auf einen Blick</h2>
    <div class="card">
      ${plainTable(["Tag", "Einheit"], GUIDE_WEEK)}
      <p>Zwischen den drei harten Beintagen liegt jeweils ein Tag Pause für die Oberschenkel: Oberkörper, Ruhetag, Oberkörper. Der Sonntag ist bewusst leicht.</p>
    </div>
  </section>

  <section id="p-einheiten"><h2>Deine Einheiten</h2>
    <div class="card" id="planSession">${renderPlanSession()}</div>
  </section>

  <section id="p-volumen"><h2>Wochenvolumen pro Muskel</h2>
    <div class="card">
      ${plainTable(["Muskel", "Sätze", "Tage"], GUIDE_VOLUME)}
      <p>Gezählt sind harte Arbeitssätze. Gesäss, Quads und Hamstrings bekommen zusätzlich Reiz von Hack Squat, Kniebeuge und RDL. Ein so hohes Beinvolumen ist für eine intensive Woche gedacht: Hält deine Erholung nicht mit, kürze zuerst Beinpresse und Beinstrecker um je einen Satz.</p>
    </div>
  </section>

  <section id="p-ruecken"><h2>Schmaler Rücken: so haben wir ausgewählt</h2>
    <div class="card">
      <p class="small muted">Relative Latissimus-Aktivierung in einer EMG-Studie (Bankdrücken ist zum Vergleich hervorgehoben):</p>
      ${emg}
      <p>Der Latissimus ist der grosse Muskel unter und hinter den Achseln. In einer EMG-Studie war er beim Latzug rund neunmal aktiver als beim Bankdrücken. Brustpressen, Schulterheben, Trizeps- und Bizepsübungen belasten ihn deshalb kaum.</p>
      <p>Wir lassen weg: Klimmzüge, Latzug, schwere Ruderübungen, Pullover, gestreckte Arme am Kabel, schweres Kreuzheben und Ab-Wheel (der Lat stabilisiert dabei stark, das ist Biomechanik und nicht aus einer der Quellen). Beim RDL halten die Lats die Stange nah am Körper, darum bleibt das Gewicht mässig.</p>
      <p>Für die Haltung bleiben Face Pulls und Reverse Pec-Deck mit leichtem Gewicht. Sie trainieren hintere Schulter und mittleren Rücken ohne Lat-Fokus und gleichen die vielen Drückübungen aus.</p>
      <p>Ehrlich dazu: Eine Garantie gibt es nicht, auch Genetik spielt mit, und der Muskel, den du meinst, könnte auch der Teres major oder die hintere Schulter sein. Schick mir gern eine Beschreibung oder ein Foto der Stelle, dann passe ich die Auswahl an.</p>
    </div>
  </section>

  <section id="p-steigern"><h2>Wie du dich steigerst</h2>
    <div class="card"><ol class="steps">${GUIDE_PROGRESS.map((s) => `<li><b>${esc(s.title)}.</b> ${esc(s.detail)}</li>`).join("")}</ol></div>
  </section>

  <section id="p-essen"><h2>Essen: deine Zahlen</h2>
    <div class="card">
      ${field("Dein Körpergewicht (kg)", numHTML(`data-k="weight" aria-label="Körpergewicht in kg, für den Plan"`, st.weight, "80"))}
      <div id="planNut">${renderNutBox(T)}</div>
      <p>Protein stützt sich auf die Quellen unten. Kalorien, Fett, Kohlenhydrate und Wasser sind Faustwerte von mir als Startpunkt, nicht aus den Studien. Prüfe nach 2 bis 3 Wochen, wie sich Gewicht und Bauchumfang entwickeln, und passe an.</p>
      <div class="card info" style="margin:12px 0 0"><b>Meine Empfehlung bei leichtem Bauch.</b> Starte mit Rekomposition: Trainingstage auf Erhaltungskalorien, Ruhetag etwa 200 bis 300 kcal darunter, Protein hoch. Muskelaufbau mit Überschuss und Fettabbau mit Defizit schliessen sich teilweise aus. Rekomposition klappt laut Übersichtsarbeiten am besten bei Einsteigern und Menschen mit etwas mehr Körperfett. Wächst nach 3 bis 4 Wochen die Taille nicht und die Beine stagnieren, gib an Trainingstagen etwa 100 bis 200 kcal dazu.</div>
    </div>
  </section>

  <section id="p-beispiel"><h2>Beispieltag mit Schweizer Zutaten</h2>
    <div class="card">
      ${plainTable(["Wann", "Was", "Protein"], GUIDE_SAMPLE, 5)}
      <p>Dieses Beispiel gilt für 80 kg (rund 160 g Protein). Bei deinem Gewicht von ${T.bw} kg liegt das Proteinziel bei ${T.pTarget} g. Alles bekommst du bei Migros und Coop. Gute Protein-Alternativen sind Skyr, Hüttenkäse, Thon, Linsen und Tofu. Die Proteinwerte sind Richtwerte, schau bei deinem Produkt auf die Packung.</p>
    </div>
  </section>

  <section id="p-shake"><h2>Shake, Kreatin, Wasser</h2>
    <div class="card"><ol class="steps">
      <li><b>Shake rund ums Training.</b> Eine Portion mit 25–40 g Protein nach dem Training oder als Snack, wenn du das Tagesziel sonst nicht erreichst. Der Zeitpunkt ist zweitrangig, der anabole Effekt des Trainings hält mindestens 24 Stunden an.</li>
      <li><b>Kreatin täglich.</b> 3–5 g Kreatin-Monohydrat jeden Tag, auch am Ruhetag, zu jeder Tageszeit. Am einfachsten im Shake oder zum Frühstück. Aufladen mit rund 0.3 g pro kg an 5 bis 7 Tagen geht schneller, ist aber nicht nötig.</li>
      <li><b>Wasser über den Tag.</b> Trinke regelmässig und achte darauf, dass dein Urin hellgelb ist. Kreatin verursacht laut ISSN keine Dehydrierung.</li>
    </ol></div>
  </section>

  <section id="p-supp"><h2>Supplements: was bringt was</h2>
    <div class="card">
      ${plainTable(["Mittel", "Dosis", "Evidenz"], GUIDE_SUPP)}
      <ul class="bul">
        <li>Kreatin ist das am besten belegte Mittel für Kraft und Muskelaufbau und laut ISSN auch langfristig sicher. Dein Gewicht kann um ein bis zwei Kilo steigen, das ist Wasser im Muskel.</li>
        <li>Pulver ersetzt keine Mahlzeit, es hilft nur, dein Proteinziel zu erreichen.</li>
        <li>Koffein: Bei ${T.bw} kg wären 3–6 mg/kg rund ${Math.round(T.bw * 3)}–${Math.round(T.bw * 6)} mg. Starte mit etwa 100–200 mg und nimm es nicht am späten Nachmittag, sonst leidet der Schlaf.</li>
        <li>Vitamin D: Laut BLV sind gesunde Menschen mit ausgewogener Ernährung meist gut versorgt, im Winter ist der Spiegel aber oft tiefer. Lass ihn beim Arzt messen, bevor du dosierst. Bleib ohne ärztlichen Rat unter 4'000 IE pro Tag.</li>
        <li>Magnesium: Eine Meta-Analyse fand keinen klaren Effekt auf Kraft oder Leistung, wenn der Magnesiumspiegel normal ist. Es kann bei Krämpfen oder Schlaf helfen, die Belege sind gemischt. Wenn, dann Citrat oder Glycinat, Oxid wird schlecht aufgenommen.</li>
        <li>Omega-3: Für Herz und Gesundheit sinnvoll, ein bis zwei Fischmahlzeiten pro Woche (Lachs, Sardinen) reichen oft. Muskelaufbau-Effekt unklar.</li>
        <li>BCAA brauchst du bei genug Protein nicht, das ist meine Einschätzung. Testo-Booster und Fatburner empfehle ich nicht.</li>
      </ul>
    </div>
  </section>

  <section id="p-bauch"><h2>Flacherer Bauch, realistisch</h2>
    <div class="card"><ul class="bul">
      <li>Kein Spot Reduction: In einer Studie senkte sechs Wochen Bauchtraining weder Bauchfett noch Taillenumfang. Fett geht am ganzen Körper runter.</li>
      <li>Was zählt: eine Kalorienbilanz um Erhaltung oder leicht darunter, viel Protein und schweres Beintraining. Beine und Hüfte sind die grössten Muskeln und verbrauchen am meisten.</li>
      <li>Schritte als Alltagsbewegung: 8'000–10'000 pro Tag, auch am Ruhetag. Keine harten Intervalle diese Woche, deine Beine brauchen die Erholung.</li>
      <li>Schlaf: Gib dir 7 bis 9 Stunden. In einer Studie senkten fünf Nächte mit nur 4 Stunden Schlaf die Muskelproteinsynthese um rund 19 %.</li>
      <li>Core machst du trotzdem: Er stärkt Rumpf und Kniebeuge, flacher wird der Bauch aber über das Fett.</li>
      <li>Erwartung: In einer Woche siehst du keinen Unterschied am Bauch. Messe über 4 bis 8 Wochen.</li>
    </ul></div>
  </section>

  <section id="p-tipps"><h2>Tipps, damit es Spass macht</h2>
    <div class="card"><ul class="bul">
      <li>Spiel deine Playlist, hol dir einen Trainingspartner oder mach es zur Challenge: jede Woche ein Rekord bei einer Übung.</li>
      <li>Bereite am Sonntag Poulet, Reis und Quark vor, dann bleibt unter der Woche keine Ausrede.</li>
      <li>Iss nach dem Beintraining ein gutes Essen und geniesse es. Beinmuskeln wachsen nicht mit leerem Magen.</li>
      <li>Mach nach den Beintagen 5 Minuten Dehnen, das fühlt sich gut an und hilft dir, tief in den Kniebeugen zu bleiben.</li>
      <li>Tiefe Wiederholungen mit Kontrolle sind besser als schweres Gewicht mit kurzer Bewegung.</li>
      <li>Wenn eine Übung zwickt, tausche sie gegen eine ähnliche, ohne schlechtes Gewissen.</li>
    </ul></div>
  </section>

  <section id="p-konsens"><h2>Was alle Quellen sagen</h2>
    <div class="card">
      ${plainTable(["Thema", "Konsens", "Quellen"], GUIDE_CONSENSUS)}
      <p>Die Quellen sind nicht in jedem Punkt gleich streng. Bei Pausen und Beinübungen ist es eine Tendenz, bei Volumen, Frequenz und Protein sind die Daten am dichtesten. Die Hip-Thrust-Studie ist ein Preprint ohne abgeschlossene Begutachtung.</p>
    </div>
  </section>

  <section id="p-quellen"><h2>Quellen</h2>
    <div class="card">
      <h3>Training</h3>
      ${links(GUIDE_SRC_TRAIN)}
      <h3>Ernährung, Supplements, Bauch</h3>
      ${links(GUIDE_SRC_NUT)}
      <p class="small muted">Gefunden von Grok Bot am 4. Dezember 2026. Ein Startplan, keine ärztliche Beratung.</p>
    </div>
  </section>`;
}
function applyView() {
  const tr = document.getElementById("trackerView");
  const pl = document.getElementById("planView");
  if (tr) tr.hidden = view !== "rapport";
  if (pl) pl.hidden = view !== "plan";
  document.querySelectorAll(".viewtab").forEach((b) => b.classList.toggle("on", b.getAttribute("data-v") === view));
}

function build() {
  const W = allStats(), T = targets();
  const app = $("#app");
  app.innerHTML = `
  <header class="top">
    <h1>Tagesrapport</h1>
    <div class="sub">7.–13. Dezember 2026 · Muskelaufbau, Fokus Beine</div>
    <div class="small muted" id="savedAt">${STORE ? "Wird automatisch auf diesem Gerät gespeichert." : ""}</div>
  </header>
  ${STORE ? "" : `<div class="card warnbox small"><b>Speichern nicht möglich.</b> Dein Browser blockiert das lokale Speichern (z. B. privater Modus). Deine Eingaben bleiben nur, bis du die Seite schliesst. Kopiere den Sicherungscode ganz unten.</div>`}
  ${a2hsHTML()}
  <nav class="views" role="tablist" aria-label="Ansicht">
    <button class="viewtab${view === "rapport" ? " on" : ""}" data-act="view" data-v="rapport">Rapport</button>
    <button class="viewtab${view === "plan" ? " on" : ""}" data-act="view" data-v="plan">Wochenplan</button>
  </nav>
  <div id="trackerView" ${view === "plan" ? "hidden" : ""}>
  <nav class="tabs" id="tabs">${renderTabs(W)}</nav>
  <nav class="jump small"><a href="#training">Training</a><a href="#trinken">Trinken</a><a href="#essen">Essen</a><a href="#koerper">Körper</a><a href="#zusammenfassung">Heute</a><a href="#diagramme">Diagramme</a><a href="#woche">Woche</a><a href="#sichern">Sichern</a></nav>
  <section id="ziele"><h2>Start und Ziele</h2>
    <div class="card">
      ${field("Dein Körpergewicht (kg), für die Ziele", numHTML(`data-k="weight" aria-label="Körpergewicht in kg"`, st.weight, "80"))}
      <div id="zieleMetrics">${renderZiele(T)}</div>
      <p class="small muted">Zu jeder Übung siehst du echte Fotos von Menschen bei der Ausführung, mit Quelle und Lizenz darunter. Wo es kein freies Foto der genauen Variante gab, steht das unter dem Bild. Stelle Sitzhöhe und Polster an deiner Maschine so ein, dass es sich sauber anfühlt, und stoppe bei stechendem Gelenkschmerz.</p>
    </div>
  </section>
  <section id="training">${renderTraining()}</section>
  <section id="trinken">${renderDrink(T)}</section>
  <section id="essen">${renderFood()}</section>
  <section id="koerper">${renderBody()}</section>
  <section id="zusammenfassung"><h2>Tageszusammenfassung</h2>
    <div class="card">
      <div id="sumMetrics"></div>
      <div class="btnrow"><button class="btn primary" data-act="copyday">Kopieren</button><span class="small muted" id="copyDayMsg"></span></div>
      <pre class="code" id="dayText"></pre>
      <p id="cheerDay"></p>
    </div>
  </section>
  <section id="diagramme"><h2>Diagramme</h2><div class="card" id="charts"></div></section>
  <section id="woche"><h2>Wochenresultat</h2><div class="card" id="week"></div></section>
  <section id="sichern"><h2>Daten sichern</h2>
    <div class="card">
      <p>Deine Eingaben liegen automatisch in diesem Browser auf diesem Gerät. Lösche die Safari-Daten dieser Seite nicht. Zusätzlich kannst du hier eine Sicherung machen. Der Code enthält alle Eingaben der Woche.</p>
      <div class="btnrow"><button class="btn primary" data-act="copybackup">Sicherungscode kopieren</button><button class="btn" data-act="dlbackup">Als Datei speichern</button><span class="small muted" id="copyBackupMsg"></span></div>
      <pre class="code" id="backupCode"></pre>
      <label class="field"><span class="lab">Sicherungscode einfügen</span><textarea rows="3" id="restoreIn" placeholder="Code hier einfügen"></textarea></label>
      <div class="btnrow"><button class="btn" data-act="restore">Einlesen</button><span class="small muted" id="restoreMsg"></span></div>
      <p class="small muted">Tipp: Kopiere den Code ab und zu in eine Notiz.</p>
    </div>
  </section>
  <section id="bildnachweis"><h2>Bildnachweis</h2>
    <div class="card"><p class="small muted">Alle Fotos zeigen echte Personen und stehen unter freien Lizenzen. Bei Pexels ist die Nennung freiwillig. Die Bilder sind teils verkleinert und beschriftet.</p><ul class="credits small">${renderCredits()}</ul></div>
  </section>
  </div>
  <div id="planView" ${view === "rapport" ? "hidden" : ""}>${renderWochenplan(T)}</div>
  <footer class="small muted">Dies ist ein persönliches Trainingsjournal und kein medizinischer Rat.</footer>`;
  applyView();
  refresh();
  loadVisibleImages();
}

function refresh() {
  const W = allStats(), T = targets();
  const day = st.day, ds = W.stats[DAY_KEYS.indexOf(day)];
  if ($("#tabs")) $("#tabs").innerHTML = renderTabs(W);
  $("#zieleMetrics").innerHTML = renderZiele(T);
  $("#sumMetrics").innerHTML = renderSummary(W, T);
  $("#dayText").textContent = dayReport(day, T);
  $("#cheerDay").textContent = W.cheer;
  $("#charts").innerHTML = renderCharts(W, T);
  $("#week").innerHTML = renderWeek(W, T);
  $("#backupCode").textContent = JSON.stringify(st);
  const dl = $("#drinkLine");
  if (dl) dl.textContent = "Shakes heute: " + Math.round(ds.shakeProt) + " g Protein · Wasser: " + ds.water.toFixed(2).replace(/\.?0+$/, "") + " von " + T.waterTarget.toFixed(1) + " L.";
  const fm = $("#foodMetrics");
  if (fm) fm.innerHTML = metrics([
    { value: Math.round(ds.prot) + " g", label: "Protein heute", detail: "Ziel " + T.pTarget + " g (Shakes " + Math.round(ds.shakeProt) + " g)" },
    { value: fmt(ds.kcal), label: "kcal erfasst", detail: "Richtwert " + fmt(T.kcalLow) + "–" + fmt(T.kcalHigh) },
  ]);
  for (const ex of PLAN[day].ex) {
    const el = document.querySelector('[data-cnt="' + ex.id + '"]');
    if (el) { const ss = setsOf(st.days[day], ex); el.textContent = ss.filter((s) => s.done).length + " von " + ss.length + " Sätzen erledigt"; }
  }
  const nut = $("#planNut");
  if (nut) nut.innerHTML = renderNutBox(T);
  document.querySelectorAll('[data-k="weight"]').forEach((el) => {
    if (document.activeElement !== el && el.value !== st.weight) el.value = st.weight;
  });
}

// ---------- Bilder (als Skripte, funktionieren auch offline) ----------
window.__img = function (name, uri) {
  window.__imgs = window.__imgs || {};
  window.__imgs[name] = uri;
  document.querySelectorAll('img[data-img="' + name + '"]').forEach((im) => { im.src = uri; });
};
const imgLoading = {};
function ensureImg(name) {
  if (window.__imgs && window.__imgs[name]) return;
  if (imgLoading[name]) return;
  imgLoading[name] = true;
  const s = document.createElement("script");
  s.src = "img/" + name + ".js";
  s.onerror = () => { imgLoading[name] = false; };
  document.head.appendChild(s);
}
function loadVisibleImages() {
  const names = {};
  document.querySelectorAll("img[data-img]").forEach((im) => { names[im.getAttribute("data-img")] = 1; if (window.__imgs && window.__imgs[im.getAttribute("data-img")]) im.src = window.__imgs[im.getAttribute("data-img")]; });
  Object.keys(names).forEach(ensureImg);
}
function preloadAllImages() {
  const all = Object.keys(EXIMG).map((k) => EXIMG[k].a);
  Array.from(new Set(all)).forEach((n, i) => setTimeout(() => ensureImg(n), 600 * i));
}

// ---------- Aktionen ----------
function upd(f) { st.days[st.day] = f(st.days[st.day]); save(); }
async function copyText(t) {
  try {
    if (navigator.clipboard && window.isSecureContext) { await navigator.clipboard.writeText(t); return true; }
  } catch (e) {}
  try {
    const ta = document.createElement("textarea");
    ta.value = t; ta.setAttribute("readonly", ""); ta.style.position = "fixed"; ta.style.opacity = "0"; ta.style.fontSize = "16px";
    document.body.appendChild(ta); ta.focus(); ta.select(); ta.setSelectionRange(0, t.length);
    const ok = document.execCommand("copy");
    document.body.removeChild(ta);
    return ok;
  } catch (e) { return false; }
}
function say(id, msg) { const el = $("#" + id); if (el) { el.textContent = msg; setTimeout(() => { if (el.textContent === msg) el.textContent = ""; }, 5000); } }

document.addEventListener("input", (e) => {
  const t = e.target;
  if (!(t instanceof HTMLElement)) return;
  const k = t.getAttribute("data-k");
  if (!k) return;
  const v = t.value;
  if (k === "weight") { st.weight = v; }
  else if (k === "d") { const f = t.getAttribute("data-f"); upd((d) => Object.assign({}, d, { [f]: v })); }
  else if (k === "set") {
    const exid = t.getAttribute("data-ex"), i = +t.getAttribute("data-i"), f = t.getAttribute("data-f");
    const ex = PLAN[st.day].ex.find((x) => x.id === exid);
    upd((d) => {
      const arr = setsOf(d, ex).map((s) => Object.assign({}, s));
      arr[i][f] = v;
      if (f === "reps") { arr[i].done = v.trim() !== ""; const cb = document.querySelector('input[data-k="setdone"][data-ex="' + exid + '"][data-i="' + i + '"]'); if (cb) cb.checked = arr[i].done; }
      return Object.assign({}, d, { sets: Object.assign({}, d.sets, { [exid]: arr }) });
    });
  } else if (k === "meal") {
    const id = +t.getAttribute("data-id"), f = t.getAttribute("data-f");
    upd((d) => Object.assign({}, d, { meals: d.meals.map((m) => (m.id === id ? Object.assign({}, m, { [f]: v }) : m)) }));
  } else return;
  save();
  refresh();
});
document.addEventListener("change", (e) => {
  const t = e.target;
  if (!(t instanceof HTMLElement)) return;
  const k = t.getAttribute("data-k");
  if (!k) return;
  if (k === "exsel") { st.exSel = t.value; save(); refresh(); return; }
  if (k === "setdone") {
    const exid = t.getAttribute("data-ex"), i = +t.getAttribute("data-i"), on = t.checked;
    const ex = PLAN[st.day].ex.find((x) => x.id === exid);
    upd((d) => { const arr = setsOf(d, ex).map((s) => Object.assign({}, s)); arr[i].done = on; return Object.assign({}, d, { sets: Object.assign({}, d.sets, { [exid]: arr }) }); });
  } else if (k === "block") {
    const b = t.getAttribute("data-b"), on = t.checked;
    upd((d) => Object.assign({}, d, { blocks: Object.assign({}, d.blocks, { [b]: on }) }));
  } else if (k === "trained") { const on = t.checked; upd((d) => Object.assign({}, d, { trained: on })); }
  else if (k === "dc") { const f = t.getAttribute("data-f"), on = t.checked; upd((d) => Object.assign({}, d, { [f]: on })); }
  else return;
  save();
  refresh();
});

document.addEventListener("click", async (e) => {
  const b = e.target instanceof Element ? e.target.closest("[data-act]") : null;
  if (!b) return;
  const act = b.getAttribute("data-act");
  const day = st.day;
  if (act === "view") {
    view = b.getAttribute("data-v");
    if (view === "plan") planDay = st.day;
    const pv = $("#planView");
    if (pv) pv.innerHTML = renderWochenplan(targets());
    applyView();
    if (view === "plan") window.scrollTo({ top: 0, behavior: "smooth" });
    else loadVisibleImages();
  } else if (act === "planday") {
    planDay = b.getAttribute("data-d");
    const box = $("#planSession");
    if (box) box.innerHTML = renderPlanSession();
  } else if (act === "day") {
    st.day = b.getAttribute("data-d"); save();
    $("#training").innerHTML = renderTraining();
    const T = targets();
    $("#trinken").innerHTML = renderDrink(T);
    $("#essen").innerHTML = renderFood();
    $("#koerper").innerHTML = renderBody();
    refresh(); loadVisibleImages();
    const el = $("#training"); if (el) window.scrollTo({ top: el.getBoundingClientRect().top + window.scrollY - 70, behavior: "smooth" });
  } else if (act === "addset" || act === "rmset") {
    const ex = PLAN[day].ex.find((x) => x.id === b.getAttribute("data-ex"));
    upd((d) => { const arr = setsOf(d, ex).map((s) => Object.assign({}, s)); if (act === "addset") arr.push({ reps: "", kg: "", rir: "", done: false }); else if (arr.length > ex.sets) arr.pop(); return Object.assign({}, d, { sets: Object.assign({}, d.sets, { [ex.id]: arr }) }); });
    const card = $("#ex-" + ex.id);
    if (card) { card.outerHTML = exCard(day, ex, st.days[day]); loadVisibleImages(); }
    save(); refresh();
  } else if (act === "water") {
    const v = parseFloat(b.getAttribute("data-v"));
    upd((d) => { const n = Math.max(0, Math.round((num(d.water) + v) * 100) / 100); return Object.assign({}, d, { water: n === 0 ? "" : String(n) }); });
    $("#trinken").innerHTML = renderDrink(targets()); save(); refresh();
  } else if (act === "addmeal") {
    const d = st.days[day];
    d.meals.push({ id: st.nextId, type: "Frühstück", desc: "", amount: "", prot: "", kcal: "" });
    st.nextId += 1; save();
    $("#meals").insertAdjacentHTML("beforeend", mealRow(d.meals[d.meals.length - 1])); refresh();
  } else if (act === "rmmeal") {
    const id = +b.getAttribute("data-id");
    upd((d) => Object.assign({}, d, { meals: d.meals.filter((m) => m.id !== id) }));
    const el = document.querySelector('[data-meal="' + id + '"]'); if (el) el.remove(); refresh();
  } else if (act === "copyday") {
    const ok = await copyText($("#dayText").textContent);
    say("copyDayMsg", ok ? "Kopiert. Füge den Text jetzt bei mir ein." : "Kopieren nicht möglich. Markiere den Text unten und kopiere ihn von Hand.");
  } else if (act === "copyweek") {
    const ok = await copyText($("#weekText").textContent);
    say("copyWeekMsg", ok ? "Kopiert." : "Kopieren nicht möglich. Markiere den Text unten und kopiere ihn von Hand.");
  } else if (act === "copybackup") {
    const ok = await copyText(JSON.stringify(st));
    say("copyBackupMsg", ok ? "Kopiert. Füge ihn in eine Notiz ein." : "Kopieren nicht möglich. Markiere den Code unten von Hand.");
  } else if (act === "dlbackup") {
    try {
      const blob = new Blob([JSON.stringify(st)], { type: "application/json" });
      const a = document.createElement("a"); a.href = URL.createObjectURL(blob); a.download = "tagesrapport-sicherung.json";
      document.body.appendChild(a); a.click(); setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 1000);
      say("copyBackupMsg", "Datei wird geladen.");
    } catch (er) { say("copyBackupMsg", "Download nicht möglich. Nutze «Sicherungscode kopieren»."); }
  } else if (act === "restore") {
    const raw = $("#restoreIn").value.trim();
    try {
      const n = normalize(JSON.parse(raw));
      if (!n) { say("restoreMsg", "Der Code ist nicht gültig."); return; }
      st = n; saveNow(); build(); say("restoreMsg", "Daten eingelesen.");
    } catch (er) { say("restoreMsg", "Der Code ist nicht gültig. Kopiere ihn vollständig."); }
  } else if (act === "hidea2hs") {
    try { STORE && STORE.setItem(A2HS_KEY, "1"); } catch (er) {}
    const el = $("#a2hs"); if (el) el.remove();
  }
});

build();
try { if (navigator.storage && navigator.storage.persist) navigator.storage.persist(); } catch (e) {}
if ("serviceWorker" in navigator && location.protocol === "https:") {
  window.addEventListener("load", () => { navigator.serviceWorker.register("sw.js").catch(() => {}); setTimeout(preloadAllImages, 2500); });
}
