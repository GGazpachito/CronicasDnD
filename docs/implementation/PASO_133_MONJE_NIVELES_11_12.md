# Paso 133 — Monje niveles 11 y 12

Base: paso 132, commit `08f7e4c68fb2a920c8d85c02613ba3d2f09f9653`. Alcance: dos niveles de desarrollo, transiciones individuales en la hoja. Referencia SRD 5.2.1, tabla de Monje y rasgo Fleet Step de Guerrero de la Mano Abierta; https://www.fantasygrounds.com/library/5e/dd-srd-5-2-1/classes (reproducción del SRD), documento original https://media.dndbeyond.com/compendium-images/srd/5.2/SRD_CC_v5.2.1.pdf.

## Reglas y diseño

- Nivel 11: dado marcial d10, 11 puntos de concentración, Paso veloz (uso adicional de Paso del viento tras otra acción adicional). Sin gestión de acciones o contador nuevo. Se mantiene competencia +4 y movimiento sin armadura +20 pies.
- Nivel 12: 12 puntos de concentración y tercera elección de mejora o dote mediante FeatChoicePicker. Se conservan las elecciones de niveles 4 y 8; se validan y proyectan las tres en orden cronológico. Los cambios de CON recalculan todos los PG; los de SAB cambian CD y máximo de Plenitud corporal sin devolver usos gastados.
- Redirección 2d10 + DES, Defensa paciente 2d10 PG temporales, Plenitud corporal 1d10 + SAB, Metabolismo extraordinario 1d10 + nivel. La reducción de Desviar ataques continúa siendo 1d10 + DES + nivel. Caída lenta reduce 55/60 puntos. Las vistas reutilizan los componentes de tirada y recursos existentes.
- Guardado v6: se exige `level12Improvement` solo a partir de nivel 12; no hay cambio de estado ni migración SQL. Los retrocesos conservan daño compatible, elecciones restantes, equipo, recursos compatibles y PG temporales. Los dados de golpe permanecen fuera del módulo de recursos.

## Validación

Se añaden 12 pruebas Vitest en `monk-level-11-12-133.test.ts` y se actualizan las expectativas de nivel máximo de los pasos 128–132. Las 12 pruebas nuevas y 49 de regresión (pasos 129–132) pasaron con un adaptador local de aserciones Node y dependencias simuladas. Esto no equivale a ejecutar Vitest ni a verificar todo el proyecto. Pendientes: lint, Vitest completo, build y revisión visual en el entorno local.

Siguiente: nivel 13 (Desviar energía) y 14 (Superviviente disciplinado y aumento de movimiento sin armadura). Entrega mediante archivos completos sin aplicador.
