# Paso 135 — Monje niveles 15 y 16

Base: commit `903151de8632d6f582b9a2157941a64c0a4fd6ac` (paso 134). Entrega incremental mediante archivos completos, sin instalador.

## Alcance y reglas

- Nivel 15: Concentración perfecta (SRD 5.2.1, p. 52). Al tirar iniciativa sin Metabolismo extraordinario, recuperar hasta 4 puntos si se tienen 3 o menos. No concede PG ni consume un recurso adicional.
- Nivel 16: cuarta dote o mejora de característica (SRD 5.2.1, pp. 51–52). Se guarda como `level16Improvement`; usa `FeatChoicePicker` y las reglas compartidas de dotes, comprobando las elecciones de 4, 8 y 12.
- Ambos niveles: dado marcial d10, competencia +5, incremento de movimiento sin armadura +25 pies. Concentración 15/16, reducción de Caída lenta 75/80 y un d8 de PG adicional por nivel (promedio 5 o tirada).
- La iniciativa permite seleccionar voluntariamente Metabolismo extraordinario, que recupera todo y cura nivel + dado marcial; si no se elige, el motor aplica Concentración perfecta. `SharedPrincipalSheet` ofrece el control opcional y avisa tras una tirada válida. El estado de Metabolismo sigue visible en Recursos. No se altera el resto de clases.
- Subidas y bajadas adyacentes preservan los PG perdidos, temporales, usos gastados y datos compatibles. La cuarta elección se retira al bajar de 16 a 15; Concentración perfecta desaparece al bajar a 14. Esquema 6, sin migración SQL.

## Validación

Se agregan 12 pruebas de los niveles 15–16 y se actualizan las expectativas de nivel máximo en pruebas históricas. Se comprueban casos de iniciativa con 0–3, 4 y más puntos; exclusión de Metabolismo, usos gastados, dotes, PG retroactivos, descenso y guardados. Se ejecutan 85 casos (12 nuevos y 73 de regresión) mediante un adaptador de aserciones Node y dependencias simuladas. Esto no es una ejecución de Vitest del repositorio completo. Pendientes: lint, Vitest, build y aceptación visual en el entorno local.

## Siguiente paso

Niveles 17–18: Palma vibrante, dado marcial d12 y Defensa superior. Mantener efectos de duración y decisiones de objetivo separados de la automatización de turnos.

Fuente oficial: https://media.dndbeyond.com/compendium-images/srd/5.2/SRD_CC_v5.2.1.pdf (CC BY 4.0, ver NOTICE.md del repositorio).
