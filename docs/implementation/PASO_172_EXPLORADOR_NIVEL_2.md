# Paso 172 · Explorador nivel 2

Fecha: 17/12/2026. Estado: implementación preparada, pendiente de aceptación local.

## Base y fuente

ZIP del paso 170 aportado por el usuario, con el incremental 171 superpuesto. Base publicada en `main`: `e902f8044f71dea1be5fcd8e733bb43b261b960d`; se contrastaron los hashes de los 11 archivos existentes modificados con el árbol de este commit. No se realizaron operaciones remotas de escritura.

Fuente normativa: [System Reference Document 5.2.1](https://media.dndbeyond.com/compendium-images/srd/5.2/SRD_CC_v5.2.1.pdf), pp. 58–59 (progresión y rasgos), 21–22 (idiomas) y 87–88 (dotes de estilo). Catálogo SRD bajo CC BY 4.0, según NOTICE del proyecto. Los textos de interfaz son resúmenes propios de las reglas.

## Alcance reglamentario

- Explorador hábil: una Pericia en habilidad con competencia, dos idiomas adicionales de las tablas estándar o rara. No se aplica Pericia a ataques ni salvaciones. Percepción pasiva se actualiza con el bonificador derivado.
- Estilo de combate: Tiro con arco (+2 al ataque de arma a distancia, no daño), Defensa (+1 CA con armadura, no por escudo solo), Combate con arma a dos manos (reutiliza `effectiveGreatWeaponDice` y condiciones de empuñadura), Combate con dos armas (reutiliza `lightAttackDamageModifier` para el ataque adicional de Ligera). Solo los cuatro estilos publicados en el SRD 5.2.1.
- Guerrero druídico: alternativa excluyente, dos trucos distintos de la lista canónica de Druida (11 implementados), Sabiduría como característica mágica, sin gastar espacios ni aumentar el número de preparados ordinarios. Se conceden en el adaptador de la biblioteca común, sin duplicar fichas. Para Garrote mágico se emplea SAB si procede de Guerrero druídico, aun cuando el mismo identificador se conceda por otro origen. El cambio de un truco al subir de nivel se habilitará en la siguiente transición de nivel.
- Nivel 2: +2 competencia, tres preparados ordinarios, Marca del cazador adicional siempre preparada, dos espacios de nivel 1, dos usos gratuitos por descanso largo, dos maestrías. Cazador sigue sin estar disponible (nivel 3).
- PG de nivel 2: resultado natural 1d10 o promedio 6, más CON (mínimo 1 por nivel); bono de especie por nivel, recalculado si se modifica origen o Constitución. Los dados de golpe siguen siendo informativos; los descansos no introducen gestión automática de curación por dados.

## Arquitectura y persistencia

- `ranger.ts` calcula la hoja, valida Pericia, estilos, idiomas y elecciones históricas. `ranger-styles.ts` reutiliza el catálogo marcial y el catálogo de conjuros del Druida; `ranger-languages.ts` valida pares sin duplicados. `ranger-level-two.ts` prepara ascenso, retroceso y previsualización, sin mutar el guardado original.
- Se mantiene esquema 10. Los nuevos campos `standardLanguages`, `extraLanguages`, `expertiseSkill`, `fightingStyle`, `druidicCantripIds`, `levelHitPointRolls` y `level1PreparedIds` se validan por nivel; los guardados 171 no requieren migración. Los idiomas de origen ausentes en guardados antiguos no se inventan: se muestra Común y aviso, se pueden completar en edición y se solicitan al subir a nivel 2. Los idiomas ya registrados permanecen bloqueados durante el ascenso. En personajes nuevos se proponen Élfico y Enano, editables.
- Se preservan equipo, origen, perfil, compañeros, maestrías, PG temporales, inspiración, marcas de muerte, espacios gastados y usos de Marca. Se preserva daño sufrido dentro de los límites de los nuevos PG máximos; 0 PG permanece a 0. La bajada elimina exclusivamente elecciones de nivel 2 y restaura la selección ordinaria de nivel 1 almacenada al ascender. Las elecciones de idioma de origen completadas durante el ascenso se mantienen al bajar.
- La referencia de cantidad de preparados es orientativa como en el resto del proyecto; elecciones inválidas, duplicadas o no disponibles son errores estructurales. Las condiciones de combate, concentración y duración siguen bajo control del jugador.
- `RangerLevelUpWizard` reutiliza `LevelUpDialogFrame`, `LevelUpHitPointsPicker` y `CompactSpellPicker`. `LevelDownDialog` admite Explorador; `RangerLanguagePicker` se comparte con la edición del origen. El botón de subida se deshabilita en nivel 2. No hay CSS nuevo ni dependencia añadida. La página aplica cambios únicamente tras confirmar, invalida resultados de sesión antiguos y mantiene el guardado explícito. No hay cambios Prisma.

## Pruebas ejecutadas

- Tipado estricto TypeScript de `packages/rules-engine/src/index.ts`: correcto (`tsc --noEmit --strict --skipLibCheck --target es2022 --module commonjs`).
- Tipado estricto del validador `apps/web/src/lib/characters-api.ts`: correcto con una declaración ambiental local de `process.env`, sin modificar el proyecto.
- Transpilación sintáctica TypeScript/TSX de los 15 archivos de código y pruebas nuevos/modificados: sin diagnósticos de error.
- Regresión: 177 archivos de pruebas, 1970 casos ejecutados, 0 fallos mediante adaptador local de las aserciones de Vitest; incluye 17 casos nuevos y 14 casos del paso 171. El adaptador ejecuta las funciones reales con el código transpilado, pero no sustituye al ejecutor original ni verifica su aislamiento.
- `git diff --check`: correcto. Se verifican rutas y contenido del ZIP incremental.

Limitaciones: Node local 22 y TypeScript global; no se dispone de las dependencias reales del monorepo. `npm view` falló con `EAI_AGAIN`, por lo que no se ha ejecutado Vitest original, ESLint, build de Next.js, navegador ni PostgreSQL. Las comprobaciones visuales y la aceptación del usuario siguen pendientes.

## Aceptación local

1. Copiar manualmente los archivos completos del ZIP en sus rutas relativas. Revisar cambios propios antes de sustituir. No se incluye aplicador.
2. Desde la raíz: `pnpm lint`, `pnpm test`, `pnpm build`, `pnpm dev`.
3. Cargar una ficha de nivel 1 anterior sin idiomas registrados, abrir asistente, cancelar y confirmar que no cambia nada; subir con promedio o tirada y elegir idiomas. Verificar PG y recursos gastados.
4. Verificar Pericia y Percepción pasiva; elegir cada estilo en fichas de prueba, probar arco y armas de melee, armadura y escudo, ataque adicional Ligera y empuñadura a dos manos. Probar Guerrero druídico, biblioteca, tiradas con SAB y Garrote mágico.
5. Guardar y recargar nivel 2; confirmar que no hay acceso anticipado al nivel 3. Bajar y revisar pérdida de rasgos, recuperación de preparados anteriores, conservación de equipo y recursos; guardar y cargar de nuevo. Probar regresión de una clase previa.
6. Commit y push explícitos únicamente de los archivos del ZIP.

Siguiente paso: nivel 3, subclase Cazador, cuatro conjuros ordinarios preparados y tres espacios de nivel 1; permitir sustituir un truco de Guerrero druídico al ganar el nivel, según corresponda.
