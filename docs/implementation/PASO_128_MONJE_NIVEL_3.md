# Paso 128 — Monje nivel 3 y Guerrero de la Mano Abierta

Base: `1a96ccc1c4e78fd937905f2803714ed95cb96807`. Fuente: [SRD 5.2.1](https://media.dndbeyond.com/compendium-images/srd/5.2/SRD_CC_v5.2.1.pdf), pp. 50–52, CC BY 4.0. Resúmenes propios de reglas.

## Alcance
- Subida 2→3 con asistente común, elección explícita de única subclase disponible y d8 (promedio 5). Se mantienen CA, velocidad, competencia y d6 marcial. Concentración máxima 3.
- Desviar ataques: reacción ante impacto con componente contundente, perforante o cortante. Reduce daño total por 1d10 + DES + nivel; al anularlo, redirección por 1 punto, 2 dados marciales + DES, salvación DES contra CD de concentración, mismo tipo de daño. Alcance 5 pies para ataque cuerpo a cuerpo o 60 pies para ataque a distancia sin cobertura total. Dos botones en Recursos; no se aplican PG, no se gestionan objetivos, tipo mixto, reacciones ni turnos. Pulsar Redirigir declara que se cumple la condición; no se exige una tirada previa en la web. El gasto usa el mismo contador general.
- Técnica de la Mano Abierta en Rasgos, sin panel ni gasto extra: por cada impacto de Ráfaga de golpes, desconcertar (sin ataques de oportunidad hasta inicio del siguiente turno del objetivo), empujar (salvación FUE, hasta 15 pies) o derribar (salvación DES). CD dinámica.
- Esquema 6: subclase `open_hand` obligatoria en nivel 3, ausente antes. Sin migración SQL. Historial de d8 por nivel, preservación de daño compatible y cero PG, temporales, dados gastados, inspiración y metabolismo. Subida añade solo un punto; descenso 3→2 resta uno, mínimo cero. Se retiran subclase y dado de nivel 3. Descansos globales existentes recuperan concentración y largo restaura metabolismo.
- Galería, encabezado y editor muestran subclase solo desde nivel 3. No se toca el módulo de ataques simplificado.

## Regresión y aceptación
Se conserva la corrección 127.1 de alias en la página, y se versiona 127.2: catálogo de dados de golpe en test 70 incluye Monje. La base remota aún contenía la expectativa de cuatro clases. Se adaptan las expectativas de nivel no implementado del test 127. Diez pruebas nuevas. Validación completa local pendiente: lint, test, build y revisión visual.

Comprobar subida/cancelación, selección de subclase, encabezado/galería, 3 puntos, dos tiradas de Desviar ataques, gasto, descansos, CD al editar SAB, técnica en Rasgos, bajada y guardado v6. Siguiente: nivel 4, dote o mejora y Caída lenta.
