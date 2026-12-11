# Paso 121 — Auditoría del Druida 1–20 (primera entrega)

Base: `53058eab9ab7d1ac4dc2ab38065b07c6eda8e049` (paso 120). Estado: propuesta de correcciones preparada, pendiente de aplicación y validación integral. No se ha modificado el repositorio remoto.

## Referencia y alcance

SRD 5.2.1, pp. 41–46 (Druid, Circle of the Land y lista de conjuros) y reglas de PG y familiar. Fuente: https://media.dndbeyond.com/compendium-images/srd/5.2/SRD_CC_v5.2.1.pdf — material SRD bajo CC BY 4.0, https://creativecommons.org/licenses/by/4.0/. Se conserva la atribución y el catálogo existentes; no se incorpora material de otros manuales.

| Área | Resultado de revisión |
|---|---|
| Tabla 1–20 | Coinciden niveles, competencia, preparados, ranuras ordinarias y límites de Forma salvaje. |
| Círculo de la Tierra | Contrastadas las listas de los cuatro terrenos y sus hitos. |
| Lista de conjuros | 124 referencias de niveles 0–9; recuentos esperados 11, 18, 21, 13, 18, 15, 10, 6, 8, 4. Se añade comprobación de resolución en catálogo. |
| PG | Falta mínimo de 1 PG en la ganancia de cada nivel posterior al primero. |
| Resurgimiento salvaje | Recuperaba una ranura gastada en vez de crear una nueva. |
| Forma salvaje | Vista del bloque original no refleja todas las estadísticas efectivas. |
| Compañero salvaje | Faltaba flujo específico de invocación, gasto y presencia. |
| Conjuros de bestia | Se amplían avisos para fichas resumidas de listas verificadas; pendiente contraste individual de componentes. |

## Diseño e implementación

- Resurgimiento: crea una ranura de nivel 1 independiente del vector ordinario. `wildResurgenceSlotRestored` conserva el significado de uso diario histórico; el nuevo campo opcional `wildResurgenceSlotSpent` indica existencia y gasto. Un guardado anterior con uso registrado no obtiene retroactivamente una ranura. Índices virtuales derivados: Archidruida N, Resurgimiento N+1, donde N es el número de ranuras ordinarias. Recuperación natural y conversión a Forma salvaje trabajan con estos recursos sin tocar ranuras ajenas. La ranura se elimina al bajar de nivel 5 o completar descanso largo. Este último criterio es política de ciclo diario del prototipo, no una duración explícita de la regla; no se presenta como texto literal del SRD.
- PG: aplicar mínimo de uno al dado más modificador de Constitución de cada nivel 2–20, antes de bonificaciones pasivas por nivel. No se cambia el primer nivel.
- Forma salvaje: `druid-active-form.ts` deriva una vista efectiva a partir del bloque común y del personaje: características físicas del animal, mentales y PG del personaje, competencias, salvaciones, iniciativa, CA de la forma y cobertura del Santuario si corresponde. No mutar el bestiario ni guardar copias del bloque. La pestaña Principal mantiene las estadísticas de forma natural con aviso; la vista efectiva vive en Forma salvaje. El equipo y los efectos dependientes de la situación siguen requiriendo decisión de mesa; no se pretende cubrir todas las interacciones.
- Compañero salvaje: `DruidWildCompanionPanel.tsx` incorpora un flujo específico desde nivel 2. Usa una forma admisible del catálogo por ID y paga una ranura o una carga de Forma salvaje. El familiar se trata como feérico, sin tiradas de ataque. Se permite retirar temporalmente, recuperar presencia y retirar definitivamente por decisión del jugador. Desaparece tras descanso largo o descenso por debajo del nivel 2. No consume un espacio de compañeros manuales ni tiene gestión independiente automática de PG. Resolución de efectos y alcance del familiar queda en mesa.
- Conjuros de bestia: ampliar clasificación de fichas de clase/terreno verificadas y conservar aviso prudente en conjuros fuera de estas listas. No equivale a auditoría exhaustiva de cada componente y cada texto del catálogo.
- Persistencia: mantener esquema 5, introducir campos opcionales, validar datos y conservar guardados históricos. No cambiar Prisma ni dependencias. Se reutilizan componentes existentes para ranuras y bloques de criatura.

## Entrega y comprobación

La distribución contiene los dos archivos nuevos de código, este documento y un aplicador incremental Node.js. El aplicador verifica HEAD, hashes Git blob y coincidencia única de anclas de todos los archivos existentes afectados antes de escribir; rechaza cambios locales en destinos. Ejecutar desde raíz: `node aplicar-paso-121.mjs --check`, y solo si pasa, `node aplicar-paso-121.mjs`. Retirar el aplicador antes del commit. No se ha podido clonar el repositorio completo en el entorno de trabajo: no se afirma que el parche haya sido aplicado ni que el proyecto compile. Se comprobó la sintaxis JavaScript del aplicador y la transpilación sintáctica de los dos módulos nuevos; no es una comprobación completa de tipos.

Pruebas propuestas: modificación de regresión de nivel 5, una prueba adicional de componentes y siete casos en las pruebas del paso 120 (progresión/snapshot, catálogo, mínimo PG, creación y compatibilidad, coexistencia de ranuras, forma activa y compañero). Pendientes `pnpm lint`, `pnpm test`, `pnpm build` y prueba visual con `pnpm dev` sobre la base exacta. Los 1263 tests correctos observados en GitHub corresponden al paso 120, no al 121.

## Aceptación manual

1. Crear druida de nivel 2, invocar familiar pagando una carga o ranura; comprobar presencia, guardado, retirada y desaparición tras descanso largo.
2. Transformarse en una bestia conocida; comprobar PG, características mentales/físicas, CA, tiradas y que el catálogo no se altera. Volver a forma natural.
3. En nivel 5 con todas las ranuras ordinarias libres, gastar una carga para crear la adicional de nivel 1; comprobar gasto y límite diario. Guardar y cargar. Descender a 4 y comprobar retirada.
4. En nivel 6 o superior, gastar y recuperar la ranura adicional con Recuperación natural respetando sus restricciones. Probar nivel 18 con conjuros de componentes costosos/consumidos y otros ordinarios.
5. En nivel 20, comprobar coexistencia de ranuras adicionales, gasto independiente, iniciativa con Archidruida, descenso y guardado/carga. Verificar Constitución negativa y una tirada baja de PG.
6. Ejecutar regresiones de las cuatro clases y revisar equipo, interacciones situacionales y catálogo de criaturas y conjuros individualmente antes de declarar cerrada la clase.

## Siguiente decisión

Cerrar auditoría pendiente y corregir cualquier regresión demostrada por las pruebas locales. No iniciar automáticamente una quinta clase; su orden sigue siendo una decisión abierta en el roadmap.
