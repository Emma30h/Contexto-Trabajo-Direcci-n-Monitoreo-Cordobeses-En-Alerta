# Notas policiales: formato y formalidades

Cómo armar una **nota** de la Dirección Monitoreo Cordobeses en Alerta según el Reglamento de Correspondencia Policial (RCP, Orden del Día N° 7193/2019). Se entrega en Word (.docx), con vista previa antes de dar el archivo por bueno.

Modelo ya armado: `Notas/NOTA_modelo.docx` en la carpeta local (Drive). No se versiona (el `.gitignore` excluye `.docx`).

Lo mismo está guardado como skill `nota-policial-formato` en la cuenta de Claude.

## Página y tipografía

- A4. Times New Roman, tamaño 12, negro.
- Márgenes: superior 2 cm, izquierdo 4,5 cm, derecho 1 cm, inferior 3 cm.
- Interlineado 1,5. Texto justificado.

## Encabezado

- Escudo "Policía de Córdoba – Dir. Mon. Cordobeses en Alerta" arriba a la izquierda, en el margen: 3 cm de ancho por 4,2 cm de alto, a 2 cm del borde superior.
- Fecha: `CÓRDOBA, 29 de Junio 2026.` Ciudad en mayúscula, sin "de" antes del año. Va desde el centro de la hoja hacia la derecha.
- Objeto: `OBJETO: Informar.` Debajo de la fecha, también desde el centro hacia la derecha.
- Destinatario en mayúscula y negrita: `SEÑOR DIRECTOR DE FORMACIÓN PROFESIONAL`.
- Recuadro `SIRVASE CITAR` (Nota N°, Letra, Expte. N°) en el margen izquierdo, a la altura del primer párrafo. Letra chica y negrita.

## Cuerpo

- Párrafos numerados (`1.`, `2.`). El número va en el margen izquierdo y el texto arranca a 4 cm (tabulación).
- El primer párrafo empieza con un verbo que depende de la jerarquía del destinatario respecto de quien firma, en mayúscula y negrita:
  - **ELEVO**: destinatario de jerarquía superior.
  - **TRASLADO**: igual jerarquía.
  - **REMITO**: jerarquía inferior.
  
  Seguido de `a Ud. la presente a los fines de ...`.
- Datos del personal: grado, APELLIDO en mayúscula y nombre, todo en negrita; luego `D.N.I. N.° 00.000.000` (con puntos).
- Nombres de cursos o eventos, en negrita.
- Números: en letras con inicial mayúscula y la cifra entre paréntesis: `Diez (10)`.
- Último párrafo, numerado: `A su conocimiento y demás efectos estime corresponder.-`

## Firma y sellos

- Sello de menor jerarquía a la izquierda, a 2 cm del cierre: cuadro de 1,5 cm de ancho por 3,5 cm de alto, con las filas `D.M.C.A`, `E.`, `R.`, `C.`, `A.` y las iniciales de cada responsable.
- Firma a la derecha, a 2,5 cm del cierre: jerarquía, nombre y apellido en negrita (sin subrayar). Debajo, en negrita y cursiva y letra más chica: `Dirección Monitoreo Cordobeses en Alerta`.

## Ejemplo mínimo (datos ficticios)

```
CÓRDOBA, 1 de Enero 2027.
OBJETO: Informar.

SEÑOR DIRECTOR DE FORMACIÓN PROFESIONAL

1.   ELEVO a Ud. la presente a los fines de informar que el Oficial Ayudante
     APELLIDO, Nombre, D.N.I. N.° 00.000.000, no asistió el día de la fecha al
     Curso de Promoción Jerárquica- Ciclo Lectivo 2027, debido a ...

2.   A su conocimiento y demás efectos estime corresponder.-
```

## Informe de llamado de atención al personal

Distinto de la nota formal: es un informe interno que eleva quien observa la falta. Modelo: `Notas/MODELO_Informe_llamado_de_atencion.docx` en la carpeta local (Drive), con datos reemplazados por marcadores. Contiene un caso real de personal: no se versiona y no se publican nombres, M.I. ni hechos.

Estructura:

```
CORDOBA, DD de Mes AAAA

OBJETO: INFORMAR

DIRIGIDO A: SUPERIORIDAD

1. ELEVO a Ud. la presente, a los fines de informar que el [Personal Civil / grado]
   NOMBRE APELLIDO M.I. N° 00000000, quien en el día de la fecha cumple horario
   comprendido de HH:MM a HH:MM (TURNO X) ha incurrido en [conducta, en términos
   generales]. [Si hubo directivas previas, mencionarlas.]

2. [Hecho concreto: dónde presta servicio, qué se observó, qué se le dijo al agente,
   qué respondió y la medida dispuesta, por ejemplo refuerzos de guardia.]

3. A conocimiento y estime corresponder.

                                   JERARQUÍA DE QUIEN INFORMA
                                   APELLIDO N.
```

- Sin escudo ni recuadro "SIRVASE CITAR". Letra de 12 puntos. Márgenes del modelo: izquierdo y superior 3,8 cm, derecho 1,25 cm, inferior 1,5 cm.
- Redactar el hecho en forma directa (quien lo presenció lo afirma), no en potencial ("habría hecho").
- Es un documento disciplinario: uso reservado.

## Pendiente de definir

- Cuándo usar Courier New en lugar de Times New Roman (por defecto: Times New Roman).
- Cómo se escribe una nota con más de un firmante o con copia.
- Medida exacta del recuadro `SIRVASE CITAR` y si 1,5 cm de ancho para el sello es correcto.

## Material de estudio de base

`Trabajos Ayudantía/Redeaccion Policial/MATERIAL DE ESTUDIO - Redacción Policial y Proc. Adm. 2026 TECNICOS.pdf` (Sgto. 1º Téc. Lic. Adriana Fuentes): Ley 10618 y 6658, RCP, principios de escritura policial, ELEVO/TRASLADO/REMITO, sellos, firma y rúbrica, plazos.
