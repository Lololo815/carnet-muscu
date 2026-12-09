{
const $ = (s, r) => (r || document).querySelector(s);
const esc = v => String(v == null ? "" : v).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", "\"": "&quot;", "'": "&#39;" }[c]));
const num = v => { if (v == null || v === "") return null; const n = parseFloat(String(v).replace(",", ".")); return isFinite(n) ? n : null; };
const fmtN = n => (Math.round(n * 100) / 100).toString().replace(".", ",");
const K = "carnet.v1.";
const LS = {
  get(k, f) { try { const v = localStorage.getItem(K + k); return v ? JSON.parse(v) : f; } catch (e) { return f; } },
  set(k, v) { try { localStorage.setItem(K + k, JSON.stringify(v)); } catch (e) {} }
};
const demo = q => "https://www.youtube.com/results?search_query=" + encodeURIComponent(q);
const e1rm = (kg, r, add) => { const w = (Number(kg) || 0) + (add || 0); return r <= 1 ? w : w * (1 + r / 30); };
const PH = { hs: "Ex. 4 × 30 s au mur", vit: "Ex. 4 accélérations de 15 m", hiit: "Ex. 3 × 4 min, FC max atteinte", act: "Ex. 3 × 3 sauts, 2 sprints" };

let db = null, store = "attente", loadNote = "";
let seances = [], suivi = [];
let localSeances = LS.get("seances", []), localSuivi = LS.get("suivi", []);
let cfg = Object.assign({ premierMatch: "2027-03-07", weeks: {} }, LS.get("cfg", {}));
if (!cfg.weeks || typeof cfg.weeks !== "object") cfg.weeks = {};
let view = LS.get("view", "seance");
let day = isoD(new Date());
let phase = phaseOf(day, cfg.premierMatch);
let cur = null;
let drafts = LS.get("drafts3", {});
try { localStorage.removeItem(K + "drafts"); } catch (e) {}
for (const k of Object.keys(drafts)) if (!SESS[k]) delete drafts[k];
let pending = false, saveT = null, toastT = null, delAsk = null, ready = false, wOpen = null;

// Type de la semaine en cours : choix enregistré pour ce lundi, sinon défaut de la phase.
function weekType() { const w = cfg.weeks[mondayOf(day)]; return w === "libre" || w === "match" ? w : phase.def; }
function rx(it) { return presc(it, weekType(), phase.mod); }
function bodyMass() { const s = allSuivi().find(x => x.poids != null); return s ? Number(s.poids) : 78; }
function dow() { return (new Date().getDay() + 6) % 7; }
function defaultKey() {
  if (phase.id === "P0") return "PUSH";
  const d = dow();
  for (let i = 0; i < 7; i++) { const k = WEEK[(d + i) % 7]; if (SESS[k]) return k; }
  return "PUSH";
}
cur = defaultKey();

function allSeances() {
  const loc = localSeances.filter(s => s.local);
  return (store === "db" ? seances.concat(loc) : localSeances).slice().sort((a, b) => (b.date || "").localeCompare(a.date || "") || (b.ts || 0) - (a.ts || 0));
}
function allSuivi() {
  return (store === "db" ? suivi : localSuivi).slice().sort((a, b) => (b.date || "").localeCompare(a.date || ""));
}
function lastFor(e, key) {
  let any = null;
  for (const s of allSeances()) for (const it of s.items || []) if (it.e === e && it.sets && it.sets.length) {
    const r = { date: s.date, sets: it.sets, name: s.name, same: s.key === key };
    if (r.same) return r;
    if (!any) any = r;
  }
  return any;
}
function draft() {
  let d = drafts[cur];
  if (!d) d = drafts[cur] = { date: day, v: {}, n: {}, done: {}, x: {}, w: false, rpe: "", dur: "", note: "" };
  else if (!d.dset && !hasDraft(d) && !d.rpe && !d.dur && !d.note) d.date = day;
  return d;
}
function hasDraft(d) { return d && (!!d.w || Object.keys(d.v || {}).some(k => d.v[k].kg || d.v[k].rp || d.v[k].ok) || Object.keys(d.done || {}).length || Object.values(d.n || {}).some(Boolean)); }
function saveDrafts() { clearTimeout(saveT); saveT = setTimeout(() => LS.set("drafts3", drafts), 300); }

function toast(msg) {
  const t = $("#toast"); t.textContent = msg; t.hidden = false;
  clearTimeout(toastT); toastT = setTimeout(() => { t.hidden = true; }, 2600);
}

/* ---------- en-tête ---------- */
function renderTop() {
  const s = SESS[cur], wt = weekType(), m = wt === "match";
  document.documentElement.style.setProperty("--c", s ? s.col : "#c8391f");
  let ph = (["P1", "P2", "P3"].includes(phase.id) ? "Trêve · " : "") + phase.name + (phase.wk ? " (" + phase.wk + ")" : "");
  if (phase.from && phase.to) ph += " · du " + fmtD(phase.from) + " au " + fmtD(phase.to);
  else if (phase.id === "P4") ph += " · jusqu'au 1er match (" + fmtD(cfg.premierMatch) + ")";
  else if (phase.id === "P5") ph += " · depuis le " + fmtD(cfg.premierMatch);
  $("#ph").textContent = ph;
  $("#seg").innerHTML = '<span class="segl">' + (phase.id === "P0" ? "Aperçu du nouveau programme, selon la semaine :" : "Cette semaine :") + "</span>" +
    ["libre", "match"].map(k => '<button type="button" data-wt="' + k + '" aria-pressed="' + (k === wt) + '">' + esc(WT[k].short) + "<small>" + (k === "libre" ? "trêve, repos de foot" : "match le dimanche") + "</small></button>").join("");
  const d = dow();
  const short = { PUSH: "Push", JAMBES: "Jambes", PULL: "Pull", HAUT: "Haut", repos: "—", foot: "Foot", dim: m ? "Match" : "—" };
  const label = k => SESS[k] ? SESS[k].name : k === "dim" ? (m ? "Match" : "Repos") : DAYLABEL[k];
  $("#week").innerHTML = WEEK.map((k, i) => {
    const isS = !!SESS[k];
    const cls = "dy" + (isS ? "" : " off") + (k === cur ? " on" : "") + (i === d && phase.id !== "P0" ? " today" : "");
    return '<button type="button" class="' + cls + '" ' + (isS ? 'data-k="' + k + '"' : "disabled") + ' aria-label="' + DAYNAMES[i] + " : " + esc(label(k)) + '"><b>' + DAYNAMES[i].slice(0, 3) + "</b><span>" + short[k] + "</span></button>";
  }).join("");
  for (const b of document.querySelectorAll(".tab")) b.setAttribute("aria-selected", String(b.dataset.v === view));
}

/* ---------- séance ---------- */
function setRow(i, j, ex, last, d) {
  const key = i + "-" + j, v = d.v[key] || {}, unit = ex.bw ? "+kg" : "kg";
  const lp = last && last.sets.length ? last.sets[Math.min(j, last.sets.length - 1)] : null;
  return '<div class="set"><span class="sn">S' + (j + 1) + "</span>" +
    '<label class="fld"><input id="kg-' + key + '" data-f="kg" data-k="' + key + '" inputmode="decimal" autocomplete="off" value="' + esc(v.kg || "") + '" placeholder="' + (lp ? esc(fmtN(Number(lp.kg) || 0)) : "") + '" aria-label="' + (ex.bw ? "Lest" : "Charge") + ', série ' + (j + 1) + '"><em>' + unit + '</em></label>' +
    '<label class="fld"><input id="rp-' + key + '" data-f="rp" data-k="' + key + '" inputmode="numeric" autocomplete="off" value="' + esc(v.rp || "") + '" placeholder="' + (lp ? esc(lp.reps) : "") + '" aria-label="Répétitions, série ' + (j + 1) + '"><em>reps</em></label>' +
    '<button type="button" class="ok' + (v.ok ? " on" : "") + '" data-ok="' + key + '" aria-pressed="' + (v.ok ? "true" : "false") + '" aria-label="Série ' + (j + 1) + ' faite">✓</button></div>';
}

function exCard(it, i, p, d) {
  const ex = EX[it.e];
  const isSet = !!it.s;
  let h = '<article class="ex" id="ex-' + i + '"><div class="exh"><span class="num">' + (i + 1) + "</span><div><h3>" +
    (it.ss ? '<span class="ss">' + it.ss + "</span>" : "") + esc(ex.n) + (p.opt ? ' <span class="opt">optionnel</span>' : "") + "</h3>" +
    '<p class="mus">' + esc(ex.m) + "</p></div></div>";
  if (isSet) {
    h += '<div class="pres"><span>' + p.s + " × " + esc(p.r) + (ex.sd ? " /" + ex.sd : "") + "</span><span>repos " + esc(p.rest) + "</span>" + (p.rir && p.rir !== "-" ? "<span>RIR " + esc(p.rir) + "</span>" : "") + "</div>";
  } else {
    h += '<div class="pres"><span>' + esc(p.r) + "</span></div>";
  }
  h += '<p class="cue">' + esc(ex.c) + "</p>";
  if (ex.y) h += '<p class="why"><b>Pourquoi :</b> ' + esc(lc(ex.y)) + "</p>";
  if (p.note) h += '<p class="note">' + esc(p.note) + "</p>";
  if (isSet) {
    const last = lastFor(it.e, cur);
    if (last) {
      h += '<p class="last">Dernière fois (' + esc(fmtD(last.date)) + (last.same ? "" : ", " + esc(last.name)) + ") : " + last.sets.map(s => (ex.bw ? "+" : "") + esc(fmtN(Number(s.kg) || 0)) + " × " + esc(s.reps)).join(" · ") + "</p>";
      const top = topReps(p.r);
      if (last.same && top && last.sets.length >= p.s && last.sets.every(s => Number(s.reps) >= top)) h += '<p class="up">Toutes tes séries au maximum la dernière fois : monte la charge.</p>';
    } else if (ex.ref) {
      h += '<p class="last">Repère : ' + esc(ex.ref) + "</p>";
    }
    if (ex.bw) h += '<p class="last">Charge = lest ajouté (0 au poids du corps).</p>';
    const n = p.s + (d.x[i] || 0);
    let rows = "";
    for (let j = 0; j < n; j++) rows += setRow(i, j, ex, last, d);
    h += '<div class="sets">' + rows + "</div>";
    h += '<div class="acts"><a href="' + demo(ex.q) + '" target="_blank" rel="noopener">Voir une démo ↗</a><button type="button" class="lnk" data-hist="' + it.e + '">Historique</button><button type="button" class="lnk" data-add="' + i + '">+ série</button></div>';
  } else {
    const on = !!d.done[i];
    h += '<div class="skill"><button type="button" class="done' + (on ? " on" : "") + '" data-done="' + i + '" aria-pressed="' + on + '">' + (on ? "Fait ✓" : "Marquer fait") + "</button>" +
      '<input class="txt" id="note-' + i + '" data-note="' + i + '" value="' + esc(d.n[i] || "") + '" placeholder="' + esc(PH[it.e] || "Note") + '" aria-label="Note pour ' + esc(ex.n) + '"></div>';
    h += '<div class="acts"><a href="' + demo(ex.q) + '" target="_blank" rel="noopener">Voir une démo ↗</a></div>';
  }
  return h + "</article>";
}

function renderSeance() {
  const s = SESS[cur], d = draft(), wt = weekType(), pr = phase.id === "P0" ? PHASES[1] : phase;
  let h = "";
  if (loadNote) h += '<p class="status">' + esc(loadNote) + "</p>";
  else if (store === "local") h += '<p class="status">Sauvegarde sur cet appareil uniquement.</p>';
  else if (store === "attente") h += '<p class="status">Connexion à la sauvegarde…</p>';
  if (phase.id === "P0") h += '<div class="banner"><h3>Cette semaine : fin de saison</h3><p>' + esc(PHASES[0].rule) + "</p></div>";
  h += '<div class="sh"><h2>' + esc(s.name) + "</h2><p>" + esc(s.day) + " · " + esc(s.focus) + " · " + esc(s.dur) + "</p></div>";
  h += '<p class="rule"><b>' + (phase.id === "P0" ? "Dès le 14 déc. · " : "") + esc(pr.name) + (pr.wk ? " (" + esc(pr.wk) + ")" : "") + " :</b> " + esc(pr.rule) + "</p>";
  if (wt === "match" && s.mtNote) h += '<p class="rule mt"><b>Semaine avec match :</b> ' + esc(s.mtNote) + "</p>";
  const open = wOpen == null ? !d.w : wOpen;
  h += '<details class="warmc" id="warm"' + (open ? " open" : "") + '><summary><span>Échauffement</span><span class="meta">' + s.warm.length + " étapes · 8 à 12 min" + (d.w ? " · fait ✓" : "") + "</span></summary>" +
    "<ol>" + s.warm.map(w => "<li>" + esc(w) + "</li>").join("") + "</ol>" +
    '<button type="button" class="done' + (d.w ? " on" : "") + '" data-wdone="1" aria-pressed="' + !!d.w + '">' + (d.w ? "Échauffement fait ✓" : "Marquer l'échauffement fait") + "</button></details>";
  if (hasDraft(d) && d.date && d.date !== day) h += '<p class="status">Séance du ' + esc(fmtD(d.date)) + " pas encore enregistrée : enregistre-la ou efface le brouillon en bas.</p>";
  let blk = null;
  s.items.forEach((it, i) => {
    if (it.blk) blk = it.blk;
    const p = presc(it, wt, phase.mod);
    if (p.hide) return;
    if (blk) { h += '<h3 class="blk">' + esc(blk) + "</h3>"; blk = null; }
    h += exCard(it, i, p, d);
  });
  h += '<section class="fin" aria-label="Fin de séance"><h3>Fin de séance</h3><div class="grid">' +
    '<label class="lab" for="f-date">Date<input type="date" id="f-date" data-g="date" value="' + esc(d.date || day) + '"></label>' +
    '<label class="lab" for="f-rpe">Effort ressenti (0 à 10)<input id="f-rpe" data-g="rpe" inputmode="decimal" value="' + esc(d.rpe) + '" placeholder="Ex. 8"></label>' +
    '<label class="lab" for="f-dur">Durée (min)<input id="f-dur" data-g="dur" inputmode="numeric" value="' + esc(d.dur) + '" placeholder="Ex. 85"></label></div>' +
    '<label class="lab" for="f-note" style="margin-top:10px">Note (genou, sensations, matériel pris…)<textarea id="f-note" data-g="note">' + esc(d.note) + "</textarea></label>" +
    '<div class="row"><button type="button" class="btn" id="save">Enregistrer la séance</button>' + (hasDraft(d) ? '<button type="button" class="btn ghost" id="clear">Effacer le brouillon</button>' : "") + "</div></section>";
  $("#main").innerHTML = h;
}

/* ---------- programme ---------- */
function renderProgramme() {
  const when = p => p.id === "P5" ? "Dès le " + fmtD(cfg.premierMatch) : p.when.charAt(0).toUpperCase() + p.when.slice(1);
  const wt = weekType(), li = a => a.map(t => "<li>" + esc(t) + "</li>").join("");
  let h = '<h2 class="t">Le programme</h2><p>Copie tout le programme et colle-le dans une note de ton iPhone, ou copie une séance à la fois.</p>' +
    '<div class="row"><button type="button" class="btn" data-copy="all">Copier tout pour Notes</button></div>';
  h += '<nav class="toc" aria-label="Sommaire">' + [["p-sem", "Semaine"], ["p-cal", "Calendrier"], ["p-ses", "Séances"], ["p-reg", "Règles"], ["p-ana", "Analyse"], ["p-mus", "Muscles"], ["p-src", "Sources"]].map(x => '<button type="button" class="chip" data-go="' + x[0] + '">' + x[1] + "</button>").join("") + "</nav>";
  h += '<h3 class="t" id="p-sem">La semaine, toute l\'année</h3><div class="scroll"><table><tbody>' +
    WEEK.map((k, i) => "<tr><td>" + DAYNAMES[i] + "</td><td>" + (SESS[k] ? "<b>" + esc(SESS[k].name) + "</b> · " + esc(SESS[k].focus) : esc(DAYLABEL[k])) + "</td></tr>").join("") + "</tbody></table></div>";
  h += '<h3 class="t">Deux types de semaine</h3><ul class="rules">' + ["libre", "match"].map(k => "<li><b>" + esc(WT[k].name) + (k === wt ? " (cette semaine)" : "") + " :</b> " + esc(lc(WT[k].desc)) + "</li>").join("") + "</ul>" +
    '<p class="meta">Choisis le type de la semaine avec le bouton en haut de la page. Par défaut : sans match pendant la trêve et la pré-saison, avec match en saison.</p>';
  h += '<h3 class="t" id="p-cal">Calendrier</h3><ul class="cal">' + PHASES.map(p => '<li class="' + (p.id === phase.id ? "cur" : "") + '"><b>' + esc(when(p)) + " · " + esc(p.name) + (p.wk ? " (" + esc(p.wk) + ")" : "") + (p.id === phase.id ? " · en cours" : "") + "</b><br>" + esc(p.rule) + "</li>").join("") + "</ul>" +
    '<label class="lab" for="f-pm" style="max-width:260px">Date du 1er match de la reprise<input type="date" id="f-pm" value="' + esc(cfg.premierMatch) + '"></label>';
  h += '<h3 class="t" id="p-ses">Les 4 séances</h3><p class="meta">Dosage de base : semaine sans match, en hypertrophie. « Avec match » indique ce qui change en semaine avec match.</p>';
  for (const k of Object.keys(SESS)) {
    const s = SESS[k];
    h += '<section class="sess" style="--c:' + s.col + '"><header><div><h3>' + esc(s.day) + " · " + esc(s.name) + "</h3><p>" + esc(s.focus) + " · " + esc(s.dur) + '</p></div><button type="button" class="btn" data-copy="' + k + '">Copier</button></header>';
    if (s.mtNote) h += '<p class="sw"><b>Semaine avec match :</b> ' + esc(s.mtNote) + "</p>";
    h += '<div class="sw"><b>Échauffement</b><ol>' + li(s.warm) + "</ol></div>";
    h += '<table class="stack"><thead><tr><th>Exercice</th><th class="n">Séries</th><th class="n">Repos</th><th class="n">RIR</th></tr></thead><tbody>';
    for (const it of s.items) {
      const ex = EX[it.e], b = presc(it, "libre", null), ds = it.only ? "" : diffText(b, presc(it, "match", null), ex);
      if (it.blk) h += '<tr class="bk"><td colspan="4">' + esc(it.blk) + "</td></tr>";
      h += "<tr><td>" + (it.ss ? it.ss + " · " : "") + esc(ex.n) + (ds ? '<br><span class="meta">Avec match : ' + esc(ds) + "</span>" : "") + (it.note ? '<br><span class="meta">' + esc(it.note) + "</span>" : "") +
        '</td><td class="n" data-l="Séries">' + (it.s ? b.s + " × " + esc(b.r) + (ex.sd ? " /" + ex.sd : "") : esc(b.r)) + '</td><td class="n" data-l="Repos">' + esc(b.rest) + '</td><td class="n" data-l="RIR">' + esc(b.rir && b.rir !== "-" ? b.rir : "") + "</td></tr>";
    }
    h += "</tbody></table></section>";
  }
  h += '<h3 class="t" id="p-reg">Règles</h3><ul class="rules">' + li(RULES) + "</ul>";
  h += '<h3 class="t" id="p-ana">Analyse de ton ancien programme</h3><h4 class="st">Ce qui était bien</h4><ul class="rules">' + li(ANALYSE.ok) + '</ul><h4 class="st">Ce qui manquait ou freinait</h4><ul class="rules">' + li(ANALYSE.ko) + "</ul>";
  h += '<h3 class="t">Ce qui change et pourquoi</h3><ul class="chg">' + CHANGES.map(c => '<li><p class="a">Avant : ' + esc(c[0]) + '</p><p class="b">' + esc(c[1]) + '</p><p class="w">' + esc(c[2]) + "</p></li>").join("") + "</ul>";
  h += '<h3 class="t">Ce qui reste et pourquoi</h3><ul class="rules">' + KEEP.map(k => "<li><b>" + esc(k[0]) + " :</b> " + esc(k[1]) + "</li>").join("") + "</ul>";
  h += '<h3 class="t" id="p-mus">Tous les muscles</h3><p class="meta">Séries directes par semaine, calculées à partir des séances (hypertrophie, semaine sans match ; entre parenthèses, avec match).</p><ul class="cov">' +
    coverRows().map(r => '<li><div class="cv1"><b>' + esc(r.g) + "</b><span>" + esc(coverCount(r)) + '</span></div><p class="meta">' + esc(r.ex.length ? r.ex.join(", ") + (r.plus ? ". Aussi : " + r.plus : "") : "Pas d'exercice dédié : " + r.plus) + "</p></li>").join("") +
    '<li><div class="cv1"><b>Tibial antérieur</b></div><p class="meta">Pas d\'exercice dédié : aucune donnée d\'hypertrophie ni de prévention.</p></li></ul>';
  h += '<h3 class="t" id="p-src">Sources</h3><ul class="rules">' + SOURCES.map(x => '<li><a href="' + esc(x[2]) + '" target="_blank" rel="noopener">' + esc(x[0]) + "</a> · " + esc(x[1]) + "</li>").join("") + "</ul>";
  $("#main").innerHTML = h;
}

/* ---------- historique ---------- */
function renderHisto() {
  const list = allSeances();
  let h = '<h2 class="t">Historique</h2>';
  if (loadNote) h += '<p class="status">' + esc(loadNote) + "</p>";
  const pend = localSeances.filter(s => s.local).length;
  if (store === "db" && pend) h += '<div class="banner"><p>' + pend + ' séance(s) enregistrée(s) sur cet appareil pendant une coupure.</p><div class="row"><button type="button" class="btn" id="sync">Les envoyer dans la sauvegarde</button></div></div>';
  if (!list.length && (store === "attente" || (store === "db" && !ready))) {
    h += '<p class="empty">Chargement de l\'historique…</p>';
    $("#main").innerHTML = h; return;
  }
  if (!list.length) {
    h += '<p class="empty">Aucune séance enregistrée pour l\'instant. Remplis tes séries dans l\'onglet Séance, puis touche « Enregistrer la séance ».</p>';
    h += backupBlock();
    h += '<h3 class="t">Tes repères de départ</h3><table class="stack"><thead><tr><th>Exercice</th><th class="n">Repère</th></tr></thead><tbody>' +
      Object.keys(EX).filter(k => EX[k].ref).map(k => "<tr><td>" + esc(EX[k].n) + '</td><td class="n" data-l="Repère">' + esc(EX[k].ref) + "</td></tr>").join("") + "</tbody></table>";
    $("#main").innerHTML = h; return;
  }
  h += backupBlock();
  h += '<div class="row"><button type="button" class="btn ghost" data-copy="csv">Copier l\'historique (CSV)</button></div>';
  h += list.slice(0, 60).map(s => {
    let nb = 0, ton = 0;
    for (const it of s.items || []) for (const st of it.sets || []) { nb++; ton += (Number(st.kg) || 0) * (Number(st.reps) || 0); }
    const col = SESS[s.key] ? SESS[s.key].col : "#888";
    const load = s.rpe && s.duree ? " · charge (effort × min) " + Math.round(s.rpe * s.duree) : "";
    const ask = delAsk === s.id;
    return '<details class="hcard"><summary><b><span class="dot" style="background:' + col + '"></span>' + esc(fmtD(s.date)) + " · " + esc(s.name) + '</b><span class="meta">' + nb + " séries · " + Math.round(ton) + " kg soulevés" + esc(load) + (s.sem === "match" ? " · semaine avec match" : "") + (s.local ? " · sur cet appareil" : "") + "</span></summary><ul>" +
      (s.items || []).map(it => "<li>" + esc(it.n) + " : " + (it.sets && it.sets.length ? it.sets.map(st => esc(fmtN(Number(st.kg) || 0)) + " × " + esc(st.reps)).join(" · ") : (it.fait ? "fait" : "")) + (it.note ? " (" + esc(it.note) + ")" : "") + "</li>").join("") + "</ul>" +
      (s.note ? '<p class="meta">' + esc(s.note) + "</p>" : "") +
      '<div class="row">' + (ask ? '<button type="button" class="btn" data-delok="' + esc(s.id) + '">Confirmer la suppression</button><button type="button" class="btn ghost" data-delno="1">Annuler</button>' : '<button type="button" class="btn ghost" data-del="' + esc(s.id) + '">Supprimer</button>') + "</div></details>";
  }).join("");
  const recs = {}, BM = bodyMass();
  for (const s of list.slice().reverse()) for (const it of s.items || []) for (const st of it.sets || []) {
    const kg = Number(st.kg) || 0, r = Number(st.reps) || 0; if (!r) continue;
    const add = EX[it.e] && EX[it.e].bw ? BM : 0;
    const r0 = recs[it.e] || (recs[it.e] = { n: it.n, add, best: null });
    if (!r0.best || e1rm(kg, r, add) > e1rm(r0.best.kg, r0.best.reps, add)) r0.best = { kg, reps: r, date: s.date };
  }
  h += '<h3 class="t">Meilleures séries</h3><table class="stack"><thead><tr><th>Exercice</th><th class="n">Meilleure série</th><th class="n">1RM estimé</th></tr></thead><tbody>' +
    Object.keys(recs).map(k => { const r = recs[k], pre = r.add ? "+" : "", rm = Math.round(e1rm(r.best.kg, r.best.reps, r.add) - r.add); return "<tr><td>" + esc(r.n) + '</td><td class="n" data-l="Meilleure série">' + pre + esc(fmtN(r.best.kg)) + " × " + esc(r.best.reps) + " (" + esc(fmtD(r.best.date)) + ')</td><td class="n" data-l="1RM estimé">' + (r.add || r.best.kg ? pre + esc(fmtN(rm)) + " kg" : "") + "</td></tr>"; }).join("") + "</tbody></table>";
  $("#main").innerHTML = h;
}

/* ---------- suivi ---------- */
function renderSuivi() {
  const list = allSuivi();
  let h = '<h2 class="t">Suivi de la semaine</h2><p>Chaque dimanche : moyenne de 3 pesées à jeun, tour de taille au nombril, courbatures ressenties à l\'entraînement du vendredi, douleur au genou.</p>' +
    '<form id="fs" class="fin"><div class="grid">' +
    '<label class="lab" for="s-date">Date<input type="date" id="s-date" value="' + esc(day) + '"></label>' +
    '<label class="lab" for="s-poids">Poids moyen (kg)<input id="s-poids" inputmode="decimal" placeholder="Ex. 78,4"></label>' +
    '<label class="lab" for="s-taille">Tour de taille (cm)<input id="s-taille" inputmode="decimal" placeholder="Ex. 80"></label>' +
    '<label class="lab" for="s-courb">Courbatures vendredi (0 à 10)<input id="s-courb" inputmode="numeric" placeholder="Ex. 3"></label>' +
    '<label class="lab" for="s-genou">Genou (0 à 10)<input id="s-genou" inputmode="numeric" placeholder="Ex. 1"></label>' +
    '<label class="lab" for="s-som">Sommeil moyen (h)<input id="s-som" inputmode="decimal" placeholder="Ex. 7,5"></label></div>' +
    '<label class="lab" for="s-note" style="margin-top:10px">Note<textarea id="s-note"></textarea></label>' +
    '<div class="row"><button type="submit" class="btn">Enregistrer le suivi</button></div></form>';
  if (!list.length) h += '<p class="empty">Aucun suivi enregistré pour l\'instant.</p>';
  else {
    h += '<div class="scroll"><table><thead><tr><th>Date</th><th class="n">Poids</th><th class="n">Taille</th><th class="n">Courb.</th><th class="n">Genou</th><th class="n">Sommeil</th></tr></thead><tbody>' +
      list.map((s, i) => {
        const prev = list[i + 1];
        const dlt = (a, b, u) => a != null && b != null ? ' <span class="meta">(' + (a - b >= 0 ? "+" : "") + esc(fmtN(Math.round((a - b) * 10) / 10)) + ")</span>" : "";
        return "<tr><td>" + esc(fmtD(s.date)) + '</td><td class="n">' + (s.poids != null ? esc(fmtN(s.poids)) + dlt(s.poids, prev && prev.poids) : "") + '</td><td class="n">' + (s.taille != null ? esc(fmtN(s.taille)) + dlt(s.taille, prev && prev.taille) : "") + '</td><td class="n">' + esc(s.courb == null ? "" : s.courb) + '</td><td class="n">' + esc(s.genou == null ? "" : s.genou) + '</td><td class="n">' + esc(s.sommeil == null ? "" : fmtN(s.sommeil)) + "</td></tr>";
      }).join("") + "</tbody></table></div>";
  }
  $("#main").innerHTML = h;
}

function render() {
  const a = document.activeElement;
  if (a && a.closest && a.closest("#main") && (a.tagName === "INPUT" || a.tagName === "TEXTAREA")) { pending = true; renderTop(); return; }
  pending = false;
  renderTop();
  if (view === "programme") renderProgramme();
  else if (view === "histo") renderHisto();
  else if (view === "suivi") renderSuivi();
  else renderSeance();
}

/* ---------- minuteur ---------- */
let tEnd = 0, tTot = 0, tInt = null, actx = null, osc = null, tName = "";
function beepAt(sec) {
  try {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    actx = actx || new AC();
    if (actx.state === "suspended") actx.resume();
    if (osc) { try { osc.stop(); } catch (e) {} osc = null; }
    const o = actx.createOscillator(), g = actx.createGain(), t0 = actx.currentTime + Math.max(0, sec);
    o.frequency.value = 880; o.connect(g); g.connect(actx.destination);
    g.gain.setValueAtTime(0.0001, actx.currentTime);
    g.gain.setValueAtTime(0.25, t0); g.gain.setValueAtTime(0.0001, t0 + 0.2);
    g.gain.setValueAtTime(0.25, t0 + 0.35); g.gain.setValueAtTime(0.0001, t0 + 0.55);
    o.start(); o.stop(t0 + 0.7); osc = o;
  } catch (e) {}
}
function tick() {
  const rem = Math.max(0, tEnd - Date.now()), s = Math.ceil(rem / 1000);
  $("#tnum").textContent = Math.floor(s / 60) + ":" + String(s % 60).padStart(2, "0");
  $("#tbar").style.width = (tTot ? 100 * (1 - rem / (tTot * 1000)) : 100) + "%";
  const t = $("#timer");
  if (rem <= 0) {
    t.classList.add("end"); $("#tlbl").textContent = "Repos terminé : série suivante";
    clearInterval(tInt); tInt = null;
    setTimeout(() => { if (!tInt) t.hidden = true; }, 6000);
  } else { t.classList.remove("end"); $("#tlbl").textContent = "Repos · " + tName; }
}
function startTimer(sec, name) {
  tTot = sec; tEnd = Date.now() + sec * 1000; tName = name;
  $("#timer").hidden = false; beepAt(sec);
  clearInterval(tInt); tInt = setInterval(tick, 250); tick();
}

/* ---------- sauvegarde ---------- */
function persistLocal() { LS.set("seances", localSeances); LS.set("suivi", localSuivi); }
function collect() {
  const s = SESS[cur], d = draft(), items = [], wt = weekType();
  s.items.forEach((it, i) => {
    const p = presc(it, wt, phase.mod); if (p.hide) return;
    const ex = EX[it.e];
    if (!it.s) {
      const note = String(d.n[i] || "").trim();
      if (d.done[i] || note) items.push({ e: it.e, n: ex.n, fait: !!d.done[i], note });
      return;
    }
    const sets = [], n = p.s + (d.x[i] || 0);
    for (let j = 0; j < n; j++) {
      const v = d.v[i + "-" + j] || {}, kg = num(v.kg), rp = num(v.rp);
      if (kg != null || rp != null) sets.push({ kg: kg == null ? 0 : kg, reps: rp == null ? 0 : rp });
    }
    if (sets.length) items.push({ e: it.e, n: ex.n, sets });
  });
  return { date: d.date || day, key: cur, name: s.name, phase: phase.id, sem: wt, ts: Date.now(), items, echauffement: !!d.w, rpe: num(d.rpe), duree: num(d.dur), note: String(d.note || "").trim() };
}
async function saveSeance() {
  const doc = collect();
  if (!doc.items.length) { toast("Rien à enregistrer pour l'instant."); return; }
  const id = doc.date + "_" + cur + "_" + Date.now().toString(36);
  const btn = $("#save"); if (btn) btn.disabled = true;
  let ok = false;
  if (store === "db" && db) {
    try { await db.collection("seances").doc(id).set(doc); ok = true; toast("Séance enregistrée."); }
    catch (e) { toast(e && e.code === "quota_exceeded" ? "Sauvegarde pleine : supprime d'anciennes séances." : "Sauvegarde indisponible : séance gardée sur cet appareil."); }
  }
  if (!ok) {
    localSeances.push(Object.assign({ id, local: true }, doc)); persistLocal();
    if (store !== "db") toast("Séance enregistrée sur cet appareil.");
  }
  delete drafts[cur]; LS.set("drafts3", drafts);
  render(); window.scrollTo(0, 0);
}
async function syncLocal() {
  const pend = localSeances.filter(s => s.local);
  for (const s of pend) {
    const body = Object.assign({}, s); delete body.local; delete body.id;
    try { await db.collection("seances").doc(s.id).set(body); localSeances = localSeances.filter(x => x.id !== s.id); }
    catch (e) { toast("Envoi impossible pour le moment."); break; }
  }
  persistLocal(); render();
}
async function delSeance(id) {
  const loc = localSeances.find(s => s.id === id);
  if (loc) { localSeances = localSeances.filter(s => s.id !== id); persistLocal(); }
  else if (db) { try { await db.collection("seances").doc(id).delete(); } catch (e) { toast("Suppression impossible pour le moment."); } }
  delAsk = null; render();
}
async function saveSuivi(ev) {
  ev.preventDefault();
  const g = id => $("#" + id).value;
  const date = g("s-date") || day;
  const doc = { date, poids: num(g("s-poids")), taille: num(g("s-taille")), courb: num(g("s-courb")), genou: num(g("s-genou")), sommeil: num(g("s-som")), note: g("s-note").trim(), ts: Date.now() };
  if ([doc.poids, doc.taille, doc.courb, doc.genou, doc.sommeil].every(v => v == null) && !doc.note) { toast("Remplis au moins un champ."); return; }
  let ok = false;
  if (store === "db" && db) { try { await db.collection("suivi").doc(date).set(doc); ok = true; } catch (e) {} }
  if (!ok) { localSuivi = localSuivi.filter(s => s.date !== date).concat([doc]); persistLocal(); }
  toast(ok ? "Suivi enregistré." : "Suivi enregistré sur cet appareil.");
  if (!ok || store !== "db") render();
}
async function saveCfg() {
  LS.set("cfg", cfg);
  if (store === "db" && db) { try { await db.doc("reglages/config").set({ premierMatch: cfg.premierMatch, weeks: cfg.weeks }); } catch (e) { toast("Réglage gardé sur cet appareil seulement."); } }
}
async function savePM(v) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(v)) return;
  cfg.premierMatch = v; recompute(); render();
  await saveCfg();
}
async function saveWT(v) {
  if (v !== "libre" && v !== "match") return;
  cfg.weeks = Object.assign({}, cfg.weeks, { [mondayOf(day)]: v });
  render();
  toast(v === "match" ? "Semaine avec match : jambes allégées, samedi court, pas de HIIT." : "Semaine sans match : dosage complet et 2 HIIT vélo.");
  await saveCfg();
}
function recompute() { phase = phaseOf(day, cfg.premierMatch); }

/* ---------- copier ---------- */

/* ---------- sauvegarde fichier (site hors Claude) ---------- */
function backupBlock() {
  if (store === "db") return "";
  return '<div class="banner"><h3>Sauvegarde de tes données</h3><p>Tes séances restent dans ce navigateur, sur ce téléphone. Télécharge une sauvegarde de temps en temps (et avant de changer de téléphone ou de vider Safari), puis recharge-la ici si besoin.</p><div class="row"><button type="button" class="btn" id="bk-out">Télécharger ma sauvegarde</button><button type="button" class="btn ghost" id="bk-in">Recharger une sauvegarde</button></div><input type="file" id="bk-file" accept="application/json,.json" hidden></div>';
}
function backupOut() {
  const data = { app: "carnet-muscu", v: 1, date: new Date().toISOString(), seances: localSeances, suivi: localSuivi, cfg, drafts };
  const blob = new Blob([JSON.stringify(data, null, 1)], { type: "application/json" });
  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob); a.download = "carnet-muscu-" + isoD(new Date()) + ".json";
  document.body.appendChild(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(a.href), 4000);
  toast("Sauvegarde téléchargée.");
}
function backupIn(file) {
  const r = new FileReader();
  r.onload = () => {
    let d; try { d = JSON.parse(r.result); } catch (e) { toast("Fichier illisible."); return; }
    if (!d || d.app !== "carnet-muscu") { toast("Ce fichier n'est pas une sauvegarde du carnet."); return; }
    const byId = {}; for (const x of localSeances.concat(Array.isArray(d.seances) ? d.seances : [])) if (x && x.id) byId[x.id] = x;
    const byDate = {}; for (const x of localSuivi.concat(Array.isArray(d.suivi) ? d.suivi : [])) if (x && x.date) byDate[x.date] = x;
    localSeances = Object.values(byId); localSuivi = Object.values(byDate);
    LS.set("seances", localSeances); LS.set("suivi", localSuivi);
    if (d.cfg && typeof d.cfg === "object") {
      if (typeof d.cfg.premierMatch === "string" && /^\d{4}-\d{2}-\d{2}$/.test(d.cfg.premierMatch)) cfg.premierMatch = d.cfg.premierMatch;
      if (d.cfg.weeks && typeof d.cfg.weeks === "object") cfg.weeks = Object.assign({}, d.cfg.weeks, cfg.weeks);
      LS.set("cfg", cfg); recompute();
    }
    render(); toast("Sauvegarde rechargée : " + localSeances.length + " séance(s).");
  };
  r.readAsText(file);
}

function csvText() {
  const rows = ["date;séance;exercice;série;kg;reps"];
  for (const s of allSeances().slice().reverse()) for (const it of s.items || []) (it.sets || []).forEach((st, j) => rows.push([s.date, s.name, it.n, j + 1, String(st.kg).replace(".", ","), st.reps].join(";")));
  return rows.join("\n");
}
function copyText(txt, label) {
  const fallback = () => {
    $("#sheetIn").innerHTML = '<h3 class="t" style="margin-top:0">' + esc(label) + '</h3><p class="meta">La copie automatique est bloquée ici : touche le texte, sélectionne tout, puis copie.</p><textarea id="cpy" readonly></textarea><div class="row"><button type="button" class="btn" data-close="1">Fermer</button></div>';
    $("#cpy").value = txt; $("#sheet").hidden = false;
  };
  try {
    if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(txt).then(() => toast("Copié : colle-le dans Notes."), fallback);
    else fallback();
  } catch (e) { fallback(); }
}
function showHist(e) {
  const ex = EX[e], rows = [];
  for (const s of allSeances()) for (const it of s.items || []) if (it.e === e && it.sets && it.sets.length) rows.push({ date: s.date, name: s.name, sets: it.sets });
  let best = null;
  const add = ex.bw ? bodyMass() : 0, pre = ex.bw ? "+" : "";
  for (const r of rows) for (const st of r.sets) if (st.reps && (!best || e1rm(st.kg, st.reps, add) > e1rm(best.kg, best.reps, add))) best = st;
  $("#sheetIn").innerHTML = '<h3 class="t" style="margin-top:0">' + esc(ex.n) + "</h3>" +
    (best ? '<p>Meilleure série : <b>' + pre + esc(fmtN(Number(best.kg) || 0)) + " kg × " + esc(best.reps) + "</b> (1RM estimé " + pre + esc(fmtN(Math.round(e1rm(best.kg, best.reps, add) - add))) + " kg)</p>" : "") +
    (rows.length ? "<ul>" + rows.slice(0, 12).map(r => "<li>" + esc(fmtD(r.date)) + " · " + esc(r.name) + " : " + r.sets.map(st => pre + esc(fmtN(Number(st.kg) || 0)) + " × " + esc(st.reps)).join(" · ") + "</li>").join("") + "</ul>" : '<p class="empty">Pas encore d\'historique pour cet exercice.' + (ex.ref ? " Repère : " + esc(ex.ref) + "." : "") + "</p>") +
    '<div class="row"><button type="button" class="btn" data-close="1">Fermer</button></div>';
  $("#sheet").hidden = false;
}

/* ---------- événements ---------- */
document.addEventListener("click", ev => {
  const t = ev.target.closest("button, a");
  if (!t) { if (ev.target.id === "sheet") $("#sheet").hidden = true; return; }
  const ds = t.dataset;
  if (t.classList.contains("tab")) { view = ds.v; LS.set("view", view); render(); return; }
  if (ds.k && SESS[ds.k]) { cur = ds.k; wOpen = null; if (view !== "seance") { view = "seance"; LS.set("view", view); } render(); window.scrollTo(0, 0); return; }
  if (ds.ok) {
    const d = draft(), v = d.v[ds.ok] || (d.v[ds.ok] = {}); v.ok = !v.ok;
    if (v.ok) for (const f of ["kg", "rp"]) { const inp = $("#" + f + "-" + ds.ok); if (inp && !inp.value && inp.placeholder) { inp.value = inp.placeholder; v[f] = inp.placeholder; } }
    saveDrafts();
    t.classList.toggle("on", v.ok); t.setAttribute("aria-pressed", String(v.ok));
    if (v.ok) {
      const i = Number(ds.ok.split("-")[0]), it = SESS[cur].items[i];
      if (it.ss && /1$/.test(it.ss)) toast("Enchaîne avec " + it.ss.replace(/1$/, "2") + ".");
      else startTimer(restSec(rx(it).rest || it.rest), EX[it.e].n);
    }
    return;
  }
  if (ds.wt) { saveWT(ds.wt); return; }
  if (ds.wdone) { const d = draft(); d.w = !d.w; wOpen = null; saveDrafts(); render(); return; }
  if (ds.go) { const el = document.getElementById(ds.go); if (el) el.scrollIntoView({ block: "start" }); return; }
  if (ds.done != null) { const d = draft(), i = ds.done; d.done[i] = !d.done[i]; if (!d.done[i]) delete d.done[i]; saveDrafts(); t.classList.toggle("on", !!d.done[i]); t.textContent = d.done[i] ? "Fait ✓" : "Marquer fait"; t.setAttribute("aria-pressed", String(!!d.done[i])); return; }
  if (ds.add != null) { const d = draft(); d.x[ds.add] = (d.x[ds.add] || 0) + 1; saveDrafts(); render(); return; }
  if (ds.hist) { showHist(ds.hist); return; }
  if (ds.close) { $("#sheet").hidden = true; return; }
  if (ds.copy) {
    if (ds.copy === "all") copyText(notesText(cfg.premierMatch), "Programme complet");
    else if (ds.copy === "csv") copyText(csvText(), "Historique (CSV)");
    else copyText(sessionText(ds.copy), SESS[ds.copy].name);
    return;
  }
  if (ds.del) { delAsk = ds.del; render(); return; }
  if (ds.delno) { delAsk = null; render(); return; }
  if (ds.delok) { delSeance(ds.delok); return; }
  if (t.id === "save") { saveSeance(); return; }
  if (t.id === "clear") { delete drafts[cur]; LS.set("drafts3", drafts); render(); toast("Brouillon effacé."); return; }
  if (t.id === "sync") { syncLocal(); return; }
  if (t.id === "bk-out") { backupOut(); return; }
  if (t.id === "bk-in") { $("#bk-file").click(); return; }
  if (t.id === "tplus") { tEnd += 30000; tTot += 30; beepAt((tEnd - Date.now()) / 1000); if (!tInt) { tInt = setInterval(tick, 250); } tick(); return; }
  if (t.id === "tstop") { clearInterval(tInt); tInt = null; if (osc) { try { osc.stop(); } catch (e) {} osc = null; } $("#timer").hidden = true; return; }
});
document.addEventListener("input", ev => {
  const t = ev.target, ds = t.dataset;
  if (ds.f && ds.k) { const d = draft(), v = d.v[ds.k] || (d.v[ds.k] = {}); v[ds.f] = t.value; saveDrafts(); return; }
  if (ds.note != null) { draft().n[ds.note] = t.value; saveDrafts(); return; }
  if (ds.g) { const d = draft(); d[ds.g] = t.value; if (ds.g === "date") d.dset = true; saveDrafts(); return; }
});
document.addEventListener("toggle", ev => { if (ev.target.id === "warm") wOpen = ev.target.open; }, true);
document.addEventListener("change", ev => { if (ev.target.id === "f-pm") savePM(ev.target.value); if (ev.target.id === "bk-file" && ev.target.files && ev.target.files[0]) { backupIn(ev.target.files[0]); ev.target.value = ""; } });
document.addEventListener("submit", ev => { if (ev.target.id === "fs") saveSuivi(ev); });
document.addEventListener("focusout", () => { setTimeout(() => { if (pending) render(); }, 50); });
document.addEventListener("visibilitychange", () => {
  if (document.hidden) return;
  const t = isoD(new Date());
  if (t !== day) { day = t; recompute(); render(); }
});

/* ---------- démarrage ---------- */
function connect() {
  const cl = window.claude;
  if (!cl || typeof cl.use !== "function") { store = "local"; render(); return; }
  cl.use("db").then(d => {
    if (!d) { store = "local"; render(); return; }
    db = d; store = "db"; render();
    let got = false;
    const timer = setTimeout(() => { if (!got) { loadNote = "La sauvegarde ne répond pas encore : tes séances s'afficheront dès qu'elle répond."; render(); } }, 10000);
    db.collection("seances").orderBy("ts", "desc").limit(500).onSnapshot(snap => {
      seances = snap.docs.map(x => Object.assign({ id: x.id }, x.data()));
      if (!snap.metadata.fromCache) { got = true; ready = true; clearTimeout(timer); loadNote = ""; }
      render();
    }, err => { clearTimeout(timer); ready = true; loadNote = "Sauvegarde indisponible pour le moment (" + (err && err.code ? err.code : "erreur") + ")."; render(); });
    db.collection("suivi").orderBy("date", "desc").limit(300).onSnapshot(snap => { suivi = snap.docs.map(x => Object.assign({ id: x.id }, x.data())); render(); }, () => {});
    db.doc("reglages/config").onSnapshot(snap => {
      if (!snap.exists) return;
      const v = snap.data() || {}, before = JSON.stringify(cfg);
      if (typeof v.premierMatch === "string" && /^\d{4}-\d{2}-\d{2}$/.test(v.premierMatch)) cfg.premierMatch = v.premierMatch;
      if (v.weeks && typeof v.weeks === "object") cfg.weeks = Object.assign({}, cfg.weeks, v.weeks);
      if (JSON.stringify(cfg) !== before) { LS.set("cfg", cfg); recompute(); render(); }
    }, () => {});
  }).catch(() => { store = "local"; render(); });
}
render();
connect();
}
