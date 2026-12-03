# Paso 108 — Druida nivel 8, dotes y formas voladoras

Fecha: 3 de diciembre de 2026. Base: paso 107, commit `c3d5685fe62a38dc1a803daaf9b987a00493483c`.

## Alcance y reglas

- Nivel 8: competencia +3, tres trucos básicos (cuatro con Mago de la naturaleza), doce conjuros ordinarios preparados, ranuras 4/3/3/2, tres cargas de Forma salvaje y ocho formas conocidas de hasta VD 1, con vuelo permitido.
- Segunda mejora de característica o dote alternativa del catálogo compartido. Se aplican secuencialmente las elecciones de nivel 4 y 8, con contexto de requisitos y repetibilidad. Constitución recalcula los PG de niveles anteriores. Se conserva el modelo previo de efectos activos y concesiones de magia.
- Se añaden 39 fichas al Bestiario central: ocho bestias de VD 1 y 31 de VD inferior. Los no-bestias y enjambres no son formas válidas ordinarias. Se mantienen los identificadores antiguos y no se vuelve a crear un catálogo de criaturas para el Druida.
- La subclase mantiene los cinco conjuros del terreno y Recuperación natural con presupuesto de cuatro niveles de ranuras. No requiere fichas de conjuros nuevas.

## Implementación

`druid.ts`: nivel 8 y tres repertorios previos en el snapshot de esquema 5, aplicación acumulada de dotes, límites de formas, ranura añadida y transición reversible. En la bajada se elimina una ranura, se retira la dote de nivel 8 y se restauran los repertorios originales; daño compatible, gastos y otros recursos se conservan. Se cierra la transformación si deja de figurar entre las formas conocidas. Las restricciones SRD se comunican mediante avisos.

`bestiary.ts`: fichas nuevas en el catálogo maestro con datos y acciones resumidos, sin copias en `druid.ts`. El selector mantiene agrupación por VD, estrellas de formas conocidas y consulta del bloque común. El asistente usa los mismos componentes y resumen de las otras clases.

## Verificación

Cinco casos Vitest nuevos en `druid-level-8-wild-shape-108.test.ts`: progresión y PG, persistencia reversible, acumulación de Alerta y prevención de repetición, vuelo y bestias de VD 1, rechazo de entradas incoherentes. Ejecutar localmente `pnpm lint`, `pnpm test`, `pnpm build` y comprobar la interfaz con `pnpm dev` antes del commit. Se comprobó la transpilación de los seis archivos TypeScript/TSX modificados o nuevos sin diagnósticos sintácticos. Una prueba aislada con dependencias sustituidas comprobó la progresión 1–8, la subida y bajada 7↔8, el cálculo de PG, las ranuras, los límites, Alerta y la integridad del Bestiario (64 bestias elegibles según tipo, 71 entradas totales). Esta comprobación no sustituye a Vitest ni a las pruebas de interfaz. El entorno de preparación contiene un checkout parcial reconstruido a partir de ZIPs; no dispone de todas las dependencias, por lo que la suite completa, lint y build quedan pendientes.

## Fuente y atribución

System Reference Document 5.2.1, Wizards of the Coast LLC, licencia Creative Commons Attribution 4.0 International (https://creativecommons.org/licenses/by/4.0/). Fuente: https://www.dndbeyond.com/srd; tablas del Druida y sección Animals. Adaptación resumida al español e integración en el modelo de datos de CrónicasDnD. No supone una revisión completa de las fichas históricas ni añade contenido ajeno al SRD. Véase `NOTICE.md` del proyecto.
