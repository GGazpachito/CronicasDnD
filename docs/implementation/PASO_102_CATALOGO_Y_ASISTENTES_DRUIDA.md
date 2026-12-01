# Paso 102 — Catálogo maestro visible en todas las clases y asistentes informativos

**Fecha:** 30-11-2026  
**Instalación:** ZIP incremental **sobre el paso 101**, probado primero en la carpeta local. No se realiza commit ni push.  
**Alcance:** correcciones de presentación y reutilización del catálogo, sin nuevos niveles, subclases ni conjuros.

## Diagnóstico y solución

El Libro global `/spells` consultaba `SHARED_SPELL_RULES`, pero la pestaña **Todos los conjuros** de `SpellLibraryPanel` seguía leyendo la prop `rules`, que en el Druida contenía solo su lista. El nombre de la pestaña prometía la unión completa, pero ocultaba fichas de Mago y Brujo.

Ahora `SpellLibraryPanel` separa las fuentes:

| Área | Fuente y comportamiento |
| --- | --- |
| Todos los conjuros | `SHARED_SPELL_RULES`: mismo catálogo global que `/spells`; «Todas las listas» por defecto y filtros globales de clase y nivel |
| Preparados / Aprendidos | La proyección `rules` que entrega cada clase, más el estado de selección y sus recursos |
| Detalles | `WizardSpellDetails` reutilizado; una ficha por identificador sin duplicar la regla |
| Permisos | `editable` y `editableForSpell`; leer cualquier ficha **no** permite aprenderla ni proporciona ranuras |
| Rendimiento | La lista completa se monta de 24 en 24, reiniciando la cantidad visible al cambiar búsqueda o filtros |

Los conjuros de origen no modelados aún en el índice conservan su proyección informativa en las pestañas personales de Guerrero, sin atribuirlos a otra clase ni crear registros completos inventados.

## Creación y nivel 2 del Druida

- **Creación:** conserva `CharacterCreationDialog` y el mismo `AbilityScoreMethodPicker` transversal, mostrando las competencias, características elegibles y dote del trasfondo, además de un resumen calculado de las seis puntuaciones tras sus mejoras.
- **Magia:** los trucos y preparados se eligen con `SharedSpellChoicePicker`, que muestra cuántos faltan, resumen del efecto y el desplegable de `WizardSpellDetails` (lanzamiento, componentes, alcance, duración y descripción completa). Solo se presentan las fichas del Druida del catálogo maestro. Hablar con los animales continúa preparado automáticamente.
- **Subida a 2:** incorpora `LevelUpHitPointsPicker` común con d8, elección entre media fija y tirada. En el mismo asistente se pueden ver las cinco fichas seleccionables de preparados, revisar las elecciones previas y elegir cuatro formas conocidas, inspeccionando **el bloque de estadísticas original del Bestiario** y las advertencias de VD/vuelo.
- **Libertad de mesa:** el selector no bloquea la consulta por VD o cantidad; avisa de las reglas. Las cantidades requeridas se validan al confirmar el personaje o nivel mediante `calculateDruid`/`advanceDruidToLevelTwo`, igual que antes. Se mantiene la misma estructura de guardado y subida/bajada de niveles.

## Archivos de esta actualización

`apps/web/src/components/SpellLibraryPanel.tsx`, `apps/web/src/components/SharedSpellChoicePicker.tsx`, `apps/web/src/components/DruidLevelUpWizard.tsx`, `apps/web/src/app/druid/page.tsx`, `apps/web/src/app/globals.css`, `packages/rules-engine/src/level-hit-points.ts`, `packages/rules-engine/tests/level-up-shared-70.test.ts`, `packages/rules-engine/tests/druid-shared-choices-102.test.ts`, `docs/architecture/ESTRUCTURA_HOJA_COMUN.md`, `docs/ROADMAP_CRONICASDND.md` y este documento.

## Comprobaciones manuales

1. Abrir **Libro de conjuros** desde Inicio; anotar el total de fichas sin filtros.
2. Abrir Mago, Brujo, Guerrero y Druida y seleccionar **Todos los conjuros**: el total debe ser el mismo. Al filtrar por Druida, Mago y Brujo deben aparecer listas distintas. Comprobar «Mostrar otros» y búsqueda.
3. En Druida 1 nuevo, comprobar características con matriz, compra de puntos y dados, mejoras del trasfondo y lectura de fichas mágicas. Desmarcar provisionalmente una elección para ver el aviso; no debe guardarse una hoja incompleta.
4. Crear Druida 1 y subir a 2: escoger media/tirada de PG, abrir reglas de preparados, cambiar una elección, mostrar fichas de bestias y avisos para vuelo o VD alto. Confirmar con cuatro formas y cinco preparados.
5. Guardar y cargar Druida 1 y 2, regresar del nivel 2 al 1 y comprobar que la pestaña Forma salvaje, los PG y los conjuros no pierden información.

**Verificación automática:** `pnpm lint`, `pnpm test`, `pnpm build` y la prueba `druid-shared-choices-102.test.ts`.

**Siguiente actualización propuesta:** Druida nivel 3 y **Círculo de la Tierra**, previa revisión de las opciones SRD; continuar usando el Libro de conjuros y las hojas comunes.
