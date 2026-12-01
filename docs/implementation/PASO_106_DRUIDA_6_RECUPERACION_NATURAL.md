# Paso 106 — Druida 6, Recuperación natural y selector limpio de Forma salvaje

**Instalación:** paquete incremental **sobre el paso 105 validado**. Contiene únicamente archivos nuevos o modificados, respetando los guardados existentes. No es un repositorio completo.

**Norma:** [SRD 5.2.1, CC BY 4.0](https://media.dndbeyond.com/compendium-images/srd/5.2/SRD_CC_v5.2.1.pdf), Druida (tabla de progresión, pág. 41) y Círculo de la Tierra, Recuperación natural (pág. 46). Descripciones de interfaz redactadas en español, no reproducciones extensas.

## 1. Ajuste solicitado en Forma salvaje

Se retira íntegramente el bloque de **botones rápidos de VD 1/2** y su CSS. Los ocho animales añadidos al Bestiario en el paso 105 **no se eliminan ni duplican**; permanecen en el selector por VD con su marca **★** si la forma es conocida, la ficha compartida `CreatureStatBlock` y los avisos no bloqueantes de VD y vuelo. Se conserva la elección manual de reemplazar formas y de transformarse.

## 2. Druida nivel 6

| Recurso o regla | Nivel 5 | Nivel 6 |
| --- | --- | --- |
| Competencia | +3 | +3 |
| Trucos ordinarios | 3 (+1 por Orden Mago de la naturaleza) | Sin cambios |
| Preparados ordinarios | 9 | **10** |
| Ranuras de nivel 1 | 4 | 4 |
| Ranuras de nivel 2 | 3 | 3 |
| Ranuras de nivel 3 | 2 | **3** |
| Cargas de Forma salvaje | 2 | **3** |
| Formas conocidas / VD / vuelo | 6 / 1/2 / no | Sin cambios |
| Rasgo de subclase | — | **Recuperación natural** |

- Al subir se elige 1d8 (o promedio de 5) más modificador de Constitución para los PG, con beneficios de especie si corresponden.
- El asistente común de tres etapas permite revisar los trucos y preparar un décimo conjuro de niveles 1–3, mostrando su ficha y el resumen previo a confirmar.
- Al subir se añade una ranura de nivel 3 **sin gastar**, una carga de Forma salvaje y los dos indicadores sin usar de Recuperación natural. Las heridas, inventario, dote de nivel 4, formas y conjuros previos se conservan.
- El descenso **6→5** recupera los nueve preparados, trucos y seis formas anteriores y retira la ranura y carga exclusivas de nivel 6 y los indicadores de Recuperación natural, conservando el gasto de los recursos compatibles.

## 3. Recuperación natural, Círculo de la Tierra

Se representa en la pestaña **Hechizos**, dentro del panel existente del Círculo, sin sustituir el Libro maestro ni las fichas del terreno. Ambos beneficios son **independientes** y vuelven con descanso largo:

1. **Conjuro gratuito:** selecciona un conjuro de nivel **1 o superior** siempre preparado por el terreno activo, por ejemplo *Bola de fuego* en Árido, y pulsa para registrar el lanzamiento sin consumir ranura. La ejecución del conjuro, los objetivos y sus tiradas son responsabilidad del jugador. No se admiten trucos ni conjuros ajenos al terreno. El indicador evita repetir el uso hasta descansar largo.
2. **Recuperación de ranuras tras descanso corto:** marca ranuras **gastadas** cuyo nivel combinado no exceda **3** (una de nivel 3, una de nivel 2 más una de nivel 1, o tres de nivel 1). La interfaz muestra la suma y deshabilita la confirmación si se excede. La función pura `druidNaturalRecoveryRestoreSlots` valida que las ranuras existen, que estaban gastadas, que son distintas y que el límite diario está disponible. Este botón registra la recuperación; no fuerza un descanso corto ni cambia otras decisiones de la partida. El jugador usa los controles normales de descanso cuando corresponda.

Los flags `naturalRecoveryFreeCastUsed` y `naturalRecoverySlotsUsed` son **opcionales** en `DruidState` y se validan en `validateDruidSnapshot`. No se incrementa `schemaVersion:5`. `longRestDruid` restablece ambos, y `lowerDruidToLevelFive` los elimina del estado.

## 4. Comprobación manual

1. Con el paso 105 instalado, abrir un Druida nivel 4–5: entrar en **Forma salvaje**. Verificar que ya no hay botones rápidos, pero que el desplegable contiene **Simio**, **Oso negro**, **Caballo de guerra**, etc., agrupados bajo **VD 1/2** y con estrellas solo si esas formas son conocidas.
2. Subir un Druida de nivel 5 a 6 y revisar el resumen: **10 preparados**, ranuras 4+3+3, **3 cargas** y Recuperación natural. Confirmar y comprobar que las formas conocidas no cambian.
3. En **Hechizos / Círculo de la Tierra**, seleccionar un conjuro gratuito del terreno que no sea truco, marcarlo y comprobar que las ranuras no cambian y que no puede volver a marcarse hasta descanso largo.
4. Gastar manualmente una ranura de nivel 3 y otras de nivel 1; tras el descanso corto, recuperar **una de nivel 3** con Recuperación natural. Comprobar que no puede recuperarse otra con ese rasgo hasta descanso largo. Repetir tras descansar largo con **nivel 2 + nivel 1**, verificando los límites y contadores.
5. Bajar a nivel 5 tras gastar recursos; verificar que se restauran las elecciones anteriores, desaparecen los controles de nivel 6 y siguen válidos los guardados de niveles 1–5.
6. Ejecutar `pnpm test`, `pnpm lint` y `pnpm build` con Node 24 o superior.

**Próximo paso:** **Druida nivel 7**, elección de Furia elemental, nuevos conjuros de nivel 4 dentro del Libro maestro y progresión 6↔7 reversible. Mantener el requisito de añadir primero cualquier criatura SRD que falte cuando se alcance un nuevo umbral de Forma salvaje.
