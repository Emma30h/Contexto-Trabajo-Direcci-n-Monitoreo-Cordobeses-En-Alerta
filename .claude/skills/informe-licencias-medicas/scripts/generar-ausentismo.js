// Informe de ausentismo (todas las causas, sin licencia ordinaria) con gráficos, en dos modelos: oscuro y claro.
// Uso (desde la carpeta del proyecto Perfiles, que tiene node_modules y .env.local):
//   node --env-file=.env.local "<skill>/scripts/generar-ausentismo.js" --desde 2026-11-19 --hasta 2026-12-09
// Opcionales: --tema oscuro|claro|ambos (por defecto ambos) · --salida "<carpeta>" · --sin-pdf
const path = require("path"), fs = require("fs"), { execFileSync } = require("child_process");

const arg = (n, d) => { const i = process.argv.indexOf("--" + n); return i > 0 ? process.argv[i + 1] : d; };
const DESDE = arg("desde"), HASTA = arg("hasta"), TEMA = arg("tema", "ambos");
if (!/^\d{4}-\d{2}-\d{2}$/.test(DESDE || "") || !/^\d{4}-\d{2}-\d{2}$/.test(HASTA || "")) {
  console.error("Faltan --desde y --hasta en formato AAAA-MM-DD"); process.exit(1);
}
const SKILL = path.resolve(__dirname, "..");
const CHROME = "C:/Program Files/Google/Chrome/Application/chrome.exe";

const D = (s) => Date.parse(s + "T00:00:00Z"), INI = D(DESDE), FIN = D(HASTA), DIA = 864e5;
const iso = (d) => d.toISOString().slice(0, 10);
const f = (t) => new Date(t).toISOString().slice(0, 10).split("-").reverse().join("/");
const fc = (t) => f(t).slice(0, 5);
const pad = (n) => String(n).padStart(2, "0");
const hoy = new Date(), HOY = D(new Date(hoy.getTime() - hoy.getTimezoneOffset() * 6e4).toISOString().slice(0, 10));
const hoyLargo = hoy.toLocaleDateString("es-AR", { day: "numeric", month: "long", year: "numeric" });
const tramo = `${fc(INI).replace("/", "-")} al ${f(FIN).replace(/\//g, "-")}`;
const SALIDA = arg("salida", `C:/Users/bacic/Desktop/Direccion Monitoreo Cordobeses en Alerta/Ausentismo - ${tramo}`);

// Lo cargado en el sistema, con ortografía corregida (no se cambia el contenido).
const CORRECCIONES = [[/Infecion/i, "Infección"], [/Vomitos/i, "Vómitos"], [/internacion/i, "internación"], [/Extraccion/i, "Extracción"]];
// Nombres de profesionales mal tipeados en alguna carga (confirmados contra la carga hermana).
const CORRECCIONES_DR = []; // pares [/mal escrito/, "bien escrito"]; no subir nombres reales al repo
const limpiarDx = (m) => {
  let s = (m || "").split("|")[0].replace(/^\s*diag\w*\s*:\s*/i, "").trim();
  for (const [a, b] of CORRECCIONES) s = s.replace(a, b);
  s = s.replace(/\s*-\s*(embarazo[^|]*)$/i, " ($1)");
  return s.charAt(0).toUpperCase() + s.slice(1);
};
const limpiarDr = (m, o) => {
  const s = ((m || "").split("|")[1] || o || "").trim().replace(/[,\s]+$/, "").replace(/\s+/g, " ");
  let r = s.replace(/^(Dra?) (?=[A-Z])/, "$1. ").replace(/\bMP\b/, "M.P.");
  for (const [a, b] of CORRECCIONES_DR) r = r.replace(a, b);
  return r;
};
const titulo = (s) => s.toLowerCase().replace(/(^|\s)(\p{L})/gu, (m, a, b) => a + b.toUpperCase());
const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;");

const TEMAS = {
  oscuro: {
    archivo: "", logo: "logo_ojo_oscuro.png",
    root: "--bg:#0a1219; --panel:#101c26; --panel-2:#152330; --line:#22343f; --fg:#e8eef2; --muted:#93a6b4; --faint:#5f7484; --brand:#42ade8; --signal:#e2a23b; --row-2:#0d1720; --texto:#c9d5dd; --celda:#d5dee4; --wm:#ffffff; --wm-o:.022; --franja:rgba(66,173,232,.15); --cm-b:rgba(66,173,232,.5); --cm-f:rgba(66,173,232,.1); --lm-b:rgba(226,162,59,.55); --lm-f:rgba(226,162,59,.1); --s1:#3987e5; --s2:#d95926; --s3:#199e70; --s4:#c98500; --s5:#d55181; --s6:#9085e9; --s0:#7b8a97;",
  },
  claro: {
    archivo: " (claro)", logo: "logo.png",
    root: "--bg:#ffffff; --panel:#f5f8fb; --panel-2:#eaf2f8; --line:#d6e0e8; --fg:#0f1a24; --muted:#4f6070; --faint:#7a8a98; --brand:#1479b8; --signal:#b86f0a; --row-2:#ffffff; --texto:#2c3b49; --celda:#1f2d3a; --wm:#163452; --wm-o:.035; --franja:rgba(20,121,184,.12); --cm-b:rgba(20,121,184,.45); --cm-f:rgba(20,121,184,.08); --lm-b:rgba(184,111,10,.5); --lm-f:rgba(184,111,10,.08); --s1:#2a78d6; --s2:#eb6834; --s3:#1baf7a; --s4:#eda100; --s5:#e87ba4; --s6:#4a3aa7; --s0:#8a97a3;",
  },
};

const CSS = `
  @import url('https://fonts.googleapis.com/css2?family=Barlow:wght@400;500;600;700&family=Barlow+Condensed:wght@500;600;700&family=JetBrains+Mono:wght@400;500;600&display=swap');
  @page { size: A4; margin: 0; }
  :root { --h:"Barlow Condensed",system-ui,sans-serif; --b:"Barlow",system-ui,sans-serif; --m:"JetBrains Mono",Consolas,monospace; }
  * { box-sizing:border-box; -webkit-print-color-adjust:exact; print-color-adjust:exact; }
  html,body { margin:0; background:var(--bg); }
  body { font-family:var(--b); color:var(--fg); }
  .page { position:relative; width:210mm; height:297mm; padding:13mm 14mm 16mm; overflow:hidden; background:var(--bg); page-break-after:always; display:flex; flex-direction:column; }
  .page:last-child { page-break-after:auto; }
  .page:before { content:""; position:absolute; left:0; top:0; bottom:0; width:5px; background:linear-gradient(180deg,var(--brand),var(--franja)); }
  .wm { position:absolute; inset:0; display:flex; align-items:center; justify-content:center; font-family:var(--h); font-weight:700; font-size:150px; letter-spacing:14px; color:var(--wm); opacity:var(--wm-o); transform:rotate(-55deg); pointer-events:none; }
  .cab { display:flex; align-items:center; gap:14px; padding-bottom:12px; border-bottom:1px solid var(--line); }
  .cab img { width:46px; }
  .cab .inst { font-family:var(--m); font-size:8.6px; letter-spacing:.14em; text-transform:uppercase; color:var(--muted); line-height:1.6; }
  .cab .inst b { color:var(--fg); font-weight:500; }
  .cab .doc { margin-left:auto; text-align:right; font-family:var(--m); font-size:8.6px; letter-spacing:.1em; color:var(--faint); line-height:1.6; text-transform:uppercase; }
  .cab .doc b { color:var(--brand); font-weight:500; }
  .rot { font-family:var(--m); font-size:9.5px; letter-spacing:.2em; text-transform:uppercase; color:var(--brand); margin:20px 0 4px; }
  h1 { font-family:var(--h); font-weight:600; font-size:46px; line-height:.98; letter-spacing:.01em; margin:0; text-transform:uppercase; }
  h1 span { color:var(--brand); }
  .periodo { display:inline-block; margin-top:10px; font-family:var(--m); font-size:10.5px; color:var(--fg); background:var(--panel-2); border:1px solid var(--line); border-radius:4px; padding:4px 10px; }
  .periodo b { color:var(--brand); font-weight:500; }
  .meta { display:grid; grid-template-columns:1fr 2.4fr; margin:16px 0 12px; border:1px solid var(--line); border-radius:6px; overflow:hidden; }
  .meta div { padding:9px 12px; background:var(--panel); font-size:11.5px; line-height:1.45; }
  .meta div + div { border-left:1px solid var(--line); }
  .meta .k { display:block; font-family:var(--m); font-size:8.2px; letter-spacing:.14em; text-transform:uppercase; color:var(--faint); margin-bottom:2px; }
  p { font-size:11.4px; line-height:1.6; color:var(--texto); margin:0 0 12px; text-align:justify; }
  p strong { color:var(--fg); font-weight:600; }
  h2 { display:flex; align-items:baseline; gap:10px; font-family:var(--h); font-weight:600; font-size:19px; text-transform:uppercase; letter-spacing:.04em; margin:6px 0 9px; }
  h2 .n { font-family:var(--m); font-size:10px; color:var(--brand); letter-spacing:.1em; font-weight:500; }
  h2:after { content:""; flex:1; height:1px; background:var(--line); align-self:center; }
  .kpis { display:grid; grid-template-columns:repeat(4,1fr); gap:8px; margin-bottom:14px; }
  .kpi { position:relative; background:var(--panel); border:1px solid var(--line); border-radius:6px; padding:11px 12px 10px; }
  .kpi:before { content:""; position:absolute; left:12px; right:12px; top:0; height:2px; background:var(--brand); }
  .kpi.alt:before { background:var(--signal); }
  .kpi .n { font-family:var(--h); font-weight:600; font-size:40px; line-height:1; color:var(--fg); }
  .kpi.dest .n { color:var(--brand); }
  .kpi .l { font-family:var(--m); font-size:8.2px; letter-spacing:.1em; text-transform:uppercase; color:var(--muted); margin-top:5px; line-height:1.45; }
  .tabla { border:1px solid var(--line); border-radius:6px; overflow:hidden; margin-bottom:8px; }
  table { width:100%; border-collapse:collapse; }
  th { font-family:var(--m); font-weight:500; font-size:7.9px; letter-spacing:.12em; text-transform:uppercase; color:var(--brand); text-align:left; padding:8px 8px 7px; background:var(--panel-2); border-bottom:1px solid var(--brand); }
  td { font-size:10.2px; padding:6px 8px; border-bottom:1px solid var(--line); vertical-align:top; line-height:1.35; color:var(--celda); }
  tbody tr:nth-child(odd) td { background:var(--panel); }
  tbody tr:nth-child(even) td { background:var(--row-2); }
  tbody tr:last-child td { border-bottom:0; }
  td b { color:var(--fg); font-weight:600; }
  .c { text-align:center; } .nw { white-space:nowrap; }
  .mono { font-family:var(--m); font-size:9.4px; }
  td.hl { color:var(--brand); font-weight:700; }
  tr.suma td { background:var(--panel-2) !important; font-family:var(--h); font-weight:600; font-size:13px; text-transform:uppercase; letter-spacing:.05em; color:var(--fg); border-top:1px solid var(--brand); }
  tr.suma td.hl { color:var(--brand); }
  .tag { display:inline-block; font-family:var(--m); font-size:7.6px; letter-spacing:.08em; text-transform:uppercase; padding:2px 6px; border-radius:3px; white-space:nowrap; border:1px solid; }
  .tag.cm { color:var(--brand); border-color:var(--cm-b); background:var(--cm-f); }
  .tag.lm { color:var(--signal); border-color:var(--lm-b); background:var(--lm-f); }
  .dr { display:block; font-family:var(--m); font-size:8.4px; color:var(--faint); margin-top:2px; }
  .nota { font-family:var(--m); font-size:8.4px; line-height:1.6; color:var(--faint); margin-top:4px; }
  .nota b { color:var(--muted); font-weight:500; }
  .pie { position:absolute; left:14mm; right:14mm; bottom:7mm; display:flex; justify-content:space-between; font-family:var(--m); font-size:7.8px; color:var(--faint); letter-spacing:.12em; text-transform:uppercase; border-top:1px solid var(--line); padding-top:5px; }
  .pie .res { color:var(--signal); }
  .caja { background:var(--panel); border:1px solid var(--line); border-radius:6px; padding:10px 14px; margin-bottom:8px; }
  .hb { display:grid; grid-template-columns:var(--lab,180px) 1fr; align-items:center; column-gap:10px; }
  .hb .l { font-size:10.2px; color:var(--celda); text-align:right; line-height:1.2; padding:2px 0; }
  .hb .t { border-left:1px solid var(--faint); display:flex; align-items:center; height:100%; min-height:18px; }
  .hb .seg { height:11px; display:block; }
  .hb .seg + .seg { margin-left:2px; }
  .hb .seg.fin { border-radius:0 4px 4px 0; }
  .hb .v { font-family:var(--m); font-size:9.4px; color:var(--fg); margin-left:7px; }
  .rk { display:grid; grid-template-columns:16px 205px 30px 1fr 46px; align-items:center; column-gap:8px; border-bottom:1px solid var(--line); min-height:25px; }
  .rk:last-child { border-bottom:0; }
  .rk.h { min-height:18px; border-bottom:1px solid var(--brand); font-family:var(--m); font-size:7.9px; letter-spacing:.12em; text-transform:uppercase; color:var(--brand); }
  .rk .i { font-family:var(--m); font-size:8.6px; color:var(--faint); }
  .rk .nom { font-size:10px; color:var(--fg); font-weight:600; line-height:1.2; }
  .rk .nom small { display:block; font-weight:400; font-size:8.4px; color:var(--faint); }
  .rk .c { font-family:var(--m); font-size:9.4px; color:var(--celda); }
  .rk .d { color:var(--brand); font-weight:600; }
  .rk .hb { display:block; height:25px; }
  .rk .t { height:25px; }
  .ley { display:flex; flex-wrap:wrap; gap:4px 14px; margin-bottom:8px; font-size:9.6px; color:var(--muted); }
  .ley i { display:inline-block; width:8px; height:8px; border-radius:2px; margin-right:5px; }
  .dos { display:grid; grid-template-columns:300px 1fr; gap:10px; align-items:stretch; margin-bottom:8px; }
  .dos .caja, .dos .tabla { margin:0; }
  svg text { font-family:var(--m); }
  .det td { padding:3.5px 7px; font-size:9.6px; }
  .det .dr { font-size:7.8px; margin-top:0; }
  .det .mono { font-size:8.8px; }
  .punto { display:inline-block; width:7px; height:7px; border-radius:2px; margin-right:5px; }`;

const SALUD = ["CARPETA_MEDICA", "MEDICA"];
// [etiqueta, color] — el color acompaña a la causa en todo el informe.
const CAUSAS = {
  CARPETA_MEDICA: ["Carpeta médica", "s1"], ASISTENCIA_FAMILIAR_ENFERMO: ["Asistencia a familiar enfermo", "s2"],
  MEDICA: ["Licencia médica", "s3"], MATERNIDAD: ["Maternidad", "s4"], PATERNIDAD_ADOPCION: ["Paternidad o adopción", "s5"], ESTIMULO: ["Estímulo", "s6"],
};
const causa = (t) => CAUSAS[t] || [titulo(t.replace(/_/g, " ")), "s0"];
const TURNOS = ["A", "B", "C", "D", "E", "F"];

(async () => {
  const { PrismaClient } = require(path.join(process.cwd(), "node_modules/@prisma/client"));
  const u = new URL(process.env.DATABASE_URL);
  u.searchParams.set("schema", "gestion_personal"); // datos de Perfiles (public es de Calendario Garden)
  const p = new PrismaClient({ datasources: { db: { url: u.toString() } } });
  let l;
  try {
    l = await p.licencia.findMany({
      where: { tipo: { not: "ORDINARIA" }, estado: "APROBADA", fechaInicio: { gte: new Date(INI), lte: new Date(FIN + DIA - 1) } },
      orderBy: [{ fechaInicio: "asc" }, { fechaFin: "asc" }],
      include: { agente: { include: { rango: true } } },
    });
  } finally { await p.$disconnect(); }

  // Una fila por carga; se descarta la carga idéntica (mismo efectivo, tipo, fechas y diagnóstico).
  const vistos = new Set(), regs = [], duplicadas = [];
  for (const x of l) {
    const a = x.agente;
    const r = {
      id: x.agenteId, nom: a.apellidos.toUpperCase() + ", " + titulo(a.nombres),
      jer: a.rango?.nombre || (a.tipoPersonal === "CIVIL_BECARIO" ? "Civil Becario" : titulo(a.tipoPersonal.replace(/_/g, " "))),
      turno: a.turno || (a.estado === "EN_COMISION" && /911/.test(a.comisionDestino || "") ? "911" : "—"), tipo: x.tipo, ini: D(iso(x.fechaInicio)), fin: D(iso(x.fechaFin)),
      dx: SALUD.includes(x.tipo) ? limpiarDx(x.motivo) : "", dr: SALUD.includes(x.tipo) ? limpiarDr(x.motivo, x.observacion) : "",
    };
    const k = [r.id, r.tipo, r.ini, r.fin, r.dx.toLowerCase()].join();
    if (vistos.has(k)) duplicadas.push(`${r.nom} ${fc(r.ini)} al ${fc(r.fin)} (${r.dr})`);
    else { vistos.add(k); regs.push(r); }
  }
  // Ampliaciones superpuestas: cada día se cuenta una sola vez por efectivo.
  const per = new Map();
  for (const r of regs) {
    let q = per.get(r.id);
    if (!q) { q = { ...r, n: 0, dias: new Set(), a: r.ini, b: r.fin }; per.set(r.id, q); }
    q.n++; q.a = Math.min(q.a, r.ini); q.b = Math.max(q.b, r.fin);
    for (let t = r.ini; t <= Math.min(r.fin, FIN); t += DIA) q.dias.add(t); // solo días dentro del período
  }
  const P = [...per.values()].map((q) => ({ ...q, tot: q.dias.size })).sort((a, b) => b.tot - a.tot || a.nom.localeCompare(b.nom));
  const tot = P.reduce((s, q) => s + q.tot, 0);
  const tipos = [...new Set(regs.map((r) => r.tipo))]
    .map((t) => ({ t, n: regs.filter((r) => r.tipo === t).length }))
    .sort((a, b) => b.n - a.n || Object.keys(CAUSAS).indexOf(a.t) - Object.keys(CAUSAS).indexOf(b.t));
  const med = regs.filter((r) => SALUD.includes(r.tipo));
  const dxs = [...med.reduce((m, r) => { const k = r.dx.toLowerCase().normalize("NFD").replace(/\p{M}/gu, ""); const q = m.get(k) || { dx: r.dx || "Sin diagnóstico", n: 0 }; q.n++; return m.set(k, q); }, new Map()).values()].sort((a, b) => b.n - a.n);
  const pasaHoy = P.some((q) => q.b > HOY);
  const recortado = regs.some((r) => r.fin > FIN);
  const punto = (t) => `<span class="punto" style="background:var(--${causa(t)[1]})"></span>`;
  const barra = (segs, max, ancho = 90) => segs.map((g, i) => `<span class="seg${i === segs.length - 1 ? " fin" : ""}" style="width:${(g.n / max) * ancho}%;background:var(--${g.c})"></span>`).join("");
  const barras = (filas, lab) => { const max = Math.max(...filas.map((x) => x.n)); return `<div class="caja"><div class="hb" style="--lab:${lab}px">${filas.map((x) => `<div class="l">${esc(x.l)}</div><div class="t">${barra([x], max)}<span class="v">${x.n}</span></div>`).join("")}</div></div>`; };

  const porDia = () => {
    const dias = []; for (let t = INI; t <= FIN; t += DIA) dias.push({ t, n: regs.filter((r) => r.ini === t).length });
    const W = 680, H = 250, X0 = 22, X1 = W - 8, Y0 = 216, Y1 = 22, max = Math.max(1, ...dias.map((d) => d.n));
    const x = (i) => X0 + 8 + (i * (X1 - X0 - 16)) / Math.max(1, dias.length - 1), y = (n) => Y0 - (n / max) * (Y0 - Y1);
    const hechos = dias.filter((d) => d.t <= HOY || d.n);
    const pts = hechos.map((d, i) => `${x(i)},${y(d.n)}`).join(" ");
    let s = "";
    for (let n = 0; n <= max; n++) s += `<line x1="${X0}" x2="${X1}" y1="${y(n)}" y2="${y(n)}" stroke="var(${n ? "--line" : "--faint"})"/><text x="${X0 - 7}" y="${y(n) + 3}" font-size="8" text-anchor="end" fill="var(--faint)">${n}</text>`;
    if (hechos.length < dias.length) { const a = x(hechos.length - 1) + 8; s += `<rect x="${a}" y="${Y1}" width="${X1 - a}" height="${Y0 - Y1}" fill="var(--panel-2)"/><text x="${(a + X1) / 2}" y="${(Y0 + Y1) / 2}" font-size="8.5" text-anchor="middle" fill="var(--muted)">DÍAS AÚN NO TRANSCURRIDOS</text>`; }
    if (hechos.length) s += `<polygon points="${x(0)},${Y0} ${pts} ${x(hechos.length - 1)},${Y0}" fill="var(--brand)" fill-opacity=".14"/><polyline points="${pts}" fill="none" stroke="var(--brand)" stroke-width="2" stroke-linejoin="round"/>`;
    hechos.forEach((d, i) => { if (d.n) s += `<circle cx="${x(i)}" cy="${y(d.n)}" r="3.5" fill="var(--brand)" stroke="var(--panel)" stroke-width="1.5"/><text x="${x(i)}" y="${y(d.n) - 8}" font-size="9" text-anchor="middle" fill="var(--fg)">${d.n}</text>`; });
    dias.forEach((d, i) => (s += `<text x="${x(i)}" y="${Y0 + 14}" font-size="7.6" text-anchor="middle" fill="var(--muted)">${fc(d.t).slice(0, 2)}</text>`));
    const corte = dias.findIndex((d) => fc(d.t).slice(3) !== fc(INI).slice(3));
    const mes = (t) => new Date(t).toLocaleDateString("es-AR", { month: "long", timeZone: "UTC" }).toUpperCase();
    s += `<text x="${X0}" y="${Y0 + 28}" font-size="7.6" fill="var(--faint)">${mes(INI)}</text>` + (corte > 0 ? `<text x="${x(corte) - 4}" y="${Y0 + 28}" font-size="7.6" fill="var(--faint)">${mes(dias[corte].t)}</text>` : "");
    return `<div class="caja"><svg viewBox="0 0 ${W} ${H}" width="100%">${s}</svg></div>`;
  };

  const turnos = TURNOS.map((t) => ({ t, n: regs.filter((r) => r.turno === t).length, ef: P.filter((q) => q.turno === t).length, d: P.filter((q) => q.turno === t).reduce((a, q) => a + q.tot, 0) }));
  const otrosT = { n: regs.filter((r) => !TURNOS.includes(r.turno)).length, ef: P.filter((q) => !TURNOS.includes(q.turno)).length, d: P.filter((q) => !TURNOS.includes(q.turno)).reduce((a, q) => a + q.tot, 0) };
  const filaTurno = (nombre, cond) => { const g = P.filter((q) => cond(q.turno)); return g.length ? `<tr><td>${nombre}</td><td class="c mono">${regs.filter((r) => cond(r.turno)).length}</td><td class="c mono">${g.length}</td><td class="c mono">${g.reduce((a, q) => a + q.tot, 0)}</td></tr>` : ""; };
  const radar = () => {
    const max = Math.max(1, ...turnos.map((q) => q.n)), cx = 138, cy = 128, R = 88;
    const pt = (i, r) => { const a = ((i * 60 - 90) * Math.PI) / 180; return [cx + r * Math.cos(a), cy + r * Math.sin(a)]; };
    const poli = (r) => TURNOS.map((_, i) => pt(i, r(i)).join()).join(" ");
    let s = "";
    for (let n = 1; n <= max; n++) s += `<polygon points="${poli(() => (R * n) / max)}" fill="none" stroke="var(--line)"/>`;
    TURNOS.forEach((_, i) => { const [a, b] = pt(i, R); s += `<line x1="${cx}" y1="${cy}" x2="${a}" y2="${b}" stroke="var(--line)"/>`; });
    s += `<polygon points="${poli((i) => (R * turnos[i].n) / max)}" fill="var(--brand)" fill-opacity=".2" stroke="var(--brand)" stroke-width="2" stroke-linejoin="round"/>`;
    turnos.forEach((q, i) => { const [a, b] = pt(i, (R * q.n) / max), [c, d] = pt(i, R + 21); s += `<circle cx="${a}" cy="${b}" r="4" fill="var(--brand)" stroke="var(--panel)" stroke-width="1.5"/><text x="${c}" y="${d - 1}" font-size="12" font-weight="600" text-anchor="middle" fill="var(--muted)">${q.t}</text><text x="${c}" y="${d + 12}" font-size="11" font-weight="600" text-anchor="middle" fill="var(--brand)">${q.n}</text>`; });
    return `<svg viewBox="0 0 276 262" width="100%">${s}</svg>`;
  };

  const rank = [...P].map((q) => ({ ...q, segs: tipos.map(({ t }) => ({ c: causa(t)[1], n: regs.filter((r) => r.id === q.id && r.tipo === t).length })).filter((g) => g.n) }))
    .sort((a, b) => b.n - a.n || b.tot - a.tot || a.nom.localeCompare(b.nom));
  const maxRank = Math.max(...rank.map((q) => q.n));

  const html = (T) => {
    const cab = (sub) => `<div class="cab"><img src="img/${T.logo}" alt=""><div class="inst"><b>Policía de la Provincia de Córdoba</b><br>Dirección Monitoreo Cordobeses en Alerta</div><div class="doc">${sub}<br><b>${f(INI)} — ${f(FIN)}</b></div></div>`;
    const pie = (n) => `<div class="pie"><span>D.M.C.A · Ausentismo · <span class="res">Datos de salud · Uso reservado</span></span><span>Pág. ${pad(n)} / 03</span></div>`;
    return `<!doctype html><html lang="es"><head><meta charset="utf-8"><title>Informe de ausentismo</title><style>${CSS}\n  :root { ${T.root} }</style></head><body>
<section class="page"><div class="wm">D.M.C.A</div>
${cab("Informe de personal")}
<div class="rot">Informe · Licencias del personal</div>
<h1>Informe de <span>ausentismo</span></h1>
<div class="periodo">Periodo : <b>${f(INI)}</b> al <b>${f(FIN)}</b></div>
<div class="meta"><div><span class="k">Lugar y fecha</span>Córdoba, ${hoyLargo}</div><div><span class="k">Asunto</span>Ausentismo del personal por licencias iniciadas en el período, sin licencia ordinaria.</div></div>
<p>El presente informe se deriva de los registros del sistema de legajos de la Dirección, consultados el ${f(HOY)}. Comprende las cargas <strong>aprobadas</strong> con fecha de inicio entre el ${f(INI)} y el ${f(FIN)}, excluida la licencia ordinaria (vacaciones).${HOY < FIN ? ` Dado que el período concluye el ${f(FIN)}, las cifras pueden variar con nuevas cargas o ampliaciones.` : ""}</p>
<h2><span class="n">01</span>Síntesis</h2>
<div class="kpis">
 <div class="kpi"><div class="n">${P.length}</div><div class="l">Efectivos<br>con ausentismo</div></div>
 <div class="kpi"><div class="n">${regs.length}</div><div class="l">Licencias<br>registradas</div></div>
 <div class="kpi alt"><div class="n">${med.length}</div><div class="l">Por salud propia<br>(carpetas y lic. médicas)</div></div>
 <div class="kpi dest"><div class="n">${tot}</div><div class="l">Días de<br>ausencia</div></div>
</div>
<h2><span class="n">02</span>Causas más frecuentes</h2>
${barras(tipos.map(({ t, n }) => ({ l: causa(t)[0], n, c: causa(t)[1] })), 180)}
<h2><span class="n">03</span>Cantidad de licencias por día de inicio</h2>
${porDia()}
${pie(1)}</section>
<section class="page"><div class="wm">D.M.C.A</div>
${cab("Distribución del ausentismo")}
<h2 style="margin-top:16px"><span class="n">04</span>Licencias por turno</h2>
<div class="dos"><div class="caja">${radar()}</div>
<div class="tabla"><table style="height:100%"><thead><tr><th>Turno</th><th class="c">Licencias</th><th class="c">Efectivos</th><th class="c">Días</th></tr></thead><tbody>
${turnos.map((q) => `<tr><td><b>Turno ${q.t}</b></td><td class="c mono hl">${q.n}</td><td class="c mono">${q.ef}</td><td class="c mono">${q.d}</td></tr>`).join("")}
${filaTurno("<b>911</b>", (t) => t === "911")}${filaTurno("Sin turno rotativo", (t) => t !== "911" && !TURNOS.includes(t))}
<tr class="suma"><td>Total</td><td class="c">${regs.length}</td><td class="c">${P.length}</td><td class="c">${tot}</td></tr></tbody></table></div></div>
<div class="nota">El gráfico muestra los turnos rotativos A a F. ${P.some((q) => q.turno === "911") ? "911: personal en comisión en el 101 (911); figura solo en la tabla." : "El personal sin turno rotativo cargado figura solo en la tabla."}</div>
<h2 style="margin-top:14px"><span class="n">05</span>Personal con más licencias</h2>
<div class="ley">${tipos.map(({ t }) => `<span><i style="background:var(--${causa(t)[1]})"></i>${causa(t)[0]}</span>`).join("")}</div>
<div class="caja"><div class="rk h"><span>N°</span><span>Efectivo</span><span>Turno</span><span>Licencias</span><span>Días</span></div>
${rank.map((q, i) => `<div class="rk"><span class="i">${pad(i + 1)}</span><span class="nom">${esc(q.nom)}<small>${q.jer}</small></span><span class="c">${q.turno}</span><span class="hb"><span class="t">${barra(q.segs, maxRank, 88)}<span class="v">${q.n}</span></span></span><span class="c d">${q.tot}</span></div>`).join("")}</div>
<div class="nota"><b>Días corridos dentro del período.</b> Las superposiciones por ampliación se computan una sola vez.${recortado ? ` Los días posteriores al ${fc(FIN)} no se computan.` : ""}${pasaHoy ? ` Los días posteriores al ${fc(HOY)} corresponden a plazos ya otorgados.` : ""}</div>
${pie(2)}</section>
<section class="page"><div class="wm">D.M.C.A</div>
${cab("Nómina detallada")}
<h2 style="margin-top:16px"><span class="n">06</span>Diagnósticos médicos más frecuentes</h2>
${barras(dxs.map((q) => ({ l: q.dx, n: q.n, c: "brand" })), 300)}
<h2 style="margin-top:10px"><span class="n">07</span>Detalle de cargas</h2>
<div class="tabla det"><table><thead><tr><th class="c">N°</th><th style="width:46mm">Efectivo</th><th style="width:34mm">Causa</th><th>Desde – hasta</th><th class="c">Días</th><th>Diagnóstico · profesional</th></tr></thead><tbody>
${regs.map((r, i) => `<tr><td class="c mono">${pad(i + 1)}</td><td><b>${esc(r.nom)}</b></td><td>${punto(r.tipo)}${causa(r.tipo)[0]}</td><td class="nw mono">${fc(r.ini)} al ${fc(r.fin)}</td><td class="c mono">${Math.round((r.fin - r.ini) / DIA) + 1}</td><td>${SALUD.includes(r.tipo) ? `${esc(r.dx)}<span class="dr">${esc(r.dr) || "Profesional sin cargar"}</span>` : "—"}</td></tr>`).join("")}</tbody></table></div>
<div class="nota">Ordenado por fecha de inicio. Los días corresponden al plazo completo de cada carga. Diagnóstico y profesional solo para carpetas y licencias médicas, según lo registrado en el sistema.</div>
${pie(3)}</section></body></html>`;
  };

  fs.mkdirSync(path.join(SALIDA, "img"), { recursive: true });
  const temas = TEMA === "ambos" ? ["oscuro", "claro"] : [TEMA];
  for (const nombre of temas) {
    const T = TEMAS[nombre];
    fs.copyFileSync(path.join(SKILL, "img", T.logo), path.join(SALIDA, "img", T.logo));
    const h = path.join(SALIDA, `informe ${nombre}.html`);
    fs.writeFileSync(h, html(T));
    if (!process.argv.includes("--sin-pdf")) {
      const pdf = path.join(SALIDA, `Informe de Ausentismo ${tramo}${T.archivo}.pdf`);
      execFileSync(CHROME, ["--headless=new", "--disable-gpu", "--no-pdf-header-footer", "--virtual-time-budget=8000", `--print-to-pdf=${pdf}`, "file:///" + h.replace(/\\/g, "/")], { stdio: "ignore" });
      console.log("PDF:", pdf);
    }
  }
  console.log(JSON.stringify({ cargas: regs.length, efectivos: P.length, salud: med.length, dias: tot, causas: tipos.map((q) => causa(q.t)[0] + " " + q.n), turnos: turnos.map((q) => q.t + " " + q.n), sinTurnoRotativo: otrosT.n }));
  if (duplicadas.length) console.log("Cargas repetidas descartadas:", duplicadas.join(" · "));
  const sinTurno = P.filter((q) => q.turno === "—").map((q) => q.nom);
  if (sinTurno.length) console.log("Sin turno cargado:", sinTurno.join(" · "));
})().catch((e) => { console.error("ERROR", e.code || e.message.slice(0, 300)); process.exitCode = 1; });
