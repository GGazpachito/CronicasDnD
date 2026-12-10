# Paso 116 — Druida nivel 16: cuarta mejora de característica o dote

**Fecha:** 10/12/2026. **Base:** `main`, commit `7efde35b407e5680206470d35ca6dc41cbceda74` (paso 115).

## Objetivo y fuente

Completar la transición 15↔16 sin introducir una arquitectura de dotes paralela. Referencia: [SRD 5.2.1, pp. 41 y 43](https://media.dndbeyond.com/compendium-images/srd/5.2/SRD_CC_v5.2.1.pdf), CC BY 4.0. El nivel 16 concede otra mejora de característica; conserva competencia +5, cuatro trucos de clase (cinco con Mago de la naturaleza), 18 preparados ordinarios, ranuras 4/3/3/3/2/1/1/1 (18 en total), tres cargas y ocho formas conocidas, VD máximo orientativo 1 y vuelo. Se mantiene Recuperación natural con ocho niveles combinados y exclusión de ranuras de nivel 6 o superior.

## Decisiones de implementación

- Reutilizar `FeatChoicePicker`, `LevelUpDialogFrame`, `LevelUpHitPointsPicker` y `SharedSpellChoicePicker`. El resumen conserva las seis características y demás tarjetas compartidas. No se añade un preparado ni un truco por defecto.
- Registrar `level16Improvement`, `level16HitDieRoll`, `previousLevel15PreparedIds`, `previousLevel15CantripIds` y `previousLevel15KnownForms`. Validar historial por el nivel de origen, número de formas, dado d8 y ausencia de campos prematuros. No cambiar el esquema 5.
- Aplicar la nueva mejora mediante `applyFighterAbilityImprovement` con las elecciones de niveles 4, 8 y 12. Proyectar los efectos pasivos modelados: características, PG retroactivos por Constitución, iniciativa por Alerta, competencias y concesiones de magia diferenciadas por nivel. Las decisiones activas quedan en manos del jugador. Se conservan las validaciones del catálogo existente.
- Subir conservando heridas compatibles, inventario, ranuras gastadas, cargas, estado de Recuperación natural y Santuario. Al bajar, retirar solo la cuarta mejora y su dado, restaurar repertorios previos y finalizar una transformación si la forma deja de ser conocida, sin reembolsar usos.
- No se cambian las fichas del Bestiario ni del Libro maestro. La hoja Principal y Rasgos consumen las proyecciones existentes. No se modifica GitHub.

## Validación y aceptación

Se contrastaron los hashes Git de los cinco archivos existentes modificados con el commit de partida. Se transpiló con la API de TypeScript el motor, la página, el asistente y las pruebas (sin errores de sintaxis). Los cinco casos de regresión nuevos pasaron mediante un ejecutor local aislado con el motor, el validador de mejoras/dotes, las competencias, el catálogo de origen mágico y el Bestiario reales. Se simularon dependencias no disponibles, incluyendo catálogo de conjuros por IDs de la lista SRD, validación de dotes de origen, características, inventario/CA y servicios de origen/perfil/compañeros. Esto no sustituye la suite real ni un análisis semántico de TypeScript.

Pendiente de aceptación local: ejecutar `pnpm lint`, `pnpm test`, `pnpm build` y `pnpm dev`; probar subida 15→16 con +2 Constitución y con dote alternativa, consultar Principal/Rasgos/Hechizos, guardar/cargar, bajar 16→15 y comprobar las ranuras, cargas y elecciones. No se verificó la interfaz en navegador en este entorno.

## Próximo paso

117: nivel 17, competencia +6, 19 preparados, una ranura de nivel 9, cuarta carga de Forma salvaje, tramo final del escalado de trucos y Recuperación natural hasta nueve niveles combinados sin recuperar una ranura individual de nivel 6 o superior. Añadir solo las fichas de conjuro ausentes.
