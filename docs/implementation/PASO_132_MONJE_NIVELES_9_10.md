# Paso 132 — Monje niveles 9 y 10

Base: commit `d6871a8eada8d8b4e2a57e727a37189e870a9042` (paso 131). Progresión implementada hasta nivel 10; siguientes niveles 11 y 12 (Paso veloz, dado marcial d10 y tercera mejora de característica o dote). Las subidas y bajadas se realizan de un nivel en un nivel mediante los diálogos existentes.

## Reglas y presentación

Fuente: SRD 5.2.1, pp. 50–52, https://media.dndbeyond.com/compendium-images/srd/5.2/SRD_CC_v5.2.1.pdf. Nivel 9: competencia +4, 9 puntos de concentración y Movimiento acrobático; sin armadura ni escudo permite desplazarse por paredes y líquidos durante el turno sin caer durante el desplazamiento. No añade una velocidad independiente. Nivel 10: 10 puntos, +20 pies sin armadura ni escudo, Concentración intensificada y Autorrestauración. Ráfaga de golpes concede tres golpes sin armas por 1 punto, Defensa paciente concede además dos dados marciales de PG temporales por 1 punto, Paso del viento permite trasladar una criatura voluntaria Grande o menor situada a 5 pies, hasta el final del turno, sin ataques de oportunidad por el movimiento de esa criatura. Autorrestauración permite retirar una condición Hechizado, Asustado o Envenenado al final de cada turno y evita Agotamiento por falta de comida/bebida. No equivale a inmunidad.

## Implementación

`monk.ts`: extiende las transiciones sin elecciones adicionales a 9/10, y sus descensos a 8/9. Las dotes se conservan; los PG, concentración, competencia y movimiento se derivan de la ficha. `activateMonkPatientDefense` valida nivel, concentración y dos dados marciales; devuelve estado y resultado de la tirada. Los PG temporales se sustituyen únicamente si el resultado es mayor, no se suman ni curan PG actuales. Se usa el contador general, sin un recurso adicional. El componente `MonkPatientDefenseControls` llama al motor con dados reales y presenta `WeaponRollCards`. Ráfaga y Paso del viento quedan en Rasgos; no se automatizan turnos ni condiciones. Esquema 6 compatible, sin migración SQL. Se conserva el formato de entrega con archivos completos para copiar manualmente.

## Validación

12 nuevas pruebas Vitest en `monk-level-9-10-132.test.ts`. Revisadas las expectativas históricas del nivel máximo en los pasos 128–131. Comprobación sintáctica y pruebas aisladas documentadas en la entrega; la integración (pnpm lint, pnpm test, pnpm build, pnpm dev) se valida localmente con el repositorio completo. Comprobar especialmente que Defensa paciente no se muestre antes de nivel 10, consuma exactamente un punto y no reduzca PG temporales ya superiores. Comprobar retroceso, descansos y guardado/carga. No se añaden controles de dados de golpe.
