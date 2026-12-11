# Paso 118 — Druida nivel 18 y Conjuros de bestia

## Objetivo y alcance

Continuar el Druida SRD 5.2.1 desde el paso 117. Base contrastada: commit `1000bf6809096a5f76e84887b6449510fa5eee48`. Fuente normativa: D&D SRD 5.2.1, pp. 41 y 43 (CC BY 4.0); [reglas de clase D&D 2024](https://www.dndbeyond.com/sources/dnd/br-2024/character-classes). Se añaden veinte preparados en total, la tercera ranura de nivel 5 y Conjuros de bestia. No hay nuevas bestias, conjuros ni dotes en este nivel.

## Decisión técnica: identidad de ranuras

El esquema 5 guarda un vector booleano de ranuras, ordenadas por nivel. `true` representa gastada. La subida 17→18 no añade el nuevo elemento al final, pues allí se interpretaría como una ranura de nivel 9. Inserta `false` en el índice 15 (base cero) y conserva el resto del vector. El descenso elimina ese índice, incluso si se gastó la nueva ranura. Las ranuras antiguas de nivel 6–9 se desplazan un índice y conservan sus estados. La interfaz agrupa el vector con `druidSlotLevel` en lugar de duplicar rangos fijos; el panel de Recuperación natural también deriva sus ordinales de esa función. Esta solución es compatible con los guardados anteriores sin migración. Se mantienen los PG perdidos compatibles, inventario, cargas, forma activa conocida, Santuario y los registros de recuperaciones diarias.

## Conjuros de bestia

Con Forma salvaje activa, el nivel 18 permite lanzar conjuros salvo los que requieren componentes materiales con coste especificado o que se consumen. En niveles inferiores se presenta el aviso general de imposibilidad de lanzamiento. `druidBeastSpellAdvice` devuelve tres estados: permitido por esta regla, restringido o pendiente de revisar. Utiliza los componentes del registro compartido y un conjunto de IDs de excepciones conocidas, porque algunas fichas antiguas solo indican `M` sin coste ni consumo. No presume que una ficha incompleta sea suficiente para confirmar el lanzamiento. La clasificación de componentes es orientativa, no una auditoría exhaustiva de todas las fichas del Libro maestro; la mesa consulta el SRD si faltan datos. No concede conjuros nuevos ni sustituye sus requisitos ordinarios.

En Hechizos se proyecta el aviso junto a las reglas mediante `SpellRollAdjustments.notes`. La pestaña Forma salvaje ofrece acceso a Hechizos con la transformación activa. Rasgos y el asistente de nivel describen la nueva capacidad. No se automatizan objetivos, duración de conjuros, componentes, gasto de ranuras o finalización de la transformación. La regla no altera los bloques originales del Bestiario ni las fichas globales.

## Validación

- Cuatro pruebas nuevas en `druid-level-18-beast-spells-118.test.ts`: conservación de gastos y estado, agrupación y recuperación, reglas de componentes, validación de historial y preparados.
- Ejecución aislada: cuatro pruebas superadas mediante el motor Druida y Bestiario reales, con dependencias ausentes simuladas, incluida una reconstrucción parcial del catálogo; el arnés de prueba no es Vitest y no se distribuye.
- Transpilación sintáctica TypeScript/TSX de los seis archivos de código: correcta. No equivale a comprobación de tipos completa.
- Pendiente de ejecución local: `pnpm lint`, `pnpm test`, `pnpm build`, prueba visual con `pnpm dev` (no se pudo clonar el repositorio completo en el entorno de ejecución).
- Prueba manual: gastar ranuras de nivel 5, 6, 8 y 9; subir a 18; comprobar la nueva ranura disponible; guardar y cargar; transformarse, consultar Sanar, Rayo lunar y Revivir; descender a 17 y comprobar el retorno de los gastos y avisos.

## Próximo paso

Nivel 19: beneficio épico o dote alternativa mediante el sistema transversal, con la progresión mágica correspondiente y descenso reversible.
