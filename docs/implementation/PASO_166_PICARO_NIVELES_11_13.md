# Paso 166 · Pícaro niveles 11–13

## Base y fuente

Paso 165 aceptado: commit `4f6c25c48bb3ec9cbf4124b462af540bf1a3fe63`, CI 50019798239 satisfactoria. Referencia: [System Reference Document 5.2.1](https://media.dndbeyond.com/compendium-images/srd/5.2/SRD_CC_v5.2.1.pdf), pp. 62–64, Wizards of the Coast, CC BY 4.0. Se han contrastado los rasgos de las páginas 63–64.

| Nivel | Competencia | Ataque furtivo | Novedades |
|---|---:|---|---|
| 11 | +4 | 6d6 | Golpe astuto mejorado |
| 12 | +4 | 6d6 | Cuarta mejora o dote |
| 13 | +5 | 7d6 | Uso de objetos mágicos |

## Motor e interfaz

- `rogueCunningStrikePlan` acepta una selección individual o una lista. Nivel 11 permite hasta dos efectos distintos; se suman los costes antes de calcular críticos. Se mantiene la llamada individual anterior. El segundo selector aparece solo cuando hay un primer efecto seleccionado; ambos se limpian después de la tirada. No se comprueba cobertura, posesión de kit ni objetivos.
- `level12Improvement` se añade al historial de elecciones; se recalculan las características y los rasgos concedidos por dotes sin alterar las pericias históricas de nivel 6.
- `validateMagicWards` y el diario de inventario aceptan una capacidad explícita de 3 o 4; el límite por defecto sigue siendo 3. Las funciones de consulta admiten cuatro vinculaciones válidas para calcular CA, salvaciones, resistencias y armas equipadas. El Pícaro reproduce su historial con capacidad 4 y valida el estado final según el nivel. Esto permite leer un historial de nivel 13 en un personaje que haya descendido y ya se haya desvinculado del cuarto objeto. La UI muestra el número de vinculaciones en Equipo. Al descender 13→12, se añade una operación de desvinculación del cuarto objeto en orden de inventario si existe. La vista previa informa de la política; el jugador puede desvincular otro antes de bajar si prefiere conservar el cuarto. No se elimina ningún objeto.
- `rogue-magic-device.ts` y `RogueMagicDevicePanel`: en Equipo, d6 para conservar cargas (6), y ayuda de pergaminos con selección de nivel. Trucos y nivel 1 sin prueba; niveles 2–9, Arcanos (Inteligencia), CD 10 + nivel. Se respeta el modo de tirada y Talento fiable si se tiene competencia en Arcanos. Se conserva el dado original. La lectura del conjuro, los efectos y la eliminación/gasto de consumibles permanecen manuales. No se presupone que el inventario contenga los pergaminos o cargas ni se generan espacios de conjuro.
- Se conserva el esquema JSON 9 y la navegación compartida. No se añaden dependencias ni migraciones.

## Validación

- 15 pruebas nuevas de progresión, elecciones, costes, críticos, inventario, guardado, descenso, tiradas y Talento fiable; 90 casos del Pícaro en total.
- Regresión de 1871 casos (1856 previos + 15 nuevos), sin fallos, mediante ejecutor compatible con las aserciones de Vitest usando dependencias internas reales. Tipado estricto de `packages/rules-engine/src/*.ts` superado.
- Pendientes `pnpm lint`, `pnpm test` (Vitest original), `pnpm build`, validación visual y PostgreSQL real. El entorno no dispone de las dependencias externas instaladas.
- Prueba manual: ascender 10→13; dos efectos y crítico, elección de dote de nivel 12, cuatro vinculaciones con efectos pasivos, d6 y pergaminos con Arcanos; guardar y cargar; descender 13→10 y verificar límite de tres, objetos conservados y retirada de la cuarta dote y el segundo efecto. Confirmar que las demás clases siguen limitadas a tres vinculaciones y que sus ataques e inventarios funcionan.

Próximo paso: niveles 14–16.
