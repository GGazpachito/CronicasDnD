# Paso 125 — Efectos de conjuros integrados en ataques

Base: `e295ecd47d77dd2309646d8abd8cf796979d4052` (paso 124). Petición: reemplazar tiradas aisladas de magia modificadora por activación explícita, con acumulación libre y sin automatizar combate.

## Diseño

- `spell-attack-effects.ts`: registro cerrado de efectos por ID del catálogo, estado de declaración y proyecciones puras. Un efecto de sustitución transforma el perfil existente, conservando los demás modificadores; una mejora añade su bonificador y un efecto por impacto añade partes de daño con origen y tipo separados. No se modifica la ficha original ni el inventario.
- `SpellAttackEffects.tsx`: contexto por hoja, casillas independientes, opciones de origen, elemento, nivel de ranura y arma afectada. Permite desactivar un efecto aunque ya no se muestre en Preparados. No se limita concentración, repertorio o procedencia de clase. Las excepciones son válidas como declaraciones de mesa. Se evita aplicar un encantamiento de arma a todas las copias simultáneamente.
- `WizardSpellDetails`: si el conjuro está en el registro, muestra su activación en vez de tirar el daño aislado. Para conjuros ofensivos con tirada de ataque, los efectos de impacto se integran en la tirada de daño; para los mixtos hay confirmación. Las salvaciones y el daño no asociado a impacto no son receptores de estas partes. Un jugador puede excluir cada efecto de un impacto sin desactivar la declaración. Descarga sobrenatural admite un rayo concreto o todos, cada uno como impacto independiente.
- Adaptadores: armas básicas (Druida y Mago), armas de Brujo conservando su perfil de Pacto, ataques especializados del Guerrero, forma salvaje efectiva y ataques mágicos. Los bloques de referencia y compañeros no heredan la magia del jugador. Golpe primigenio sigue integrado y compatible.

## Reglas contrastadas

| Efecto | Proyección | Referencia SRD 5.2.1 (página impresa) |
| --- | --- | --- |
| Garrote mágico | Garrote/bastón: 1d8, 1d10 desde 5, 1d12 desde 11, 2d6 desde 17; característica del origen o Fuerza; tipo normal o fuerza. | 162 |
| Maleficio | 1d6 necrótico al impacto contra objetivo maldito, incluidas tiradas de ataque de conjuros. | 140 |
| Arma mágica | +1 (ranura 2), +2 (3–5), +3 (6–9) al ataque y daño del arma elegida. | 146–147 |
| Conjurar elementales menores | 2d8, +1d8 por ranura superior a 4; ácido, frío, fuego o relámpago en impacto dentro de 15 pies. Se corrige el escalado antiguo de la ficha. | 118 |
| Agrandar/reducir | +1d4 o −1d4 en armas, mínimo 1 al reducir daño positivo; las pruebas y el tamaño son de mesa. No se duplica el dado que resta. | 127–128 |

Fuente oficial: https://media.dndbeyond.com/compendium-images/srd/5.2/SRD_CC_v5.2.1.pdf — licencia y atribución del proyecto conservadas. No se añaden conjuros de libros ajenos al SRD.

## Decisiones y límites

No se crea un sistema de multiclase: se habilita composición entre IDs distintos en el mismo estado. El origen mágico de Garrote mágico se puede cambiar de forma explícita (incluido Fuerza); la clase provee el valor inicial, no un bloqueo. La casilla no lanza magia, no gasta una ranura, no verifica duración, concentración, objetivo, posición o alcance ni realiza el impacto. Los efectos activos son **de sesión**, se mantienen entre pestañas, se limpian al cargar otro guardado o desmontar la hoja; los descansos no los cancelan automáticamente porque duración, inicio y excepciones se deciden en mesa. Se informa de ello en la UI. Persistencia de efectos y fuentes múltiples se planificarán después sin migrar el esquema en esta entrega.

Si hay un único candidato equipado se usa para la proyección; con varios se elige explícitamente. Un identificador explícito no se redirige a otro arma. El personaje puede marcar Arma mágica sobre un arma ya mejorada como excepción; se informa del requisito SRD. No se desarrolla aún un nuevo catálogo de armas, golpes sin armas, ni se amplía el modelo de arma de Brujo más allá de sus perfiles actuales. Agrandar/reducir no altera el tamaño efectivo, rasgos ni ataques animales (naturales); esta decisión evita asumir que esos ataques son armas o golpes sin armas. Los demás conjuros de daño directo o que crean su propia acción de ataque (por ejemplo Hoja de llama) siguen como tiradas directas. Ataque verdadero es instantáneo, requiere su propia acción de ataque con arma y no se convierte en un beneficio persistente; su integración específica queda pendiente. No se certifica que se hayan agotado todas las interacciones situacionales del catálogo.

## Aceptación

1. Crear Druida 1, aprender Garrote mágico y equipar bastón; comprobar el dado, Sabiduría y tipo seleccionable; desmarcar y recuperar el perfil original. Probar niveles 5, 11, 17 y dos armas compatibles.
2. Aprender o declarar Maleficio además de Garrote mágico; comprobar las partes separadas y críticos, e incluir Golpe primigenio si procede. Probar contra un objetivo no maldito excluyéndolo de la tirada sin desactivar el conjuro.
3. Declarar Arma mágica y elementales menores; elegir ranura/elemento y comprobar escalados. Marcar los efectos a la vez sin bloqueos. Agrandar/reducir: comprobar el d4 y que no se modifiquen otros valores de la hoja.
4. Mago: ataque de conjuro y conjuro de salvación. Brujo: un rayo y varios rayos, armas y Pacto. Guerrero: maestrías, crítico y efectos de origen. Forma salvaje: ataque efectivo, nunca ficha de consulta ni familiar.
5. Cambiar pestaña, comprobar casillas sincronizadas; cargar otro personaje y confirmar que no hereda efectos. Comprobar que inventario, ranuras y guardados no cambian al marcar, desmarcar o tirar. Validar visualmente todas las rutas.

Pruebas: `spell-attack-effects-125.test.ts`. Ejecutar `pnpm lint`, `pnpm test`, `pnpm build`, `pnpm dev` en el repositorio completo. La entrega incremental se genera contra hashes/anclajes del paso 124; el entorno de creación no puede clonar y ejecutar el proyecto entero. Las comprobaciones aisladas no acreditan integración.
