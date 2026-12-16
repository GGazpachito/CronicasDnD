# Paso 150 — Paladín niveles 17 y 18

Base: paso 149, commit `f82aba64411939edd46fe937fd55cbd8173de177` (CI 49768882522 completada con éxito). Entrega incremental mediante archivos completos, no aplicador.

## Reglas y alcance

Fuente: [SRD 5.2.1, CC BY 4.0](https://media.dndbeyond.com/compendium-images/srd/5.2/SRD_CC_v5.2.1.pdf), pp. 53, 55–56, 116, 124, 130–132, 135, 157; consultar NOTICE.md para atribuciones. Resúmenes propios de las fichas.

- Nivel 17: competencia +6, 14 preparados ordinarios y 12 siempre preparados (incluidos Comunión y Descarga de llamas), espacios 4/3/3/3/1, 85 puntos de Imposición de manos, 17d10 dados de golpe. Tres usos de Canalizar divinidad.
- Nivel 18: 90 puntos de Imposición de manos, 18d10, Expansión del aura a 30 pies. No aumenta el modificador de Carisma, ni altera las condiciones de activación. Aura de devoción, Aura de valor y Castigo de protección dependen del alcance de Aura de protección.
- Se añaden las cuatro fichas de nivel 5 de la lista ordinaria del SRD y dos del juramento al mecanismo de unión deduplicada del catálogo maestro. Las fichas existentes conservan prioridad. Las concesiones del juramento no ocupan preparados ordinarios. Las tiradas de Descarga de llamas son 5d6 fuego y 5d6 radiante. Los efectos sobre objetivos, componentes, concentración y lanzamientos ordinarios siguen siendo responsabilidad de la mesa.
- Los castigos de impacto consumen explícitamente el espacio elegido; Castigo divino de nivel 5 inflige 6d8 (7d8 contra infernal o muerto viviente); Castigo abrasador y brillante, 5d6. En crítico se duplican los dados de impacto, no los daños posteriores. Los usos gratuitos se mantienen en el nivel mínimo.
- Corcel de nivel 5: CA 15, 55 PG, 5d10 dados de golpe, movimiento y vuelo 60 pies, golpe 1d8+5 y toque curativo celestial 2d8+5. Se conserva el nivel del lanzamiento anterior; no hay actualización automática del corcel por nivel de personaje.

## Contratos de implementación

`paladin-level-seventeen-eighteen.ts` encapsula ascensos y descensos individuales; el asistente comparte los selectores y el marco de las demás clases. Los campos `level16PreparedIds`, `level17PreparedIds` y sus respectivos historiales de Guerrero bendecido son requeridos al superar esos niveles; los campos inexistentes en niveles anteriores no se exigen. `spellSlotsLevelFiveRemaining` se introduce desde nivel 17. El ascenso aumenta la capacidad de cuarto nivel y conserva gastos; el descanso largo repone los cinco grupos. Se conserva el esquema 7 y no se modifica Prisma.

Descenso 18→17: reduce radio, mantiene corcel y espacios de nivel 5. Descenso 17→16: retira nivel 5 y un espacio de nivel 4; si el corcel se invocó con un espacio de nivel 5, se retira con aviso previo, por coherencia con la política de descenso de niveles anteriores. Monturas de nivel 2–4 y elecciones compatibles se conservan. Se conserva el estado de protección del nivel 15 y la incapacidad; distancias y turnos se resuelven manualmente. El desplegable de Toque restaurador no se modifica.

## Validación

Coincidencia de hashes de 26 archivos existentes modificados con el árbol publicado. 28 fuentes TS/TSX transpiladas sin errores sintácticos. 11 pruebas nuevas y 49 de regresión de pasos 146–149 superadas en un ejecutor Node aislado con el motor real del Paladín y mocks de Vitest y dependencias ausentes (incluidas las reglas de origen, inventario, armas y catálogo compartido). La descarga directa falla por DNS; no equivale a una suite integral ni a un typecheck. La integración con el catálogo completo, lint, build, revisión visual y guardado/carga real quedan pendientes. No se escribe en GitHub.

Validación local: `pnpm lint`, `pnpm test`, `pnpm build`, `pnpm dev`. Probar 16→17→18→17→16, preparado del juramento, conjuros ordinarios de nivel 5, gasto y descanso, castigos y críticos, montura de nivel 5 y sus estadísticas, expansión del aura y suspensión, compatibilidad del esquema 7, y clases anteriores.

Siguiente paso 151: niveles 19 y 20. Posteriormente auditoría del Paladín completo.
