# Paso 156 — Bárbaro niveles 9, 10 y 11

## Alcance y fuentes

Base: paso 155, commit `7cb63000044dcfa79697d36bce50a797e6bcd77d`, aceptado por el usuario; CI 49796816851 completada con éxito. Las entregas abarcan tres niveles, pero cada ascenso y descenso continúa siendo individual. Referencias: [SRD 5.2.1, pp. 28–30](https://media.dndbeyond.com/compendium-images/srd/5.2/SRD_CC_v5.2.1.pdf), CC BY 4.0, atribución en NOTICE.md; contraste de la tabla y rasgos mediante [D&D Beyond, Basic Rules 2024, Character Classes](https://www.dndbeyond.com/sources/dnd/br-2024/character-classes) y la transcripción del SRD 5.2.1. No se modifica la gestión manual de las cargas de Furia ni se introduce un gestor de turnos.

## Progresión

| Nivel | Competencia | Dados de golpe | Usos de Furia | Daño de Furia | Maestrías | Rasgos |
|---|---:|---|---:|---:|---:|---|
| 9 | +4 | 9d12 | 4 | +3 | 3 | Golpe brutal |
| 10 | +4 | 10d12 | 4 | +3 | 4 | Represalia (Berserker) |
| 11 | +4 | 11d12 | 4 | +3 | 4 | Furia implacable |

Frenesí utiliza el nuevo valor de daño de Furia: 3d6, o 6d6 si el impacto es crítico. Los incrementos de competencia se propagan a ataques, salvaciones, habilidades, CD e iniciativa si corresponde (Alerta).

## Motor de reglas y hoja

- **Golpe brutal:** en Ataques, elige un efecto antes de pulsar Atacar. `barbarianBrutalAttackMode` comprueba nivel, Ataque temerario, Fuerza y ausencia de fuentes de desventaja; elimina las ventajas para esa tirada. No exige Furia. `BasicWeaponAttacks` ofrece adaptadores opcionales para resolver el modo del ataque y notificar su tirada. El efecto se asocia al identificador de arma/golpe del ataque elegido; tras confirmar impacto, Daño añade 1d10 del mismo tipo (2d10 en crítico), junto a Frenesí si corresponde. El efecto se desmarca al resolver el daño; si falla el ataque puede descartarse. El jugador debe resolver el daño del ataque elegido antes de realizar otro ataque. Una vez por turno, impactos, alcance, objetivo y efectos se controlan en mesa. Golpe contundente empuja 15 pies y permite acercarse hasta media velocidad sin ataques de oportunidad; Golpe incapacitante reduce velocidad 15 pies hasta el inicio del siguiente turno propio, sin acumulación. No se modifican las estadísticas de un objetivo automáticamente.
- **Represalia:** el adaptador compartido muestra un botón adicional para golpes sin armas y armas cuerpo a cuerpo solamente, desde el nivel 10 del Berserker. Realiza una tirada individual de ataque de reacción, no necesita Furia. El jugador confirma daño recibido de criatura a 5 pies o menos, disponibilidad de reacción, objetivo y daño. No consume Ataque adicional ni activa Golpe brutal automáticamente. El mismo nivel exige una cuarta maestría de tipo de arma cuerpo a cuerpo distinta de las tres existentes.
- **Furia implacable:** cuando `adjustBarbarianHealth` detecta que los PG positivos llegan a cero durante Furia, marca `relentlessPending` y suspende Furia provisionalmente. No se activa si los PG temporales absorben todo el daño o si Furia estaba inactiva. En el módulo de PG se permite tirar la salvación de Constitución o descartar si no corresponde (incluida muerte instantánea). `rollBarbarianRelentless` usa la bonificación de salvación y el modo circunstancial de d20; CD inicial 10, aumenta 5 tras cada intento, incluso si falla. El éxito deja PG iguales a dos veces el nivel (sin superar el máximo) y reanuda Furia sin consumir otra carga; el fallo deja 0 PG y Furia inactiva. Se retiran las marcas de salvación de muerte al superar la tirada. Curar, recibir nuevo daño a 0 PG, equipar armadura pesada, descartar, cambiar de nivel o descansar cancela el intento pendiente. Descanso corto y largo reinician la CD. No se determina automáticamente la muerte instantánea, ni se alteran objetivos o turnos.

## Persistencia y reversibilidad

El esquema 8 se conserva, con campos opcionales `relentlessDC` (CD siguiente, 10 por omisión) y `relentlessPending` (presente únicamente si hay un intento pendiente a 0 PG). No hay migración ni dependencias nuevas. Los guardados anteriores se mantienen válidos. El descenso 11→10 retira campos de Furia implacable, 10→9 elimina Represalia y la cuarta posición de maestría, 9→8 retira Golpe brutal y restaura competencia y daño de Furia/Frenesí. Se conservan las dotes anteriores, daño sufrido, PG a cero, temporales, equipo, compañeros y cargas dentro de los límites. Los controles de ataques son de sesión, no un registro de combate persistente.

## Validación

- 13 hashes de archivos base modificados coinciden con el árbol publicado del paso 155.
- Comprobación estricta de tipos de todas las fuentes de `packages/rules-engine/src` superada.
- 18 casos nuevos y 1689 anteriores: 1707 superados en un ejecutor local compatible con aserciones de Vitest, sin simular dependencias internas. Las 73 pruebas del Bárbaro se ejecutaron también por separado. No equivale a Vitest original.
- Pendientes: `pnpm lint`, `pnpm test`, `pnpm build`, `pnpm dev`, comprobación visual y persistencia real de PostgreSQL. No se dispone de dependencias externas instaladas en este entorno y la resolución del registro npm sigue sin funcionar.

Validación manual sugerida: ascender 8→9→10→11, probar Golpe brutal sin Furia y con Frenesí, desventaja, críticos, ambos efectos y descarte tras fallo; comprobar cuarta maestría, Represalia en armas cuerpo a cuerpo, caída a 0 PG con y sin Furia, éxito/fallo, CD creciente, descanso y guardado/carga; descender 11→8 y revisar ataques de otras clases.

## Continuidad

Paso 157: niveles 12–14, tercera mejora o dote, quinto uso de Furia, Golpe brutal mejorado y Presencia intimidatoria. Paso 156 pendiente de aceptación local. No se ha modificado GitHub.
