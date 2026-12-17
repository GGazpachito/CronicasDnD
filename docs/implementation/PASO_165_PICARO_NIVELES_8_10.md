# Paso 165 — Pícaro niveles 8–10

## Base y alcance

Base: paso 164, commit `15a7796caba85487be73fc6478a1d96cd214a353`; CI 50016745565 satisfactoria. Se agrupan tres niveles por entrega según solicitud del usuario, sin cambiar el ascenso individual. Referencia: SRD 5.2.1, pp. 62–64, https://media.dndbeyond.com/compendium-images/srd/5.2/SRD_CC_v5.2.1.pdf (CC BY 4.0, atribución en NOTICE.md).

| Nivel | Competencia | Furtivo | Pericias | Maestrías | Mejora o dote | Rasgo nuevo |
|---|---|---|---|---|---|---|
| 8 | +3 | 4d6 | 4 | 2 | Segunda | — |
| 9 | +4 | 5d6 | 4 | 2 | — | Sigilo supremo |
| 10 | +4 | 5d6 | 4 | 2 | Tercera | — |

## Diseño

- Las elecciones de mejora se registran en `level8Improvement` y `level10Improvement` y se aplican cronológicamente con `otherFeats`, junto a la elección de nivel 4. Se amplía la unión de niveles del método compartido para admitir 10. Se mantiene la procedencia de las competencias y de los conjuros concedidos por cada dote. Las pericias iniciales se validan frente al origen; las de nivel 6 frente al origen y dote de nivel 4, no frente a competencias adquiridas posteriormente. La selección inicial de mejora evita elegir +2 DES cuando supera el máximo de 20, si hay otra puntuación adecuada.
- Sigilo supremo añade `stealth` (Ataque sigiloso) al catálogo de Golpe astuto desde nivel 9. Coste 1d6 previo al crítico; sin CD. Si la condición Invisible proviene de Esconderse, el ataque no la termina si al concluir el turno se está tras cobertura de tres cuartos o total. El jugador confirma la situación; no se crean estados, interruptores, controles de equipo ni restricciones situacionales. Veneno permanece disponible sin kit registrado. Se filtran las opciones por nivel y se descarta la selección inválida al descender.
- Ascensos y descensos reversibles con conservación del daño, PG temporales, equipo, maestrías, pericias y dados gastados compatibles. Guardado esquema 9, campos opcionales históricos, sin migración. Sin dependencias nuevas.

## Validación

12 pruebas nuevas, 75 pruebas específicas del Pícaro, 1856 pruebas totales superadas mediante ejecutor local compatible con aserciones de Vitest (no Vitest original), con dependencias internas reales. Tipado estricto del motor con tsc superado. Pruebas sobre progresión, dotes repetibles y no repetibles, competencia histórica, magia por origen de dote, Sigilo supremo, costes y críticos, descansos, descenso y contrato de guardado/API. Pendiente `pnpm lint`, `pnpm test`, `pnpm build`, prueba visual en `pnpm dev` y PostgreSQL real; no están instaladas las dependencias externas en el entorno de trabajo. No se ha escrito en GitHub.

## Aceptación local

1. Subir de 7 a 8, elegir mejora/dote y comprobar PG, CA y tiradas.
2. Subir a 9, comprobar competencia +4, furtivo 5d6 y Ataque sigiloso de 4d6 (8d6 crítico). No debe pedir CD ni bloquear por cobertura/invisibilidad.
3. Subir a 10, comprobar tercera mejora/dote, guardado/carga y descenso a 7. Deben conservarse las elecciones históricas compatibles y retirarse las posteriores al nivel actual.
4. Confirmar Veneno sin kit, ausencia del módulo específico de herramientas y las demás clases.

Siguiente: niveles 11–13 (Golpe astuto mejorado, cuarta mejora o dote y Uso de objetos mágicos del Ladrón).
