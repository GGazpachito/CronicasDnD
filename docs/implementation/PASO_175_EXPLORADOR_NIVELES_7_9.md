# Paso 175 — Explorador niveles 7–9 y presentación de novedades

## Base y alcance

Base publicada: `657aca23020cd843a4ec25cf422774cea499ce11` (paso 174), CI 50134971467 satisfactoria. El usuario acepta el paso 174 y solicita bloques de tres niveles, además de corregir las novedades de subida que aparecían como texto suelto. El desarrollo conserva transiciones de un solo nivel y el contrato de archivos incrementales del paso 129.

Referencia reglamentaria: SRD 5.2.1, pp. 58–61. Atribución y licencia CC BY 4.0 en `NOTICE.md` del proyecto. No se incorpora material externo al SRD.

| Nivel | Competencia | Preparados ordinarios | Espacios 1/2/3 | Marca gratuita | Novedad |
|---|---:|---:|---|---:|---|
| 6 | +3 | 6 | 4/2/0 | 3 | Base: Errante |
| 7 | +3 | 7 | 4/3/0 | 3 | Tácticas defensivas |
| 8 | +3 | 7 | 4/3/0 | 3 | Mejora o dote |
| 9 | +4 | 9 | 4/3/2 | 4 | Dos pericias adicionales |

Marca del cazador sigue siempre preparada, aparte de los preparados ordinarios. Los trucos de Guerrero druídico no consumen espacios. Se conserva el modelo flexible de preparados y sus avisos de referencia. Los espacios y lanzamientos gratuitos se registran manualmente; las tiradas siguen el nivel base del conjuro, no se automatiza el escalado por espacio superior.

## Motor de reglas y estado

- `ranger-hunter.ts`: `HUNTER_DEFENSE` y `validateHunterDefense`. Escapar de la horda impone desventaja a los ataques de oportunidad contra el personaje. Defensa contra ataques múltiples aplica desventaja a los siguientes ataques contra el personaje de la misma criatura que lo impactó, solo durante ese turno. No son resistencias ni bonificaciones a la CA o salvaciones. No se automatizan enemigos ni turnos.
- `ranger.ts`: elecciones `hunterDefense`, `level8Improvement`, `additionalExpertise` y el historial de preparados y trucos previo a niveles 7, 8 y 9. La mejora de nivel 8 se aplica tras la de nivel 4; se valida repetición de dotes/estilos y se preservan las fuentes mágicas diferenciadas. Constitución modifica todos los PG derivados. La Pericia inicial se valida contra competencias de origen y clase, las nuevas contra competencias acumuladas (incluidas las dotes de niveles anteriores). Se exigen dos distintas y diferentes de la inicial.
- `spellSlotsLevel3Remaining` es un campo opcional del esquema 10, exigido y acotado solo a partir de nivel 9. Los guardados 1–6 siguen válidos. El modelo no requiere migraciones Prisma ni nuevas dependencias.
- `ranger-level-seven-nine.ts`: subida de un nivel, historial, validación de elecciones por nivel y descenso. Al subir, la capacidad nueva se añade sin recuperar gastos anteriores. Al bajar, se mantienen los gastos compatibles con el máximo reducido, se retiran los campos no habilitados y se restauran los preparados/trucos previos. Se conserva el daño sufrido dentro de los límites de los PG, 0 PG, PG temporales, equipo, compañeros, maestrías, idioma y demás elecciones compatibles.
- `ranger-level-three.ts`: ambos descansos admiten una nueva opción de Presa y/o Tácticas defensivas; el cambio es atómico y solo ocurre si el descanso se completa correctamente. El corto no recupera espacios ni usos de Marca; el largo los recupera. No se añade contador por turno ni recurso artificial a Tácticas defensivas.

## Catálogo de conjuros

Nivel 3 (doce IDs): `conjure_animals`, `daylight`, `dispel_magic`, `meld_into_stone`, `nondetection`, `plant_growth`, `protection_from_energy`, `revivify`, `speak_with_plants`, `water_breathing`, `water_walk`, `wind_wall`. Todas las fichas ya estaban en el catálogo maestro. Se amplía la pertenencia a la lista de Explorador, sin duplicarlas, y la selección se habilita desde nivel 9.

## Interfaz

- `RangerFourSixLevelUpWizard`: sustituye los párrafos sueltos de Novedades por `level-wizard-milestones`, exactamente la lista con título y descripción por tarjeta utilizada en Paladín y otras clases. Los niveles 2 y 3 ya tenían esa estructura, se mantienen.
- `RangerSevenNineLevelUpWizard`: mismo `LevelUpDialogFrame`, mismos estilos y tres fases, tarjetas separadas para novedades y magia. Usa los selectores comunes de PG, conjuros y dotes; las Pericias y Tácticas tienen elecciones acotadas. Confirmación muestra los recursos afectados. No se toca el CSS global ni los asistentes de otras clases.
- `RangerResources`: selector de próxima Táctica separado de la Presa; el resumen distingue la opción activa. Solo confirma cambios después del descanso. Descripción reglamentaria en Rasgos, sin panel de defensa adicional.
- `RangerOriginEditor`: permite corregir las dos pericias adicionales cuando se edita el origen y mantiene el historial de trucos al cambiar el estilo inicial. La validación no permite guardado incoherente.
- `RangerSpellLibrary` y ruta `/ranger`: nuevo grupo de diamantes de nivel 3, biblioteca común habilitada, descenso y asistente hasta nivel 9. Se mantiene la estructura de pestañas y el guardado explícito.

## Pruebas y limitaciones

- 18 archivos base cotejados con hashes del árbol publicado.
- 15 pruebas nuevas de tabla, rasgos, descansos, mejoras, dotes, Pericia, catálogo, ranuras, reversibilidad, guardados y API. Se actualizaron tres pruebas históricas de límite para no esperar que niveles ya implementados estén bloqueados.
- 76 casos de Explorador y 2.015 casos totales en 180 archivos, ejecutados mediante adaptador local compatible con Vitest; cero fallos. No equivale al ejecutor original de Vitest.
- Tipado estricto del motor y validador de la API; transpilación sintáctica de los archivos TypeScript/TSX de entrega.
- Prueba de diseño aislada en Chromium del marcado de Novedades generado por los ocho asistentes (ascensos 2–9) con el CSS real, a 360, 768 y 1280 px: 24/24 sin desbordamiento horizontal, con títulos, fondos y bordes. Se inspeccionó visualmente el nivel 9 a 768 px. No es una ejecución completa de React/Next ni cubre interacciones.
- El contenedor no resuelve registry.npmjs.org y no dispone de las dependencias de Next.js/Vitest; pendientes `pnpm lint`, `pnpm test`, `pnpm build`, `pnpm dev` y persistencia real en PostgreSQL en la instalación del usuario. No se cambia GitHub directamente.

## Aceptación manual

1. Copiar solo los archivos del ZIP respetando rutas. Comprobar cambios locales propios antes de sustituir.
2. Subir de 3 a 4, de 5 a 6 y de 6 a 7/8/9: revisar tarjetas de Novedades y cancelación sin cambios.
3. Nivel 7: elegir Tácticas defensivas, cambiar opción y Presa en ambos descansos. Verificar que la opción no cambia antes de confirmar ni se añade CA/resistencia.
4. Nivel 8: probar mejora CON/SAB y dote de estilo distinta de las previas. Verificar recálculo y aviso/error de elección incompatible.
5. Nivel 9: elegir dos pericias distintas de la inicial; verificar percepción pasiva cuando corresponda y competencia +4. Preparar conjuros de nivel 3 y gastar/recuperar sus dos espacios independientemente. Verificar 4 usos máximos de Marca.
6. Guardar y cargar personajes de niveles 6–9, bajar 9→8→7→6, confirmar historial y recursos retirados, y volver a subir. Revisar también el editor de origen y Guerrero druídico.
7. Ejecutar lint, Vitest y build reales; publicar solo tras revisar `git status` y añadir los archivos concretos de la entrega.

Siguiente: paso 176, niveles 10–12 (Incansable, Presa superior del cazador y mejora o dote). Auditoría completa al terminar la clase.
