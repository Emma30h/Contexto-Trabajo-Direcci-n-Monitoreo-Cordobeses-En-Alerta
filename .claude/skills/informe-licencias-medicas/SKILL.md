---
name: informe-licencias-medicas
description: Arma en PDF (modelos oscuro y claro) el informe de ausentismo con gráficos, o el informe solo de licencias y carpetas médicas, del personal de la Dirección Monitoreo Cordobeses en Alerta (D.M.C.A) desde la base de Perfiles DMCA. Usar cuando pidan un informe, nómina o listado de ausentismo, licencias o carpetas médicas de un período.
---

# Informes de ausentismo y licencias médicas (D.M.C.A)

## Versión oficial: informe de ausentismo con gráficos (aprobada el 01/12/2026)

La usuaria aprobó esta versión ("me encantó, bastante completo"). Ante un pedido de informe de ausentismo, **usarla por defecto**, siempre en oscuro y claro; el informe solo médico de más abajo queda para cuando lo pidan puntualmente. Usar `scripts/generar-ausentismo.js` (mismos argumentos). Guarda en `…\Ausentismo - DD-MM al DD-MM-AAAA\`, 3 páginas A4, oscuro y claro.

- Todas las causas aprobadas **sin licencia ordinaria**, iniciadas en el período (mismo filtro que "Licencias y Ausentismo > Estadísticas generales" de la app). Los días de ausencia se recortan al fin del período. Cargas idénticas descartadas (la app las cuenta, por eso puede dar una más).
- Pág. 1: síntesis, causas, licencias por día de inicio. Pág. 2: radar por turno + tabla, ranking de personal. Pág. 3: diagnósticos (carpetas + licencias médicas) y detalle; diagnóstico solo en causas médicas.
- Revisar con captura `--window-size=794,3369`.
- El diseño está ajustado a 17 cargas y 14 efectivos. Si hay más, mirar que las páginas 2 y 3 no se corten (el contenido que sobra queda oculto) y, si hace falta, partir en otra página y corregir la numeración del pie.

---

# Informe solo médico (licencias y carpetas médicas)

Formato aprobado el 30/11/2026 (período 19/11 al 09/12/2026), para mostrarle a la jefa. Siempre se entregan **los dos modelos**: oscuro y claro, con el mismo contenido.

## Cómo generarlo

Desde la carpeta del proyecto Perfiles (tiene `node_modules` y `.env.local` con la conexión a la base):

```bash
cd "C:/Users/bacic/Desktop/Proyectos/1-Perfiles DMCA/Profile-DMCA-master"
node --env-file=.env.local "C:/Users/bacic/.claude/skills/informe-licencias-medicas/scripts/generar.js" --desde AAAA-MM-DD --hasta AAAA-MM-DD
```

Opcionales: `--tema oscuro|claro|ambos` (por defecto `ambos`), `--salida "<carpeta>"`, `--sin-pdf`.

Por defecto guarda en `Desktop\Direccion Monitoreo Cordobeses en Alerta\Licencias y Carpetas Medicas - DD-MM al DD-MM-AAAA\`:
- `Informe Licencias Medicas DD-MM al DD-MM-AAAA.pdf` (oscuro)
- `Informe Licencias Medicas DD-MM al DD-MM-AAAA (claro).pdf`
- `informe oscuro.html`, `informe claro.html` e `img\` (fuentes de los PDF)

Al final, abrir los PDF en el panel (`preview_start` con la URL `file:///`) y revisar una captura de cada uno con Chrome headless (`--screenshot --window-size=794,2246 --virtual-time-budget=8000`): fuentes Barlow cargadas, nada cortado.

## Criterios acordados

- **Solo cargas que comienzan dentro del período** (fecha de inicio entre desde y hasta). Las que venían de antes no van, aunque sigan vigentes: no se quiere tener que explicarlas.
- Tipos `CARPETA_MEDICA` y `MEDICA`, estado `APROBADA`. Los datos están en el esquema `gestion_personal` (el `public` de la misma base es de Calendario Garden).
- **Con diagnósticos y profesional** (pedido de la usuaria). Al pie: "Datos de salud · Uso reservado".
- **Fechas superpuestas = ampliaciones**, no errores: cada carga es una fila, pero los días de ausencia se cuentan una sola vez por efectivo.
- Una carga **idéntica** (mismo efectivo, tipo, fechas y diagnóstico) se descarta; el script la informa en consola.
- Ortografía de diagnósticos y nombres de médicos corregida (tildes, "Dra." con punto). No cambiar el contenido. Si aparece un nuevo error de tipeo confirmado, agregarlo a `CORRECCIONES` / `CORRECCIONES_DR` en el script.
- Sin destinatario, sin "Me dirijo a Ud.", sin firma. Introducción impersonal: "El presente informe se deriva de…".

## Estructura (2 páginas A4)

1. Encabezado con logo del ojo a la izquierda, rótulo mono, título condensado "LICENCIAS Y CARPETAS MÉDICAS", "Periodo : …", recuadro Lugar y fecha / Asunto, párrafo de origen, **01 Síntesis** (4 KPIs: efectivos, carpetas, licencias médicas, días de ausencia) y **02 Resumen por efectivo** (efectivo, jerarquía, turno, cargas, desde–hasta, días de ausencia; tabla sin barras).
2. **03 Detalle de cargas con diagnóstico**: N°, efectivo, tipo (etiqueta celeste = carpeta, ámbar = licencia médica), desde–hasta, días, diagnóstico y profesional.

Estilo: el de las exposiciones DMCA (Barlow Condensed para títulos, Barlow para texto, JetBrains Mono para rótulos y fechas). Oscuro: fondo #0a1219, celeste #42ade8, ámbar #e2a23b. Claro: fondo blanco, celeste #1479b8, ámbar #b86f0a. **No** usar el estilo del informe del Citroën (banda azul de portada, Georgia): la usuaria lo descartó por repetido.

## Antes de entregar, avisar

- Efectivos sin turno cargado (el script los lista).
- Matrículas repetidas entre profesionales distintos o médicos sin matrícula.
- Si hay más de 16 cargas, la página 2 puede no alcanzar: revisar la captura y, si hace falta, partir el detalle en dos páginas.
- Personal en comisión en el 101 (911) sin turno cargado: se identifica como **"911"** en la columna Turno y en la tabla por turno (pedido de la usuaria, 01/12/2026). Aplica a los dos informes.
