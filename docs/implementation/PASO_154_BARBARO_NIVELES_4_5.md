# Paso 154 · Bárbaro niveles 4 y 5

## Alcance y base

Base: paso 153, commit `af491fb667e1b6b2e7573ef44895c7aa339d00ea`, CI 49787920234 satisfactoria. El usuario acepta el paso 153. Entrega incremental de archivos completos, sin instaladores, cambios en remoto ni dependencias nuevas. Referencia: [SRD 5.2.1](https://media.dndbeyond.com/compendium-images/srd/5.2/SRD_CC_v5.2.1.pdf), pp. 28–30 y 87–88. Atribución en `NOTICE.md`.

## Reglas y decisiones

| Nivel | Competencia | Dados de golpe | Furia | Daño Furia | Maestrías | Ataques por acción |
|---|---:|---|---:|---:|---:|---:|
| 3 | +2 | 3d12 | 3 | +2 | 2 | 1 |
| 4 | +2 | 4d12 | 3 | +2 | 3 | 1 |
| 5 | +3 | 5d12 | 3 | +2 | 3 | 2 |

- Nivel 4: mejora de característica (+2 o +1/+1, máximo 20) o dote alternativa para la que se cumplan los requisitos, reutilizando `FeatChoicePicker` y `applyFighterAbilityImprovement`. No se ofrecen estilos de combate al Bárbaro. Alerta recalcula iniciativa; Competente añade habilidades y herramientas; Iniciado en la Magia añade conjuros identificados por fuente; Presa aplica su aumento de característica. Los efectos activos de las dotes quedan en mesa como en las clases anteriores.
- Nivel 4: tercera maestría cuerpo a cuerpo distinta, elegida al ascender. Las sustituciones posteriores se hacen de una en una durante el descanso largo. En descenso a nivel 3 se elimina la tercera posición vigente, manteniendo las otras dos incluso si han sido sustituidas. No se introduce un historial ficticio de elecciones anteriores.
- Nivel 5: Ataque adicional permite dos ataques en la acción Atacar. Se informa en el módulo de Ataques y se resuelve cada tirada independientemente, sin simular turnos ni realizar automáticamente el segundo ataque. Movimiento rápido añade 10 pies a la velocidad de origen salvo armadura pesada. Competencia +3 se propaga a estadísticas derivadas y CD.
- Corrección respecto de la previsión del paso 153: la maestría adicional llega en nivel 4 y Frenesí sigue siendo 2d6 (4d6 en crítico); sus dados dependen del daño de Furia, que aumenta a +3 en nivel 9.

## Arquitectura y persistencia

Se amplían `GuidedBarbarianInput`, el cálculo puro, la progresión existente `barbarian-level-two-three.ts` y el asistente de nivel. La mejora se almacena como `level4Improvement` y la tercera maestría se añade al array existente. No se modifican los datos base de origen. Se conserva el esquema 8 y se aceptan los guardados de niveles 1–3. Los ascensos/descensos conservan equipo, compañeros, PG temporales, daño sufrido y gasto de Furia según límites; el ajuste de Constitución se aplica a todos los niveles. Un personaje a 0 PG no se recupera por cambiar de nivel. No se requieren migraciones. Se mantienen los interruptores de Furia y las tiradas comunes del paso 153.

## Validación

- 13 hashes de archivos base que se sustituyen coinciden con el commit publicado.
- Comprobación estricta de tipos de todo el motor (`tsc --noEmit --strict --target ES2022 --module commonjs --moduleResolution node --skipLibCheck packages/rules-engine/src/*.ts`): sin errores.
- Transpilación sintáctica de los 12 archivos TS/TSX nuevos o modificados: sin errores.
- 11 nuevos casos del paso 154, 41 casos del Bárbaro y 1.675 casos totales superados mediante ejecutor compatible con aserciones de Vitest, con dependencias internas reales. No es Vitest original.
- Pendientes de aceptación local: `pnpm lint`, `pnpm test`, `pnpm build`, `pnpm dev`, prueba visual del asistente, guardado/carga real con PostgreSQL. El entorno no dispone de pnpm ni dependencias web instaladas y la resolución del registro npm sigue sin funcionar.

Prueba manual: subir 3→4 con CON +2 y una tercera maestría; revisar PG y CA; subir 4→5 y verificar dos ataques independientes, competencia +3 y velocidad +10 sin armadura pesada; probar armadura pesada, descanso con cambio de maestría, guardado/carga y descenso 5→4→3. Comprobar que Furia y Frenesí no escalan y los botones compartidos de características se conservan.

Siguiente: paso 155, niveles 6–7 (Furia inconsciente, Instinto salvaje y Abalanzamiento instintivo).
