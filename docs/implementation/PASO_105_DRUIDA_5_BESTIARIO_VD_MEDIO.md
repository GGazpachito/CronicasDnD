# Paso 105 — Druida 5 y Bestiario: las ocho bestias de VD 1/2

**Paquete incremental:** instalar **sobre el paso 104 probado**. No sustituir el repositorio completo; conservar los archivos de usuario y guardados.

**Referencia de reglas:** [SRD 5.2.1, CC BY 4.0](https://media.dndbeyond.com/compendium-images/srd/5.2/SRD_CC_v5.2.1.pdf), Druida (progresión, Resurgimiento salvaje, Círculo de la Tierra), conjuros de nivel 3 y bloques del Bestiario. Textos de reglas de esta implementación resumidos en español.

## Qué se corrige en el nivel 4

El motor ya calculaba correctamente el **VD 1/2** mediante `challengeRatingValue('1/2') === 0.5`; el fallo era que no existía **ninguna** bestia de ese valor en `bestiary.ts`. Se añaden los ocho bloques SRD que faltaban a la **misma** fuente de datos que utilizan el Bestiario web y el Druida:

| ID estable | Bestia | Aviso en el nivel 4 |
| --- | --- | --- |
| `ape` | Simio | Ninguno |
| `black_bear` | Oso negro | Ninguno |
| `crocodile` | Cocodrilo | Ninguno |
| `giant_goat` | Cabra gigante | Ninguno |
| `giant_seahorse` | Caballito de mar gigante | Respira bajo el agua; uso apropiado a la escena |
| `giant_wasp` | Avispa gigante | **Vuelo**: según el SRD no está disponible hasta nivel 8 |
| `reef_shark` | Tiburón de arrecife | Respira bajo el agua; uso apropiado a la escena |
| `warhorse` | Caballo de guerra | Ninguno |

El selector de Forma salvaje ofrece **accesos directos a VD 1/2**, despliegue agrupado por VD y ★ para las formas conocidas. Los avisos son **orientativos**: el jugador puede examinar fichas y decidir con su director de juego; las estadísticas no se copian al personaje. El límite de seis formas conocidas y dos cargas de Forma salvaje del nivel 4 permanece intacto.

## Nuevo nivel 5

1. **Subida 4→5:** mismo asistente compartido de tres pasos, elección de d8 o promedio de PG, revisión de cuatro trucos para Orden Mago de la naturaleza (tres para Guardián), **nueve** preparaciones ordinarias elegidas entre los niveles 1, 2 y 3; competencia **+3**, ranuras **4 de nivel 1 + 3 de nivel 2 + 2 de nivel 3**. Se conservan las seis formas conocidas, el límite de VD 1/2 y dos cargas.
2. **Círculo de la Tierra:** se añade el cuarto conjuro del terreno siempre preparado: **Bola de fuego** (Árido), **Tormenta de aguanieve** (Polar), **Rayo relampagueante** (Templado), **Nube apestosa** (Tropical). Estos hechizos ya pertenecían al Libro maestro y no se duplican; cambiar de terreno sigue bajo control del jugador tras descanso largo.
3. **Libro de conjuros:** la lista de nivel 3 del Druida contiene los **13 conjuros SRD**. Se reutilizan cuatro existentes (`dispel_magic`, `protection_from_energy`, `sleet_storm`, `water_breathing`) y se añaden nueve bloques inéditos una sola vez en `druid-third-level.ts`: `call_lightning`, `conjure_animals`, `daylight`, `meld_into_stone`, `plant_growth`, `revivify`, `speak_with_plants`, `water_walk`, `wind_wall`. Se muestran sus datos y tiradas disponibles, sin resolver decisiones de combate automáticamente.
4. **Resurgimiento salvaje:** nueva sección en Forma salvaje con dos intercambios mediante botón, sin automatismos silenciosos. Si el personaje tiene **cero cargas**, puede gastar una ranura de cualquier nivel que esté disponible para recuperar una carga (solo una vez por turno: el jugador controla los turnos). Alternativamente puede gastar una carga para recuperar una ranura **gastada de nivel 1**, **una vez por descanso largo**; el motor recuerda ese uso y lo reinicia con el descanso largo. Los indicadores y selectores muestran qué ranura se consume o restaura.
5. **Descenso reversible 5→4:** restaura exactamente preparaciones, trucos y formas registradas en nivel 4, retira dos ranuras de nivel 3, vuelve a los PG correspondientes conservando las heridas compatibles y elimina el indicador del recurso exclusivo de nivel 5. Se mantiene `schemaVersion: 5` para todos los guardados del Druida.

## Comprobación manual recomendada

1. Aplicar el ZIP **encima del paso 104**. Abrir un Druida guardado de nivel 4: revisar el Bestiario y la pestaña Forma salvaje, elegir **Simio**, **Oso negro** y **Caballo de guerra** y confirmar que las tres fichas aparecen con VD **1/2**, ataques y estadísticas. La avispa gigante debe mostrar el aviso de vuelo.
2. Subir de nivel 4 a 5: comprobar el resumen visual, nueve preparados y dos ranuras nuevas de nivel 3; cambiar conjuros y confirmar. Abrir Hechizos y comprobar los cuatro conjuros permanentes del terreno, la lista compartida y las tiradas disponibles.
3. Gastar manualmente las dos cargas de Forma salvaje. En **Resurgimiento salvaje**, consumir una ranura disponible para recuperar una carga; marcar como gastada una ranura de nivel 1, gastar la carga para recuperarla. El segundo intento diario debe estar inhabilitado. Descansar largo y comprobar el reinicio.
4. Bajar a nivel 4 y comprobar que la selección antigua de conjuros/trucos, los PG compatibles y la dote o mejora de nivel 4 vuelven exactamente. Recargar guardados de niveles 1 a 4 y comprobar que no se ha modificado el formato de ficha.
5. Ejecutar `pnpm test`, `pnpm lint`, `pnpm build` con Node 24 o superior.

## Arquitectura futura obligatoria

**Cada vez que el Druida desbloquee un nuevo valor de VD o capacidad de movimiento, cotejar el SRD con las bestias presentes y añadir al Bestiario común todas las fichas que falten antes de dar ese nivel por completado.** No es suficiente aumentar `wildShapeLimits` ni cambiar filtros. El límite SRD seguirá señalado como consejo para la mesa, sin imponer restricciones innecesarias al jugador.

**Próxima actualización sugerida:** Druida nivel **6**, tercer uso de Forma salvaje y capacidades del Círculo de la Tierra, con subida/descenso reversible y nuevas bestias solo si el nuevo nivel autoriza formas que no estén en el Bestiario.
