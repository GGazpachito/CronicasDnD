# Paso 100 — Primera integración del Druida y Forma salvaje

**Fecha:** 30-11-2026  
**Instalación:** paquete incremental sobre el paso 99, sin commits remotos.  
**Estado:** preparado para prueba local.

## Alcance de esta entrega

La implementación del Druida comienza por **niveles 1 y 2**. La intención es ensayar la arquitectura de la transformación antes de añadir sucesivamente niveles 3–20 y la subclase **Círculo de la Tierra**. No se afirma que la clase esté terminada.

- **Nivel 1:** creación y edición del Druida, cálculo de atributos y habilidades, Orden Primordial (Mago de la naturaleza / Guardián), dos o tres trucos, cuatro preparados y «Hablar con los animales» siempre preparado por Druídico.
- **Nivel 2:** subida de nivel y reversión con historial coherente de formas, quinto preparado, tercera ranura y Compañero salvaje como rasgo explicado de uso manual.
- **Forma salvaje:** nueva pestaña exclusiva de Druida a partir del nivel 2, añadida mediante el mismo `CharacterTabs` que usan las otras clases. La vista despliega una ficha de animal con `CreatureStatBlock` del Bestiario; seleccionar no gasta usos, confirmar transformación sí. Se gestionan cargas con gasto y recuperación manuales opcionales, transformación activa, abandono de forma y descanso corto/largo. El cambio de forma conocida sustituye directamente un identificador por otro sin invalidar la hoja. Se conservan los PG del Druida y se conceden PG temporales al adoptar forma, sin sustituir el estado de salud por el de la criatura.
- **Bestiario:** se añaden los bloques SRD de **Lobo** y **Caballo de monta**, que son dos de las cuatro formas iniciales recomendadas en las reglas; Rata y Araña ya existían. No se mantiene una copia de esas fichas dentro de Druida. Solo se ofrecen criaturas cuyo tipo es Bestia. Los límites de VD y vuelo se muestran como advertencias orientativas.
- **Biblioteca conjunta:** `druid-spell-list.ts` define los IDs de la lista oficial del Druida; `shared-spell-catalog.ts` filtra los conjuros ya modelados y expone la nueva lista de clase. También integra las fichas ya presentes en el Pacto del Tomo que no se habían agregado a la unión compartida. Los conjuros pendientes se registran como IDs, **no se inventan ni duplican reglas de lanzamiento**.
- **Guardado y carga:** snapshot versión 5 y adaptación de API, galería de personajes, página de creación y enlace de carga; conserva estado de recursos, conjuros, selección de formas, perfil y compañeros manuales. Las otras clases mantienen sus versiones y rutas actuales.

## Invariantes de Forma salvaje (SRD 5.2.1)

| Nivel | Formas conocidas | VD máximo | Vuelo | Usos |
| --- | ---: | --- | --- | ---: |
| 2 | 4 | 1/4 | No | 2 |
| 4 | 6 | 1/2 | No | 2 |
| 6 | 6 | 1/2 | No | 3 |
| 8 | 8 | 1 | Sí | 3 |
| 17 | 8 | 1 | Sí | 4 |

El jugador consulta cualquier ficha animal del bestiario, pero solo transforma en una forma marcada como conocida. Cuando una forma excede los requisitos, el sistema explica qué regla incumple para que la mesa decida. La transformación añade PG temporales iguales al nivel; no sobrescribe PG, INT/SAB/CAR, clase, lenguas ni dotes del personaje. El jugador confirma la acción y resuelve ataques y situaciones narrativas.

## Límites deliberados y siguientes pasos

Este primer paquete no incluye todavía:

1. Niveles **3–20**, Círculo de la Tierra, sus conjuros de terreno, rasgos de niveles 3/6/10/14 y recursos avanzados.
2. El inventario transaccional, equipo configurable, ataques con arma, rasgos completos de especie/dotes de origen, ni un editor de todas las opciones de origen equivalentes a las otras clases. Los paneles y componentes comunes ya conectados son una base, pero este alcance pendiente debe quedar visible al probar.
3. Las bestias de mayor VD que aún faltan en el Bestiario (necesarias desde niveles 4 y 8), ni los conjuros SRD del Druida ausentes del catálogo conjunto. Se añadirán únicamente aquellos que no existan ya, una vez comprobadas las listas oficiales.
4. La integración completa de Compañero salvaje con la invocación reglamentaria y la gestión de su gasto opcional; se describe en Rasgos.

La siguiente actualización priorizará **nivel 3 y Círculo de la Tierra**, su elección de terreno, los conjuros automáticamente preparados y «Auxilio de la Tierra», que consume un uso de Forma salvaje de forma voluntaria. Después se continuará nivel por nivel como con el Brujo.

## Pruebas

- Ejecutar `pnpm lint`, `pnpm test` y `pnpm build`.
- Crear Druida 1, probar rasgos y lista conjunta, subir 1→2, seleccionar/ver animales, transformar y revisar los usos, efectuar descansos y bajar 2→1.
- Guardar y abrir el mismo personaje desde «Mis personajes», verificar ranuras gastadas y forma activa; comprobar que Guerrero, Mago y Brujo continúan cargando.

## Referencia

SRD 5.2.1 oficial, secciones «Druid», «Beast Shapes», «Druid Spell List» y «Animals»:
<https://media.dndbeyond.com/compendium-images/srd/5.2/SRD_CC_v5.2.1.pdf>.
