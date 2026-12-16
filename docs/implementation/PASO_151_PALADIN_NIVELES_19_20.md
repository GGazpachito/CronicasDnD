# Paso 151 · Paladín niveles 19 y 20

## Alcance y base

Se completa la progresión individual 1–20 de Paladín y Juramento de Devoción dentro del alcance de hoja digital. Base: paso 150, commit `e891f800f7d1d34e562aee27309361074a10eb53` de `main`. CI del paso 150 completada con éxito (ejecución 49770678151). Al comenzar se disponía del ZIP aceptado del paso 150; durante el trabajo se confirmó su publicación y se contrastaron los hashes de los 23 archivos existentes afectados con el árbol publicado. No se realiza un commit ni push remoto.

## Fuentes y reglas

- SRD 5.2.1, pp. 53 (tabla), 55 (beneficio épico), 57 (Halo sagrado), 88 (beneficios épicos): https://media.dndbeyond.com/compendium-images/srd/5.2/SRD_CC_v5.2.1.pdf. Atribución y licencia CC BY 4.0 según NOTICE.md.
- Nivel 19: competencia +6, 95 puntos de Imposición de manos, 15 preparados ordinarios y 12 siempre preparados, espacios 4/3/3/3/2, tres usos de Canalizar divinidad. Elección exclusiva de beneficio épico o dote alternativa válida.
- Nivel 20: 100 puntos de Imposición de manos y Halo sagrado. Los demás valores de la tabla permanecen. La dote épica aumenta una característica permitida en 1, con máximo 30. La mejora ordinaria mantiene sus restricciones.

## Arquitectura

`paladin-level-nineteen-twenty.ts` proyecta y valida cada transición. Se conserva el historial separado de los preparados, el dado de golpe y los trucos de Guerrero bendecido. Las dotes de niveles 4, 8, 12, 16 y 19 se aplican cronológicamente. `epic-boons.ts` permite Recuperación de conjuros al Paladín (tiene Lanzamiento de conjuros) y `level19-feats.ts` retira el bloqueo provisional de la clase. Se mantienen los requisitos de las demás clases. La misma hoja deriva PG, ataque, CD, auras, salvaciones, competencias y estilos. No se duplican los catálogos de dotes ni conjuros.

La ficha contempla los siete beneficios épicos del SRD. Visión verdadera se refleja en sentidos; Espíritu nocturno calcula las resistencias pertinentes al declarar penumbra/oscuridad y se suspende mientras el propio Halo ilumina el aura. Destino ofrece 2d4, marca el uso y lo recupera tras iniciativa o descanso. Pericia en combate permite declarar la conversión de fallo a impacto y recuperar el uso al comenzar el turno. Recuperación de conjuros ofrece 1d4 por lanzamiento con espacio 1–4; el jugador confirma el gasto o recuperación en la reserva. Viaje dimensional, invisibilidad, resistencias del enemigo y daño opcional de Ofensiva irresistible se adjudican en mesa; la hoja informa del valor de daño fijo en 20 natural. La aplicación no determina impactos ni objetivos.

`paladin-holy-nimbus.ts` separa la activación del efecto y el gasto de un espacio para recuperar el uso. El uso normal se recupera mediante descanso largo. La duración de diez minutos y la terminación anticipada son manuales; un descanso termina el efecto, un descanso corto no recupera el uso. El efecto se suspende cuando el Aura de protección no está activa. Durante Halo sagrado, el daño radiante fijo (Carisma + competencia) y luz solar se muestran en la ficha. La selección de infernal o muerto viviente en Recursos suministra el modo de ventaja a las salvaciones de la hoja compartida; la circunstancia permanece seleccionada hasta cambiarla. El motor D20 común resuelve su combinación con desventaja. No se concede ventaja a pruebas de habilidad, iniciativa ni ataques. No hay automatización de turnos, distancias, daño a objetivos o tiempo transcurrido en partidas.

El estado de uso/activación y el estado de los beneficios que lo requieren se conservan en el guardado 7 (campos requeridos solo para los niveles y elecciones correspondientes). Descender de 20 a 19 elimina Halo y sus campos; de 19 a 18 elimina la elección de nivel 19, su estado y un espacio de nivel 5. Se conserva la montura compatible, los usos gratuitos, el daño sufrido, equipo, compañeros, PG temporales y recursos compatibles. No hay migración de base de datos ni dependencia nueva. Se mantienen Toque restaurador desplegable y el resto de ajustes anteriores.

## Validación

- 23 hashes de archivos base coincidentes con GitHub (incluye `epic-boons.ts`, recuperado del conector y verificado).
- 29 archivos TS/TSX sin errores de transpilación sintáctica TypeScript.
- 14 pruebas nuevas y 60 de regresión de pasos 146–150 (74/74) superadas con un ejecutor aislado. Se ejecutan módulos reales del Paladín, dotes y beneficios épicos; se simulan Vitest, origen, inventario, catálogo de otras clases, dados y otras dependencias ausentes. No es una comprobación completa de tipos ni una ejecución de Vitest real.
- La descarga directa de GitHub falla por resolución DNS. Pendientes: `pnpm lint`, `pnpm test`, `pnpm build`, `pnpm dev`, prueba visual y guardado/carga real con PostgreSQL. Revisar todas las clases tras modificar el contexto de beneficios épicos. El siguiente paso 152 será la auditoría integral de Paladín 1–20 y su subclase, una vez aceptada la entrega.
