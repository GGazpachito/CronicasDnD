# Paso 169 · Pícaro nivel 20 y defensas compactas

Fecha: 17/12/2026. Base: paso 168, commit `4759129a0d7f823833c88923b9019b5e4e27e849`; CI de la base 50029051479, correcta. Entrega incremental de archivos completos, sin aplicadores, no publicada por el asistente.

## Referencia y alcance reglamentario

[SRD 5.2.1 oficial](https://media.dndbeyond.com/compendium-images/srd/5.2/SRD_CC_v5.2.1.pdf), p. 63, nivel 20 (Stroke of Luck). Una vez por descanso corto o largo, si el jugador falla una prueba de d20, puede tratar su dado como 20. El resultado ajustado conserva el modificador y no implica éxito automático en pruebas de característica o salvaciones. El jugador confirma el fallo, no el motor. Un ataque corregido obtiene resultado de dado 20 y por ello se marca crítico; la casilla de crítico sigue editable. Para Ofensiva irresistible en ataque de arma se considera el 20 efectivo del rasgo, no se duplica su daño fijo.

| Valor | Nivel 19 | Nivel 20 |
|---|---:|---:|
| Competencia | +6 | +6 |
| Dados de golpe | 19d8 | 20d8 |
| Furtivo | 10d6 | 10d6 |
| Pericias | 4 | 4 |
| Maestrías | 2 | 2 |
| Vinculaciones | 4 | 4 |
| Golpe de suerte | — | 1/descanso corto o largo |

## Arquitectura y control manual

- El motor habilita nivel 20, añade un estado opcional `strokeOfLuckUsed: true` válido solo en ese nivel y conserva los demás estados. `consumeRogueStrokeOfLuck` valida un único uso; `applyRogueStrokeOfLuck` calcula 20 + modificador y conserva el dado elegido original. No genera una nueva tirada ni determina el fallo. No ofrece reemplazo de un 20 ya obtenido.
- `D20Correction` es un contrato opcional compartido; solo el Pícaro de nivel 20 lo proporciona. Las tiradas ordinarias de habilidades, características y salvaciones muestran la acción después de tirar. Talento fiable no se suma al 20: el dado efectivo sustituye al anterior. Iniciativa no tiene un fallo que corregir, por lo que no se ofrece la acción ahí.
- Ataques de arma: el cierre de la última tirada conserva modalidad, perfil, dado y modificador. La corrección usa la disponibilidad vigente de la clase y conserva los dados reales en la tarjeta. Se marca daño crítico; el usuario puede cambiarlo. El callback de ataque recibe 20 para Ofensiva irresistible si está presente. No se calcula automáticamente el daño del arma ni el furtivo.
- Ataques mágicos en las fichas de conjuros: acción tras tirar d20, marca crítico si se corrige. Pergaminos: se ofrece en la prueba de Arcanos fallida y se compara el nuevo total con su CD. No requiere que el pergamino o conjuro figure como objeto en inventario.
- Recursos: indicador 1/1 o 0/1 y registro manual para tiradas físicas, de herramientas, salvaciones de muerte u otras pruebas resueltas fuera del componente. Los recursos se comparten entre módulos. Los descansos reinician Golpe de suerte; tirar iniciativa no lo recupera. Los resultados antiguos quedan invalidados con el cambio de sesión o revisión de tiradas (descansos/ediciones).
- Subida 19→20: solo PG y rasgo. Descenso 20→19: elimina rasgo y estado de uso, conserva beneficio épico y estado compatible, inventario, daño sufrido, PG temporales y compañeros. Sigue esquema de guardado 9, sin nuevas dependencias ni migración.

## Defensas: diagnóstico y solución

La lista usaba `.overview-record strong` con `white-space:nowrap`, por lo que una lista extensa de nombres no podía ajustarse al ancho del módulo. Se ha sustituido por grupos verticales propios y texto con salto de línea, `min-width:0`, `overflow-wrap:anywhere` y fuente de 12 px (11 px para listas de más de ocho protecciones o contenedores estrechos). El cuerpo tiene 116 px de alto, desplazamiento vertical interno y no permite expansión horizontal. No se oculta ningún nombre. El panel principal permanece presente con texto de estado vacío para evitar la reordenación de módulos al activar o desactivar las protecciones. La vista secundaria de Forma salvaje conserva la opción de ocultar el panel vacío.

Escurridizo se retira de la composición de `footerContent` del Pícaro; la regla permanece intacta en `rogueTraits` (nivel 18), pestaña Rasgos. No se cambia su efecto ni se añaden controles de enemigos.

## Verificación

- Tipado estricto del motor completo con TypeScript disponible.
- 14 casos nuevos de nivel 20: progresión, corrección de d20 en ventaja/desventaja, Talento fiable, modificador negativo, recurso único, validación, descansos, guardado, descenso, furtivo, Ofensiva irresistible, pergaminos y recorrido 1–20–1. 130 casos específicos del Pícaro, 1.911 totales, sin fallos en ejecutor compatible con Vitest que carga el código interno real del proyecto. No equivale a Vitest original ni al build.
- Chromium en una maqueta aislada con el CSS real y marcado equivalente al componente y sus tarjetas vecinas. Se midieron rectángulos y desbordamiento al pasar de 0 a 11 resistencias de Espíritu nocturno y a 27 protecciones (resistencias, inmunidades de daño y de condiciones). Anchos de viewport: 360, 460, 700, 1024, 1440 px. En los cinco, la geometría del panel y las tarjetas vecinas permaneció idéntica, sin desbordamiento horizontal. Las 11 resistencias cabían sin scroll; la lista de 27 necesitó scroll vertical interno, cuyo funcionamiento se comprobó. Esta prueba no ejecutó la app React completa.
- Pendientes de aceptación: pnpm lint, pnpm test, pnpm build, pnpm dev, prueba de la interfaz real y persistencia PostgreSQL. El entorno no tiene pnpm ni las dependencias externas instaladas, y la resolución DNS del registro npm no está disponible.

## Prueba de aceptación local

1. Subir de 19 a 20: PG adicionales, 20d8, furtivo 10d6, rasgo y contador 1/1.
2. Tirar habilidad, característica, salvación y ataque; tras confirmar un fallo, aplicar Golpe de suerte. Ver dado original, 20 + bono, 0/1 y ausencia de nueva tirada. En un ataque verificar que la casilla de crítico está marcada y que el daño/los dados furtivos se tiran por separado.
3. Verificar que no puede gastarse dos veces ni se recupera con iniciativa. Probar ambos descansos y registro manual, guardar/cargar con el uso gastado.
4. Probar Arcanos de pergamino y un ataque mágico; usar el registro manual para tiradas externas.
5. En Espíritu nocturno, activar y desactivar penumbra; comprobar el ancho y la altura del panel sin mover las tarjetas vecinas. Si se acumulan inmunidades, comprobar el scroll interno. Revisar otros personajes que usen SharedDefensesPanel.
6. Escurridizo permanece en Rasgos y no aparece como texto suelto en Principal. Descender 20→19, comprobar beneficio épico conservado y recurso de suerte retirado.

Siguiente entrega: auditoría integral del Pícaro antes de comenzar otra clase.
