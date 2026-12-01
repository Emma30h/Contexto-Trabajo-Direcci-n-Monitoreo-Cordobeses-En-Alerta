// Informe de licencias y carpetas médicas (Perfiles DMCA) en dos modelos: oscuro y claro.
// Uso (desde la carpeta del proyecto Perfiles, que tiene node_modules y .env.local):
//   node --env-file=.env.local "<skill>/scripts/generar.js" --desde 2026-11-19 --hasta 2026-12-09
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
const SALIDA = arg("salida", `C:/Users/bacic/Desktop/Direccion Monitoreo Cordobeses en Alerta/Licencias y Carpetas Medicas - ${tramo}`);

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
    root: "--bg:#0a1219; --panel:#101c26; --panel-2:#152330; --line:#22343f; --fg:#e8eef2; --muted:#93a6b4; --faint:#5f7484; --brand:#42ade8; --signal:#e2a23b; --row-2:#0d1720; --texto:#c9d5dd; --celda:#d5dee4; --wm:#ffffff; --wm-o:.022; --franja:rgba(66,173,232,.15); --cm-b:rgba(66,173,232,.5); --cm-f:rgba(66,173,232,.1); --lm-b:rgba(226,162,59,.55); --lm-f:rgba(226,162,59,.1);",
  },
  claro: {
    archivo: " (claro)", logo: "logo.png",
    root: "--bg:#ffffff; --panel:#f5f8fb; --panel-2:#eaf2f8; --line:#d6e0e8; --fg:#0f1a24; --muted:#4f6070; --faint:#7a8a98; --brand:#1479b8; --signal:#b86f0a; --row-2:#ffffff; --texto:#2c3b49; --celda:#1f2d3a; --wm:#163452; --wm-o:.035; --franja:rgba(20,121,184,.12); --cm-b:rgba(20,121,184,.45); --cm-f:rgba(20,121,184,.08); --lm-b:rgba(184,111,10,.5); --lm-f:rgba(184,111,10,.08);",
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
  .pie .res { color:var(--signal); }`;

(async () => {
  const { PrismaClient } = require(path.join(process.cwd(), "node_modules/@prisma/client"));
  const u = new URL(process.env.DATABASE_URL);
  u.searchParams.set("schema", "gestion_personal"); // datos de Perfiles (public es de Calendario Garden)
  const p = new PrismaClient({ datasources: { db: { url: u.toString() } } });
  let l;
  try {
    l = await p.licencia.findMany({
      where: { tipo: { in: ["CARPETA_MEDICA", "MEDICA"] }, estado: "APROBADA", fechaInicio: { gte: new Date(INI), lte: new Date(FIN + DIA - 1) } },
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
      dx: limpiarDx(x.motivo), dr: limpiarDr(x.motivo, x.observacion),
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
    for (let t = r.ini; t <= r.fin; t += DIA) q.dias.add(t);
  }
  const P = [...per.values()].map((q) => ({ ...q, tot: q.dias.size })).sort((a, b) => b.tot - a.tot || a.nom.localeCompare(b.nom));
  const tot = P.reduce((s, q) => s + q.tot, 0);
  const cm = regs.filter((r) => r.tipo === "CARPETA_MEDICA").length, lm = regs.length - cm;
  const tag = (t) => (t === "MEDICA" ? '<span class="tag lm">Licencia médica</span>' : '<span class="tag cm">Carpeta médica</span>');
  const pasaHoy = P.some((q) => q.b > HOY);

  const html = (T) => {
    const cab = (sub) => `<div class="cab"><img src="img/${T.logo}" alt=""><div class="inst"><b>Policía de la Provincia de Córdoba</b><br>Dirección Monitoreo Cordobeses en Alerta</div><div class="doc">${sub}<br><b>${f(INI)} — ${f(FIN)}</b></div></div>`;
    const pie = (n) => `<div class="pie"><span>D.M.C.A · Licencias médicas · <span class="res">Datos de salud · Uso reservado</span></span><span>Pág. ${pad(n)} / 02</span></div>`;
    return `<!doctype html><html lang="es"><head><meta charset="utf-8"><title>Informe de licencias y carpetas médicas</title><style>${CSS}\n  :root { ${T.root} }</style></head><body>
<section class="page"><div class="wm">D.M.C.A</div>
${cab("Informe de personal")}
<div class="rot">Informe · Ausentismo por salud</div>
<h1>Licencias y <span>carpetas médicas</span></h1>
<div class="periodo">Periodo : <b>${f(INI)}</b> al <b>${f(FIN)}</b></div>
<div class="meta"><div><span class="k">Lugar y fecha</span>Córdoba, ${hoyLargo}</div><div><span class="k">Asunto</span>Carpetas médicas y licencias médicas del personal iniciadas en el período.</div></div>
<p>El presente informe se deriva de los registros del sistema de legajos de la Dirección, consultados el ${f(HOY)}. Comprende las cargas <strong>aprobadas</strong> con fecha de inicio entre el ${f(INI)} y el ${f(FIN)}.${HOY < FIN ? ` Dado que el período concluye el ${f(FIN)}, las cifras pueden variar con nuevas cargas o ampliaciones.` : ""}</p>
<h2><span class="n">01</span>Síntesis</h2>
<div class="kpis">
 <div class="kpi"><div class="n">${P.length}</div><div class="l">Efectivos<br>con licencia</div></div>
 <div class="kpi"><div class="n">${cm}</div><div class="l">Carpetas<br>médicas</div></div>
 <div class="kpi alt"><div class="n">${lm}</div><div class="l">Licencias<br>médicas</div></div>
 <div class="kpi dest"><div class="n">${tot}</div><div class="l">Días de<br>ausencia</div></div>
</div>
<h2><span class="n">02</span>Resumen por efectivo</h2>
<div class="tabla"><table><thead><tr><th>Efectivo</th><th>Jerarquía</th><th class="c">Turno</th><th class="c">Cargas</th><th>Desde – hasta</th><th class="c">Días de ausencia</th></tr></thead><tbody>
${P.map((q) => `<tr><td><b>${esc(q.nom)}</b></td><td>${q.jer}</td><td class="c mono">${q.turno}</td><td class="c mono">${q.n}</td><td class="nw mono">${fc(q.a)} al ${fc(q.b)}</td><td class="c mono hl">${q.tot}</td></tr>`).join("")}
<tr class="suma"><td colspan="3">Total</td><td class="c">${regs.length}</td><td></td><td class="c hl">${tot}</td></tr></tbody></table></div>
<div class="nota"><b>Días corridos.</b> Cuando dos cargas se superponen por ampliación, cada día se computa una sola vez.${pasaHoy ? ` Los días posteriores al ${fc(HOY)} corresponden a plazos ya otorgados.` : ""}</div>
${pie(1)}</section>
<section class="page"><div class="wm">D.M.C.A</div>
${cab("Nómina detallada")}
<h2 style="margin-top:16px"><span class="n">03</span>Detalle de cargas con diagnóstico</h2>
<div class="tabla"><table><thead><tr><th class="c">N°</th><th style="width:40mm">Efectivo</th><th>Tipo</th><th>Desde – hasta</th><th class="c">Días</th><th>Diagnóstico · profesional</th></tr></thead><tbody>
${regs.map((r, i) => `<tr><td class="c mono">${pad(i + 1)}</td><td><b>${esc(r.nom)}</b></td><td>${tag(r.tipo)}</td><td class="nw mono">${fc(r.ini)} al ${fc(r.fin)}</td><td class="c mono">${Math.round((r.fin - r.ini) / DIA) + 1}</td><td>${esc(r.dx)}<span class="dr">${esc(r.dr) || "Profesional sin cargar"}</span></td></tr>`).join("")}</tbody></table></div>
<div class="nota">Ordenado por fecha de inicio. Los días de esta tabla corresponden a cada carga; por las ampliaciones, su suma puede superar los días de ausencia del resumen. Diagnósticos y profesionales según lo registrado en el sistema.</div>
${pie(2)}</section></body></html>`;
  };

  fs.mkdirSync(path.join(SALIDA, "img"), { recursive: true });
  const temas = TEMA === "ambos" ? ["oscuro", "claro"] : [TEMA];
  for (const nombre of temas) {
    const T = TEMAS[nombre];
    fs.copyFileSync(path.join(SKILL, "img", T.logo), path.join(SALIDA, "img", T.logo));
    const h = path.join(SALIDA, `informe ${nombre}.html`);
    fs.writeFileSync(h, html(T));
    if (!process.argv.includes("--sin-pdf")) {
      const pdf = path.join(SALIDA, `Informe Licencias Medicas ${tramo}${T.archivo}.pdf`);
      execFileSync(CHROME, ["--headless=new", "--disable-gpu", "--no-pdf-header-footer", "--virtual-time-budget=8000", `--print-to-pdf=${pdf}`, "file:///" + h.replace(/\\/g, "/")], { stdio: "ignore" });
      console.log("PDF:", pdf);
    }
  }
  console.log(JSON.stringify({ cargas: regs.length, efectivos: P.length, carpetas: cm, licencias: lm, dias: tot, filasPorPagina2: regs.length }));
  if (duplicadas.length) console.log("Cargas repetidas descartadas:", duplicadas.join(" · "));
  const sinTurno = P.filter((q) => q.turno === "—").map((q) => q.nom);
  if (sinTurno.length) console.log("Sin turno cargado:", sinTurno.join(" · "));
  if (regs.length > 16) console.log("AVISO: más de 16 cargas; revisar que la página 2 no se corte.");
})().catch((e) => { console.error("ERROR", e.code || e.message.slice(0, 300)); process.exitCode = 1; });
