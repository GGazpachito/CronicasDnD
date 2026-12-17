# Paso 164 — Pícaro niveles 6 y 7

## Contexto y objetivos

Base: paso 163, commit `7254722f85afb9e1ccbe6d7eddb12fe7a0eba726`, CI 50012214694 completada con éxito. Se mantienen los ascensos individuales, la subclase Ladrón y el resumen compartido del paso 163. El usuario solicita retirar el control específico de herramientas de ladrón y evitar que el inventario bloquee el uso de rasgos.

## Referencia reglamentaria

SRD 5.2.1, pp. 61–63, tabla de rasgos del Pícaro y descripciones de Pericia, Golpe astuto, Evasión y Talento fiable. [PDF oficial](https://media.dndbeyond.com/compendium-images/srd/5.2/SRD_CC_v5.2.1.pdf). Consultadas las páginas 62 y 63 y la descripción de Pericia adicional. Consulte también NOTICE.md del repositorio.

| Nivel | Competencia | Dados de golpe | Ataque furtivo | Pericias | Maestrías |
| --- | --- | --- | --- | --- | --- | --- |
| 5 | +3 | 5d8 | 3d6 | 2 | 2 |
| 6 | +3 | 6d8 | 3d6 | 4 | 2 |
| 7 | +3 | 7d8 | 4d6 | 4 | 2 |

## Implementación

- Nivel 6: se añaden exactamente dos competencias de habilidad distintas de las pericias previas, incluidas las concedidas por la dote Competente de nivel 4. Se conserva el orden de las elecciones en `expertiseSkills`: primeras dos de nivel 1, últimas dos de nivel 6. El asistente y editor muestran las opciones correspondientes; la hoja calcula las cuatro pericias y Percepción pasiva.
- Nivel 7: Evasión se describe en Rasgos y Recursos. Para un efecto que permita una salvación de Destreza para mitad de daño, un éxito implica cero daño y un fallo mitad. No se aplica estando Incapacitado; el jugador gestiona las condiciones y ajusta PG manualmente. No se automatizan las salvaciones de objetivos ni se añade un botón de reducción de daño.
- Talento fiable: `SharedPrincipalSheet` admite un mínimo opcional de dado para habilidades competentes. `d20WithMinimumDie` calcula el dado efectivo y el total después de resolver ventaja/desventaja; no altera dados reales ni resultados originales. El Pícaro desde nivel 7 proporciona el mínimo de 10 y la hoja muestra el total ajustado junto al original si procede. No se aplica a salvaciones, ataques, iniciativa ni pruebas puras de característica. El uso del mínimo es opcional según la regla: se muestran ambos resultados. Las pruebas que usan competencia de herramienta se resuelven manualmente con el mismo mínimo, sin módulo de herramientas específico.
- Se elimina el selector de característica, botón de tirada y resultado de herramientas de ladrón de `RogueResources`; no se retiran del inventario, equipo inicial ni competencias. Manos rápidas mantiene su descripción.
- Veneno permanece siempre seleccionable desde nivel 5. El requisito de disponer del kit se conserva como texto y, si no aparece en inventario, como aviso informativo. No se impide calcular ni tirar el daño. Se mantiene el coste de un dado antes del crítico, la CD y los límites estructurales de nivel y elecciones.
- Guardado 9: no se añade campo ni migración. El validador distingue las dos o cuatro pericias por nivel; el descenso 7→6 retira Evasión y Talento fiable y reduce furtivo a 3d6, y 6→5 retira solo las dos pericias adicionales. Mantiene daño, temporales, inventario, dotes, maestrías y recursos compatibles.

## Verificación y aceptación

Se ha comprobado el tipado estricto de todas las fuentes del motor, y ejecutado 13 casos nuevos más los 1831 anteriores (1844 correctos) mediante un ejecutor local compatible con las aserciones utilizadas en Vitest, sin simular dependencias internas. El ejecutor no equivale a Vitest original. No se ha podido instalar dependencias externas: quedan pendientes `pnpm lint`, `pnpm test`, `pnpm build`, el navegador y PostgreSQL real. El ZIP contiene exclusivamente archivos completos nuevos o modificados. No se han realizado cambios directamente en GitHub.

Pruebas locales sugeridas: retirar/añadir el kit y usar Veneno con y sin crítico; comprobar que no existe el módulo específico de herramientas; subir 5→6, elegir dos pericias y comprobar bonos y Percepción pasiva; subir 6→7, tirar habilidades competentes con y sin Pericia, ventaja y desventaja; verificar que salvaciones, pruebas puras y habilidades no competentes no muestran Talento fiable; guardar/cargar y descender 7→5. Revisar las tiradas de las otras clases y confirmar el resumen de nivel.
