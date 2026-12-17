# Paso 173 — Explorador nivel 3: Cazador

## Base y alcance

Base: paso 172, commit `45fca77528687c56817a73020a5488d21eae3947` de `main`, aceptado por el usuario. CI anterior [50129803681](https://github.com/GGazpachito/CronicasDnD/actions/runs/50129803681) satisfactoria. Se reconstruyó la base local a partir del ZIP del repositorio y las actualizaciones 171 y 172. Los once archivos preexistentes que modifica este paso se contrastaron por hash Git con el commit publicado. No se modifica GitHub ni se incluye un aplicador.

Referencia reglamentaria: SRD 5.2.1, pp. 58 y 61, [documento oficial](https://media.dndbeyond.com/compendium-images/srd/5.2/SRD_CC_v5.2.1.pdf), CC BY 4.0 según NOTICE.md. No se incorpora material ajeno al SRD. Los nombres traducidos son los empleados por esta implementación.

## Reglas y decisiones

- El nivel 3 concede Cazador. El máximo implementado pasa de 2 a 3; los niveles posteriores no son jugables todavía.
- Competencia +2, 3d10, dos maestrías, cuatro preparados ordinarios de nivel 1, tres espacios de nivel 1 y dos lanzamientos gratuitos de Marca del cazador por descanso largo. Marca sigue preparada sin ocupar una elección ordinaria; los trucos de Guerrero druídico permanecen intactos.
- Conocimiento del cazador: mientras el objetivo tenga la Marca del cazador de este personaje, el jugador conoce sus inmunidades, resistencias y vulnerabilidades. Se documenta en Rasgos. No se consulta automáticamente el Bestiario ni se presume que un enemigo concreto coincide con una ficha de criatura: el director comunica sus defensas.
- Presa del cazador es una elección exclusiva. Matador de colosos añade un d8 del tipo del arma al impactar a una criatura que ya tenga PG perdidos, como máximo una vez por turno (no solo el propio). El jugador declara las condiciones; el motor lanza un d8 o dos en crítico y ningún modificador adicional. No se añade a golpes sin armas ni a ataques de conjuro sin arma. Los efectos de conjuros como Marca del cazador siguen su mecanismo compartido. El control de Ataques se desmarca después de resolver el daño; no inventa un contador por ronda ni mantiene objetivos.
- Rompehordas permite, una vez en cada turno propio al atacar con un arma, repetir un ataque con la misma arma contra otro objetivo que esté a cinco pies o menos del original, dentro del alcance y no atacado por el personaje durante ese turno. No exige acertar el primer ataque. Se resuelve mediante el botón Atacar y el daño normal de esa arma, sin crear un ataque con modificadores de Ligera o Tajo. El jugador comprueba condiciones, incluida la frecuencia. No se genera un ataque automático.
- Presa puede cambiar al terminar descanso corto o largo: el selector de Recursos es provisional hasta que el descanso se valida y aplica. Corto no restablece PG, ranuras ni usos de Marca; largo restablece los recursos habituales y admite el cambio de maestrías. Si falla el descanso, no cambia la elección activa. La selección provisional y las tiradas no se guardan.
- Al ascender, se registra el dado natural 1–10 (promedio 6) y se conservan los gastos de espacios: por ejemplo, 0/2 pasa a 1/3, no a 3/3. Al descender, se reduce la capacidad, manteniendo el número de espacios gastados hasta el nuevo máximo (p. ej., 0/3 pasa a 0/2). No es un descanso. La fórmula mantiene el daño sufrido dentro de los límites existentes; 0 PG permanece a 0.
- El histórico `level2PreparedIds` permite restaurar los preparados ordinarios previos al bajar 3→2; el de nivel 1 sigue intacto. Se retiran solo `subclass`, `hunterPrey`, el historial del nivel 3 y su dado de golpe. Se conserva origen, inventario, compañeros, maestrías, idiomas, Pericia, estilo, PG temporales y recursos compatibles. Se mantiene la política de avisos para cantidades de preparados fuera de la referencia SRD.

## Arquitectura

`ranger-hunter.ts` contiene las opciones y tirada pura de daño; `ranger-level-three.ts` las transiciones de nivel, la vista previa y los descansos que devuelven conjuntamente entrada y estado. `ranger.ts` valida los nuevos campos solo desde nivel 3, conserva el esquema 10 y deriva la ficha. `ranger-progression.ts` habilita el nivel 3. No se modifica la base de datos ni se añaden dependencias. Los guardados 1 y 2 siguen siendo válidos sin campos de Cazador.

La página selecciona el asistente de nivel 2 o 3. `RangerHunterLevelUpWizard` usa LevelUpDialogFrame, LevelUpHitPointsPicker y CompactSpellPicker. `RangerAttackPanel` envuelve BasicWeaponAttacks y devuelve una tarjeta de daño adicional por impacto confirmado; `RangerResources` conserva los descansos compartidos. La cabecera y la galería de personajes muestran Cazador desde nivel 3. No hay CSS nuevo ni catálogo duplicado.

## Validación

- 15 pruebas nuevas de tabla, progresión, elecciones inválidas, daño, críticos, exclusiones, descansos, ida/vuelta, guardado, API, galería y recursos. Las pruebas previas de niveles 1 y 2 actualizan sus expectativas del límite implementado, conservando el rechazo de un guardado de nivel 3 incompleto.
- 1.985 casos superados en 178 archivos con el ejecutor local compatible con aserciones de Vitest y código fuente real; no es una ejecución del Vitest original.
- Tipado estricto de `packages/rules-engine/src/index.ts` y `apps/web/src/lib/characters-api.ts` con TypeScript disponible y una declaración local de `process.env` para la API; no equivale al tipado de Next.js completo.
- Pendientes `pnpm lint`, `pnpm test`, `pnpm build`, prueba visual en navegador y persistencia real PostgreSQL. El entorno no dispone de pnpm ni dependencias locales del proyecto; DNS de registry.npmjs.org no resolvió. No se afirma una validación de aplicación completa.

## Aceptación manual

Crear/cargar Explorador de nivel 2; gastar espacios y Marca; subir a 3 con ambas opciones de Presa, comprobar PG y ranuras, conjuros y subclase. Equipar arma, activar el d8 de Matador, comprobar daño normal/crítico y ausencia en golpe sin armas; comprobar que no se repite sin nueva selección. Cambiar a Rompehordas después de descanso corto, verificar ataque normal y conservar gastos; revertir tras descanso largo. Guardar y cargar desde la galería, comprobar Cazador y la elección. Descender 3→2→1 comprobando conservación de elecciones históricas, gastos y equipo. Ejecutar los comandos de comprobación y publicar los archivos del ZIP explícitamente. Paso 173 pendiente de aceptación. Siguiente paso: nivel 4 (mejora o dote, cinco preparados ordinarios).
