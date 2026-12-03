# Paso 113 — Druida nivel 13 y conjuros de nivel 7

Fecha: 03/12/2026. Base: paso 112 (`abc003c6270bb094e27210f0f173d37ee199c90c`).

## Reglas y alcance

Según el SRD 5.2.1, nivel 13: competencia +5, 17 preparados ordinarios, cuatro trucos de clase (cinco con Mago de la naturaleza), ranuras 4/3/3/3/2/1/1, tres usos de Forma salvaje y ocho formas conocidas (VD máximo 1 y vuelo permitido). Se añade un d8 de PG (o promedio 5) más Constitución, con los efectos de especie ya modelados. No hay un nuevo rasgo de clase/subclase ni cambios en el Bestiario.

## Decisiones técnicas

- Conservar el esquema 5 y añadir `level13HitDieRoll`, `previousLevel12PreparedIds`, `previousLevel12CantripIds`, `previousLevel12KnownForms` a la entrada y a su lista de campos permitidos. Validar los repertorios históricos con sus límites originales.
- Añadir la ranura de nivel 7 al final del vector: índice 16. Al descender, eliminar exclusivamente esa ranura, restaurar repertorios y recalcular PG y competencia. Mantener inventario, dotes, indicadores de uso y heridas compatibles.
- Reutilizar `LevelUpDialogFrame`, `LevelUpHitPointsPicker`, `SharedSpellChoicePicker` y `SpellSlotDiamonds`. Actualizar el asistente, el resumen, la edición de personaje y las ranuras de Principal/Hechizos. Numerar correctamente la nueva ranura en Resurgimiento salvaje.
- Reutilizar `proficiencyBonus`, los cálculos de habilidades y salvaciones y las tiradas existentes. Recuperación natural ya usa `Math.ceil(nivel/2)` y excluye ranuras >= 6; no se necesita un sistema adicional. Resurgimiento salvaje puede gastar la ranura de nivel 7 si no quedan usos.
- Mantener la lista SRD del Druida como referencias. Incorporar `fire_storm` (7d10 fuego) y `regenerate` (4d8+15 PG) al catálogo maestro, solo si faltan. Reutilizar `mirage_arcane`, `plane_shift`, `reverse_gravity` y `symbol`. La curación posterior de Regenerar, los objetivos, las salvaciones y el gasto de ranuras se resuelven manualmente; no aplicar Sabiduría a su curación.

## Validación

- Los siete archivos existentes modificados coinciden, antes de editar, con los blobs de GitHub del paso 112.
- Transpilación de los siete archivos TS/TSX del diferencial: correcta (TypeScript transpileModule; no equivale a comprobar tipos de todo el repositorio).
- Cinco casos nuevos ejecutados con el motor de progresión real y dependencias simuladas: catálogo, competencia/PG/guardado/descenso, Recuperación natural, Resurgimiento salvaje y validación de elecciones.
- Pendiente: `pnpm lint`, `pnpm test`, `pnpm build` y prueba visual en navegador con instalación completa. No se ha modificado el repositorio remoto.

## Prueba manual recomendada

1. Cargar un Druida de nivel 12 con alguna ranura gastada y subir a 13. Elegir un conjuro de nivel 7 y confirmar. Comprobar que aparecen 17 preparados, +5 de competencia y una ranura de nivel 7 sin gastar.
2. Desde Hechizos, consultar y lanzar las tiradas de Tormenta de fuego y Regenerar. Confirmar que no gastan ranuras automáticamente.
3. Gastar ranuras de nivel 5 y 2 y probar Recuperación natural: total 7. No permite recuperar las ranuras de nivel 6 o 7. Comprobar que Resurgimiento salvaje admite gastar la de nivel 7.
4. Guardar y cargar. Descender a 12 y comprobar que desaparece la ranura de nivel 7 y se recuperan las elecciones anteriores, manteniendo gastos compatibles.

## Fuentes

- SRD 5.2.1, CC BY 4.0: https://media.dndbeyond.com/compendium-images/srd/5.2/SRD_CC_v5.2.1.pdf (Druid Features y Druid Spell List).
- Reglas 2024, fichas Fire Storm y Regenerate: https://www.dndbeyond.com/sources/dnd/br-2024/spell-descriptions

## Próximo paso

Druida nivel 14, Santuario de la naturaleza del Círculo de la Tierra y escalado de Auxilio de la Tierra a 4d6. Conservar conjuros, ranuras y formas conocidas.
