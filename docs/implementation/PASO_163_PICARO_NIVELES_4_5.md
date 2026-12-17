# Paso 163 · Pícaro niveles 4 y 5 y resumen de subida de nivel

## Base y alcance

Base: commit `fb15f0561ce707f2f6f53efc58bb48b98e54d765` (paso 162; CI 49898244000 completada con éxito). El usuario acepta el paso anterior y solicita mejorar la presentación del resumen, que antes parecía texto flotando sobre el fondo.

Referencia reglamentaria: SRD 5.2.1, pp. 62–63 (progresión, mejora, Golpe astuto y Esquiva asombrosa) y p. 94 (precio del kit de envenenador). PDF oficial: https://media.dndbeyond.com/compendium-images/srd/5.2/SRD_CC_v5.2.1.pdf. Atribución y licencia CC BY 4.0 en NOTICE.md.

## Progresión

| Nivel | Competencia | Ataque furtivo | Dados de golpe | Novedades |
|---|---:|---|---|---|
| 3 | +2 | 2d6 | 3d8 | Ladrón y Puntería firme |
| 4 | +2 | 2d6 | 4d8 | Primera mejora de característica o dote |
| 5 | +3 | 3d6 | 5d8 | Golpe astuto y Esquiva asombrosa |

Se mantienen dos maestrías y dos pericias. El catálogo compartido de dotes admite Pícaro y valida las restricciones, incluyendo no acceder a estilos de combate. La elección de nivel 4 se persiste; los bonos de Constitución se recalculan retroactivamente, las dotes que conceden habilidades o magia actualizan el origen calculado y las repeticiones incompatibles se rechazan. El contexto épico común admite el identificador de clase sin habilitar el nivel 19 del Pícaro.

## Golpe astuto y Esquiva asombrosa

El desplegable opcional se sitúa inmediatamente antes del botón independiente de daño furtivo. En nivel 5 hay un efecto como máximo. Veneno, Derribo y Retirada cuestan 1d6 cada uno. El coste se descuenta de los dados base antes de duplicar por crítico (3d6 o 6d6 sin efecto; 2d6 o 4d6 con efecto). CD = 8 + DES + competencia; Retirada muestra media velocidad redondeada hacia abajo. Veneno requiere un kit de envenenador registrado en el inventario; no requiere competencia en él. Su precio compartido queda establecido en 50 po. Se conserva el kit después de aplicar el efecto. El resultado de daño incluye el efecto y su CD o distancia; la selección vuelve a «Sin efecto» tras una tirada válida. El jugador confirma impacto, límites de turno, salvaciones de objetivos y aplicación de condiciones. No se introduce un gestor de objetivos ni turnos.

Esquiva asombrosa se describe en Rasgos y Recursos: reacción que reduce a la mitad, redondeando hacia abajo, el daño de un ataque de un atacante visible que impacte. No se automatiza la reacción ni se duplica el control de PG.

## Presentación de la subida

`LevelUpDialogFrame` añade una clase CSS específica a la fase de confirmación. Sus ocho consumidores de clase reutilizan las reglas de presentación. Se delimitan las secciones, se mejora el contraste y la jerarquía, se enmarcan las estadísticas y los grupos de rasgos, y se adaptan a pantallas estrechas. No cambia la lógica de confirmación ni los pasos de novedades o elecciones. El Pícaro añade una cuadrícula de valores antes/después, características modificadas y rasgos desbloqueados. El cambio visual es compartido; cada asistente conserva sus datos y textos.

## Persistencia y reversibilidad

Se mantiene esquema 9, sin migración ni dependencia nueva. 5→4 retira Golpe astuto y Esquiva asombrosa y restaura competencia y furtivo; 4→3 retira la mejora; 3→2 retira Ladrón. Se preserva daño sufrido, PG temporales, equipo, idiomas, maestrías, compañeros, y dados gastados compatibles. Guardados antiguos de niveles 1–3 permanecen válidos.

## Pruebas y aceptación

15 casos nuevos y 1816 anteriores (1831) superados con el ejecutor compatible con aserciones de Vitest, usando dependencias internas reales. 50 pruebas específicas del Pícaro. Comprobación estricta de tipos del motor completa, sin errores. Los casos verifican progresión, dotes, Constitución retroactiva, CD, requisitos del kit, dados normales y críticos, escalado, descenso, descansos y guardado/API. Se mantiene la limitación del entorno: no hay pnpm ni dependencias web instaladas y no se resuelve registry.npmjs.org. No se ha ejecutado Vitest original, ESLint, build Next.js ni navegador real. La apariencia visual es una implementación CSS pendiente de comprobar localmente. Ejecutar `pnpm lint`, `pnpm test`, `pnpm build` y `pnpm dev`.

Validación manual: subir 3→4→5 con dote y mejora; comprobar PG y competencia; probar resumen con varias clases, móvil y teclado; tirar daño furtivo normal y crítico con y sin efecto; añadir/quitar kit; comprobar rasgos de Esquiva; guardar, cargar y descender 5→3. Siguiente paso: niveles 6 y 7 (dos pericias adicionales, Evasión, Talento fiable, furtivo 4d6).
