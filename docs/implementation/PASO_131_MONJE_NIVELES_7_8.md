# Paso 131 — Monje niveles 7 y 8

## Base y alcance

Base: commit `886b5f29de1a6aaa40397bea051d9825bc2929ed` (paso 130), cuyos 14 blobs coinciden con la entrega anterior. SRD 5.2.1, pp. 50–51 (tabla de Monje, Evasion y Ability Score Improvement). Se mantiene la progresión individual mediante `LevelUpDialogFrame`, `LevelUpHitPointsPicker` y `LevelDownDialog`, con dos niveles por entrega y sin aplicador.

## Reglas y decisiones

- Nivel 7: Evasión. Si una salvación de Destreza normalmente permite recibir mitad del daño, éxito implica cero daño y fallo mitad. No funciona en estado Incapacitado. Solo se muestra en Rasgos; no se modelan el resultado de la salvación ni el daño entrante como estado de combate. No es resistencia permanente ni cambia el bono de salvación.
- Nivel 8: segunda elección de mejora o dote. `level8Improvement` es obligatoria desde nivel 8 y no debe aparecer antes. Se mantiene la elección de nivel 4. Se aplican cronológicamente al origen, con `otherFeats` para validar la segunda dote contra la primera. Se aplican las competencias, bonificaciones de iniciativa y conjuros concedidos de cada fuente, con identificación de nivel y sin duplicar competencia.
- Ambas subidas añaden un d8 natural elegido (promedio 5 o resultado), un punto disponible de concentración y conservan el daño previo, incluidos cero PG, usos de Metabolismo extraordinario y usos gastados de Plenitud corporal. La bajada elimina el último dado y un punto disponible (mínimo cero), y solo los rasgos/elecciones propios del nivel retirado. Si cambia SAB, se recalcula el máximo de Plenitud corporal, sin recuperar usos gastados.
- Competencia +3, dado marcial d8 y movimiento sin armadura +15 pies en ambos niveles. Caída lenta escala a 35/40; Desviar ataques y Metabolismo extraordinario escalan con el nivel. No se crean recursos ni tiradas adicionales, ni se restaura la gestión de dados de golpe en Recursos.
- Esquema 6 sin migración; instantáneas de niveles anteriores siguen siendo válidas. Las fuentes múltiples de un mismo conjuro conservan el comportamiento existente de la biblioteca (primera fuente para la tirada, listado de fuentes separado).

## Pruebas y aceptación

Se añaden 12 casos en `monk-level-7-8-131.test.ts`: progresión, acumulación de mejoras, CON retroactiva, conservación de recursos, retroceso, límites y repetición de dotes, competencias, magia por fuente, rasgos, descansos, persistencia y cero PG. Se adaptan las expectativas del límite implementado de los pasos 128, 129 y 130 sin eliminar las comprobaciones anteriores. Se ejecutan casos aislados mediante adaptador de aserciones Node y dependencias simuladas; esto no sustituye Vitest, ESLint, TypeScript ni una prueba de integración con el repositorio completo. Pendiente `pnpm lint`, `pnpm test`, `pnpm build`, `pnpm dev` y revisión visual local.

Siguiente entrega: niveles 9 y 10 (Movimiento acrobático, Concentración intensificada y Autorrestauración).
