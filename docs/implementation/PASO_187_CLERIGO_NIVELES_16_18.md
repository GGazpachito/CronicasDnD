# Paso 187 · Clérigo niveles 16–18

Paso 186 aceptado. Referencia: [SRD 5.2.1, pp. 36–40 y sección de conjuros](https://media.dndbeyond.com/compendium-images/srd/5.2/SRD_CC_v5.2.1.pdf), CC BY 4.0, resúmenes propios de reglas.

| Nivel | Competencia | Trucos | Preparados ordinarios | Espacios 1/2/3/4/5/6/7/8/9 | Canalizar | Intervención |
| --- | --- | --- | --- | --- | --- | --- |
| 16 | +5 | 5 | 18 | 4/3/3/3/2/1/1/1/0 | 3 | 1 |
| 17 | +6 | 5 | 19 | 4/3/3/3/2/1/1/1/1 | 3 | 1 |
| 18 | +6 | 5 | 20 | 4/3/3/3/3/1/1/1/1 | 4 | 1 |

Taumaturgo concede un truco adicional. Los diez preparados del Dominio de la Vida no se descuentan de los ordinarios.

## Cambios

- Nivel 16: cuarta mejora de característica o dote con el selector compartido y validaciones acumulativas. Se recalculan también los PG máximos de los niveles previos si cambia CON.
- Nivel 17: competencia +6, primer espacio de nivel 9, 19 preparados ordinarios y Llama sagrada 4d8 (con el bono de Golpes benditos si procede). El Dominio de la Vida concede Curación suprema: cada dado que restaura PG mediante un conjuro o Canalizar divinidad toma su máximo, sin usar el generador de dados. Se aplica aunque el conjuro sea gratuito; no al daño, PG temporales, aumentos de máximos, ni a cantidades fijas.
- Curación suprema se integra en las tarjetas compartidas: la ficha de los conjuros disponibles muestra el total máximo de la curación, incluido el escalado por espacio y los modificadores de característica y Discípulo de la Vida que correspondan. Al obtener el resultado se muestran sus dados máximos y el aviso de que no se ha tirado. Por ejemplo, Curar heridas de nivel 1 con SAB +5 y Discípulo de la Vida (+3) restaura 24 PG. Chispa divina de nivel 17 cura 29 PG con SAB +5 y consume un uso del mismo contador. El daño se sigue tirando. Sanador bendito sigue condicionado a confirmar que se ha curado a otra criatura con espacio.
- Catálogo de Clérigo: cinco conjuros de nivel 9, Proyección astral, Portal, Sanar en masa, Palabra de poder: sanar y Resurrección verdadera (tres fichas reutilizadas y dos nuevas). Total: 102 conjuros ordinarios/de dominio de nivel 1–9 y siete trucos de catálogo. Los dos nuevos conjuros de curación no requieren dados; se indica el bono +11 por criatura de Discípulo de la Vida y +11 para sí mismo de Sanador bendito una vez si cura a un tercero, sujetos a los PG máximos. El reparto de los 700 PG base de Sanar en masa y los destinatarios se resuelven en mesa.
- Nivel 18: cuarto uso compartido de Canalizar divinidad, tercer espacio de nivel 5 y Chispa divina 4d8 + SAB (37 PG de curación máxima con SAB +5). Se mantienen las recuperaciones de los contadores actuales y el uso de Intervención divina independiente.
- El asistente conserva la presentación mediante tarjetas de novedades y resumen de cambios. Las subidas y bajadas adyacentes conservan el daño dentro del nuevo máximo, gastos y elecciones; restituyen el historial de preparados y eliminan los campos de espacios no disponibles. Esquema 11 compatible con personajes previos; no hay nuevas dependencias ni migración.

## Límites deliberados

No se simulan destinatarios, turnos, concentración ni lanzamientos en mesa. Los conjuros de curación fija no se convierten en tiradas ni se les suma un máximo de dados. Las curaciones que no se calculan desde una ficha de conjuro disponible (por ejemplo un conjuro no preparado de Intervención divina) se resuelven manualmente. Los espacios se marcan manualmente y los efectos de Intervención divina se gestionan solo mediante su contador.

## Prueba propuesta

1. Cargar una ficha de nivel 15 y subir a 16. Comprobar la cuarta mejora y la conservación de las tres primeras.
2. Subir a 17: competencia +6, espacio de nivel 9, 19 preparados y Curación suprema. Probar Curar heridas con espacio 1 y superior, Plegaria de curación, Chispa divina, Regenerar y Conjurar celestial. Comprobar que solo los dados de curación son máximos y que el gasto de Chispa sigue siendo un uso.
3. Preparar conjuros de nivel 9, marcar/desmarcar el espacio y comprobar Sanar en masa y Palabra de poder: sanar sin tiradas falsas. Las cantidades fijas no cambian por Curación suprema.
4. Subir a 18: cuatro usos de Canalizar, 4d8 de Chispa y tres espacios de nivel 5. Guardar y cargar. Descansar en corto/largo y descender 18→15, comprobando la retirada del espacio 9, Curación suprema y la cuarta elección.
5. Ejecutar `pnpm lint`, `pnpm test`, `pnpm build` y `node scripts/audit-cleric-render.cjs`.

Próxima propuesta: niveles 19–20.

## Validación

23 pruebas nuevas; suite completa de Vitest: 193 archivos y 2.274 pruebas superadas, incluidas 153 de Clérigo. ESLint, TypeScript y compilación correctos. SSR de niveles 1–18, incluidas las tarjetas con dados máximos, conjuros, contadores y asistente. Las rutas /create, /cleric?new=1, /cleric, /load, /spells, /ranger, /paladin, /druid y /wizard devuelven HTTP 200. No se pudo hacer una prueba visual interactiva porque el ejecutable real de Chromium no está instalado; tampoco se ha probado una base de datos PostgreSQL real ni la CI remota. No se modifica GitHub desde esta sesión.
