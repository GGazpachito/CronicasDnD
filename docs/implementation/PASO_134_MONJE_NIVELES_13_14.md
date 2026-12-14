# Paso 134 — Monje niveles 13 y 14

Base: commit `14c5c7be8120353930ec6f3c41ba33a0aa7e56cc` (paso 133).
Fuente de reglas: SRD 5.2.1, pp. 50 y 52 (tabla de Monje, Desviar energía, Superviviente disciplinado), y reglas de ventaja/desventaja y repetición de d20. https://media.dndbeyond.com/compendium-images/srd/5.2/SRD_CC_v5.2.1.pdf

## Objetivos y decisiones

- Habilitar niveles 13 y 14, subida/bajada individual con el asistente común.
- Nivel 13: competencia +5, 13 puntos de concentración y Desviar energía. Se amplía la condición de Desviar ataques a cualquier tipo de daño; la reducción permanece 1d10 + DES + nivel. La redirección conserva 2 dados marciales + DES, salvación DES contra CD de concentración y coste de 1 punto.
- Nivel 14: competencia en las seis salvaciones de característica, 14 puntos de concentración, movimiento sin armadura +25 pies. Caída lenta escala a 70.
- `rerollMonkSavingThrow` recibe el resultado anterior, índice y dado nuevo. Valida nivel, dados y estado; consume 1 punto mediante el contador compartido, conserva modos y modificador y sustituye un dado. La elección explícita del usuario declara que la salvación falló; no se modela la CD del efecto externo. Se conserva el resultado nuevo aunque sea inferior.
- `SharedPrincipalSheet` admite una acción opcional para la última salvación; los componentes sin esa propiedad no cambian. La tirada repetida usa la misma tarjeta de resultado de d20. No se crean panel ni contador nuevos. Las marcas de salvación de muerte siguen siendo manuales.
- Las transiciones preservan las mejoras de nivel 4/8/12, los dados elegidos por nivel, daño compatible, concentración gastada en la medida permitida por el máximo, Metabolismo extraordinario, Plenitud corporal, PG temporales, equipo, perfil y compañeros. Guardado v6 sin migración.

## Verificación

12 pruebas nuevas de motor: progresión y estadísticas, restricciones de armadura, rasgos, reducción/redirección, repetición normal y con ventaja/desventaja, límites, descensos, descanso y persistencia. 61 pruebas de regresión de los pasos 129–133 ejecutadas en el mismo adaptador aislado con dependencias simuladas. Transpilación sintáctica TS/TSX; no equivale a typecheck, lint, Vitest real ni build.

Aceptación local: ejecutar `pnpm lint`, `pnpm test`, `pnpm build`, `pnpm dev`; probar las subidas 12→13→14 y descensos, competencia de las seis salvaciones, repetición y gasto del punto, repetición con ventaja/desventaja, Desviar energía, descansos y guardado/carga. Revisar una clase anterior para confirmar que no aparece el control opcional de repetición.

Entrega incremental mediante archivos completos con rutas relativas, sin aplicador. Próximo paso: niveles 15 y 16 (Concentración perfecta y cuarta elección de dote).
