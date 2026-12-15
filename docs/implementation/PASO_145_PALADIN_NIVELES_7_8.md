# Paso 145 · Paladín niveles 7 y 8

Fecha: 15/12/2026. Base publicada: `1ed3d37d2dd34df3ca95beb1cf371b57a1cd354d` (paso 144), CI 49535456368 completada con éxito. Entrega pendiente de aceptación local.

## Alcance reglamentario

Fuente: *System Reference Document 5.2.1*, Wizards of the Coast LLC, licencia CC BY 4.0, pp. 53, 55–56 y dotes pp. 87–88. [SRD 5.2.1](https://media.dndbeyond.com/compendium-images/srd/5.2/SRD_CC_v5.2.1.pdf). Atribución general en `NOTICE.md`.

| Valor | Nivel 6 | Nivel 7 | Nivel 8 |
|---|---:|---:|---:|
| Competencia | +3 | +3 | +3 |
| Dados de golpe | 6d10 | 7d10 | 8d10 |
| Imposición de manos | 30 | 35 | 40 |
| Preparados ordinarios | 6 | 7 | 7 |
| Siempre preparados | 6 | 6 | 6 |
| Espacios de nivel 1 | 4 | 4 | 4 |
| Espacios de nivel 2 | 2 | 3 | 3 |
| Canalizar divinidad | 2 | 2 | 2 |
| Aura de devoción | — | Sí | Sí |
| Elecciones de mejora/dote | 1 | 1 | 2 |

## Implementación

- El motor extiende el máximo implementado a 8. `auraDevotion.available` indica el desbloqueo del rasgo y `auraDevotion.active` depende del mismo estado de `auraProtection.active`. No se añade un segundo interruptor ni una segunda fuente de bonificación a salvaciones.
- `conditionImmunities` incluye Hechizado exclusivamente mientras Aura de devoción está activa. Se utiliza `SharedDefensesPanel`; `PaladinAuraPanel` y `paladinTraits` explican el estado y la supresión temporal de Hechizado de aliados. No se elimina ninguna condición de otro personaje ni se modelan las posiciones. Se mantiene la suposición previa de inconsciencia a 0 PG; las excepciones no están implementadas.
- La mejora de nivel 8 se registra en `level8Improvement`. Las elecciones de nivel 4 y 8 se proyectan cronológicamente sobre el origen, usando `applyFighterAbilityImprovement` y `otherFeats` para validar duplicados y prerrequisitos. Se conservan las competencias, los conjuros de dote por fuente (`sourceInstance`), los estilos de combate distintos y sus cálculos compartidos. Los efectos situacionales de dotes siguen siendo de gestión manual. Los usos gratuitos de Iniciado en la Magia conservan la gestión manual existente.
- `paladin-level-seven-eight.ts` contiene las cuatro transiciones individuales y el resumen de descenso. Los preparados ordinarios y los trucos de Guerrero bendecido quedan registrados en `level6PreparedIds`, `level6BlessedCantripIds`, `level7PreparedIds` y `level7BlessedCantripIds`. Al subir se permite conservar ambos trucos o sustituir uno; al bajar se restaura la selección histórica.
- La transición conserva PG temporales, incapacidad, daño sufrido, compañeros, montura, espacios gastados, Canalizar divinidad y usos gratuitos. Se añaden los nuevos puntos de Imposición de manos y el espacio de nivel 2 de nivel 7; al bajar se retira la capacidad equivalente, manteniendo gastos dentro de lo compatible. Los PG máximos se recalculan retroactivamente por Constitución. A 0 PG no se recupera vida por ascenso o descenso.
- Se mantiene el esquema 7 y se amplía la lista de claves validadas. No se requiere migración de base de datos. No se introducen nuevos campos de estado de sesión. El contador numérico de Imposición de manos permanece intacto.
- `PaladinLevelSevenEightWizard` reutiliza `LevelUpDialogFrame`, `LevelUpHitPointsPicker`, `CompactSpellPicker` y `FeatChoicePicker`. El encabezado, la galería y el editor inicial reflejan la progresión. El usuario ha pedido agrupar dos niveles por actualización, no saltar dos niveles en la hoja.

## Pruebas y aceptación

Se añadieron 13 pruebas en `paladin-level-7-8-145.test.ts` y se actualizaron cinco pruebas históricas de límite de implementación (nivel 9 todavía no disponible). Se transpiló sintácticamente cada uno de los 14 archivos TS/TSX de la entrega sin errores. Se ejecutaron 26 casos de los pasos 144 y 145 en un entorno aislado: 26 superados. El motor y el catálogo de dotes se ejecutaron con su código real, pero Vitest y dependencias compartidas no disponibles (origen, inventario, competencias, validadores, etc.) se simularon. No equivale a una ejecución real de Vitest ni a una comprobación completa de tipos.

El repositorio completo no pudo descargarse por un fallo DNS. Los archivos de código sustituidos y las pruebas históricas de base coinciden por hash con el commit publicado. El README publicado todavía describía el paso 143; se recuperó la documentación entregada en el paso 144 y se actualizó sin descartar la historia. No se modifica GitHub directamente.

Aceptación local: `pnpm lint`, `pnpm test`, `pnpm build`, `pnpm dev`. Revisar subidas 6→7→8, descensos inversos, inmunidad activa/inactiva, segunda mejora de Carisma y Constitución, dotes repetidas y estilos, recursos y guardado/carga. Revisar las demás clases y el selector de conjuros. No aceptar esta entrega como integrada hasta superar esas comprobaciones.

## Siguiente paso

146 · Niveles 9 y 10: Abjurar enemigos, Aura de valor, competencia +4 y conjuros de nivel 3. Introducir espacios de nivel 3 y sus efectos en castigos y corcel; mantener el sistema de auras compartido por los rasgos del Paladín y los ascensos individuales.
