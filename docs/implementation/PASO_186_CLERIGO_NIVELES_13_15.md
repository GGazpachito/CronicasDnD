# Paso 186 · Clérigo niveles 13–15

Paso 185 aceptado. Referencia: [SRD 5.2.1, pp. 36–40 y sección de conjuros](https://media.dndbeyond.com/compendium-images/srd/5.2/SRD_CC_v5.2.1.pdf), CC BY 4.0, resúmenes propios de reglas.

| Nivel | Competencia | Trucos | Preparados ordinarios | Espacios 1/2/3/4/5/6/7/8 | Canalizar | Intervención |
| --- | --- | --- | --- | --- | --- | --- |
| 13 | +5 | 5 | 17 | 4/3/3/3/2/1/1/0 | 3 | 1 |
| 14 | +5 | 5 | 17 | 4/3/3/3/2/1/1/0 | 3 | 1 |
| 15 | +5 | 5 | 18 | 4/3/3/3/2/1/1/1 | 3 | 1 |

Taumaturgo concede un truco adicional. Los diez preparados del Dominio de la Vida se cuentan aparte.

## Cambios

- **Intervención divina:** se conserva el rombo con el estado disponible/gastado, marcable y desmarcable a voluntad. Se elimina el selector de conjuros, la vista de reglas y tiradas específica y el botón de lanzamiento. Se retiran los adaptadores y la función de activación que ya no tienen consumidor. Puede corregirse incluso si el personaje tiene 0 PG; no es una simulación del lanzamiento. La elección del conjuro y su resolución pertenecen a la mesa. El gasto no altera preparados, ranuras ni Canalizar. Descanso largo recupera el uso, corto no. No cambia la estructura de guardado.
- Nivel 13: competencia +5, 17 preparados ordinarios, nuevo espacio de nivel 7 y Chispa divina 3d8 + SAB con una sola tirada de daño o curación. Se recalculan ataque, CD y pruebas competentes.
- Nivel 14: la elección original de Golpes benditos se conserva. Golpe divino pasa a 2d8 adicionales, 4d8 en crítico, con el interruptor de Ataques de nivel 7 y las mismas tarjetas. Lanzamiento de conjuros potente conserva su bono de SAB y añade la posibilidad de conceder 2 × modificador de SAB PG temporales al dañar con un truco de Clérigo. Cantidad calculada en Rasgos y Llama sagrada; se resuelve el beneficiario manualmente y los PG temporales propios se registran en el módulo existente. No se crea contador ni selector de objetivos.
- Nivel 15: primer espacio de nivel 8 y 18 preparados ordinarios. Se conserva el máximo de cinco trucos de clase (seis con Taumaturgo).
- Se incorporan los ocho conjuros de nivel 7 y cinco de nivel 8; cuatro fichas nuevas y nueve reutilizadas. 97 conjuros de nivel 1–8 y siete trucos. Los cuatro nuevos son Conjurar celestial, Palabra divina, Resurrección y Aura sagrada.
- Regenerar: curación inicial 4d8 + 15, más Discípulo de Vida (+9 con espacio 7 o +10 con espacio 8). Sin SAB. Sanador bendito aplica el mismo bono propio al confirmar curación de otra criatura. La recuperación de 1 PG en turnos posteriores se gestiona manualmente. Conjurar celestial: 4d12 + SAB de curación o 6d12 de daño radiante, escalado +1d12 por espacio superior. El bono de Discípulo y Sanador se indica aparte para el turno de lanzamiento, sin añadirlo a las tiradas recurrentes. Sanar y el resto de curaciones escalables admiten espacios 7 y 8.
- Las subidas y bajadas adyacentes preservan daño, PG temporales, gastos y elecciones anteriores; se retiran los espacios inaccesibles. El nuevo nivel no cambia esquema 11 ni necesita nuevas dependencias o migraciones.

## Límites deliberados

Los efectos, turnos y destinatarios se resuelven en mesa. Las ranuras normales y los PG temporales se registran en los módulos existentes. Las elecciones y efectos de Intervención divina no se guardan ni simulan. Se mantienen las tiradas compartidas del resto de recursos y conjuros.

## Prueba propuesta

1. Cargar una ficha de Clérigo 10–12. Marcar/desmarcar Intervención divina: debe aparecer únicamente el nombre, rombo y disponibilidad. Verificar que se guarda el uso y que el descanso corto no lo recupera; el largo sí.
2. Subir de 12 a 13. Comprobar competencia +5, Chispa divina con tres dados y primer espacio 7. Preparar Regenerar y Conjurar celestial. Probar curación inicial, daño y el bono de Discípulo de Vida.
3. Subir a 14 con cada variante de Golpes benditos. Con Golpe divino, impacto normal 2d8 y crítico 4d8; con Lanzamiento potente, verificar el valor calculado de PG temporales. Descender y confirmar retirada de la mejora sin borrar PG temporales ya registrados.
4. Subir a 15: comprobar 18 preparados, ranuras 4/3/3/3/2/1/1/1, los conjuros de nivel 8 y recuperación. Guardar, cargar y descender 15→12; verificar restauración de historial, ranuras eliminadas y recursos conservados.
5. Ejecutar `pnpm lint`, `pnpm test`, `pnpm build` y `node scripts/audit-cleric-render.cjs`.

Próxima propuesta: niveles 16–18.

## Validación

20 pruebas específicas nuevas y eliminación de seis casos parametrizados obsoletos que verificaban el selector retirado; se conservan las pruebas de marcado y recuperación manual. Suite completa: 192 archivos, 2.251 pruebas superadas, incluidas 130 de Clérigo. ESLint, TypeScript (build) y compilación correctos. SSR de niveles 1–15, ambas variantes de Golpes benditos, tarjetas, contador disponible y consumido sin desplegable ni selector, conjuros y asistente. Las rutas /create, /cleric?new=1, /cleric, /load, /spells, /ranger, /paladin, /druid y /wizard devuelven HTTP 200. No se pudo hacer una prueba visual interactiva porque el ejecutable real de Chromium no está instalado; tampoco se ha probado una base de datos PostgreSQL real ni la CI remota. No se modifica GitHub desde esta sesión.
