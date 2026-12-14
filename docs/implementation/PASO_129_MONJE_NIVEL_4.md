# Paso 129 — Monje nivel 4, recursos y resultados de tiradas

## Base y alcance

Base publicada: `1a96ccc1c4e78fd937905f2803714ed95cb96807` (paso 127). Base funcional local: paso 128 y parche 128.1, confirmados por el usuario. Los archivos del Monje se obtienen del contenido completo del parche 128.1 y los archivos comunes de la revisión publicada. No se sustituye el historial de documentación de los pasos anteriores. Entrega de archivos completos, sin instalador.

Fuente de reglas: SRD 5.2.1, p. 51, https://media.dndbeyond.com/compendium-images/srd/5.2/SRD_CC_v5.2.1.pdf (CC BY 4.0, ver NOTICE.md).

## Progresión

- Nivel 4 jugable con competencia +2, 1d6 de Artes marciales, cuatro puntos de concentración, movimiento sin armadura +10 pies y 4d8 de dados de golpe totales.
- Nueva elección persistida `level4Improvement` del catálogo común, obligatoria desde nivel 4 y ausente en niveles anteriores. Se reutilizan `FeatChoicePicker`, `applyFighterAbilityImprovement`, `LevelUpDialogFrame` y `LevelUpHitPointsPicker`. +2 a una característica, +1 a dos distintas u otra dote admitida por el catálogo. Se respetan los requisitos ya existentes del catálogo y no se añaden nuevos filtros para el Monje. Presa aumenta FUE o DES; Competente añade habilidades y herramientas sin acumular competencia; Iniciado en la Magia añade conjuros con `source: level_feat`, `sourceInstance: nivel 4` y característica propia; Alerta añade competencia a iniciativa si corresponde. Ataque salvaje y las consecuencias situacionales de Presa se describen según el catálogo, sin adjudicación de turnos, agarres ni objetivos. El tipo de contexto de dotes y beneficios épicos admite ahora `monk`; no se implementa todavía el nivel 19.
- `Caída lenta`: reacción que reduce 5 × nivel de Monje, 20 puntos en nivel 4. Se proyecta como `slowFallReduction` y aparece solo en Rasgos. No descuenta PG automáticamente.
- Subida 3→4: se conserva la cantidad de PG perdidos y se mantiene cero PG si el personaje estaba a cero; se agrega el resultado natural del nuevo d8 (promedio 5 o tirada). Se recalculan todos los PG con la Constitución definitiva y el bono de especie. La concentración aumenta en un punto sin recuperar los puntos gastados. No se reinicia Metabolismo extraordinario ni otros estados.
- Bajada 4→3: retira exclusivamente dote y dado de nivel 4, Caída lenta y un punto máximo de concentración; preserva subclase, equipo y estado compatible. El diálogo común muestra la elección retirada, PG, CA, CD y concentración. El guardado mantiene esquema 6, sin migración SQL.

## Interfaz

Recursos del Monje deja de mostrar dados gastados y selector de gasto; el descanso corto llama a `shortRestMonk(input,state)` sin tiradas. El total de d8 permanece como dato en la cabecera de PG. El descanso largo conserva el comportamiento previo. El estado antiguo `spentHitDice` sigue siendo legible y compatible. Las dos tiradas de Desviar ataques usan `WeaponRollCards`, con el modificador y total calculados por el motor. Se conserva el gasto de un punto al redirigir y no se exige una tirada previa realizada desde la página.

Ver el contrato actualizado: [Recursos y tiradas](../architecture/CONTRATO_RECURSOS_Y_TIRADAS.md).

## Validación y estado de roadmap

Se incorporan doce pruebas automatizadas (nivel, PG, estadísticas, dotes, magia, competencias, concentración, guardado, descenso y descansos) y se adapta la expectativa histórica del paso 128 al nuevo máximo. Se requiere ejecutar `pnpm lint`, `pnpm test`, `pnpm build` y validar visualmente en el repositorio completo. La comprobación aislada no sustituye la integración.

Siguiente: paso 130, nivel 5 — Ataque adicional, Artes marciales d8, competencia +3, cinco puntos de concentración y Golpe aturdidor. La Mano Abierta mantiene su siguiente rasgo en nivel 6. El objetivo general continúa siendo completar las doce clases del SRD antes de la fase de cuentas y módulos.
