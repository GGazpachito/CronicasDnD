# Paso 153 — Bárbaro niveles 2 y 3 y controles transversales

Base: paso 152, commit `6f60e08780d712b30eb5583251d43d4b6d4d202a`, CI 49783790243 satisfactoria. Fecha: 16/12/2026.

## Alcance reglamentario

Referencia: [SRD 5.2.1, CC BY 4.0](https://media.dndbeyond.com/compendium-images/srd/5.2/SRD_CC_v5.2.1.pdf), Bárbaro pp. 28–30; entrenamiento con armadura p. 92. El nivel 2 añade Sentido del peligro y Ataque temerario. El nivel 3 añade Conocimiento primigenio (competencia adicional y opción de Fuerza en cinco habilidades durante Furia), Senda del Berserker y Frenesí. Frenesí añade 2d6 del tipo de daño del ataque válido, 4d6 en crítico, una vez en el primer impacto válido del turno propio, si Furia y Ataque temerario están activos. Furia pasa de dos a tres usos en nivel 3; su bono de daño sigue en +2. Competencia +2 y dos maestrías. PG: d12 o media 7 más Constitución, mínimo 1 por nivel posterior al primero.

## Decisiones de interfaz y motor

- Furia: interruptor compacto e independiente de las cargas. Los diamantes permiten gastar o recuperar manualmente un uso, sin acoplar la activación al contador (puede marcarse activa con cero usos para permitir declarar el último uso ya gastado). Descansos recuperan uno/todos y terminan el efecto. Se mantiene la finalización al llegar a 0 PG o equipar armadura pesada. Se elimina el estado general de incapacitado y su control; otras causas de finalización corresponden al jugador. La concentración y duración se resuelven en mesa.
- Sentido del peligro: ventaja de salvaciones de Destreza, con control específico compacto para suspender el rasgo si corresponde. Ataque temerario: declaración manual hasta el turno siguiente, ventaja en ataques de Fuerza y advertencia de ventaja de los ataques recibidos. Frenesí: confirmación manual del primer impacto válido, con tirada integrada en el daño, sin cargas adicionales. No se simulan turnos ni objetivos.
- Conocimiento primigenio: selección de competencia de la lista de clase, con alternativa explícita de mesa si todas ya se poseen. Durante Furia, selección de Fuerza para Acrobacias, Intimidación, Percepción, Sigilo o Supervivencia. Se conserva el entrenamiento de habilidad, no se modifica Percepción pasiva automáticamente.
- Las siete clases usan el mismo componente de tiradas puras de característica. Se presentan los seis botones siempre, con el modificador de la característica y sin competencia por defecto. Los modos de estas tiradas son independientes de las salvaciones. Se incorpora la desventaja de Fuerza/Destreza por armadura sin entrenamiento donde corresponde. No constituye una auditoría integral de las seis clases anteriores.
- Ascensos y descensos individuales conservan daño, PG temporales, equipo y recursos dentro de sus nuevos límites. El esquema 8 se mantiene; el campo legado `incapacitated` se acepta y elimina al normalizar guardados anteriores. No hay migraciones ni dependencias nuevas.

## Validación

Comprobación estricta de tipos del motor completo superada con TypeScript. 1664 casos superados, 0 fallos (16 nuevos, 14 del Bárbaro nivel 1 ajustados a los nuevos contratos, 1634 restantes), con ejecutor compatible con las aserciones de Vitest y código real de las dependencias internas. No equivale a Vitest original. La instalación de dependencias de npm sigue bloqueada por DNS; están pendientes `pnpm lint`, `pnpm test`, `pnpm build`, revisión visual en `pnpm dev` y persistencia real en PostgreSQL. No se ha modificado GitHub.

Validación manual: activar/desactivar Furia sin cambiar cargas; gastar y recuperar manualmente, comprobar límites y descansos; subir 1→2→3 y bajar 3→2→1; comprobar ventaja de Destreza solo en salvaciones por Sentido del peligro; probar Ataque temerario con Fuerza y Destreza; Frenesí normal/crítico y reinicio manual; probar habilidad primigenia entrenada y no entrenada; abrir cada una de las siete clases y realizar tiradas de las seis características; verificar carga de guardados anteriores.

Siguiente paso 154: Bárbaro niveles 4 y 5 (mejora o dote, Ataque adicional, Movimiento rápido y tercera maestría).
