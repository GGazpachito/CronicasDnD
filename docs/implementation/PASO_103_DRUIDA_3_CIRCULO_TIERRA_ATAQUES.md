# Paso 103 — Druida 3, Círculo de la Tierra, armas y resumen de subida

**Fecha:** 01-12-2026  
**Instalación:** ZIP incremental **sobre el paso 102**, sin commit ni push del asistente.  
**Fuente de reglas:** [SRD 5.2.1, Druida y Círculo de la Tierra](https://media.dndbeyond.com/compendium-images/srd/5.2/SRD_CC_v5.2.1.pdf), pp. 41–46.

## Qué se incorpora

1. **Druida 3:** seis conjuros ordinarios preparados de niveles 1 o 2, cuatro ranuras de nivel 1 y dos de nivel 2; 1d8 (promedio 5) más Constitución y beneficios de especie en los PG. No aumenta el número de formas ni los usos de Forma salvaje al nivel 3.
2. **Círculo de la Tierra:** elección Árido / Polar / Templado / Tropical, con tres conjuros que se obtienen al alcanzar el **nivel 3 de Druida**, siempre preparados y obtenidos del índice `sharedSpellRule` sin copiar reglas; uno de ellos es un truco. El terreno puede cambiarse manualmente tras descansar largo. Se registran tablas de niveles 5, 7 y 9 como datos para futuras actualizaciones, sin concederlas prematuramente.
3. **Auxilio de la Tierra:** acción mágica a 60 pies, esfera de radio 10 pies; una carga de Forma salvaje a cambio de 2d6 de daño necrótico y 2d6 de curación. El usuario pulsa para gastar y tirar; el director y los jugadores resuelven blancos, salvación de Constitución y aplicación de PG.
4. **Catálogo común:** doce nuevas fichas para completar los **21 conjuros de nivel 2 de la lista SRD de Druida**. Los nueve que ya existían en Mago/Brujo mantienen exactamente su objeto original. Se añaden cuatro filtros de terreno al Libro global y a «Todos los conjuros».
5. **Ataques de la hoja:** `BasicWeaponAttacks` deja de ser un marcador de posición del Druida. Su motor puro `basicEquippedWeaponProfiles` usa solo armas realmente equipadas, distingue instancias mágicas puestas y suma automáticamente característica, competencia (Guardián incluye marciales) y mejora de arma (+1/+2/+3) en ataque y daño. Ofrece tiradas d20 y dados de daño/crítico en las tarjetas compartidas. Las acciones situacionales siguen siendo manuales.
6. **Asistente común:** `DruidLevelUpWizard` permite niveles 1→2 y 2→3. En ambos, la etapa Confirmación presenta tarjetas numéricas, listas de capacidades y conjuros, y nota de persistencia, idénticas visualmente a las de otras clases.

## Persistencia y reversibilidad

El esquema de snapshot **continúa en la versión 5**. Los campos `circleLand`, `level3HitDieRoll`, `previousLevel2PreparedIds` y `previousLevel2CantripIds` solo existen en nivel 3. Se mantiene la estructura plana de `spellSlotsSpent`: nivel 2 tiene tres marcas de ranuras de nivel 1; nivel 3 tiene cuatro de nivel 1 seguidas de dos de nivel 2. Subir añade las tres marcas nuevas sin cambiar las tres anteriores; bajar a nivel 2 retira las últimas tres, preservando el gasto anterior y la herida relativa al máximo de PG. Los guardados anteriores de Druida 1–2 no requieren migración.

Las elecciones de nivel 2 se guardan al subir a nivel 3, de modo que bajar restaura los cinco preparados y los trucos originales incluso si en nivel 3 se sustituyeron conjuros. Inventario, retrato, compañeros, inspiración y formas conocidas conservan sus identificadores originales. El terreno puede cambiar sin crear nuevos campos de estado ni rehacer la hoja común.

## Comprobaciones manuales recomendadas

1. Abrir Druida 1 y 2 guardados anteriormente. Deben conservar carga, equipo, magia y Forma salvaje.
2. En Principal, equipar o desequipar una hoz, un bastón y una espada marcial (adquirida en Equipo); comprobar que únicamente las equipadas aparecen y que el Guardián suma competencia marcial. Atacar y tirar daño/crítico; cambiar el modo ventaja/desventaja en la hoja.
3. Añadir desde Equipo un arma mágica +1 o +2; marcarla puesta y comprobar que aumenta exactamente esa instancia, tanto el ataque como el daño, sin multiplicar el bonificador al hacer crítico. Desmarcarla y comprobar que desaparece.
4. Subir de nivel 2 a 3: seleccionar dado/promedio, seis preparados con nivel 2, un terreno, abrir las tres fichas de círculo y revisar las tarjetas de Confirmación. Cancelar para comprobar que nada cambia; después confirmar.
5. Abrir Hechizos: nivel 1 tiene cuatro rombos y nivel 2 tiene dos. Comprobar los tres del terreno (incluido truco), cambiar el terreno y comparar el catálogo maestro. Tirar Auxilio de la Tierra y observar que baja una carga; no debe modificar PG ajenos automáticamente.
6. Guardar y volver a cargar la ficha de nivel 3; bajar a 2 y comprobar que recupera las cinco elecciones y tres ranuras previas, junto con el daño previo. Subir de nuevo a 3 si se desea.
7. Probar Mago, Brujo y Guerrero para detectar regresiones en la navegación y el catálogo compartido.

**Pruebas automáticas:** `pnpm lint`, `pnpm test`, `pnpm build`, incluidos los casos de `druid-level-3-circle-103.test.ts` (catálogo, subida, guardado, descenso, armas mágicas y competencia). No se automatizan acciones activas sin pulsación del jugador.

**Próximo paso:** **Druida nivel 4**, dote o Mejora de característica transversal, nueva preparación/truco, seis formas conocidas y máximo VD 1/2 sin vuelo; mantener los mismos asistentes, biblioteca y bestiario.
