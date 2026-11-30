# Paso 101 — Hoja de Druida idéntica, inventario común y Libro de conjuros

**Fecha:** 30-11-2026  
**Instalación:** paquete ZIP incremental sobre el paso 100. Sin commit ni push por parte del asistente.  
**Alcance:** no avanza el nivel del Druida ni implementa todavía Círculo de la Tierra.

## Objetivos y decisiones

1. **Presentación compartida:** el Druida usa el mismo `wizard-page`/`content` y aviso de clase que Mago y Brujo, `CharacterTabs`, `sheet-tab-panel`, cabecera general de Principal, `SharedPrincipalSheet`, `TraitsPanel`, `EquipmentPanel`, `SharedSpellsLayout`, `SpellLibraryPanel`, `CharacterProfilePanel`, `SharedCompanionsPanel`, creación mediante `CharacterCreationDialog` con `wizard-editor-grid` y el mismo módulo de Combate pendiente. Solo su octava pestaña de Forma salvaje responde a una capacidad exclusiva de clase.
2. **Inventario real:** `druid-inventory.ts` es un adaptador de `inventory.ts`, no un inventario nuevo. El SRD concede una elección inicial (A) cuero, escudo, hoz, bastón como foco, equipo de explorador, útiles de herborista y 9 po, o (B) 50 po. Se añade el equipo A/B del trasfondo elegido; se incorporan al catálogo transversal los identificadores de explorador y herborista que faltaban. Las operaciones se conservan como `inventoryActions` dentro del snapshot del Druida. Los guardados previos de esquema 5, que carecen de esos campos, siguen siendo válidos con el paquete A predeterminado. Cambiar paquetes restablece el historial de operaciones (y requiere confirmar el cambio en la ventana de creación). La CA se calcula con armadura y escudo equipados, no mediante una fórmula fija.
3. **Libro de conjuros global:** enlace en Inicio junto al Bestiario y página `/spells`; consulta exclusiva de `SHARED_SPELL_RULES` mediante un índice `SHARED_SPELL_BY_ID`. Filtros de texto, nivel 0–9, escuela, ritual y listas de Mago, Brujo, Druida y Patrón Infernal. Paginación de 24 resultados para no montar todo el catálogo. Las fichas de consulta son solo de lectura; para tirar dados y gestionar preparados se usa la pestaña del personaje. `WizardSpellLibrary` y las páginas de Brujo y Druida ya consumían la unión compartida; la vista de Guerrero consulta ahora el índice para resolver los conjuros de origen y conserva sus concesiones específicas. Brujo elimina su segunda mezcla local de reglas del Tomo porque el catálogo global ya incluye esas fichas.
4. **Forma salvaje:** la octava pestaña mantiene exactamente el mismo funcionamiento y el bestiario como fuente; ahora separa recursos, ajustes manuales/descansos, selector y ficha animal mediante una rejilla responsive. El desplegable marca con ★ las formas conocidas sin duplicar bloques de animales. También se corrige el reemplazo repetido de formas para que una selección antigua del control no impida aprender otra.

## Contratos de compatibilidad

- No se cambia el `schemaVersion:5` del Druida; se añaden tres campos **opcionales** a `GuidedDruidInput`: `equipmentChoice`, `backgroundEquipment`, `inventoryActions`.
- Los estados de Forma salvaje, conjuros, PG, inspiración, compañeros y progresión 1↔2 permanecen compatibles.
- Las otras clases mantienen sus snapshots, preparaciones, tiradas, invocaciones y operaciones de inventario.
- El Libro global no escribe en ninguna ficha ni usa credenciales de cuenta.
- No se implementan conjuros nuevos ni la subclase; la lista de conjuros del Druida pendientes continúa registrada para futuras fases.

## Pruebas recomendadas

1. Crear Druida 1 con el equipo A, abrir Equipo y confirmar objetos, monedas, escudo, armadura, armas y CA; probar equipar/desequipar, compra/venta, botín, monedas y deshacer.
2. Cambiar paquete de clase B y de trasfondo B; verificar el saldo de 100 po y CA sin armadura. Guardar y volver a cargar.
3. Abrir una ficha de Druida creada en el paso 100: debe conservar sus conjuros, rasgos, nivel, formas conocidas y presentar el inventario inicial predeterminado sin error de versión.
4. Desde Inicio abrir Libro de conjuros. Comprobar filtros de Mago, Brujo, Druida y Patrón Infernal, nivel, escuela, ritual, búsqueda y página siguiente. Comparar un conjuro compartido en el Libro y en la ficha de cada clase.
5. Subir Druida al nivel 2 y probar Forma salvaje con animales conocidos (★), forma no conocida, sustitución repetida, uso y recuperación de cargas y ficha original del bestiario.
6. Confirmar que Guerrero, Mago y Brujo conservan la carga, guardado, inventario y fichas de hechizos tras instalar el parche.

**Verificación automática:** `pnpm lint`, `pnpm build`, `pnpm test`. Las pruebas `druid-equipment-spellbook-101.test.ts` cubren compatibilidad, inventario y acceso al catálogo maestro.

**Próximo paso:** volver a la progresión de Druida nivel 3 y, entonces, modelar **Círculo de la Tierra** y sus terrenos sin crear otra hoja o inventario.

## Fuentes

SRD 5.2.1, Druida, equipo inicial y lista de conjuros: <https://media.dndbeyond.com/compendium-images/srd/5.2/SRD_CC_v5.2.1.pdf>.
