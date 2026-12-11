# Paso 121.1 — Completar los siete conjuros de Druida de nivel 1

**Base:** paso 121 aplicado. **Estado:** corrección pendiente de aceptación local. No requiere migración de base de datos ni cambia el esquema 5.

## Evidencia y causa

La ejecución local del paso 121 devolvió 1270 pruebas correctas de 1271. La prueba transversal `el catálogo de clase resuelve las 124 referencias SRD por nivel` detectó siete identificadores existentes en `DRUID_SRD_SPELL_IDS` pero ausentes del índice maestro: `animal_friendship`, `create_or_destroy_water`, `cure_wounds`, `entangle`, `faerie_fire`, `goodberry`, `healing_word`. No se elimina ni se relaja esa prueba. La lista declaraba 18 conjuros de nivel 1; la proyección efectiva contenía 11.

## Solución

- `druid-first-level.ts`: siete fichas con IDs preexistentes y resúmenes de reglas SRD 5.2.1, sin ejecución automática de efectos ni selección de objetivos. Se registran si no existen previamente en `shared-spell-catalog.ts`; otras clases podrán reutilizarlas.
- `apps/web/src/app/druid/page.tsx`: aplica el ajuste de curación de Sabiduría existente a Curar heridas (2d8) y Palabra de curación (2d4), además de Curar heridas en masa. Buenas bayas conserva curación fija de 1 PG por baya. Se describe el escalado por ranuras superiores, sin modificar el motor general de tiradas por nivel de ranura. La biblioteca personal mantiene la característica de clase; la selección de fuente cuando un conjuro se obtiene además mediante una dote sigue siendo una limitación transversal.
- `druid-level-1-2-100.test.ts`: sustituye el requisito histórico de que existan referencias pendientes por una comprobación de cobertura completa, unicidad, dados de curación y preparación de las nuevas fichas. Se conserva el test transversal del paso 121 con distribución esperada `[11,18,21,13,18,15,10,6,8,4]` (124 fichas ordinarias/trucos de la lista, sin sumar las exclusivas de terreno).

## Validación

Comprobar el aplicador sobre el paso 121 con `node aplicar-paso-121-1.mjs --check`, aplicar sin `--check` y ejecutar `pnpm lint`, `pnpm test`, `pnpm build`. En un Druida de nivel 1, abrir creación y Hechizos: las siete fichas deben estar disponibles según las reglas de preparación; comprobar en la biblioteca personal las tiradas base con Sabiduría. Los PG, estados, equipo y elecciones anteriores deben permanecer intactos. Verificar que la prueba de catálogo del paso 121 y la prueba histórica actualizada pasan. No se ha ejecutado Vitest sobre el repositorio completo en el entorno de elaboración del parche.

## Fuente y atribución

SRD 5.2.1, Wizards of the Coast LLC, https://www.dndbeyond.com/srd, Creative Commons Atribución 4.0 Internacional, https://creativecommons.org/licenses/by/4.0/legalcode. Resúmenes propios en español, con datos contrastados con las reglas revisadas de 2024: https://www.dndbeyond.com/sources/dnd/br-2024/spell-descriptions .

## Próximo paso

Validar el paso 121 y su corrección antes de cerrar la auditoría. No avanzar a otra clase hasta la aceptación prevista.
