# Paso 119 — Druida nivel 19: beneficio épico o dote alternativa

Fecha: 11/12/2026. Base: paso 118, commit `0b26a451936e95ce473e19c992baf77e020a7432` de `main`. Entrega incremental, sin modificaciones remotas.

## Objetivo y reglas

SRD 5.2.1, pp. 41, 43 y 88 (Wizards of the Coast LLC, CC BY 4.0): https://media.dndbeyond.com/compendium-images/srd/5.2/SRD_CC_v5.2.1.pdf. Nivel 19: competencia +6, cuatro trucos de clase, veintiún preparados ordinarios, ranuras 4/3/3/3/3/2/1/1/1, cuatro cargas de Forma salvaje, ocho formas conocidas, VD máximo 1 y vuelo. Se obtiene un beneficio épico o cualquier otra dote modelada cuyos requisitos se cumplan. Viaje dimensional es la recomendación del SRD, no una obligación. Recuperación natural llega a diez niveles combinados y sigue excluyendo ranuras individuales de nivel 6 o superior. No se amplían Bestiario ni Libro maestro.

## Decisiones arquitectónicas

- El motor usa `applyLevel19Choice`, `EPIC_BOONS` y las descripciones del catálogo existente; las otras dotes conservan `FeatChoicePicker`. La elección se combina con los cuatro niveles previos. Se validan requisitos y repetibilidad mediante los validadores existentes; se proyectan Alerta, Competente, Iniciado en la Magia y las mejoras de características siguiendo la lógica de niveles anteriores. El +1 épico puede alcanzar 30; las mejoras ordinarias respetan 20.
- `DruidEpicBoonPanel` ofrece 2d4 para Destino y 1d4 para Recuperación de conjuros (nivel de ranura 1–4, comparación con el resultado del dado). El último reutiliza `wizardSpellRecallResult`; ninguna tirada gasta ranuras por sí sola. Ofensiva irresistible muestra su daño adicional opcional y la regla de ignorar resistencias en el módulo de ataques; no modifica objetivos ni añade daño sin confirmar el impacto. Pericia en combate, Viaje dimensional, invisibilidad y recargas asociadas a turnos quedan manuales. El panel de Recuperación de conjuros está en Hechizos; Ofensiva irresistible junto a armas; las restantes dotes épicas en Principal.
- Visión verdadera se proyecta a 60 pies en Principal y forma activa. Espíritu nocturno usa una declaración manual de penumbra/oscuridad (`nightSpiritDimLight` opcional); se muestran las resistencias correspondientes, sin duplicar la resistencia de terreno y sin aplicar automáticamente daño recibido. La declaración persiste y se retira al bajar de nivel. No se modifica la ficha original del Bestiario.
- `advanceDruidToLevelNineteen` inserta la ranura de nivel 6 en el índice 17 (base cero); `lowerDruidToLevelEighteen` elimina ese mismo índice. Los gastos de las ranuras superiores no se reinterpretan. Se conserva el daño compatible, Santuario, Forma salvaje, inventario y los repertorios anteriores para descenso reversible.
- El esquema 5 conserva compatibilidad hacia delante con guardados de niveles inferiores. Los nuevos campos se añaden a la lista permitida y se validan en función del nivel y la dote. No requiere migración de Prisma. La estructura de la hoja y del asistente de subida se mantiene.

## Pruebas y aceptación

Se añadieron cinco pruebas de regresión: siete beneficios épicos y elección exclusiva, alternativa y PG, ranura insertada y descenso, Espíritu nocturno, Recuperación natural y comparación de Recuperación de conjuros. Las cinco y las cuatro del paso 118 pasaron en un arnés aislado con motor real del Druida, Bestiario, progresión, dotes y beneficios épicos; se reconstruyó parcialmente el catálogo y se simularon dependencias ausentes (incluida la validación de dotes de origen y el inventario). Los seis TS/TSX de la entrega se transpilaban sin errores sintácticos. Las huellas Git de los seis archivos de partida coinciden con `main`. No se pudo clonar el repositorio completo ni instalar todas sus dependencias; pendiente validación completa mediante `pnpm lint`, `pnpm test`, `pnpm build` y prueba visual con `pnpm dev`.

Prueba manual: subir desde nivel 18 con una ranura de cada nivel alto gastada; elegir Visión verdadera, Espíritu nocturno, Recuperación de conjuros y una alternativa en personajes de prueba; comprobar las fichas y tiradas, guardar y cargar; descender y comprobar que desaparecen solo los efectos de la elección de nivel 19 y la ranura añadida. Revisar también el panel de equipo y conjuros concedidos si se elige una dote de origen alternativa.

## Próximo paso

Nivel 20: Archidruida (recuperar una carga al tirar iniciativa sin ninguna, convertir de una a cuatro cargas en una sola ranura adicional de nivel 2/4/6/8 una vez por descanso largo, longevidad), veintidós preparados y segunda ranura ordinaria de nivel 7. La ranura creada por Archidruida necesita distinguirse de las ordinarias; documentar su persistencia y consumo antes de cerrar el Druida.
