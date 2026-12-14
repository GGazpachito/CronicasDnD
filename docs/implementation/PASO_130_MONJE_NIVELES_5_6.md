# Paso 130 — Monje niveles 5 y 6

## Alcance y fuentes

Base: paso 129 aceptado por el usuario; commit publicado `5750dfa5952b6a445edcb464650b3aa26354c1fa`. Los archivos principales modificados del ZIP 129 coinciden con los blobs de GitHub. Desde este paso se implementan dos niveles por entrega, pero el jugador progresa nivel a nivel mediante los diálogos existentes. Fuente: SRD 5.2.1 (CC BY 4.0), pp. 49–52, [documento oficial](https://media.dndbeyond.com/compendium-images/srd/5.2/SRD_CC_v5.2.1.pdf). Atribución general en `NOTICE.md`.

## Reglas y proyección

| Dato | Nivel 4 | Nivel 5 | Nivel 6 |
|---|---:|---:|---:|
| Competencia | +2 | +3 | +3 |
| Artes marciales | d6 | d8 | d8 |
| Concentración | 4 | 5 | 6 |
| Movimiento sin armadura | +10 pies | +10 pies | +15 pies |
| Caída lenta | 20 | 25 | 30 |
| Ataques por acción de Ataque | 1 | 2 | 2 |

- Nivel 5: Ataque adicional se indica en el módulo de ataques y Rasgos. Golpe aturdidor usa un punto de concentración al impactar con arma de Monje o golpe sin armas, una vez por turno. CD 8 + competencia + SAB; salvación de CON, Aturdido en fallo hasta el inicio del próximo turno del Monje; en éxito, velocidad a la mitad y ventaja en el siguiente ataque contra el objetivo dentro del mismo plazo. Se utiliza el contador general, no un panel ni contador extra.
- Nivel 6: Golpes potenciados ofrece un único selector de tipo de daño para el golpe sin armas. `monkUnarmedDamageType` no cambia el dado ni modificadores y no activa fuerza antes de nivel 6. `BasicWeaponAttacks` usa la elección únicamente para el golpe virtual, y el tipo se propaga a su tarjeta de daño y a los efectos que dependan del tipo base. No se toca el inventario ni se trata el golpe como arma equipable.
- Nivel 6 Mano Abierta: Plenitud corporal, acción adicional, cura dado marcial + SAB (mínimo 1). Máximo de usos = modificador SAB (mínimo 1). `healMonkWholeness` recibe el dado para ser determinista, valida disponibilidad, descuenta un uso propio y limita los PG al máximo; el estado no altera concentración, PG temporales ni dados de golpe. Se presenta con los mismos diamantes y `WeaponRollCards` que los módulos comunes. Una marca manual puede corregirse, sin deshacer la curación. El descanso corto solo recupera concentración y el largo también repone Plenitud corporal.
- Se actualizan textos de Artes marciales, movimiento, concentración, Caída lenta, Desviar ataques y Metabolismo extraordinario al proyectar los niveles nuevos, evitando valores d6/+10 fijos en descripciones que escalan. Desviar ataques sigue utilizando DES, no la mayor entre DES/FUE.

## Progresión y persistencia

`MONK_IMPLEMENTED_MAX_LEVEL=6`. Se incorpora `advanceMonkToLevelFive`, `advanceMonkToLevelSix`, `lowerMonkToLevelFour`, `lowerMonkToLevelFive` y las correspondientes vistas previas. Conservan origen, subclase, dote de nivel 4, PG perdidos (cero permanece cero), PG temporales, inspiración, equipo, dados históricos y uso de Metabolismo extraordinario. Cada subida añade un resultado natural de d8 y un punto nuevo de concentración; no recupera los anteriores gastados. El descenso quita el último dado y un punto de concentración hasta mínimo cero, siguiendo el criterio anterior. El descenso 6→5 retira el recurso de subclase; una nueva subida lo inicializa, conforme al contrato existente de recursos desbloqueados por nivel.

Esquema 6 sin migración SQL. `wholenessOfBodySpent` es obligatorio desde nivel 6 y no existe en niveles anteriores; entero 0–10 (máximo modificador SAB representable por el motor). La disponibilidad se calcula con el modificador actual; un valor gastado superior al máximo actual no invalida el guardado tras editar SAB. La elección de daño es transitoria. No se reintroduce la gestión de dados de golpe. Se mantiene la tabla de referencia de niveles 7–20 sin habilitarla.

## Validación

13 pruebas nuevas de regresión en `monk-level-5-6-130.test.ts`; se adaptan dos expectativas históricas de los pasos 128 y 129 que declaraban nivel 5 no implementado, manteniendo la comprobación de que nivel 7 aún no está habilitado. Se han ejecutado las nuevas pruebas mediante un adaptador de aserciones Node con dependencias simuladas, no Vitest completo. Revisión sintáctica TS/TSX; el lint, Vitest real, build y comprobación visual se realizan en el repositorio del usuario. La conexión git desde el contenedor no está disponible. Entrega de archivos completos, sin instalador.

Siguiente paso 131: niveles 7 y 8 — Evasión, siguiente dote o mejora de característica, progresión de PG y concentración. El plan general de las doce clases permanece intacto.
