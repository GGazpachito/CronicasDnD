# Paso 174 — Explorador niveles 4–6

Base: paso 173 aceptado por el usuario, `main` f75cd47d2294bd81ce17be805d92806ac1efe0d1. Se agrupan tres niveles de desarrollo; las transiciones de la ficha siguen siendo de un nivel. Fuente: [SRD 5.2.1, pp. 58–60](https://media.dndbeyond.com/compendium-images/srd/5.2/SRD_CC_v5.2.1.pdf), consultado el 17 de diciembre de 2026. Atribución y licencia CC BY 4.0 en NOTICE.md.

| Nivel | Competencia | Preparados ordinarios | Espacios N1/N2 | Marca gratuita | Novedad |
|---|---|---|---|---|---|
| 4 | +2 | 5 | 3/0 | 2 | Mejora o dote |
| 5 | +3 | 6 | 4/2 | 3 | Ataque adicional |
| 6 | +3 | 6 | 4/2 | 3 | Errante |

## Motor y persistencia

- Mejora de nivel 4 reutiliza `applyFighterAbilityImprovement`, con contexto de Explorador, dotes de origen, alternativas, estilos no repetibles, habilidades y magia de las dotes. Los cambios de CON recalculan todos los PG naturales registrados. `fightingStyles` incorpora las dotes de estilo a los perfiles de ataque, CA y tiradas compartidas. Se amplía el tipo transversal de clase para permitir Explorador; no se habilitan beneficios épicos en la hoja a estos niveles.
- `rangerPreparableIds` limita los preparados a los niveles disponibles. Los 15 conjuros de nivel 2 comparten catálogo; solo se añade Silencio. Marca del cazador no cuenta en el límite de preparados. Se conserva el criterio de aviso ante una cantidad no estándar y rechazo de IDs desconocidos o fuera de nivel. Las tiradas de la ficha de conjuro conservan el nivel base: aplica el escalado de espacios superiores en mesa, según la descripción; no se introduce un lanzador automático.
- El estado añade `spellSlotsLevel2Remaining` solo desde nivel 5. El máximo de Marca pasa a tres; las transiciones conservan los gastos existentes por nivel de conjuro y del recurso gratuito, limitados al nuevo máximo. Descanso largo recupera ambos niveles y Marca, corto no los recupera. No se gasta espacio al tirar el conjuro.
- Ataque adicional proyecta dos ataques por acción Atacar, no dos ataques automáticos. Errante añade 10 pies a la velocidad en ausencia de armadura pesada; escalada y natación equivalen a la velocidad resultante, incluso con armadura pesada. No se simulan turnos ni desplazamientos.
- `advanceRangerFourSix` y `lowerRangerFourSix` conservan el historial de preparados y trucos por nivel, permiten sustituir un truco de Guerrero druídico en cada ascenso (se corrige también el asistente de nivel 3, con campo histórico opcional para no invalidar guardados previos), restauran el historial al descender y retiran mejora, movilidad y ranuras cuando corresponde. Se preservan equipo, compañeros, maestrías, PG temporales, 0 PG y daño sufrido dentro de los límites. Se mantiene schemaVersion 10, sin migración SQL.
- Al editar el estilo de combate de nivel 2 desde origen se adapta el historial de trucos: si se sustituye el estilo por Guerrero druídico se registra su selección inicial en los niveles previos, y si se abandona se elimina ese historial. El cambio es una edición de la elección de origen, no una recuperación de recursos.

## Interfaz

Nuevo asistente `RangerFourSixLevelUpWizard`, con `LevelUpDialogFrame`, `LevelUpHitPointsPicker`, `FeatChoicePicker` y `CompactSpellPicker`. La hoja usa dos filas `SpellSlotDiamonds` independientes desde nivel 5, muestra Ataque adicional en Ataques y la movilidad en el módulo existente. No hay CSS nuevo ni paneles individuales innecesarios. Los descansos y Presa del cazador conservan sus controles.

## Comprobaciones y entrega

- Regresión mediante adaptador local compatible con Vitest (código real): 179 archivos, 2.000 casos, 0 fallos, incluidos 15 nuevos. Tipado estricto de motor y API de validación con tsc global. Transpilación sintáctica de TS/TSX; no sustituye el build de Next.js ni el tipado de React con dependencias reales.
- Pendientes: `pnpm lint`, `pnpm test`, `pnpm build`, `pnpm dev` en instalación real, navegación, comprobación visual, guardado/carga PostgreSQL. No se ha modificado GitHub. Entrega ZIP incremental de archivos completos, sin aplicadores.
- Aceptación: cargar nivel 3, subir 4 (probar CON, dote y estilo adicional), 5 (seleccionar Silencio u otro conjuro de nivel 2, gastar ambas ranuras y Marca por separado), 6 (probar armadura ligera/media/pesada y velocidad). Cambiar un truco al subir si se eligió Guerrero druídico. Probar descansos, guardar y cargar, descender 6→5→4→3 verificando restauración de elecciones y ausencia de recursos incompatibles.
- Siguiente: niveles 7–9, defensa del Cazador, mejora/dote y dos Pericias adicionales más acceso a conjuros de nivel 3.
