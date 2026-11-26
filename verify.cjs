#!/usr/bin/env node
/* verify.cjs — Bildverkstan, oberoendekontroll.
   1. losning i data.js uppfyller ALLA krav för sitt uppdrag (lösbarhet).
   2. guldbräden (handskrivna) ger rätt svar i varje kriterium.
   3. 30 000 slumpbräden: appens regelåterräkning mot långsam oberoende
      omräkning (spegel via speglad karta, rytm via mängder, kontrast via
      parlista) — 0 fel.
   4. tom/trivial bräda uppfyller aldrig ett "min" eller en regel.
   5. talmängder + röstdäckning: varje talad mening finns i ljud/lines.js.
   6. nivåernas krav finns i kravText och alla uppdrag ligger i rätt nivåspann. */
"use strict";
const fs = require("fs");
const path = require("path");

const src = fs.readFileSync(path.join(__dirname, "public", "data.js"), "utf8");
global.window = {};
require(path.join(__dirname, "public", "data.js"));
const B = global.window.BV;
if (!B) { console.error("FEL: hittade inte window.BV"); process.exit(1); }

const KOL = B.kol, RAD = B.rad, N = KOL * RAD;
const vikt = {};
B.former.forEach(f => vikt[f.id] = f.vikt);
let fel = 0;
const P = (ok, msg) => { if (!ok) { fel++; console.log("FEL:", msg); } };
let seed = 20261126;
const rnd = n => { seed = (Math.imul(seed, 1103515245) + 12345) & 0x7fffffff; return seed % n; };
const F = (f, farg) => ({ f, farg });

/* ---------- appens regler (samma utseende som app.js) ---------- */
function antal(b) { return b.filter(Boolean).length; }
function arSpegelvand(b) {
  if (antal(b) < 1) return false;
  for (let y = 0; y < RAD; y++) for (let x = 0; x < KOL; x++) {
    const a = b[y * KOL + x], c = b[y * KOL + (KOL - 1 - x)];
    const fa = a ? a.f + a.farg : "", fc = c ? c.f + c.farg : "";
    if (fa !== fc) return false;
  }
  return true;
}
function harFokus(b) {
  let max = 0, n = 0;
  b.forEach(c => { if (c) { n++; max = Math.max(max, vikt[c.f]); } });
  if (n < 1 || max === 0) return false;
  for (let y = 0; y < RAD; y++) for (let x = 0; x < KOL; x++) {
    const c = b[y * KOL + x];
    if (c && vikt[c.f] === max && (x < 2 || x > 3 || y < 1 || y > 2)) return false;
  }
  return true;
}
const lik = (a, c) => !!a && !!c && a.f === c.f && a.farg === c.farg;
function harRytm(b) {
  for (let y = 0; y < RAD; y++) for (let x = 0; x <= KOL - 3; x++) {
    const a = b[y * KOL + x]; if (lik(a, b[y * KOL + x + 1]) && lik(a, b[y * KOL + x + 2])) return true;
  }
  for (let x = 0; x < KOL; x++) for (let y = 0; y <= RAD - 3; y++) {
    const a = b[y * KOL + x]; if (lik(a, b[(y + 1) * KOL + x]) && lik(a, b[(y + 2) * KOL + x])) return true;
  }
  return false;
}
function harKontrast(b) {
  for (let y = 0; y < RAD; y++) for (let x = 0; x < KOL; x++) {
    const a = b[y * KOL + x]; if (!a) continue;
    const h = x + 1 < KOL ? b[y * KOL + x + 1] : null;
    const n = y + 1 < RAD ? b[(y + 1) * KOL + x] : null;
    if (a.farg === "rod" && h && h.farg === "bla") return true;
    if (a.farg === "bla" && h && h.farg === "rod") return true;
    if (a.farg === "rod" && n && n.farg === "bla") return true;
    if (a.farg === "bla" && n && n.farg === "rod") return true;
  }
  return false;
}
const krit = { spegel: arSpegelvand, fokus: harFokus, rytm: harRytm, kontrast: harKontrast };
function kravFor(niva) { return B.nivaer[niva - 1].krav; }
function uppfyllt(b, u) {
  return kravFor(u.niva).every(k => k === "min" ? antal(b) >= u.min : krit[k](b));
}

/* ---------- oberoende långsam omräkning ---------- */
function ivSpegel(b) {              // speglad karta, jämför cell för cell
  const spegel = new Array(N).fill(null);
  for (let y = 0; y < RAD; y++) for (let x = 0; x < KOL; x++)
    spegel[y * KOL + (KOL - 1 - x)] = b[y * KOL + x];
  return b.every((c, i) => {
    const a = c ? `${c.f}|${c.farg}` : "-", d = spegel[i] ? `${spegel[i].f}|${spegel[i].farg}` : "-";
    return a === d;
  }) && antal(b) >= 1;
}
function ivFokus(b) {               // gruppera störstas positioner
  const pos = [];
  let max = 0;
  b.forEach(c => { if (c && vikt[c.f] > max) max = vikt[c.f]; });
  b.forEach((c, i) => { if (c && vikt[c.f] === max) pos.push(i); });
  if (!pos.length) return false;
  return pos.every(i => {
    const x = i % KOL, y = (i / KOL) | 0;
    return x >= 2 && x <= 3 && y >= 1 && y <= 2;
  });
}
function ivRytm(b) {                // mängder av identiska i varje linje
  const rader = [], koln = [];
  for (let y = 0; y < RAD; y++) rader.push(Array.from({ length: KOL }, (_, x) => b[y * KOL + x]));
  for (let x = 0; x < KOL; x++) koln.push(Array.from({ length: RAD }, (_, y) => b[y * KOL + x]));
  const loinL = linjer => linjer.some(l => l.some((c, i) => {
    if (!c) return false;
    for (let d = 0; d <= l.length - 3; d++) {
      const a = l[d], bb = l[d + 1], cc = l[d + 2];
      if (a && bb && cc && a.f === bb.f && a.f === cc.f && a.farg === bb.farg && a.farg === cc.farg) return true;
    }
    return false;
  }));
  return loinL(rader) || loinL(koln);
}
function ivKontrast(b) {            // parlista över alla grannpar (utanför/diagonal räknas ej)
  const pairs = [];
  for (let y = 0; y < RAD; y++) for (let x = 0; x < KOL; x++) {
    if (x + 1 < KOL) pairs.push([y * KOL + x, y * KOL + x + 1]);
    if (y + 1 < RAD) pairs.push([y * KOL + x, (y + 1) * KOL + x]);
  }
  return pairs.some(([i, j]) => {
    const a = b[i], c = b[j];
    if (!a || !c) return false;
    return (a.farg === "rod" && c.farg === "bla") || (a.farg === "bla" && c.farg === "rod");
  });
}
const iv = { spegel: ivSpegel, fokus: ivFokus, rytm: ivRytm, kontrast: ivKontrast };

/* ---------- 1: lösningarna ---------- */
let losningar = 0;
B.uppdrag.forEach((u, i) => {
  P(u.losning && u.losning.length >= u.min, `uppdrag ${i + 1}: losning kortare än min (${u.losning?.length} < ${u.min})`);
  const b = new Array(N).fill(null);
  u.losning.forEach(p => {
    P(p.x >= 0 && p.x < KOL && p.y >= 0 && p.y < RAD, `uppdrag ${i + 1}: losning utanför brädet ${p.x},${p.y}`);
    P(!b[p.y * KOL + p.x], `uppdrag ${i + 1}: losning dubbelplacering ${p.x},${p.y}`);
    b[p.y * KOL + p.x] = { f: p.f, farg: p.farg };
    P(vikt[p.f] !== undefined, `uppdrag ${i + 1}: okänd form ${p.f}`);
    P(B.farger.includes(p.farg), `uppdrag ${i + 1}: okänd färg ${p.farg}`);
  });
  P(uppfyllt(b, u), `uppdrag ${i + 1} (nivå ${u.niva}): losningen uppfyller inte alla krav`);
  losningar++;
});

/* ---------- 1c: sökning efter lösning (oberoende av sparad losning) ---------- */
function delpoang(k, b) {
  if (k === "min") return Math.min(antal(b), 6) * 0.4;
  if (k === "spegel") {
    let ok = 0, tot = 0;
    for (let y = 0; y < RAD; y++) for (let x = 0; x < KOL / 2; x++) {
      tot++;
      const a = b[y * KOL + x], c = b[y * KOL + (KOL - 1 - x)];
      if ((a ? a.f + a.farg : "-") === (c ? c.f + c.farg : "-")) ok++;
    }
    return (ok / tot) * 10;
  }
  if (k === "fokus") {
    let max = 0; const pos = [];
    b.forEach((c, i) => { if (c) { if (vikt[c.f] > max) max = vikt[c.f]; } });
    b.forEach((c, i) => { if (c && vikt[c.f] === max) pos.push(i); });
    if (!pos.length) return 0;
    const inne = pos.filter(i => { const x = i % KOL, y = (i / KOL) | 0; return x >= 2 && x <= 3 && y >= 1 && y <= 2; }).length;
    return (inne / pos.length) * 10;
  }
  if (k === "rytm") {
    let bäst = 1;
    const linjer = [];
    for (let y = 0; y < RAD; y++) linjer.push(Array.from({ length: KOL }, (_, x) => b[y * KOL + x]));
    for (let x = 0; x < KOL; x++) linjer.push(Array.from({ length: RAD }, (_, y) => b[y * KOL + x]));
    linjer.forEach(l => {
      let run = 1;
      for (let i = 1; i < l.length; i++) {
        run = lik(l[i], l[i - 1]) ? run + 1 : 1;
        bäst = Math.max(bäst, run);
      }
    });
    return bäst >= 3 ? 10 : bäst === 2 ? 5 : 0;
  }
  return krit[k](b) ? 10 : 0;
}
function sokLosning(u, restarter = 24, steg = 3000) {
  const krav = kravFor(u.niva);
  const poang = b => krav.reduce((s, k) => s + delpoang(k, b), 0);
  for (let r = 0; r < restarter; r++) {
    let b = new Array(N).fill(null);
    for (let j = 0; j < 4 + rnd(6); j++) b[rnd(N)] = F(B.former[rnd(3)].id, B.farger[rnd(3)]);
    let s = poang(b);
    for (let st = 0; st < steg; st++) {
      const i = rnd(N), gammal = b[i];
      b[i] = rnd(3) === 0 ? null : F(B.former[rnd(3)].id, B.farger[rnd(3)]);
      const ny = poang(b);
      if (ny >= s || rnd(100) < 8) s = ny;
      else b[i] = gammal;
      if (uppfyllt(b, u)) return b;
    }
  }
  return null;
}
B.uppdrag.forEach((u, i) => {
  const funnen = sokLosning(u);
  P(!!funnen, `uppdrag ${i + 1}: sökningen hittade ingen lösning (reglerna kan vara omöjliga tillsammans)`);
});

/* ---------- 1d: betydelsefrågans variant skiljer sig från barnets bild ---------- */
function likaBrador(a, b) {
  for (let i = 0; i < N; i++) if ((a[i] ? a[i].f + a[i].farg : "-") !== (b[i] ? b[i].f + b[i].farg : "-")) return false;
  return true;
}
function variantAv(b) {
  const pos = [];
  for (let i = 0; i < N; i++) if (b[i]) pos.push(i);
  if (pos.length < 2) return null;
  for (let k = 0; k < 24; k++) {
    const i = pos[rnd(pos.length)], j = pos[rnd(pos.length)];
    if (i === j || (b[i].f === b[j].f && b[i].farg === b[j].farg)) continue;
    const prov = b.slice();
    const t = prov[i]; prov[i] = prov[j]; prov[j] = t;
    if (!likaBrador(prov, b)) return prov;
  }
  const prov = new Array(N);
  for (let y = 0; y < RAD; y++) for (let x = 0; x < KOL; x++) prov[x + (RAD - 1 - y) * KOL] = b[y * KOL + x];
  return likaBrador(prov, b) ? null : prov;
}
B.uppdrag.forEach((u, i) => {
  const b = new Array(N).fill(null);
  u.losning.forEach(p => { b[p.y * KOL + p.x] = F(p.f, p.farg); });
  const v = variantAv(b);
  P(!!v, `uppdrag ${i + 1}: ingen variant att jämföra med (betydelsefrågan blir tom)`);
});

/* ---------- 1b: rad nbr + nivåspann ---------- */
P(B.uppdrag.length === 15, "ska vara 15 uppdrag, har " + B.uppdrag.length);
for (let n = 1; n <= 3; n++) {
  const r = B.uppdrag.filter(u => u.niva === n);
  P(r.length === 5, `nivå ${n}: ${r.length} uppdrag (ska vara 5)`);
}
P(B.uppdrag.every(u => u.niva >= 1 && u.niva <= 3), "uppdrag utanför nivå 1–3");

/* ---------- 2: guldbräden (handskrivna) ---------- */
const F2 = null;
function board(list) {
  const b = new Array(N).fill(null);
  list.forEach(([x, y, f, farg]) => { b[y * KOL + x] = F(f, farg); });
  return b;
}
const guld = [
  // spegel
  [true, [[0, 0, "cirkel", "rod"], [5, 0, "cirkel", "rod"], [2, 2, "kvadrat", "gul"], [3, 2, "kvadrat", "gul"]], "spegel"],
  [false, [[0, 0, "cirkel", "rod"], [5, 0, "kvadrat", "rod"]], "spegel"],          // tvilling med fel form
  [false, [[1, 0, "cirkel", "rod"], [4, 0, "cirkel", "gul"]], "spegel"],           // tvilling med fel färg
  [false, [[0, 0, "cirkel", "rod"], [5, 0, "cirkel", "rod"], [2, 2, "kvadrat", "gul"], [3, 2, "kvadrat", "gul"], [0, 3, "triangel", "bla"]], "spegel"], // ogynnsamt jämt antal
  [true, [[0, 0, "cirkel", "rod"], [5, 0, "cirkel", "rod"], [2, 2, "kvadrat", "gul"], [3, 2, "kvadrat", "gul"], [4, 3, "triangel", "bla"], [1, 3, "triangel", "bla"]], "spegel"],
  // fokus
  [true, [[2, 1, "kvadrat", "rod"], [0, 0, "cirkel", "bla"], [5, 0, "triangel", "gul"]], "fokus"],
  [false, [[0, 0, "kvadrat", "rod"], [5, 3, "cirkel", "bla"]], "fokus"],            // störst utanför mitten
  [false, [[2, 1, "kvadrat", "rod"], [4, 1, "kvadrat", "bla"]], "fokus"],           // två största, en utanför
  [true, [[2, 1, "kvadrat", "rod"], [3, 2, "kvadrat", "bla"]], "fokus"],            // två största, båda i mittfältet
  [false, [[0, 0, "cirkel", "rod"], [0, 3, "triangel", "gul"]], "fokus"],           // endast små i hörnen
  // rytm
  [true, [[0, 0, "cirkel", "rod"], [1, 0, "cirkel", "rod"], [2, 0, "cirkel", "rod"]], "rytm"],
  [true, [[5, 0, "triangel", "bla"], [5, 1, "triangel", "bla"], [5, 2, "triangel", "bla"]], "rytm"],
  [false, [[0, 0, "cirkel", "rod"], [1, 0, "cirkel", "rod"], [2, 0, "kvadrat", "rod"]], "rytm"],  // olika form
  [false, [[0, 0, "cirkel", "rod"], [1, 0, "cirkel", "rod"], [2, 0, "cirkel", "bla"]], "rytm"],   // olika färg
  [false, [[0, 0, "cirkel", "rod"], [0, 1, "cirkel", "rod"]], "rytm"],             // bara två
  [false, [[0, 0, "cirkel", "rod"], [1, 1, "cirkel", "rod"], [2, 2, "cirkel", "rod"]], "rytm"],   // diagonal räknas ej
  // kontrast
  [true, [[0, 0, "kvadrat", "rod"], [1, 0, "kvadrat", "bla"]], "kontrast"],
  [true, [[0, 0, "cirkel", "rod"], [0, 1, "triangel", "bla"]], "kontrast"],         // lodrätt par
  [false, [[0, 0, "cirkel", "rod"], [1, 1, "triangel", "bla"]], "kontrast"],        // diagonal
  [false, [[0, 0, "cirkel", "rod"], [1, 0, "kvadrat", "gul"]], "kontrast"],         // röd–gul räknas ej
  [false, [[0, 0, "cirkel", "gul"], [1, 0, "kvadrat", "bla"]], "kontrast"],         // gul–blå räknas ej
  [false, [], "kontrast"]
];
for (const [skip, list, k] of guld) P(!!iv[k](board(list)) === skip, `guldbräde (${k}) förväntade ${skip}`);

/* tom / trivial */
for (const k in iv) P(!iv[k](new Array(N).fill(null)), `tom bräda uppfyller ${k}`);
P(!uppfyllt(new Array(N).fill(null), B.uppdrag[0]), "tom bräda klarar uppdrag 1");

/* ---------- 3: slump mot oberoende ---------- */
let koll = 0;
for (let it = 0; it < 30000; it++) {
  const b = new Array(N).fill(null);
  const t = rnd(N + 1);
  for (let j = 0; j < t; j++) {
    const i = rnd(N);
    if (!b[i]) b[i] = F(B.former[rnd(B.former.length)].id, B.farger[rnd(B.farger.length)]);
  }
  const niva = 1 + rnd(3);
  for (const k of kravFor(niva)) {
    if (k === "min") continue;
    const a = krit[k](b), c = iv[k](b);
    P(a === c, `slump ${it}: ${k} app=${a} oberoende=${c}`);
    koll++;
  }
  const u = { niva, min: 5 };
  const ickeMin = kravFor(niva).filter(k => k !== "min").every(k => krit[k](b));
  P(uppfyllt(b, u) === (ickeMin && antal(b) >= 5), `min-logik: ${it}`);
}
console.log(`slump: ${koll} kriteriekontroller + 30 000 bräden`);

/* ---------- 4: argument för uppdragsupplägget ---------- */
B.uppdrag.forEach((u, i) => {
  P(u.min >= 4 && u.min <= 7, `uppdrag ${i + 1}: min=${u.min} utanför 4–7`);
  if (u.niva === 1) P(u.min % 2 === 0, `uppdrag ${i + 1}: spegel kräver jämnt min (hittad spegelaxel kan bara ge par)`);
});

/* ---------- 5: röstdäckning ---------- */
let talas;
try { talas = JSON.parse(fs.readFileSync(path.join(__dirname, "stemmer.json"), "utf8")); }
catch (e) { P(false, "stemmer.json saknas: " + e.message); talas = []; }
const talSet = new Set(talas);
const linesPath = path.join(__dirname, "public", "ljud", "lines.js");
let linesKeys = [];
if (fs.existsSync(linesPath)) {
  const lm = fs.readFileSync(linesPath, "utf8").match(/window\.__ROST\s*=\s*(\{[\s\S]*\})/);
  if (lm) linesKeys = Object.keys(JSON.parse(lm[1]));
  else P(false, "lines.js ogiltig");
} else P(false, "ljud/lines.js saknas (kör generate.py och mp3.py)");
const linesSet = new Set(linesKeys);

const appTalarBortåt = [];
// det appen talar finns i SPEECH (genererar-regeln) — kontrollera att SPEECH täcker nivaernas strängar
for (const n of B.nivaer) for (const k of ["instr", "berom", "regel", "klartTal"]) appTalarBortåt.push(n[k]);
appTalarBortåt.push(B.slutTal, B.tipsTal);
for (const k in B.reflektion) appTalarBortåt.push(B.reflektion[k]);
for (const t of appTalarBortåt) {
  P(talSet.has(t), "stemmer.json saknar: " + t);
  P(linesSet.has(t), "lines.js saknar (appen talar utan fil): " + t);
}
const fragor = linesKeys.filter(t => t.includes("?") || /^Gör |^Låt /.test(t));
console.log(`röst: ${linesKeys.length} nycklar i lines.js, ${talas.length} i stemmer.json, ${fragor.length} instruktions-/frågerader täckta`);
P(linesKeys.length === new Set(linesKeys).size, "dubblettnycklar i lines.js");
P(linesKeys.length > 0 && linesKeys.every(k => k.length > 0), "tom nyckel");

/* mp3-filer finns för varje nyckel */
const ljdir = path.join(__dirname, "public", "ljud");
let filer = 0;
if (fs.existsSync(ljdir)) filer = fs.readdirSync(ljdir).filter(f => f.endsWith(".mp3")).length;
P(filer >= linesKeys.length, `bara ${filer} mp3-filer men ${linesKeys.length} nycklar`);
console.log(`mp3-filer: ${filer}`);

/* ---------- 6: guidekrav som koden går att räkna på ---------- */
const html = fs.readFileSync(path.join(__dirname, "public", "index.html"), "utf8");
P(/<html lang="sv">/.test(html), "html lang=sv");
P(/kotten\.js/.test(html), "kodsnutten kotten.js saknas");
P(/viewport-fit=cover/.test(html), "viewport-fit=cover saknas");
P(/aria-label/.test(html), "aria-label saknas");
const css = fs.readFileSync(path.join(__dirname, "public", "styles.css"), "utf8");
P(/prefers-reduced-motion/.test(css), "prefers-reduced-motion saknas");
P(/touch-action:\s*manipulation/.test(css), "touch-action manipulation saknas");
P(/overscroll-behavior:\s*none/.test(css), "overscroll-behavior none saknas");

console.log(fel === 0 ? `OK – ${losningar} lösningar, 15 uppdrag, 0 fel` : `${fel} FEL`);
process.exit(fel ? 1 : 0);