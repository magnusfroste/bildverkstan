/* Bildverkstan – app. Två tryck: välj form/färg (verktygen håller i sig)
   sedan tap i rutnätet. Tap på en lagd form tar bort den.
   Kriterierna bockas av live. Röd/gul/blå är innehåll, petrolblå accent. */
(function () {
  "use strict";
  var B = window.BV;
  var KOL = B.kol, RAD = B.rad, N = KOL * RAD;

  var S = {
    skarm: "start",          // start | spel | klart | niva
    niva: 1,
    idx: 0,                  // uppdrag 0..14
    brada: new Array(N).fill(null),  // {f, farg} | null
    verktyg: { f: "kvadrat", farg: "rod" },
    stjarnor: { 1: 0, 2: 0, 3: 0 },
    klara: {},               // idx -> true (stjärna given)
    senastAktiv: Date.now(),
    tipsVisat: false,
    ljud: true
  };
  window.__game = { S: S, evaluera: evaluera, startaUppdrag: startaUppdrag, bradaFran: bradaFran };

  /* ---------- hjälpare ---------- */
  function uppdrag() { return B.uppdrag[S.idx]; }
  function nivaData() { return B.nivaer[S.niva - 1]; }
  function vikt(f) { for (var i = 0; i < B.former.length; i++) if (B.former[i].id === f) return B.former[i].vikt; return 0; }
  function bradaFran(lo) {
    var a = new Array(N).fill(null);
    lo.forEach(function (p) { a[p.y * KOL + p.x] = { f: p.f, farg: p.farg }; });
    return a;
  }
  function tal(text) {          // tala: mp3 först, webbläsarens röst som reserv
    if (!S.ljud || !text) return;
    if (window.__rost && window.__rost(text)) return;
    if ("speechSynthesis" in window) {           // nu: kopplas aldrig av bart
      try {
        var u = new SpeechSynthesisUtterance(text);
        u.lang = "sv-SE"; u.rate = 0.98;
        window.speechSynthesis.speak(u);
      } catch (e) {}
    }
  }
  function blipp(freq, dur) {
    if (!S.ljud) return;
    try {
      var Ctx = window.AudioContext || window.webkitAudioContext;
      if (!Ctx) return;
      if (!window.__ac) window.__ac = new Ctx();
      var ac = window.__ac, o = ac.createOscillator(), g = ac.createGain();
      o.type = "triangle"; o.frequency.value = freq || 540;
      g.gain.value = 0.0001;
      o.connect(g); g.connect(ac.destination);
      var t = ac.currentTime;
      g.gain.exponentialRampToValueAtTime(0.14, t + 0.01);
      g.gain.exponentialRampToValueAtTime(0.0001, t + (dur || 0.16));
      o.start(t); o.stop(t + (dur || 0.16) + 0.02);
    } catch (e) {}
  }
  function rapportera(ev, data) {
    try { if (window.skolappar && window.skolappar.event) window.skolappar.event(ev, data); } catch (e) {}
  }

  /* ---------- regler (samma som verify.cjs räknar oberoende) ---------- */
  function evaluera(brada, u) {
    var nd = B.nivaer[u.niva - 1];
    var ut = {};
    nd.krav.forEach(function (k) {
      if (k === "spegel") ut.spegel = arSpegelvand(brada);
      else if (k === "fokus") ut.fokus = harFokus(brada);
      else if (k === "rytm") ut.rytm = harRytm(brada);
      else if (k === "kontrast") ut.kontrast = harKontrast(brada);
      else if (k === "min") ut.min = antal(brada) >= u.min;
    });
    return ut;
  }
  function antal(brada) { var n = 0; for (var i = 0; i < N; i++) if (brada[i]) n++; return n; }
  function arSpegelvand(brada) {
    if (antal(brada) < 1) return false;
    for (var y = 0; y < RAD; y++) for (var x = 0; x < KOL; x++) {
      var a = brada[y * KOL + x], b = brada[y * KOL + (KOL - 1 - x)];
      var fa = a ? a.f + a.farg : "", fb = b ? b.f + b.farg : "";
      if (fa !== fb) return false;
    }
    return true;
  }
  function harFokus(brada) {
    var max = 0, n = 0;
    for (var i = 0; i < N; i++) if (brada[i]) { n++; var v = vikt(brada[i].f); if (v > max) max = v; }
    if (n < 1 || max === 0) return false;
    for (var y = 0; y < RAD; y++) for (var x = 0; x < KOL; x++) {
      var c = brada[y * KOL + x];
      if (c && vikt(c.f) === max) {
        if (x < 2 || x > 3 || y < 1 || y > 2) return false;
      }
    }
    return true;
  }
  function harRytm(brada) {
    var f, x, y;
    for (y = 0; y < RAD; y++) for (x = 0; x <= KOL - 3; x++) {          // rad
      f = brada[y * KOL + x];
      if (f && lik(f, brada[y * KOL + x + 1]) && lik(f, brada[y * KOL + x + 2])) return true;
    }
    for (x = 0; x < KOL; x++) for (y = 0; y <= RAD - 3; y++) {          // kolumn
      f = brada[y * KOL + x];
      if (f && lik(f, brada[(y + 1) * KOL + x]) && lik(f, brada[(y + 2) * KOL + x])) return true;
    }
    return false;
  }
  function lik(a, b) { return !!a && !!b && a.f === b.f && a.farg === b.farg; }
  function harKontrast(brada) {
    for (var y = 0; y < RAD; y++) for (var x = 0; x < KOL; x++) {
      var a = brada[y * KOL + x];
      if (!a) continue;
      var hoger = x + 1 < KOL ? brada[y * KOL + x + 1] : null;
      var nere = y + 1 < RAD ? brada[(y + 1) * KOL + x] : null;
      if ((a.farg === "rod" && hoger && hoger.farg === "bla") || (a.farg === "bla" && hoger && hoger.farg === "rod")) return true;
      if ((a.farg === "rod" && nere && nere.farg === "bla") || (a.farg === "bla" && nere && nere.farg === "rod")) return true;
    }
    return false;
  }
  function klar(brada, u) {
    var e = evaluera(brada, u);
    for (var k in e) if (!e[k]) return false;
    return true;
  }

  /* ---------- rendering ---------- */
  var $ = function (id) { return document.getElementById(id); };

  function formSvg(f, farg) {
    var c = farg === "rod" ? "var(--rod)" : farg === "gul" ? "var(--gul)" : "var(--bla)";
    /* storleken följer vikten: kvadrat STÖRST, cirkel mellan, triangel minst –
       "den största formen" måste synas i bilden, inte vara en dold datatabell */
    if (f === "kvadrat") return '<svg viewBox="0 0 100 100" aria-hidden="true"><rect x="3" y="3" width="94" height="94" rx="14" fill="' + c + '"/></svg>';
    if (f === "cirkel") return '<svg viewBox="0 0 100 100" aria-hidden="true"><circle cx="50" cy="50" r="36" fill="' + c + '"/></svg>';
    return '<svg viewBox="0 0 100 100" aria-hidden="true"><polygon points="50,22 84,86 16,86" fill="' + c + '"/></svg>';
  }

  function ritaBrett() {
    var b = $("brett");
    b.dataset.niva = S.niva;
    b.innerHTML = "";
    for (var y = 0; y < RAD; y++) for (var x = 0; x < KOL; x++) {
      (function (x, y) {
        var i = y * KOL + x;
        var cell = document.createElement("button");
        cell.type = "button";
        cell.className = "cell";
        cell.dataset.i = i;
        cell.setAttribute("role", "gridcell");
        cell.addEventListener("click", function () { tryckRuta(i); });
        b.appendChild(cell);
      })(x, y);
    }
    uppdateraBrett();
  }
  function uppdateraBrett() {
    var cells = $("brett").children;
    for (var i = 0; i < cells.length; i++) {
      var c = S.brada[i], x = i % KOL, y = (i / KOL) | 0;
      cells[i].innerHTML = c ? formSvg(c.f, c.farg) : "";
      cells[i].setAttribute("aria-label",
        c ? "Rad " + (y + 1) + " kolumn " + (x + 1) + " har en " + c.f + ", tryck för att ta bort"
          : "Tom ruta rad " + (y + 1) + " kolumn " + (x + 1) + " tryck för att lägga " + S.verktyg.f);
      cells[i].classList.remove("tips");
    }
  }
  function ritaLada() {
    var fv = $("formVal"), ar = $("fargVal");
    fv.innerHTML = ""; ar.innerHTML = "";
    B.former.forEach(function (f) {
      var b = document.createElement("button");
      b.type = "button";
      b.className = "squeeze" + (S.verktyg.f === f.id ? " aktiv" : "");
      b.setAttribute("aria-label", "Välj formen " + f.id);
      b.setAttribute("aria-pressed", S.verktyg.f === f.id ? "true" : "false");
      b.innerHTML = formSvg(f.id, S.verktyg.farg);
      b.addEventListener("click", function () { S.verktyg.f = f.id; ritaLada(); });
      fv.appendChild(b);
    });
    B.farger.forEach(function (farg) {
      var b = document.createElement("button");
      b.type = "button";
      b.className = "squeeze" + (S.verktyg.farg === farg ? " aktiv" : "");
      b.setAttribute("aria-label", "Välj färgen " + (farg === "rod" ? "röd" : farg === "gul" ? "gul" : "blå"));
      b.setAttribute("aria-pressed", S.verktyg.farg === farg ? "true" : "false");
      b.innerHTML = formSvg(S.verktyg.f, farg);
      b.addEventListener("click", function () { S.verktyg.farg = farg; ritaLada(); });
      ar.appendChild(b);
    });
  }
  function ritaKrav(er) {
    var ul = $("krav"), nd = nivaData();
    ul.innerHTML = "";
    nd.krav.forEach(function (k) {
      var li = document.createElement("li");
      var text = k === "min" ? "Minst " + uppdrag().min + " former" : B.kravText[k];
      li.innerHTML = '<span class="bock" aria-hidden="true"></span><span>' + text + "</span>";
      if (er[k]) { li.classList.add("ok"); li.setAttribute("aria-label", text + " – uppfyllt"); }
      ul.appendChild(li);
    });
  }
  function ritaPrickar() {
    var p = $("prickar");
    p.innerHTML = "";
    var start = (S.niva - 1) * 5;
    for (var i = 0; i < 5; i++) {
      var el = document.createElement("i");
      if (S.klara[start + i]) el.className = "gjord";
      if (start + i === S.idx) el.className = "nu";
      p.appendChild(el);
    }
    $("nivaKnapp").textContent = "Nivå " + S.niva;
    var suma = 0; for (var n in S.stjarnor) suma += S.stjarnor[n];
    $("stjarnText").textContent = suma;
    $("framsteg").firstElementChild ? ($("framsteg").innerHTML = "<i></i>") : null;
    $("framsteg").innerHTML = '<i style="width:' + ((S.idx % 5) / 5 * 100 + (S.klara[S.idx] ? 20 : 0)) + '%"></i>';
  }

  /* ---------- spel ---------- */
  function startaUppdrag() {
    var u = uppdrag();
    S.brada = new Array(N).fill(null);
    S.tipsVisat = false;
    S.senastAktiv = Date.now();
    ritaBrett();
    ritaLada();
    var er = evaluera(S.brada, u);
    ritaKrav(er);
    $("fragText").textContent = nivaData().instr;
    $("regelRad").textContent = "";
    ritaPrickar();
    tal(nivaData().instr);
  }
  function startaNiva(n) {
    S.niva = n;
    S.idx = (n - 1) * 5;
    S.stjarnor[n] = S.stjarnor[n] || 0;
    S.skarm = "spel";
    S.efterFordom = false;
    $("spel").hidden = false;
    $("startskarm").hidden = true;
    $("klart").hidden = true;
    $("nivaValj").hidden = true;
    $("fordom").hidden = true;
    ritaPrickar();
    rapportera("level", n);
    startaUppdrag();
  }
  function tryckRuta(i) {
    if (S.skarm !== "spel") return;
    S.senastAktiv = Date.now();
    if (S.tipsVisat) { S.tipsVisat = false; taBortTips(); }
    if (S.brada[i]) {
      S.brada[i] = null;
      blipp(300, 0.12);
    } else {
      S.brada[i] = { f: S.verktyg.f, farg: S.verktyg.farg };
      blipp(660, 0.1);
    }
    uppdateraBrett();
    var u = uppdrag();
    var er = evaluera(S.brada, u);
    ritaKrav(er);
    if (klar(S.brada, u)) klarat();
  }
  var overwrite_pending = false;
  function klarat() {
    var uIdx = S.idx;
    if (!S.klara[uIdx]) {
      S.klara[uIdx] = true;
      S.stjarnor[S.niva]++;
    }
    var nd = nivaData();
    $("regelRad").textContent = nd.regel;
    tal(nd.berom);
    blipp(880, 0.14); setTimeout(function () { blipp(1174, 0.2); }, 130);
    ritaPrickar();
    setTimeout(function () {
      if (S.idx % 5 === 4) {         // nivån klar
        rapportera("level", S.niva);
        rapportera("round_done", 100);
        tal(nd.klartTal);
        var alla = Object.keys(S.klara).length >= 15;
        /* betydelsefråga före slutskärmen: eget verk vs omkastad variant */
        if (!visaFordom(alla)) visaKlart(alla);
      } else {
        S.idx++;
        startaUppdrag();
      }
    }, 2300);
  }

  /* ---------- betydelsefråga: vilken bild KÄnNS lugnast ---------- */
  function likaBrador(a, b) {
    for (var i = 0; i < N; i++) {
      var ca = a[i], cb = b[i];
      if ((ca ? ca.f + ca.farg : "-") !== (cb ? cb.f + cb.farg : "-")) return false;
    }
    return true;
  }
  function variantAv(brada) {
    var pos = [], i, j, k, prov;
    for (i = 0; i < N; i++) if (brada[i]) pos.push(i);
    if (pos.length < 2) return null;
    for (k = 0; k < 24; k++) {
      i = pos[(Math.random() * pos.length) | 0];
      j = pos[(Math.random() * pos.length) | 0];
      if (i === j) continue;
      if (brada[i].f === brada[j].f && brada[i].farg === brada[j].farg) continue;
      prov = brada.slice();
      var t = prov[i]; prov[i] = prov[j]; prov[j] = t;
      if (!likaBrador(prov, brada)) return prov;
    }
    prov = new Array(N);                              // lodrät omdelning som reserv
    for (var y = 0; y < RAD; y++) for (var x = 0; x < KOL; x++)
      prov[x + (RAD - 1 - y) * KOL] = brada[y * KOL + x];
    return likaBrador(prov, brada) ? null : prov;
  }
  function ritaMini(el, brada) {
    el.innerHTML = "";
    for (var i = 0; i < N; i++) {
      var k = document.createElement("i");
      var c = brada[i];
      if (c) {
        k.className = "f " + (c.f === "cirkel" ? "c " : c.f === "triangel" ? "t " : "") + c.farg;
      }
      el.appendChild(k);
    }
  }
  function visaFordom(alla) {
    var vard = variantAv(S.brada);
    if (!vard) return false;
    S.efterFordom = alla;
    var v = B.reflektion;
    $("fordomFraga").textContent = v.fraga;
    $("fordomSvar").textContent = "";
    $("fordomVanster").classList.remove("aktiv");
    $("fordomHoger").classList.remove("aktiv");
    ritaMini(document.querySelector('.mini[data-side="v"]'), S.brada);
    ritaMini(document.querySelector('.mini[data-side="h"]'), vard);
    $("fordom").hidden = false;
    tal(v.fraga);
    return true;
  }
  function valjFordom(sida) {
    var v = B.reflektion;
    var text = sida === "vanster" ? v.vanster : v.hoger;
    $("fordomVanster").classList.toggle("aktiv", sida === "vanster");
    $("fordomHoger").classList.toggle("aktiv", sida === "hoger");
    $("fordomSvar").textContent = text;
    $("fordomVanster").disabled = true;
    $("fordomHoger").disabled = true;
    blipp(720, 0.12);
    tal(text);
    setTimeout(function () {
      $("fordom").hidden = true;
      $("fordomVanster").disabled = false;
      $("fordomHoger").disabled = false;
      visaKlart(!!S.efterFordom);
    }, 2400);
  }
  $("fordomVanster").addEventListener("click", function () { valjFordom("vanster"); });
  $("fordomHoger").addEventListener("click", function () { valjFordom("hoger"); });
  function visaKlart(alla) {
    S.skarm = "klart";
    if (alla) tal(B.slutTal);
    $("klart").hidden = false;
    var st = S.stjarnor[S.niva] || 0;
    $("klartStjarnor").textContent = "⭐".repeat(Math.max(1, st));
    $("klartTitel").textContent = alla ? "Allt är klart!" : "Nivå " + S.niva + " klar!";
    $("klartText").textContent = alla
      ? "Femton stjärnor i Bildverkstan. Du kan bygga om vilken nivå som helst."
      : "Fem stjärnor och en ny regel på nästa nivå.";
    var knapp = $("klartKnapp");
    if (alla) { knapp.textContent = "Bygg en gång till"; knapp.dataset.niva = "1"; }
    else { knapp.textContent = "Nästa nivå"; knapp.dataset.niva = String(S.niva + 1); }
    $("klartIgen").textContent = "Spela nivån igen";
    $("klartIgen").dataset.niva = String(S.niva);
  }

  /* ---------- tips (pulse på nästa cell i lösningen) ---------- */
  function nastaTipsCell() {
    var u = uppdrag(), b = S.brada;
    for (var k = 0; k < u.losning.length; k++) {
      var p = u.losning[k], i = p.y * KOL + p.x, c = b[i];
      if (!c || c.f !== p.f || c.farg !== p.farg) return i;
    }
    return -1;
  }
  function visaTips() {
    if (S.skarm !== "spel" || klar(S.brada, uppdrag())) return;
    var i = nastaTipsCell();
    if (i < 0) return;
    S.tipsVisat = true;
    var cell = $("brett").children[i];
    if (cell) cell.classList.add("tips");
    $("regelRad").textContent = "Behöver du ett tips? Kika på den gula rutan.";
    rapportera("hint");
  }
  function taBortTips() {
    var cells = $("brett").children;
    for (var i = 0; i < cells.length; i++) cells[i].classList.remove("tips");
    if (S.tipsVisat) $("regelRad").textContent = "";
  }

  /* ---------- ljud, start, overlay ---------- */
  $("ljud").addEventListener("click", function () {
    S.ljud = !S.ljud;
    this.textContent = S.ljud ? "🔊" : "🔇";
    this.setAttribute("aria-pressed", S.ljud ? "true" : "false");
    this.setAttribute("aria-label", S.ljud ? "Stäng av ljudet" : "Slå på ljudet");
    if (!S.ljud) {
      if (window.__rostStopp) window.__rostStopp();
      if ("speechSynthesis" in window) try { window.speechSynthesis.cancel(); } catch (e) {}
      rapportera("sound_off");
    }
  });
  $("play").addEventListener("click", function () {
    rapportera("round_start");
    startaNiva(S.niva);
  });
  $("klartKnapp").addEventListener("click", function () {
    startaNiva(Number(this.dataset.niva || 1));
  });
  $("klartIgen").addEventListener("click", function () {
    startaNiva(Number(this.dataset.niva || 1));
  });
  $("nivaKnapp").addEventListener("click", function () {
    S.skarm = "niva"; $("nivaValj").hidden = false;
  });
  $("stangNiva").addEventListener("click", function () {
    if (S.skarm === "niva") { S.skarm = "spel"; $("nivaValj").hidden = true; }
  });
  Array.prototype.forEach.call(document.querySelectorAll("#nivaValj [data-niva]"), function (b) {
    b.addEventListener("click", function () { startaNiva(Number(b.dataset.niva)); });
  });

  /* tangentbord som tredje väg */
  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape" && S.skarm === "niva") { S.skarm = "spel"; $("nivaValj").hidden = true; }
  });

  /* startskärm init */
  ritaBrett(); ritaLada(); ritaPrickar();
  window.addEventListener("pointerdown", function ljudlos() {
    try {
      var Ctx = window.AudioContext || window.webkitAudioContext;
      if (Ctx && !window.__ac) window.__ac = new Ctx();
    } catch (e) {}
    window.removeEventListener("pointerdown", ljudlos);
  }, { once: true });

  /* tidsvakt: tips efter 9 s stillhet, aldrig i bakgrunden.
     requestAnimationFrame styr inte något klockrelaterat här – den här
     intervallen är likväl sommarens skyddsnät (se childrens-game-design). */
  setInterval(function () {
    if (document.hidden) { S.senastAktiv = Date.now(); return; }
    if (S.skarm !== "spel" || klar(S.brada, uppdrag())) return;
    if (S.tipsVisat) return;
    if (Date.now() - S.senastAktiv > 9000) visaTips();
  }, 500);
})();