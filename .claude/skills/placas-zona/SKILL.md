---
name: placas-zona
description: Arma las 3 placas para celular (9:16) de una zona del programa Cordobeses en Alerta (Norte, Este, Sur o Centro/Oeste) para un período, con el mensaje de WhatsApp que las explica. Placa 1, hechos ingresados: promedio semanal, medio de ingreso y top 10 de barrios. Placa 2, resultados: positivos, aprehendidos mayores y menores, motos, vehículos y armas/réplicas secuestradas, top 10 de tipificaciones. Placa 3, mapa de calor. Usar cuando pidan cuántos hechos ingresan por semana en una zona, el promedio de los últimos 14 o 15 días, ranking de barrios o tipificaciones de una zona, un mapa de calor de una zona, o "las placas de la zona X", aunque no se nombre esta skill.
---

# Placas de zona (D.M.C.A)

Primera vez: Zona Norte, del 19/11 al 02/12/2026. El jefe pidió el promedio por semana, y la usuaria eligió los
**últimos 14 días** (dos semanas completas) en lugar de 15. Las placas se aprobaron con el diseño que genera el script.

## Flujo

1. **Período.** Si dicen "los últimos 14 días hasta el miércoles X", el período va de X−13 a X, los dos días
   inclusive. Así quedan 2 semanas completas de jueves a miércoles. Si dan un año que no cierra con el
   calendario (ej. "2/12/2025" un miércoles de 2026), usá el que cierra y avisalo en una línea.
2. **CSV.** Pedí la "Tabla de Incidentes" del SAE bajada para ese período exacto: desde DD/MM 00:00 hasta
   DD/MM 23:59. Las tablas diarias o parciales no sirven. El script toma la más nueva de Descargas y avisa
   si falta algún día o si alguno viene incompleto.
3. **Generar.** Desde `C:\Users\bacic\Desktop\Proyectos\Estadisticas Ojos en Alerta\scripts\`:
   ```
   python placas_zona.py NORTE 2026-11-19 2026-12-02
   ```
   Las zonas son NORTE, ESTE, SUR y CENTRO/OESTE, de `catalogo/zonas_mensaje.json`. Para otra tabla, usá
   `--tabla "ruta.csv"`. Necesita internet (para el mapa) y Chrome o Edge.
4. **Revisar secuestros.** Abrí `Archivos para editar\revision.txt`. La columna "vehículos secuestrados" del
   SAE no distingue motos de autos, así que el script los clasifica leyendo el relato (moto / auto / bici).
   - Controlá cada caso.
   - Si alguno está mal, volvé a correr el script con `--motos`, `--autos`, `--bicis` o `--no-contar` y la
     lista de Suceso ID separada por comas.
   - Las bicicletas no van en la placa: mencionalas en el chat.
   - Si un vehículo es un **recupero** (robado y encontrado), avisá que cuenta como vehículo secuestrado.
     En Norte se contó así: 3 vehículos, uno de ellos una camioneta recuperada.
   - Armas o réplicas: la placa cuenta las columnas de armas secuestradas. El txt también lista los relatos
     que nombran armas, para ver si alguna réplica quedó sin cargar.
5. **Mirar las 3 PNG antes de entregar.** Controlá textos que no entren y tablas que se pasen. En el mapa,
   tiene que verse dónde se concentran los hechos. Si toda la zona queda roja, bajá `heatmap-intensity` en
   `plantillas/placa_zona_mapa.js`. En Norte se bajó así para que se distinguieran los focos.
6. **Entregar.** Mandá las 3 PNG con SendUserFile. Después escribí el **mensaje de WhatsApp** con el modelo
   de abajo, usando los números que imprime el script. Los focos del mapa salen de mirar la placa 3.

## Qué sale

La carpeta es `Desktop\Direccion Monitoreo Cordobeses en Alerta\Hechos Zona <Zona> DD-MM al DD-MM-AAAA\`:
- `placa 1 - ingresos.png`, `placa 2 - resultados.png` y `placa 3 - mapa de calor.png`, de 1440×2560 cada una.
- `Archivos para editar\`: los 3 HTML, `img\` con el logo y `revision.txt`. Se separan para que a la vista
  queden solo las placas: así lo ordenó la usuaria.

## Criterios usados (no cambiarlos sin preguntar)

- **Zona de cada hecho:** el mismo criterio que los mensajes de WhatsApp (`mensaje_whatsapp.zona_de`).
  - Si la Comuna viene vacía, el distrito sale del barrio o de la coordenada.
  - Los fuera de cuadrante no entran. El script dice cuántos hubo en toda la ciudad: mencionalo en una línea.
- **Barrios:** nombre oficial del catálogo. El DJP 24 se escribe "24 bis".
- **Promedio semanal:** total / días × 7. Con 14 días es el total / 2.
- **Semanas:** bloques de 7 días desde la fecha de inicio. Si sobran días, el último bloque queda más corto.
- **Medios de ingreso:** WhatsApp, 911, Radio y Videovigilancia. Si aparece otro medio, el script avisa.
- **Formato:** el de las placas del jefe (ver la memoria `placas-formato-jefe`).
  - Fondo #0a1219, el mismo del logo, para que no se vea un recuadro.
  - Logo centrado arriba, título en 2 líneas y "Periodo : …".
  - 2 KPIs y tablas sin barras.
  - Marca de agua D.M.C.A.
  - Números en formato es-AR.

## Modelo del mensaje de WhatsApp (el aprobado para Norte)

```
*ZONA NORTE – Hechos ingresados*
*Periodo:* 19/11/2026 al 02/12/2026 (últimos 14 días)
UT 15 · UT 14 · UT 23 · UT 24 bis

*📊 Placa 1 – Hechos ingresados*
• Ingresaron *1.029 hechos*, con un promedio de *514,5 por semana*.
  – Semana 19/11 al 25/11: 488
  – Semana 26/11 al 02/12: 541
• Medio de ingreso: WhatsApp 702 · 911: 266 · Radio 57 · Videovigilancia 4.
• Barrios con más hechos: *Cerro de las Rosas (90)*, *Argüello (88)* y *Villa Cabrera (83)*, seguidos por Villa Belgrano (57) y Villa Rivera Indarte (49).

*🚔 Placa 2 – Resultados*
• *36 hechos positivos*
• *15 aprehendidos* (10 mayores y 5 menores)
• *8 motocicletas* y *3 vehículos* secuestrados
• Sin armas ni réplicas secuestradas
• Tipificaciones más frecuentes: Solicitud de presencia policial (213), Ruidos molestos (162) y Alteración del orden público (91).

*🗺️ Placa 3 – Mapa de calor*
Muestra dónde se concentran los hechos. Los puntos más calientes están en el eje *Cerro de las Rosas – Cerro Chico* (sobre Av. Rafael Núñez), *Villa Cabrera* y *Altos de San Martín*; hacia el oeste se destacan *Quintas de Argüello* y *Argüello*.
```

Ofrecé guardarlo como `Mensaje WhatsApp.txt` en la carpeta. Si lo piden más corto, dejá solo los números
principales en 4 o 5 líneas.

## Archivos

Todos están en `Estadisticas Ojos en Alerta`:
- `scripts\placas_zona.py`: datos, HTML y capturas.
- `scripts\captura_placa.js`: captura con puppeteer-core, que ya está en `scripts\node_modules`.
- `plantillas\placa_zona.css`, `plantillas\placa_zona_mapa.js` y `plantillas\logo_ojo_oscuro.png`.
- El estilo oscuro del mapa se toma de `generar_informe.py`.
