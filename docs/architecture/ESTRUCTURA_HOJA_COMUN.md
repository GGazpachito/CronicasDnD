# Contrato de arquitectura visual: hoja de personaje CrónicasDnD (actualización 78)

> **DOCUMENTO NORMATIVO PARA TODAS LAS CLASES.** Antes de implementar otra clase o subclase, mantener este contrato. Si un módulo cambia, actualizar el componente común, sus adaptadores y este documento en el mismo cambio. Nunca reproducir bloques JSX específicos de otra clase mediante copia de código.

**Programa base SRD (paso 84):** este contrato visual no depende de los libros disponibles en la cuenta. Los componentes consultan el catálogo de contenido autorizado resuelto desde el núcleo SRD 5.2.1 y, en el futuro, desde los módulos instalados. Ninguna vista debe incluir directamente opciones comerciales no activas. Consultar [arquitectura modular](ARQUITECTURA_MODULAR_SRD.md).

## Principio rector

La estructura visual, los nombres de pestaña, los controles y los filtros **no dependen de la clase**. Solo pueden variar los datos calculados, las capacidades permitidas por las reglas y las extensiones de clase ubicadas en espacios explícitos. La ficha no sustituye al jugador: cálculos pasivos y tiradas sí; decisiones y acciones se ejecutan manualmente.

## Esqueleto universal de navegación

Implementación: `apps/web/src/components/CharacterTabs.tsx`. Orden e identificadores idénticos:

| Posición | Identificador | Título | Contenido y responsable |
| --- | --- | --- | --- |
| 1 | `principal` | Principal | `SharedPrincipalSheet` + controles compartidos + ranuras/rasgos específicos |
| 2 | `rasgos` | Rasgos | `TraitsPanel`; todos los rasgos, invocaciones y bonificadores por colecciones de reglas; extensiones justificadas por clase |
| 3 | `equipo` | Equipo | `EquipmentPanel`, inventario y equipo equipado; adaptador de clase para equipamiento permitido |
| 4 | `hechizos` | Hechizos | `SharedSpellsLayout` + `SpellLibraryPanel` + catálogo `SHARED_SPELL_RULES`; extras de clase fuera del catálogo |
| 5 | `personaje` | Personaje | `CharacterProfilePanel`, historia, identidad, retrato y notas; parámetros comunes |
| 6 | `companions` | Compañeros | `SharedCompanionsPanel` en **todas** las clases, incluso sin rasgos de invocación; debajo, extensiones específicas |
| 7 | `combate` | Combate | Pestaña universal reservada al futuro sistema, sin alterar las otras pestañas |

**Extensión aprobada, paso 100:** Druida añade `forma_salvaje` como **octava pestaña**, solo desde nivel 2. La navegación sigue siendo el componente `CharacterTabs` compartido (`showWildShape`); no existe un segundo sistema de pestañas. El contenido específico reside en `DruidWildShapePanel`, que consulta `CreatureStatBlock` mediante IDs del Bestiario, sin duplicar estadísticas.

**Homogeneización del paso 101:** la hoja del Druida adopta el mismo marco `wizard-page` + `content`, el aviso de clase `sheet-release-note`, los contenedores `sheet-tab-panel` y encabezados `sheet-section-heading` que Guerrero, Mago y Brujo. La pestaña Equipo **no admite marcadores de posición**: usa el mismo `EquipmentPanel`, catálogo, monedas, operaciones de equipar/comprar/vender/descartar, objetos mágicos y registro reversible que las demás clases. Los objetos iniciales proceden del SRD 5.2.1, se suman al equipo del trasfondo y los guardados anteriores sin campos de inventario se interpretan con valores iniciales predeterminados sin migración destructiva. `SharedPrincipalSheet` refleja la CA real derivada del inventario equipado.

**Catálogo maestro de conjuros, paso 101 (obligatorio para toda clase futura):** `packages/rules-engine/src/shared-spell-catalog.ts` declara `SHARED_SPELL_RULES`, `SHARED_SPELL_BY_ID`, `sharedSpellRule` y `SHARED_CLASS_SPELL_LISTS`. La ruta `/spells` es un libro global de consulta filtrable por lista de clase, nivel, escuela, ritual y búsqueda; **no mantiene su propio catálogo**. La página personal `hechizos` de cada clase muestra las *mismas instancias de fichas* con `SpellLibraryPanel`, aplicando exclusivamente sus permisos, niveles, preparaciones, ranuras y rasgos. No mover acciones de preparación o lanzamiento al Libro global: allí no hay datos de personaje. El Guerrero añade la magia de origen de cada ficha cuando corresponda, sin declarar una lista de clase ficticia. Las referencias faltantes en el catálogo maestro se registran como pendientes, no se replican descripciones por clase.

**Corrección vinculante, paso 102:** `SpellLibraryPanel` no puede utilizar `rules` (proyección específica de clase) como fuente de «Todos los conjuros». Esa pestaña consulta **siempre y directamente** `SHARED_SPELL_RULES`, con «Todas las listas» por defecto y filtros de `SHARED_CLASS_SPELL_LISTS`; así, incluso el Druida ve fichas que todavía no puede preparar. `rules` solo limita las pestañas personales (Preparados/Aprendidos), y `editable`/`editableForSpell` siguen determinando los permisos. El catálogo se muestra en tandas de 24 para proteger el rendimiento. La creación y las subidas deben usar un selector de conjuros compartido (`SharedSpellChoicePicker`) que enseña resumen, reglas, lanzamiento, componentes y el contador de elecciones antes de confirmar. Las advertencias informan de límites SRD; la validación final de cantidad y procedencia sigue en el motor. El Druida debe emplear `LevelUpHitPointsPicker` (d8) y permitir consultar `CreatureStatBlock` desde el Bestiario mientras elige formas conocidas.

**Extensión vinculante, paso 103:** `DruidCircleLandPanel` se integra **dentro de `SharedSpellsLayout`**, no crea pestañas adicionales. Su terreno activo es un ID de `druid-circle-land.ts`, editable manualmente tras descanso largo; las tres fichas obtenidas proceden de `SHARED_SPELL_BY_ID` y están preparadas fuera de las seis elecciones ordinarias. `DruidLandAidPanel` no se necesita: Auxilio de la Tierra usa el mismo componente del Círculo y las cargas `wildShape` existentes. Una pulsación del jugador gasta una carga y efectúa tiradas de 2d6 para daño/curación; no modifica PG de objetivos ni presupone éxito de salvación. El núcleo de `druid.ts` conoce niveles 1–3 y conserva selecciones de nivel 2 para descender sin perderlas. El catálogo maestro incorpora nuevas fichas de conjuros de nivel 2 solo si aún no existían.

**Extensión vinculante, paso 104:** el Druida de nivel 4 **no** añade pestañas ni componentes exclusivos de dotes. La elección se hace con `FeatChoicePicker`, idéntico al de Guerrero/Mago/Brujo; el estado y la lógica viven en `druid.ts`, `progression.ts` y `feats.ts`. La CA, ataques, habilidades, CD, iniciativa y PG leen `calculateDruid` con las mejoras ya aplicadas. `FeatSpellsPanel` lista los trucos y el conjuro de Iniciado en la Magia sin contarlos como preparados ordinarios; el recurso gratuito sigue siendo de gestión manual, como en las otras clases. La página **Forma salvaje** mantiene `DruidWildShapePanel` y los bloques del Bestiario: seis formas conocidas, máximo orientativo VD 1/2, sin vuelo y con advertencias no bloqueantes; los dos usos no cambian. Las ranuras visibles separan niveles 1 y 2 (cuatro y tres). La hoja y los guardados anteriores no requieren migración.

Identidad visual compartida en la cabecera (`CharacterHeader`), guardado/carga (`SaveLoadPanel`) y pestañas (`CharacterTabs`). No hacer otra navegación solo para Mago o Brujo. La pantalla común `apps/web/src/app/load/page.tsx` debe mostrar «Abrir» y «Eliminar personaje» como acciones independientes. Borrar exige confirmación y la revisión vigente del registro para no eliminar modificaciones concurrentes.

## Principal: estructura obligatoria

Responsable: `SharedPrincipalSheet.tsx` en Guerrero, Mago y Brujo.

1. Herramientas de tiradas d20: modo normal, ventaja y desventaja; mismas etiquetas y botones.
2. Fila de valores principales: PG actuales/temporales, CA, iniciativa.
3. Características (FUE, DES, CON, INT, SAB, CAR): puntuaciones y modificadores automáticos.
4. Columna de habilidades con entrenamiento, bonificación y tiradas.
5. Columna de salvaciones y tiradas; continuación con **ataques**, **recursos de clase**, **ranuras de conjuro cuando correspondan**.
6. Pie de hoja, orden obligatorio: **Percepción pasiva → Movimiento y origen → Salvaciones de muerte → Inspiración heroica**. Los datos adicionales (p. ej., firma de Mago) pueden añadirse como módulo identificable separado, sin sustituir estos cuatro.
7. Módulos exclusivos de ataques como `WarlockEldritchBlast` son complementos a `SharedPrincipalSheet`: resultados presentados con **`overview-roll-result`, `overview-roll-result-heading`, `overview-roll-dice`, `overview-die` y `overview-roll-formula`**, nunca como una frase diminuta sin jerarquía visual.

**Armas equipadas, paso 103:** el módulo genérico `BasicWeaponAttacks` (Mago y Druida) usa el cálculo puro `basicEquippedWeaponProfiles` y la selección `equippedWeaponChoices` del inventario común. Solo aparecen armas marcadas equipadas o instancias mágicas **llevadas puestas**; cada instancia +1/+2/+3 se mantiene independiente. El ataque incluye automáticamente característica (FUE/DES según Sutileza), competencia de clase (Druida: sencilla; Guardián: también marcial) y bonificación mágica de esa instancia. El daño suma la característica y el mismo encantamiento una sola vez; los críticos duplican únicamente dados. `WeaponRollCards` conserva la apariencia común. No se aplica automáticamente magia o efectos situacionales que requieran una acción o decisión del jugador.

**Regla transversal de tiradas con armas (paso 76):** los módulos `BasicWeaponAttacks` (Mago) y `WarlockWeaponAttacks` (Brujo) presentan ataques, daño y efectos de arma con `WeaponRollCards.tsx`, nunca con una cadena única de texto. El contrato de tarjetas muestra encabezado de arma/tirada, dados individuales y dado elegido en ventaja/desventaja, modificador y **total destacado**, fórmula y advertencias de uso manual. `overview-roll-cards`/`overview-dice-card` reutilizan el lenguaje visual de Descarga sobrenatural y el resto de la hoja; el CSS está centralizado en `globals.css`. La clase cambia los bonificadores, poderes y dados, pero no el diseño. Los críticos duplican dados de daño, no modificadores. El castigo del Brujo usa `nivel de ranura + 1` d8 y requiere registrar el gasto de Pacto manualmente.

Controles: `SharedHealthControls.tsx` para Mago/Brujo y `PrincipalHealthControls` de Guerrero, con el **mismo DOM visible y clases CSS** (`overview-health-inline`, `overview-health-pair`, `overview-hp-stat`, `overview-hp-reading`, `overview-hp-input-group`, `overview-hp-stepper`, `overview-health-hint`). Flechas ▲/▼, entrada de ajuste firmado, Intro, Escape y daño que consume antes PG temporales. El Guerrero conserva opciones especiales como Fortaleza épica en un espacio adicional.

Marcadores: `SharedDeathSavePanel.tsx` para Mago/Brujo, el control equivalente del Guerrero, con 3 éxitos y 3 fallos manuales. `SharedInspirationPanel.tsx` es **el mismo componente** para Guerrero, Mago y Brujo; el Guerrero puede añadir su nota del Campeón mediante `children`.

## Rasgos

- Componente base: `TraitsPanel.tsx`, alimentado por `collectWizardTraits`, `collectWarlockTraits` o el colector de Guerrero.
- Secciones y tarjetas: mismas clases, jerarquía y estados de visualización.
- Diferencias legítimas: características exclusivas (p. ej., invocaciones de Brujo, elección de arma de pacto), siempre bajo un encabezado de extensión identificado y después del panel común.
- Ninguna clase debe omitir de la pestaña rasgos efectos de especie, origen o dotes por reutilizar el panel.

## Equipo

- Componente principal: `EquipmentPanel.tsx` para las tres clases; misma distribución de inventario, equipamiento, opciones y efectos pasivos.
- El cálculo de competencia/bonificadores proviene del motor de reglas correspondiente, no del JSX.
- Ejemplo de extensión: arma vinculada al Pacto de la Hoja, que solo surte efecto si está **equipada**.

## Hechizos: contrato de biblioteca única

**Una sola biblioteca**: `SpellLibraryPanel.tsx` con pestañas Preparados/Disponibles, Aprendidos/Conocidos y **Todos los conjuros**. La pestaña de catálogo toma `SHARED_SPELL_RULES` (`packages/rules-engine/src/shared-spell-catalog.ts`) directamente, incluso cuando las otras pestañas reciben una selección de clase más pequeña. La unión, ampliada con Brujo, Mago, Druida y rasgos, está deduplicada por identificador; el contador se calcula dinámicamente, sin cifras históricas fijas. Solo se agregan fichas nuevas para conjuros exclusivos no existentes, como `enthrall`, `command` y `hunger_of_hadar`.

1. En **todas las clases**, «Todos los conjuros» permite buscar por nombre/escuela/descripción y filtrar por **Mago**, **Brujo**, **Druida**, **Patrón Infernal** y nivel 0–9. Por defecto, «Todas las listas» muestra la unión completa con paginación de 24. Los filtros adicionales de un rasgo (p. ej. origen/Tomo) se muestran si la clase los aporta y existen esas fichas en el catálogo.
2. El selector de filtros y el detalle del conjuro (`WizardSpellDetails.tsx`) son compartidos, sin variantes visuales por clase. En creación/subida, `SharedSpellChoicePicker` reutiliza ese mismo detalle y muestra una descripción previa en cada opción.
3. **Ver un conjuro no equivale a poder aprenderlo.** La lista de clase determina permisos; Mago solo puede editar fichas de su lista mediante `editableForSpell`; Brujo nivel 1 elige conjuros en la creación y en el nivel 2 modifica las preparaciones solo durante la subida de nivel; Guerrero consulta hechizos otorgados por origen. No conceder conjuros o ranuras indebidos mediante el catálogo.
4. Las ranuras, descansos, Recuperación arcana, Magia de Pacto y rasgos relacionados van en módulos separados de `SharedSpellsLayout.tsx`, sin reemplazar filtros ni fichas.
5. Al ampliar el catálogo (otras clases o niveles), añadir reglas nuevas al motor y **agregarlas a la unión**, más su lista de clase. Nunca crear una biblioteca duplicada de 27 registros para Brujo.

## Personaje

Componente: `CharacterProfilePanel.tsx`. Campos narrativos, retrato, información de origen y datos personales con persistencia en `profile`. Las clases pasan **obligatoriamente** `characterClass` (`Guerrero`/`Mago`/`Brujo`) y el nivel real junto a origen/especie; nunca escribir «Guerrero» como literal dentro del componente universal. No recrear su disposición para otra clase.

## Compañeros: módulo universal

Componente: `SharedCompanionsPanel.tsx`, modelo y validador: `packages/rules-engine/src/companions.ts`.

Interacciones: selector **Compañero visible**; **Crear compañero** (abre ficha vacía editable); **Editar ficha** (abre borrador); **Guardar ficha** (valida y añade/actualiza), **Cancelar** (no modifica guardado); **Eliminar compañero** (solicita confirmación antes de quitarlo del borrador de personaje). Campos comunes: nombre, tipo/especie, tamaño, desafío, CA, PG actuales/máximos, velocidad, competencia, seis características y modificadores, iniciativa, salvaciones, habilidades, sentidos, idiomas, defensas, ataques (nombre, bono, daño, notas), rasgos, acciones/reacciones, equipo y notas. Hay tiradas d20 para características, iniciativa y ataques; no se automatizan órdenes del compañero ni combate.

Almacenamiento: `input.companions` **opcional** en `GuidedFighterInput`, `GuidedWizardInput`, `GuidedWarlockInput`. Se valida en el motor, admite hasta 20 registros y se conserva en el snapshot existente; guardados anteriores sin `companions` siguen siendo válidos. Las fichas se crean y editan localmente; persisten en la base de datos **cuando el usuario pulsa «Guardar personaje» o «Guardar cambios»**.

Las criaturas concedidas por rasgos no se mezclan con estas fichas manuales. Ejemplo: `WarlockCompanionsPanel.tsx` del Pacto de la Cadena es una extensión **posterior** al editor universal. Desde el paso 71, **todas las fichas visuales de criatura** se presentan mediante `CreatureStatBlock.tsx`: las manuales admiten edición en `SharedCompanionsPanel`, mientras las de Bestiario y de familiar son **referencias no editables** derivadas de una sola ficha de origen.

**Bestiario transversal:** el menú principal añade «Bestiario» (`/bestiary`). Toda clase futura que conceda una criatura deberá consultar `packages/rules-engine/src/bestiary.ts` en lugar de copiar estadísticas. En el Brujo, la forma registrada en `state.familiarForm` proyecta la ficha del catálogo sin ocupar un compañero manual. Contrato obligatorio de catálogo, persistencia y procedencia: [`ARQUITECTURA_BESTIARIO.md`](ARQUITECTURA_BESTIARIO.md).

**Orden normativo del Bestiario (paso 78):** desafío numérico ascendente (0, 1/8, 1/4, 1/2, 1...), y a igualdad de desafío orden alfabético español por nombre. Se implementa en el catálogo de reglas y se conserva en todos los filtros y búsquedas; ninguna clase crea su propia ordenación.

**Druida nivel 5 (paso 105):** la hoja mantiene las siete pestañas universales y la extensión `forma_salvaje`. `DruidWildShapePanel` consume fichas del Bestiario por ID, ahora con ocho bestias de VD 1/2 agrupadas para selección, y añade los dos controles manuales de Resurgimiento salvaje a su zona de recursos; los avisos de vuelo/VD no bloquean la exploración. `SharedSpellsLayout`, `SpellLibraryPanel` y `SpellSlotDiamonds` siguen siendo los mismos componentes para niveles 1, 2 y 3 de ranuras; se incluyen los nueve conjuros SRD exclusivos de nivel 3 en el **único** `SHARED_SPELL_RULES` y los cuatro que ya existían se enlazan, sin fichas duplicadas. El Círculo de la Tierra proyecta cuatro conjuros siempre preparados desde nivel 5. El asistente y el descenso conservan `LevelUpDialogFrame` y `LevelDownDialog`. Los nuevos campos de historial y el uso diario de Resurgimiento son opcionales para aceptar guardados anteriores del esquema 5.

**Druida nivel 6 (paso 106):** sin cambiar la estructura de pestañas, `DruidCircleLandPanel` incorpora **Recuperación natural** dentro de Hechizos con un selector de conjuro del terreno de nivel 1+ para registrar el uso gratuito y una selección múltiple de ranuras gastadas para recuperar hasta tres niveles tras un descanso corto. Cada beneficio tiene su indicador propio 1/descanso largo; pulsar el botón correspondiente es una acción consciente, sin resolver el conjuro ni los efectos de la partida. `DruidWildShapePanel` mantiene tres usos de Forma salvaje, seis formas conocidas y las bestias VD 1/2 **exclusivamente en el desplegable**; el bloque de botones rápidos se ha retirado. Se siguen usando `SharedSpellsLayout`, `SpellSlotDiamonds`, `CharacterHeader`, `LevelUpDialogFrame` y `LevelDownDialog`; la progresión 5↔6 conserva `schemaVersion:5` y todas las decisiones previas. Ninguna regla ni hechizo se duplica.

## Progresión del Brujo: implementación actual

**Actualización 83 (última):** Brujo **1→14**, sin añadir pestañas ni alterar el diseño de Mago/Guerrero. El rasgo exclusivo **Arrojar al infierno** reside en `WarlockHurlThroughHellPanel.tsx` (Principal, Rasgos) y usa `WeaponRollCards.tsx` para mostrar ocho dados d10 individuales y total destacado, igual que las otras tiradas. El motor controla el uso 1/descanso largo y su restauración mediante una ranura de Pacto sin resolver impactos, salvaciones, condiciones ni daño al enemigo. La subida y bajada sigue en `LevelUpDialogFrame`/`LevelDownDialog`; `level14History` restaura el nivel 13 sin pérdida de elecciones, y se conserva la biblioteca de conjuros común. **Las notas antiguas de esta sección describen hitos anteriores, no el límite actual.**

**Actualización 76 (vigente):** la progresión cubre **Brujo 1→7** con `WarlockLevelUpWizard` y el marco compartido de tres pasos. Nivel 7: sexto hueco de invocación, octavo preparado ordinario, dos ranuras de nivel 4 y Escudo de fuego / Muro de fuego siempre preparados como séptimo y octavo conjuro del Patrón Infernal. Se puede elegir Susurros de la tumba. `level7History` guarda elecciones previas para 7→6→5; `LevelDownDialog` sigue siendo la única UI de descenso. Suerte del Oscuro (nivel 6) permanece activa con sus usos por descanso largo. Los cambios visuales de armas se hacen en `WeaponRollCards`, un único componente de presentación reutilizable, sin tocar las demás pestañas. **Las referencias de este apartado a niveles 1–6 describen las fases anteriores, no un nuevo límite.**

**Actualización 77 (vigente):** Brujo **1→8** sin variaciones en las siete pestañas, `CharacterHeader`, `SharedSpellsLayout`, `SpellLibraryPanel`, `LevelUpDialogFrame`, `LevelDownDialog` o `LevelUpHitPointsPicker`. Nivel 8 añade segundo rasgo Mejora de característica (+2 o +1/+1), novena preparación ordinaria y un d8, con misma capacidad de sustitución de un truco y una invocación. Conserva **seis invocaciones, tres trucos, dos ranuras de nivel 4 y ocho conjuros gratuitos del Patrón Infernal**. `level8History` restaura 8→7, preservando el resto de la progresión; no se añaden fichas ni duplicados al catálogo global. Todas las notas de actualización 76 describen la fase precedente.

**Actualización 78 (vigente):** Brujo **1→9** conserva íntegramente las siete pestañas y el marco compartido. Nivel 9 incorpora competencia +4, **siete invocaciones**, diez conjuros ordinarios, dos ranuras de conjuro de nivel 5 y Contactar con el patrón (preparación automática de Contactar con otro plano, un uso gratuito por descanso largo con salvación de Inteligencia automática). Los nueve conjuros de nivel 5 se **enlazan a fichas existentes del Mago**; no se duplica ningún texto del catálogo. Bebedor de vida ofrece un botón 1d6 en el módulo de arma del pacto equipada, con tarjetas universales `WeaponRollCards`. El nuevo uso se ve en módulos específicos de Recursos, Rasgos y Hechizos sin cambiar la arquitectura. `level9History` permite deshacer 9→8 restaurando elecciones.

**Actualización 79 (vigente):** Brujo **1→10**, sin cambios en las siete pestañas, el contador de PG, la inspiración, las tiradas universales, la biblioteca compartida o la edición de compañeros. En nivel 10, el cuarto truco aparece en el selector normal y se contabiliza en la biblioteca común de conjuros. **Resistencia infernal** se expone solo mediante una fila/módulo específico dentro de Principal y Rasgos: muestra el tipo de daño resistente y presenta un selector de 12 tipos (nunca fuerza) exclusivamente tras descanso corto o largo. El motor guarda la resistencia activa y la posibilidad de elegirla por separado; no aplica daño ni invoca descansos automáticamente. Los formatos comunes siguen siendo `SharedPrincipalSheet`, `TraitsPanel`, `SharedSpellsLayout`, `SpellLibraryPanel`, `LevelUpDialogFrame` y `LevelDownDialog`. La expansión a nivel 11 se reserva para el siguiente paso por su impacto en Magia de Pacto y Arcanum místico.

**Actualización 80 (vigente):** Brujo **1→11** mantiene exactamente las siete pestañas y componentes compartidos citados arriba. Nivel 11: tres ranuras de Pacto de **nivel 5**, once preparaciones ordinarias de conjuros **nivel 1–5**, cuatro trucos, siete invocaciones, tres rayos de Descarga sobrenatural y **Astucia mágica recupera hasta dos ranuras** gastadas. El **Arcanum místico** (un conjuro de nivel 6) se escoge en el mismo `WarlockLevelUpWizard` de tres fases, en un campo independiente de las preparaciones, con la misma búsqueda y `WizardSpellDetails` del Mago; su uso gratuito una vez/descanso largo se expone dentro de Principal, Rasgos y Hechizos. **No crear una nueva hoja de conjuros**: las siete fichas de nivel 6 ya existen en Mago y se enlazan desde `SHARED_SPELL_RULES` y `SHARED_CLASS_SPELL_LISTS`. El estado del Arcanum y la tercera ranura es propio de Brujo, mientras la presentación sigue siendo común. `level11History` permite bajar 11→10 conservando las selecciones anteriores, daño compatible, equipo, inspiración y compañeros. No alterar `schemaVersion: 4`.

**Contrato normativo obligatorio de ventanas de subida y bajada:** consultar [`ARQUITECTURA_PROGRESION_NIVELES.md`](ARQUITECTURA_PROGRESION_NIVELES.md) ANTES de crear una progresión de cualquier clase. `LevelUpDialogFrame` es el único asistente de tres pasos; `LevelDownDialog` es la única ventana de bajada con confirmación; `LevelUpHitPointsPicker` se utiliza en todas las clases (Guerrero d10/6, Mago d6/4, Brujo d8/5). Los nuevos asistentes de magia reutilizan el buscador, `wizard-spell-choice-list` y `WizardSpellDetails`; no deben tener diálogos ni selecciones estilísticas propias.

`WarlockLevelUpWizard.tsx` captura las decisiones de **1→2 hasta 13→14** mediante el mismo `LevelUpDialogFrame` que Guerrero y Mago. La validación de transición y bajada reside en `packages/rules-engine/src/warlock-level-up.ts`; `warlock.ts` valida snapshot, PG, invocaciones, ranuras, descansos y recursos. Se mantienen las siete pestañas. Nivel 2: tres invocaciones, dos trucos, tres preparados y dos ranuras de nivel 1. Nivel 3: Patrón Infernal, cuatro preparados ordinarios, cuatro gratuitos y ranuras de nivel 2. Nivel 4: Mejora de característica, tres trucos y cinco preparados. Nivel 5: cinco invocaciones, seis preparados, ranuras de nivel 3 y competencia +3. Nivel 6: Suerte del Oscuro y séptimo preparado. Nivel 7: sexta invocación, octavo preparado y nivel de conjuro 4. Nivel 8: segunda Mejora de característica y noveno preparado. Nivel 9: séptima invocación, décimo preparado, competencia +4, nivel de conjuro 5 y Contactar con el patrón. Nivel 10: cuarto truco y Resistencia infernal. **Nivel 11:** tercer hueco de Pacto, undécimo preparado y Arcanum místico de nivel 6 independiente. **Nivel 12:** octava invocación, tercera Mejora de característica, Hoja devoradora (tres ataques con arma de pacto equipada), con Arcanum previo y ranuras intactas. **Nivel 13:** competencia +5, doce preparados ordinarios, Arcanum místico de nivel 7 con uso independiente y cuatro fichas de Mago compartidas. **Nivel 14:** Arrojar al infierno (un uso por descanso largo o restaurable gastando una ranura de Pacto), 8d10 psíquicos con tiradas visuales comunes sin automatizar efectos enemigos. Los historiales `level3History` a `level14History` permiten retroceder y recuperar elecciones anteriores; los efectos activos siguen bajo control del jugador.

No crear vistas de biblioteca diferentes para Brujo ni reescribir conjuros que ya existan en el Mago. Las invocaciones que alteran directamente Descarga sobrenatural añaden bonificadores al módulo exclusivo sin cambiar los demás módulos compartidos. **Hoja sedienta** y **Castigo sobrenatural** solo se muestran en el arma del pacto *equipada*, sin sustituir el bloque común de ataques. **Investidura del Señor de la Cadena** añade en el módulo específico de familiar el selector persistido de vuelo/nado, la CD y las opciones manuales; la ficha original continúa derivándose del Bestiario, no se duplica.

## Creación de características

Selector único: `AbilityScoreMethodPicker.tsx`, motor `ability-generation.ts`.

- Matriz estándar: 15, 14, 13, 12, 10, 8 sin duplicar valores.
- Compra de puntos: **seis 8 iniciales**, botones ▲/▼, máximo 15 antes del trasfondo; saldo automático de 27 puntos con coste creciente.
- Tirada oficial: **4d6, se descarta el dado menor**; cada característica puede repetir su tirada, se muestran los cuatro dados. El método `d20` se mantiene solo para leer guardados anteriores, no para nuevas tiradas.
- Aumentos de trasfondo (+2/+1 o +1/+1/+1) se aplican después y sin cambiar el método base.

## Lista de comprobación para CADA futura clase/subclase

- [ ] Usa `CharacterTabs` con las siete pestañas universales en el mismo orden. Las pestañas exclusivas de una clase requieren una extensión explícita del componente común; ejemplo: `forma_salvaje` del Druida desde nivel 2.
- [ ] Usa `SharedPrincipalSheet` y controles de salud, muerte e inspiración con mismos estilos y posición.
- [ ] Presenta Percepción pasiva, Movimiento y origen, Salvaciones de muerte e Inspiración, aunque la clase no tenga magia.
- [ ] Usa `TraitsPanel`, `EquipmentPanel` y `CharacterProfilePanel`; este último recibe `characterClass` con la clase real, nunca un literal fijo.
- [ ] `EquipmentPanel` recibe `InventoryState` calculado mediante `inventory.ts` y un diario de `InventoryAction` persistente; la CA y armas visibles proceden del equipo equipado, no de números fijos en la UI.
- [ ] Usa `SharedSpellsLayout` + `SpellLibraryPanel` y todo `SHARED_SPELL_RULES`, incluso si la clase no puede lanzar conjuros.
- [ ] Los conjuros de cada clase hacen referencia al catálogo maestro `/spells` por identificador estable, sin copiar fichas ni alterar sus controles personales; el Libro global es solo de consulta.
- [ ] Filtros por clase y nivel funcionales; aprende/prepara solo con permisos legales.
- [ ] Usa `SharedCompanionsPanel` con crear/editar/eliminar confirmando y persiste `input.companions`, sin mezclar invocaciones automáticas.
- [ ] Para cualquier familiar o aliado concedido por rasgo, consulta el **Bestiario central** y usa `CreatureStatBlock`; no crees otra fuente de estadísticas ni dupliques las fichas manuales.
- [ ] La lista de carga permite abrir y eliminar personajes por controles distintos y exige confirmación/revisión antes de borrar.
- [ ] Revisa editor de creación, guardado antiguo, guardado nuevo, subida/bajada de nivel y restauración.
- [ ] Reutiliza `LevelUpDialogFrame`, `LevelDownDialog`, `LevelUpHitPointsPicker` y las mismas fichas con buscador de conjuros; respeta el contrato de `ARQUITECTURA_PROGRESION_NIVELES.md`.
- [ ] Pruebas del motor, lint, compilación y comparación visual de las tres clases antes del empaquetado.

**Para el TFG:** esta decisión minimiza deriva visual y duplicación, separa presentación (`components`), reglas (`rules-engine`) y estado persistente (`input`/`state`), y favorece pruebas regresivas por contrato.

### Paso 121 — Resurgimiento salvaje

El control de Forma salvaje crea una ranura adicional de nivel 1 sin seleccionar una ordinaria gastada. La gestión de gasto se muestra en Hechizos y en los grupos de ranuras compartidos que usa Principal, mediante SpellSlotDiamonds. Recuperación natural y el intercambio ranura → Forma salvaje consultan los recursos derivados del motor; no duplican el vector ordinario. La ranura se conserva durante las transiciones de nivel compatibles. Forma salvaje proyecta PG, características y tiradas sobre CreatureStatBlock, sin mutar el Bestiario; Principal avisa de que conserva la forma natural. Compañero salvaje se presenta como extensión de Compañeros, con plantilla feérica por ID, gasto confirmado, retirada manual y desaparición tras descanso largo.

### Paso 122 — Equipo de la transformación
Forma salvaje añade declaraciones de armadura y escudo fusionados, caídos o llevados con confirmación de mesa. La proyección deriva CA del bloque, fórmula de armadura con características físicas de la forma, escudo confirmado y cobertura; se toma la mejor fórmula base compatible. Principal conserva la ficha natural. Los avisos de entrenamiento, Sigilo y requisitos de Fuerza no resuelven tiradas automáticamente; el resto de equipo y sus efectos siguen siendo decisiones de mesa. La plantilla compartida del Bestiario no se modifica al transformar un personaje.

### Paso 123 — Separación de defensas naturales y transformadas
El Druida natural reutiliza hasEquippedShield, collectMagicWardBonuses y collectDamageDefenses del motor común. SharedDefensesPanel distingue inmunidad al daño de inmunidad a condiciones. La forma activa aplica solo armadura/escudo confirmados por instancia, no hereda bonificaciones de accesorios; conserva clase, dotes, PG y estadísticas mentales. La comparación de competencias utiliza el mayor entre el modificador propio efectivo y el impreso del animal, sin una tercera combinación de pericia. Se mantiene la ficha natural identificada en Principal y la proyección en Forma salvaje. WizardSpellDetails comparte el alcance escalado de Perdonar la vida y los datos de las fichas corregidas con las otras clases; no duplica el catálogo. Otros efectos situacionales, accesorios y formas de aplicar daño quedan en mesa hasta los módulos transversales.

### Paso 124 — Recursos, descansos y ataques integrados

SpellLibraryPanel admite repertorio flexible con aprendido y preparado independientes; los trucos aprendidos aparecen en la pestaña Preparados y trucos. Los permisos de las otras clases se mantienen. SharedSpellChoicePicker admite recomendaciones y consulta del catálogo global sin bloquear la selección por cantidad o nivel. DruidWildShapeCharges es una vista reutilizable del mismo contador en Principal y Forma salvaje. SharedRestButtons no mantiene estado ni restablece recursos directamente: todas las instancias reciben las acciones completas de la clase. Guerrero usa AdventureAction, Mago mantiene su confirmación de Maestría, Brujo conserva sus reglas de Pacto y Druida reutiliza shortRestDruid/longRestDruid. Los efectos opcionales, dados de golpe y recuperación de ranuras que requieren elecciones siguen bajo control del jugador. Golpe primigenio se añade al daño de un arma o una bestia con tipo declarado; se duplican los dados de crítico, no los modificadores. Santuario de la naturaleza se documenta solo en Rasgos y se gasta Forma salvaje desde el recurso general; no hay contador de zona ni cobertura automática. Los datos antiguos del Santuario se conservan legibles por el motor histórico, pero la hoja los descarta al cargar sin devolver cargas.

### Paso 125 — Efectos mágicos integrados
SpellAttackEffectsProvider comparte efectos de sesión entre Hechizos, Ataques y armas, Forma salvaje activa y ataques mágicos. WizardSpellDetails sustituye las tiradas aisladas de efectos registrados por una casilla. Los perfiles de armas se proyectan sin cambiar el inventario; un arma compatible única se preselecciona, con varias se elige su identificador de instancia. Las partes adicionales mantienen tipo, dados y origen; los críticos duplican los dados de daño, no los modificadores ni el dado que resta Reducir. Las tiradas de salvación y las fichas del Bestiario no reciben daño por impacto. Los conjuros mixtos requieren confirmación explícita de que la tirada es de un impacto propio. La elección de objetivo, ranura, duración y concentración sigue a cargo del jugador. Los efectos no consumen recursos ni se desactivan automáticamente al activar otros.

### Paso 126 — Ataques virtuales y Monje
BasicWeaponAttacks admite perfiles inyectados y controles de clase dentro del mismo panel. Golpe sin armas no es un objeto y no admite Garrote mágico ni Arma mágica; sí admite efectos de impacto pertinentes. Artes marciales se proyecta según equipo y decisión de mesa. Se mantienen siete pestañas y descansos comunes.


### Paso 127 — Ataques automáticos y Recursos de Monje

El perfil virtual de golpe sin armas aparece siempre dentro de BasicWeaponAttacks. Se retiran los selectores de Artes marciales, atributo y dado: el perfil aplica las condiciones de equipo, mayor puntuación entre FUE/DES (empate DES) y mayor daño medio. Se mantienen los botones de ataque y daño, modo d20, críticos y efectos de conjuros compartidos. Concentración (diamantes), CD y Metabolismo extraordinario viven en Recursos de Monje junto a los descansos y dados de golpe. Ráfaga de golpes, Defensa paciente y Paso del viento se muestran en Rasgos y usan el contador general; no crean paneles individuales. Se priorizan textos reglamentarios breves y funcionales, sin reiterar que las decisiones corresponden a la mesa.


### Paso 128 — Monje

Recursos: dos botones de Desviar ataques (reducción y redirección), resultado con dados, modificador y CD. No hay contador de reacciones. Mano Abierta queda en Rasgos, sin controles adicionales en Ataques. Encabezado y galería reflejan la subclase seleccionada.
