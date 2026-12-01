# Paso 104 — Druida 4, dotes transversales, magia y Forma salvaje

**Fecha:** 01-12-2026  
**Instalación:** ZIP incremental **sobre el paso 103**. El asistente no modifica ni publica el repositorio.  
**Norma de referencia:** [SRD 5.2.1 (CC BY 4.0), Druida, tabla de progresión y Beast Shapes](https://media.dndbeyond.com/compendium-images/srd/5.2/SRD_CC_v5.2.1.pdf), pp. 41–43.

## Desarrollo de la actualización

1. **Nivel 4:** la Orden Primordial sigue activa; competencia +2; un truco de Druida adicional, **siete** conjuros ordinarios preparados de niveles 1–2, cuatro ranuras de nivel 1 y **tres** de nivel 2. La subclase y las tres fichas del terreno continúan sin consumir preparaciones. Los PG suman 1d8 (promedio 5) más Constitución y beneficios de especie; una mejora de Constitución recalcula los cuatro niveles.
2. **Dote o Mejora de característica:** `FeatChoicePicker` y `applyFighterAbilityImprovement` ya compartidos con Guerrero, Mago y Brujo; no se duplica catálogo. El Druida puede elegir +2, +1/+1 o una dote del SRD modelada y disponible. `calculateDruid` calcula automáticamente Alerta, Competente, Presa, modificadores de característica y su propagación a tiradas de armas, habilidades, PG y CD. Iniciado en la Magia presenta sus trucos/conjuro mediante `FeatSpellsPanel` y la selección personal del Libro maestro cuando exista ficha. El uso gratuito de nivel 1 sigue siendo manual como en las otras clases. Los estilos de combate no se ofrecen sin el rasgo que los habilita.
3. **Forma salvaje:** la elección pasa de cuatro a **seis formas** registradas por ID de bestia del Bestiario existente; máximo **VD 1/2**, sin vuelo hasta nivel 8. La pestaña y los bloques son los mismos. El valor de VD y la capacidad de volar generan advertencias orientativas, no un bloqueo de exploración, para preservar la libertad de la mesa. Las dos cargas se conservan; una transformación sigue siendo una acción consciente del jugador.
4. **Subida y descenso:** `advanceDruidToLevelFour` y `lowerDruidToLevelThree` añaden/retiran exactamente una ranura de nivel 2 y guardan las listas de preparados, trucos y formas originales. Conservar lesiones, ranuras gastadas, equipo, terreno, compañeros, inspiración y datos personales, salvo que una forma activa dejara de ser conocida al descender. El resumen de confirmación reutiliza las tarjetas y listas comunes, mostrando también características, iniciativa y CD.
5. **Compatibilidad:** `schemaVersion:5` sigue vigente; `level4Improvement`, `level4HitDieRoll` y `previousLevel3PreparedIds`, `previousLevel3CantripIds`, `previousLevel3KnownForms` son opcionales y solo válidos en nivel 4. Los guardados 1–3 se cargan sin transformación ni pérdida de campos. No se crean conjuros nuevos porque el nivel máximo disponible sigue siendo 2.

## Verificación manual recomendada

1. Descomprimir sobre el proyecto probado del paso 103. Abrir guardados de Druida 1, 2 y 3; comprobar inventario, Forma salvaje, conjuros y edición de la ficha.
2. Subir de 3 a 4. Revisar la tarjeta de novedades y elegir la mejora +1 a Constitución y +1 a Sabiduría. Comprobar PG de los **cuatro niveles**, CD y salvaciones. Repetir con Alerta (iniciativa), Competente (habilidades) e Iniciado en la Magia (tres conjuros concedidos).
3. En magia, comprobar **3 o 4 trucos ordinarios** según Orden Primordial, **siete** preparados, cuatro ranuras de nivel 1 y tres de nivel 2. Consultar fichas desde el Libro común y cambiar una preparación sin crear reglas duplicadas.
4. En Forma salvaje, consultar animales de VD 1/2 y animales con vuelo; comprobar avisos no bloqueantes, seis estrellas de formas conocidas, la ficha original del Bestiario y dos usos de transformación. Sustituir una forma y volver a cargar el guardado.
5. Guardar y abrir el personaje de nivel 4; gastar ranuras y perder PG; bajar a nivel 3. Comprobar la restauración exacta de las elecciones previas y que se mantiene el gasto de las seis ranuras conservadas. Subir otra vez; comprobar que no aparecen identificadores duplicados.
6. Ejecutar `pnpm test`, `pnpm lint` y `pnpm build` y visitar Mago, Brujo y Guerrero para revisar que la ampliación del tipo de dote no modifica su interfaz.

**Próximo paso:** **Druida nivel 5**, con acceso a conjuros de nivel 3, nueve preparados, Resurgimiento salvaje y nuevas fichas solo para hechizos que todavía no existan en `SHARED_SPELL_RULES`. El Círculo de la Tierra recibirá los conjuros adicionales de su tabla del nivel 5, sin duplicarlos en la biblioteca global.
