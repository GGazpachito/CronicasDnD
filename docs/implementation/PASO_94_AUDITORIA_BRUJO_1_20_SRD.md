# Paso 94 — Auditoría transversal del Brujo Infernal (niveles 1–20)

**Fecha:** 30 de noviembre de 2026  
**Base remota inspeccionada:** `main` en `8deb266da1667728c3931a4aac6209c74f6e01f8`  
**Estado:** propuesta de actualización local para validar por el propietario antes del commit.

## 1. Objetivo y referencia reglamentaria

Revisar la tercera clase modelada en CrónicasDnD, **Brujo / Patrón Infernal**, contra la **System Reference Document 5.2.1** de Dungeons & Dragons, sin contenido ajeno al núcleo SRD.

Fuente primaria: [SRD 5.2.1, PDF oficial](https://media.dndbeyond.com/compendium-images/srd/5.2/SRD_CC_v5.2.1.pdf), apartados *Warlock Features*, *Eldritch Invocation Options*, *Warlock Spell List* y *Fiend Patron*.

Se revisaron:

1. Tabla de progresión del nivel 1 al 20: competencia, invocaciones, trucos, preparados, ranuras y nivel de ranura.
2. Hitos de clase y subclase: Astucia mágica, patrón, Suerte del Oscuro, Contactar con el patrón, Resistencia infernal, Arcanum, Arrojar al infierno y Maestro sobrenatural.
3. Catálogo SRD: conjuros ordinarios, siempre preparados del patrón y Arcanum; relación entre los filtros de biblioteca y los conjuros elegibles.
4. Guardado y carga de cada tramo con `schemaVersion: 4`, historial de elecciones y descenso entre niveles.
5. Descanso corto/largo y consumo voluntario de ranuras o rasgos.
6. Hoja y asistente: información visible, no duplicación de rasgos y acciones bajo control del jugador.

## 2. Tabla de control reglamentario

| Nivel | Competencia | Invocaciones | Trucos | Preparados ordinarios | Ranuras | Nivel de ranura | Conjuros del patrón siempre preparados |
| ---: | :---: | ---: | ---: | ---: | ---: | ---: | ---: |
| 1 | +2 | 1 | 2 | 2 | 1 | 1 | — |
| 2 | +2 | 3 | 2 | 3 | 2 | 1 | — |
| 3 | +2 | 3 | 2 | 4 | 2 | 2 | 4 |
| 4 | +2 | 3 | 3 | 5 | 2 | 2 | 4 |
| 5 | +3 | 5 | 3 | 6 | 2 | 3 | 6 |
| 6 | +3 | 5 | 3 | 7 | 2 | 3 | 6 |
| 7 | +3 | 6 | 3 | 8 | 2 | 4 | 8 |
| 8 | +3 | 6 | 3 | 9 | 2 | 4 | 8 |
| 9 | +4 | 7 | 3 | 10 | 2 | 5 | **10** |
| 10 | +4 | 7 | 4 | 10 | 2 | 5 | 10 |
| 11 | +4 | 7 | 4 | 11 | 3 | 5 | 10 |
| 12 | +4 | 8 | 4 | 11 | 3 | 5 | 10 |
| 13 | +5 | 8 | 4 | 12 | 3 | 5 | 10 |
| 14 | +5 | 8 | 4 | 12 | 3 | 5 | 10 |
| 15 | +5 | 9 | 4 | 13 | 3 | 5 | 10 |
| 16 | +5 | 9 | 4 | 13 | 3 | 5 | 10 |
| 17 | +6 | 9 | 4 | 14 | 4 | 5 | 10 |
| 18 | +6 | 10 | 4 | 14 | 4 | 5 | 10 |
| 19 | +6 | 10 | 4 | 15 | 4 | 5 | 10 |
| 20 | +6 | 10 | 4 | 15 | 4 | 5 | 10 |

Los conjuros del patrón no consumen elecciones ordinarias; desde nivel 9, **Contactar con otro plano** también está preparado aparte de los diez del patrón. Los Arcanum (niveles 6, 7, 8 y 9) se desbloquean en 11, 13, 15 y 17, fuera de las ranuras ordinarias.

## 3. Incidencias reales identificadas y corregidas

### A. Fuente remota incompleta de la actualización 93

En la revisión de `main`, el commit `8deb266` con mensaje de nivel 20 incluye **solo dos archivos nuevos** (`PASO_93_BRUJO_NIVEL_20_SRD.md` y `warlock-level-20-93.test.ts`), pero no los cambios en el motor, la interfaz y el roadmap previstos en la actualización anterior. Como consecuencia, el código de `main` no ofrece aún la subida 19→20 aunque sí contiene pruebas que esperan esa función.

Este ZIP recupera los diez archivos modificados que faltaban, tomados del paquete 93 **ya probado**, y los combina con la auditoría y sus correcciones. No se hace commit ni push automáticamente. **Al probar la actualización 94, hay que descomprimirla sobre la última versión real de `main` (la que ya contiene los dos archivos nuevos del paso 93)**.

### B. Faltaban dos conjuros del Patrón Infernal a nivel 9

El SRD 5.2.1 añade **Geas** y **Plaga de insectos (Insect Plague)** al alcanzar el nivel 9. La aplicación otorgaba ocho conjuros del patrón hasta el nivel 20, cuando debía pasar a diez.

Correcciones implementadas:

- La lista de conjuros del patrón distingue ahora cuatro escalones: 4/6/8/10 a niveles 3/5/7/9.
- `Geas` reutiliza su ficha del catálogo común; **Plaga de insectos** tiene ficha propia (nivel 5, conjuración, concentración, salvación de Constitución, 4d10 perforantes).
- El motor de reglas **rechaza** preparar los diez conjuros del patrón como conjuros ordinarios, pero los presenta automáticamente en la hoja.
- El catálogo compartido, el filtro «Patrón Infernal», el panel de rasgos y la subida a nivel 9 incluyen los dos nuevos conjuros.
- El descenso 9→8 advierte de la pérdida de estos dos conjuros, conservando los ocho anteriores.
- Los guardados siguen usando `schemaVersion: 4`. Los dos nuevos conjuros se **derivan del nivel y subclase**, no se insertan en `preparedIds`: los personajes ya guardados los obtienen al cargar sin migración destructiva.

## 4. Pruebas y criterios de aceptación

La suite transversal `warlock-audit-1-20-94.test.ts` verifica:

- Las 20 filas de progresión según la tabla anterior.
- Los hitos de rasgos sin duplicados de identificador.
- El catálogo del patrón y su disponibilidad exacta por nivel, sin duplicados ni preparaciones indebidas.
- Guardado/carga en los 20 niveles, sin pérdida de elecciones ni recursos.
- Descenso encadenado de 20 a 1 con conservación de elecciones, estado e historiales.
- Descansos, Astucia mágica normal y mejorada, y usos independientes de Contactar con el patrón.

Las pruebas anteriores de los niveles 8 y 9 se adaptan para comprobar explícitamente las ocho y diez preparaciones del patrón, respectivamente. **Verificación final del paquete 94:** 101 archivos de prueba y **1130 pruebas superadas de 1130**. También completan correctamente `pnpm lint` y `pnpm build`. Los veinte niveles y la regresión de Guerrero/Mago siguen pasando.

**Comandos de verificación local:**

```bash
pnpm install --frozen-lockfile
pnpm lint
pnpm test
pnpm build
pnpm dev
```

### Recorrido manual recomendado en la web

1. **Nivel 1:** crea un Brujo con una invocación y dos trucos. Comprueba que solo tiene una ranura de Pacto y dos preparados.
2. **Niveles 2–3:** añade Astucia mágica (rito manual) y el Patrón Infernal; el patrón da exactamente cuatro conjuros gratuitos.
3. **Niveles 5 y 7:** comprueba que los conjuros del patrón aumentan a seis y ocho y se muestran con fichas.
4. **Nivel 9 — comprobación principal:** sube de 8 a 9. Verifica diez conjuros del patrón (incluidos Geas y Plaga de insectos), más Contactar con otro plano, diez preparados ordinarios y dos ranuras de nivel 5. Los tres primeros grupos no deben mezclarse.
5. **Niveles 10–17:** comprueba Resistencia infernal, la tercera/cuarta ranuras, los cuatro Arcanum y el uso voluntario de Arrojar al infierno. Tras descansos, no se debe perder la elección de resistencia salvo cambiarla explícitamente.
6. **Niveles 19–20:** conserva la dote épica, comprueba el d8 final y que Maestro sobrenatural restaura las cuatro ranuras gastadas pero no los Arcanum.
7. **Guardado/carga:** guarda un personaje en nivel 9 y en 20, recárgalos, desciende 9→8 y 20→19 y revisa los recursos y elecciones.
8. **Interfaz:** verifica Principal, Hechizos, Rasgos y la biblioteca en escritorio y móvil, sin textos de «ocho conjuros del patrón» en nivel 9+.

## 5. Límites de cobertura (no afirmar cierre del catálogo opcional)

El motor de Brujo y su progresión 1–20 están modelados, **pero aún no puede afirmarse que admita todas las opciones legales de creación**:

- En niveles 4, 8, 12 y 16 la elección se limita a **Mejora de característica**; quedan otras dotes elegibles del SRD.
- La selección de nivel 19 implementa únicamente dos beneficios épicos, y no todo el catálogo de dotes del SRD para las que se cumplan requisitos.
- Las invocaciones marcadas como *Repeatable* por el SRD (por ejemplo, Descarga agonizante, Lanza sobrenatural y Lecciones de los Primeros) están restringidas a una sola instancia por ID y aún no permiten elegir cualquier cantrip o dote válidos para cada repetición.
- Pacto del Tomo usa una lista acotada de conjuros de otras clases; queda ampliar su selección legal completa del SRD.
- Algunas acciones, efectos temporales y resoluciones narrativas siguen siendo **manuales por diseño**. No es un defecto que el producto no dirija el combate ni elija objetivos.
- La revisión visual se entrega como **lista de aceptación manual** para Axel; la suite automatizada valida motor, serialización y compilación, pero no sustituye una prueba humana en dispositivos reales.

Estas limitaciones deben continuar visibles en el roadmap. «Progresión implementada 1–20» no significa «cobertura total de opciones del SRD».

## 6. Decisión técnica y próximo paso

**Decisión:** conservar `schemaVersion: 4` y derivar los diez conjuros del patrón del par `(subclassId, level)`. Alternativa descartada: agregar dos IDs a cada `preparedIds`, que alteraría el límite reglamentario, crearía duplicados en personajes antiguos y exigiría una migración más peligrosa. La separación entre repertorio elegible, conjuros gratuitos y Arcanum sigue siendo clave para la futura arquitectura modular.

**Siguiente hito propuesto (paso 95):** completar y normalizar las opciones legales pendientes (dotes e invocaciones repetibles / Tomo), o acordar su integración como trabajo transversal al implementar la siguiente clase SRD. La secuencia estratégica de cuentas y módulos permanece inalterada.
