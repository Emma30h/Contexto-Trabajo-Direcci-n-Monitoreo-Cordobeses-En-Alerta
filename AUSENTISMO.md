# Informe de ausentismo

Cómo se arma el **Informe de Ausentismo** (licencias del personal) de la Dirección para un período. Es el mismo contenido del skill `informe-ausentismo-dmca` de la cuenta de Claude.

**Es un informe con datos de salud y nombres: uso reservado.** Nunca se versiona ni se publica. Acá solo está el método.

## Dónde está el informe de referencia

`Trabajos de Estadistica/Ausentismo 19-11-2026 a 9-12-2026/` en la carpeta local (Drive): el PDF y su variante "(claro)" para imprimir. Sirve de modelo de diseño.

## Origen de los datos

- Sistema de legajos de la Dirección: app **Perfiles Garden** (repo `Emma30h/Profile-DMCA`), sección Licencias y Estadísticas de ausentismo.
- La app exporta las licencias a Excel. Para otro período, partir de ese Excel (o de la base, si hay acceso).
- El turno (A a F, 911 y otros) sale del legajo de cada agente. "911" es personal en comisión en el 101 (911): aparece solo en la tabla de turnos, no en el gráfico.
- La app también tiene el botón "Imprimir informe" → "Imprimir / Generar PDF" (estadísticas de ausentismo).

## Reglas de conteo

- Se cuentan las cargas aprobadas con fecha de **inicio** dentro del período.
- Se **excluye** la licencia ordinaria (vacaciones).
- Días corridos dentro del período. Las superposiciones por ampliación se cuentan una sola vez. Los días posteriores al fin del período no se computan.
- Si el período termina después de la fecha de consulta, aclarar la fecha de consulta y que las cifras pueden variar con nuevas cargas o ampliaciones.
- "Efectivos con ausentismo" cuenta personas distintas. "Por salud propia" suma carpetas médicas y licencias médicas.
- Causas: Carpeta médica, Asistencia a familiar enfermo, Licencia médica, Maternidad, Paternidad o adopción, Fallecimiento de familiar; el resto va a "Otros".

## Estructura (3 páginas)

Encabezado: `Policía de la Provincia de Córdoba / Dirección Monitoreo Cordobeses en Alerta / Informe de personal` y el período.

1. **Pág. 1**: título, período, lugar y fecha, asunto y párrafo de fuente. `01 Síntesis` (efectivos con ausentismo, licencias registradas, por salud propia, días de ausencia). `02 Causas más frecuentes`. `03 Licencias por día de inicio` (marcar los días aún no transcurridos).
2. **Pág. 2**: `04 Licencias por turno` (radar A a F y tabla con licencias, efectivos y días; fila 911 y total). `05 Personal con más licencias` (ranking con grado, turno, cantidad y días).
3. **Pág. 3**: `06 Diagnósticos médicos más frecuentes`. `07 Detalle de cargas` por fecha de inicio (efectivo, causa, desde–hasta, días, diagnóstico y profesional con matrícula, solo para carpetas y licencias médicas).

Pie de cada página: `D.M.C.A · AUSENTISMO · DATOS DE SALUD · USO RESERVADO · PÁG. N / 3`.

## Pendiente de confirmar

- Si el PDF modelo se armó con el botón "Imprimir informe" de la app o con otra herramienta.
- Quién firma o aprueba el informe y si va con nota de elevación (ver `NOTAS.md`).
