# Paso 90 — Brujo Infernal nivel 17 (SRD 5.2.1)

Fecha: 27 de noviembre de 2026  
Proyecto: **CrónicasDnD**  
Estado: actualización preparada; pendiente de comprobar en la máquina del proyecto con `pnpm lint`, `pnpm test` y `pnpm build`.

## 1. Objetivo y alcance

Completar la transición del Brujo desde nivel 16 a 17 respetando únicamente el catálogo del **SRD 5.2.1 (D&D 2024)**. Conservar el flujo estándar de creación/edición y el diálogo compartido de progresión. No añadir automatización de combate ni contenido exclusivo de otros libros; el sistema base sigue preparado para futuros módulos de contenido legítimamente incorporado.

## 2. Regla de juego incorporada

| Parámetro | Nivel 16 | Nivel 17 |
| --- | ---: | ---: |
| Competencia | +5 | **+6** |
| Ranuras de Magia de Pacto | 3 | **4** |
| Nivel de ranura | 5 | 5 |
| Conjuros preparados ordinarios | 13 | **14** |
| Invocaciones sobrenaturales | 9 | 9 |
| Trucos | 4 | 4 |
| Arcanum místico | 6, 7, 8 | **6, 7, 8 y 9** |
| Rayos de Descarga sobrenatural | 3 | **4** |

El nuevo Arcanum de nivel 9 se escoge entre los **siete conjuros del SRD**: Proyección astral, Presciencia, Portal, Aprisionamiento, Palabra de poder: matar, Polimorfia verdadera y Rareza (nombres en interfaz tomados de la ficha ya existente). No consume las cuatro ranuras de Pacto ni una de las catorce preparaciones normales. Se lanza una vez por descanso largo.

**Fuentes normativas:** SRD 5.2.1 de Wizards of the Coast, tabla del Brujo y lista de conjuros de nivel 9 de la clase. Se reutilizaron las fichas de nivel 9 ya presentes en `wizard-ninth-level.ts`.

## 3. Cambios en el motor

- `warlock-spells.ts`: lista cerrada `WARLOCK_NINTH_LEVEL_IDS` y reglas `WARLOCK_LEVEL_NINE_SPELLS`, referenciadas desde el catálogo previo sin duplicar descripciones.
- `shared-spell-catalog.ts`: unión deduplicada; el nuevo material queda disponible en la biblioteca común con autorización por clase.
- `warlock.ts`: admite el nivel 17 y valida `mysticArcanum9Id`, `level17HitDieRoll`, `level17History` y los nuevos marcadores `fourthPactSlotSpent`, `mysticArcanum9Used`. Competencia y PG se recalculan. Continúa `schemaVersion: 4`, manteniendo compatibilidad con guardados anteriores.
- `warlock-level-up.ts`: `advanceWarlockToLevelSeventeen` aplica las elecciones; nueve invocaciones y cuatro trucos, pudiendo sustituir uno de cada; catorce preparados, conservando al menos doce previos; Arcanum 9 obligatorio, y a lo sumo un Arcanum anterior sustituido. No se regeneran recursos previos por subir.
- El uso de la **cuarta ranura** es independiente. El descanso corto restituye ranuras; el largo también repone Arcanum 9. **Astucia mágica** recupera como máximo dos ranuras gastadas (la mitad de cuatro) una vez por descanso largo.
- El descenso `previewWarlockLevelDown` de 17→16 restaura las listas originales desde `level17History` y las estadísticas anteriores, elimina los dos recursos exclusivos del 17 y preserva daño compatible y usos de niveles inferiores.

## 4. Cambios de presentación

- `WarlockLevelUpWizard.tsx` extiende el **mismo** `LevelUpDialogFrame` de novedades → elecciones → confirmación, con `LevelUpHitPointsPicker`, buscador de hechizos, siete radios de Arcanum 9 y `WizardSpellDetails`. Se mantienen los selectores y estilos de Mago y Guerrero.
- `warlock/page.tsx` permite subir hasta nivel 17, muestra cuatro ranuras y el nuevo Arcanum como **recurso de activación manual** en las pestañas existentes. Descarga sobrenatural escala automáticamente a cuatro rayos en el módulo de ataques ya compartido.
- `warlock-traits.ts` refleja catorce preparados, cuatro ranuras y el rasgo Arcanum místico 9. Portada, README y arquitectura se actualizan.

## 5. Pruebas y verificación

`warlock-level-17-90.test.ts` añade siete pruebas de:

1. Competencia, inventario mágico y PG (d8 + Constitución y +1 racial enano).
2. Catálogo de siete conjuros y acceso desde la lista de Brujo.
3. Uso exclusivo del nuevo Arcanum; descanso corto/largo.
4. Cuarta ranura, Astucia mágica y límites por nivel.
5. Sustitución opcional de invocación, truco y Arcanum anterior sin reponer usos gastados.
6. Validación de elecciones inválidas y contenido prematuro.
7. Persistencia, validación y reversión 17→16 con estado previo conservado.

**Ejecución local en instantánea de código:** 1107 pruebas correctas, 0 fallos en 97 archivos, mediante comprobador de pruebas compatible. Esa verificación no sustituye los tres comandos oficiales de la raíz del repositorio; esta copia aislada no incluye `package.json` ni dependencias de Next.js.

## 6. Decisiones de arquitectura para el TFG

1. Los conjuros reutilizan identificadores estables y catálogo común; la pertenencia a clase se declara por listas explícitas.
2. Los recursos que deben decidirse en mesa se presentan como usos manuales; sus restricciones de cantidad, nivel y descanso sí se automatizan.
3. El estado nuevo es opcional antes del nivel correspondiente y rechazado si aparece prematuramente; las instantáneas históricas conservan su versión.
4. Cada nivel nuevo debe soportar subida, bajada, guardado/carga, actualización de interfaz y prueba de regresión.
5. La siguiente iteración funcional será el **Brujo de nivel 18**, con validación previa del SRD y sin modificar el estándar visual de las clases.

## 7. Archivos que pertenecen a esta actualización

`packages/rules-engine/src/warlock.ts`, `warlock-level-up.ts`, `warlock-spells.ts`, `shared-spell-catalog.ts`, `warlock-traits.ts`, `packages/rules-engine/tests/warlock-level-17-90.test.ts`, `apps/web/src/components/WarlockLevelUpWizard.tsx`, `apps/web/src/app/warlock/page.tsx`, `apps/web/src/app/create/page.tsx`, `README.md`, `docs/architecture/ARQUITECTURA_MODULAR_SRD.md`, `docs/architecture/ARQUITECTURA_PROGRESION_NIVELES.md` y este documento.
