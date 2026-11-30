# Paso 98 — Auditoría de rendimiento y refactorización conservadora

**Estado:** paquete incremental para probar después del paso 97; sin commit ni push realizados.

## Motivación y contrato

Se detectó un crecimiento desproporcionado del tiempo de los tests y retrasos al cargar o cambiar pestañas en hojas de nivel alto. Se conserva **exactamente** la funcionalidad: reglas SRD, cálculos, excepciones acordadas en mesa, estados manuales de recursos, historiales, guardados y resultado de las tiradas.

## Hallazgos priorizados

| Prioridad | Hallazgo | Acción en esta entrega |
| --- | --- | --- |
| P0, confirmado | `calculateWarlockOne` validaba cada historial anterior mediante la misma función completa, que volvía a validar todos los historiales anteriores. El árbol de reconstrucciones crecía de forma combinatoria a medida que aumentaba el nivel. | **Corregido:** el cálculo público sigue verificando todos los historiales y sus datos; cada reconstrucción histórica valida solo la ficha de ese nivel, sin volver a recorrer ramas ya verificadas. |
| P1, código revisado | Las páginas de Guerrero, Mago y Brujo conservan paneles ocultos montados para no perder filtros ni tiradas. En cada actualización del padre se podía volver a reconciliar la biblioteca completa de hechizos incluso con las mismas entradas. | **Mitigado:** bibliotecas memoizadas y entradas/referencias estables en los tres adaptadores de clase. No se desmontan al cambiar de pestaña. |
| P1, medido | Vitest aislaba cada uno de más de cien archivos; el arranque de trabajadores pesaba más que muchas pruebas individuales. | **Modo opcional** `pnpm test:fast` sin aislamiento entre archivos, para iteración local. `pnpm test` mantiene aislamiento y sigue siendo el control de integración. |
| P2, pendiente de instrumentar | Las tres páginas monolíticas mantienen también paneles de inventario, rasgos, combate y otros elementos ocultos en el DOM desde el inicio. | **No cambiado** por precaución: estudiar montaje diferido con conservación de estado y comparación real en navegador antes de alterar su ciclo de vida. |
| P2, pendiente | Crear snapshot y previsualizar bajada de nivel puede repetir el cálculo del mismo personaje dentro del mismo cambio de estado. | **No cambiado:** ahora los cálculos son suficientemente baratos; estudiar compartir resultados validados sin alterar la detección de datos incompletos. |

## Detalle del motor

`calculateWarlockOne` conserva su API pública. La implementación privada recibe un indicador de validación completa: valida los historiales `level3History` a `level20History` **una vez desde la llamada principal**. Cada historial reconstruido mantiene la validación de sus propios valores, atributos, repertorios y prerrequisitos, pero no revalida sus ancestros. La comprobación especial del historial de nivel 4 sigue ejecutándose cuando se reconstruye nivel 4; es importante para detectar cambios inválidos de niveles intermedios en personajes actuales de nivel superior.

Se añadió una regresión al fichero de pruebas de nivel 20 que corrompe a propósito `level4History`, `level5History` y `level15History`: las tres operaciones deben seguir rechazándose.

## Medición reproducible (mismo entorno local)

| Comando | Antes del ajuste | Después |
| --- | --- | --- |
| `vitest run tests/warlock-level-20-93.test.ts --maxWorkers=2` | La ejecución de la entrega 97 consumió más de 108 s en seis casos y agotó el límite en dos pruebas. | **1,05 s** y seis casos correctos en la primera medición. |
| `pnpm test` | La ejecución de la entrega 97 no llegó a completarse; se interrumpió por los límites de tiempo. | **12,50 s** y 1153 pruebas correctas (primera medición, antes de añadir la nueva regresión). |
| `pnpm --filter @dnd/rules-engine exec vitest run --maxWorkers=2 --no-isolate` | No disponible como comando de proyecto | **2,16 s** y 1153 pruebas correctas; una repetición con orden aleatorio tardó 1,99 s y también pasó. |

Los tiempos no son garantías de rendimiento en otros equipos. La aceleración de las pestañas **no está medida en navegador**; la reducción de reconciliación se deduce de los cambios en `memo` y de las identidades estables de sus propiedades. Hay que comprobarla manualmente.

**Regresión final tras todos los cambios:** `pnpm test` pasa **1154/1154 pruebas** en **14,29 s**, incluidos los tres casos nuevos de corrupción de historial; `pnpm test:fast` pasa **1154/1154** en **1,97 s**. `pnpm build` y `pnpm lint` completan sin errores.

## Protocolo manual de regresión

1. Abrir **un Brujo de nivel 20** ya guardado: verificar la carga, atributos, PG, conjuros, invocaciones, inventario y recursos. Si es posible, medir con herramientas de rendimiento del navegador antes/después.
2. Alternar entre **Principal, Rasgos, Equipo, Hechizos, Personaje y Compañeros**. En Hechizos, elegir filtros, hacer una tirada y cambiar de pestaña: al regresar deben conservarse tanto los filtros como el resultado.
3. Repetir el cambio de pestañas y el uso de la biblioteca con un Mago y un Guerrero de nivel alto.
4. Probar subir y **bajar niveles** en Brujo, incluyendo guardar/cargar, consumir recursos, preparar conjuros y recuperar el historial anterior. No debe cambiar la semántica de la progresión.
5. Ejecutar `pnpm lint`, `pnpm build`, `pnpm test` y, de forma opcional, `pnpm test:fast`. Si aparece una prueba dependiente del orden, conservar `pnpm test` como referencia y revisar el modo rápido.

## Próximo paso

Tras validar el paquete en escritorio y móvil, instrumentar la carga inicial y la duración de los cambios de pestaña (React Profiler/Performance) para evaluar si merece la pena diferir el primer montaje de paneles pesados **sin perder sus estados**. Después regresar a las advertencias de reglas y a las clases SRD pendientes según el roadmap.
