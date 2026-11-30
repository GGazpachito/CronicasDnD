# Paso 96 — Invocaciones repetibles y Pacto del Tomo (SRD 5.2.1)

**Estado:** paquete preparado para validación local; no se ha publicado en GitHub.

**Referencia normativa:** [SRD 5.2.1, licencia CC BY 4.0](https://media.dndbeyond.com/compendium-images/srd/5.2/SRD_CC_v5.2.1.pdf), apartados *Eldritch Invocations* y *Pact of the Tome*. Las descripciones de la interfaz son resúmenes originales.

## Cambios funcionales

1. **Invocaciones repetibles del Brujo:** Descarga agonizante, Lanza sobrenatural, Descarga repelente y Lecciones de los Primeros admiten varias instancias, cada una con su propio parámetro. El resto de las invocaciones conserva la exclusividad. Se sigue respetando el límite de sustitución de una invocación por subida de nivel, contando correctamente las repeticiones.
2. **Truco asociado:** Descarga agonizante solo acepta trucos conocidos que hagan daño; Lanza sobrenatural exige además un alcance de al menos 10 pies; Descarga repelente exige una tirada de ataque. Un mismo tipo de invocación no puede usar dos veces el mismo truco. Se incluye Golpe certero (*True Strike*) cuando corresponde, aunque su ficha no tenga dados de daño independientes del arma.
3. **Dote asociada:** Lecciones permite las cuatro dotes de origen del SRD (Alerta, Ataque salvaje, Competente e Iniciado en la Magia). Competente conserva sus tres elecciones de habilidad/herramienta; Iniciado en la Magia conserva lista, característica, dos trucos y conjuro de nivel 1. No se admiten listas repetidas de Iniciado en la Magia. Los beneficios pasivos se integran en el cálculo y los conjuros adicionales aparecen en la hoja.
4. **Persistencia por instancia:** el nuevo campo opcional `invocationOptions` tiene una entrada por posición en `invocations`. El campo se conserva en los historiales de nivel, los descensos y los guardados de versión 4. Los personajes anteriores sin este campo siguen interpretándose como antes, con Descarga sobrenatural y la dote antigua elegida; no requieren migración obligatoria.
5. **Pacto del Tomo:** los tres trucos se eligen de la unión deduplicada de las listas SRD ya modeladas de Clérigo, Druida, Mago y Brujo. Se amplían las fichas de conjuros para Guía, Resistencia, Llama sagrada, Perdonar la vida, Taumaturgia, Druidismo, Producir llama, Garrote mágico y Fulgor estelar. Los dos rituales de nivel 1 incluyen Detectar venenos y enfermedades y Purificar comida y bebida, además de los ya existentes. El motor exige rituales de nivel 1, elecciones distintas y conjuros no preparados previamente.

## Decisiones de arquitectura

- **No crear IDs artificiales de invocación:** el catálogo conserva los IDs SRD y el estado de cada instancia viaja en un array alineado con la posición. Esta solución permitirá reutilizar el contrato en futuros módulos, sin inventar una versión nueva del formato persistido.
- **Compatibilidad retroactiva:** si no existe el array de opciones, se mantiene el comportamiento anterior en personajes antiguos. Los personajes nuevos guardan explícitamente parámetros y rechazan los duplicados ilegales.
- **Acciones voluntarias:** el lanzamiento de conjuros, la elección de objetivos, el empuje de Descarga repelente y los efectos narrativos siguen siendo manuales.

## Límites abiertos y siguiente actualización

- El **catálogo completo de hechizos del Tomo** depende de incorporar las listas SRD de las clases todavía no implementadas; no se presentan aquí como si ya estuvieran modeladas. Los datos existentes de Clérigo y Druida se aprovechan mientras tanto.
- El botón especial de **Descarga sobrenatural** aplica automáticamente los efectos parametrizados cuando esta es la elegida. En otros trucos, las fichas indican el efecto pero todavía queda integrar el bono automático de daño y alcance en el lanzador genérico.
- La interfaz permite ajustar los conjuros del Tomo desde el editor; no existe todavía un control de sesión que impida cambiarlos fuera del descanso corto o largo que exige el SRD.
- Siguen pendientes la dote no épica alternativa en nivel 19 y los usos diferenciados de ciertas dotes mágicas. Para el siguiente tramo puede cerrarse el lanzador genérico y añadirse la primera de las clases SRD ausentes, respetando el orden de prioridades del roadmap.

## Verificación automatizada

- `packages/rules-engine/tests/warlock-invocations-tome-96.test.ts`: repeticiones con parámetros únicos, rechazos por requisitos, dotes de origen con magia/competencias, guardado/carga, descenso 3→2, convivencia con guardados antiguos y catálogo de rituales.
- `pnpm lint`, `pnpm test`, `pnpm build` en la raíz del repositorio antes de entregar.

## Pruebas manuales para la revisión local

1. Crear un Brujo nivel 1 con Descarga sobrenatural y Toque helado. En la subida 1→2, seleccionar **Descarga agonizante dos veces**, con un truco diferente para cada instancia. Guardar y cargar; en Rasgos deben aparecer dos entradas distintas con su elección.
2. Probar que el selector impide asignar el mismo truco a las dos instancias. Cambiar una por Lanza sobrenatural y comprobar que solo aparecen trucos dañinos con al menos 10 pies de alcance.
3. Crear una segunda prueba con **Lecciones de los Primeros** dos veces: una Competente y otra Iniciado en la Magia. Elegir tres competencias y dos trucos con un conjuro de nivel 1. Comprobar los efectos en la hoja y que la segunda elección no repita una dote.
4. Subir a nivel 3, guardar, bajar a nivel 2 y confirmar que se recuperan las dos elecciones anteriores. Comprobar también que se rechaza una sustitución de más de una invocación.
5. Con Pacto del Tomo, elegir Guía, Druidismo y Llama sagrada, y los rituales Purificar comida y bebida y Detectar venenos y enfermedades. Comprobar que aparecen en Hechizos al marcar que se lleva el libro y desaparecen al dejar de llevarlo, sin borrar las elecciones.
6. Cargar un personaje anterior al paso 96 sin `invocationOptions` y comprobar que la hoja sigue funcionando sin intervención.
