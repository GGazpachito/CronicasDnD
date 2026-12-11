# Paso 120 · Druida nivel 20 y Archidruida

## Objetivo y fuente
Cerrar la progresión de niveles de la cuarta clase sin duplicar la hoja ni los catálogos. Reglas: SRD 5.2.1, Druida nivel 20, Archdruid (CC BY 4.0, Wizards of the Coast; https://www.dndbeyond.com/srd). Contraste: https://roll20.net/compendium/dnd5e/Classes:Druid?expansion=33335 .

## Decisiones técnicas
- Progresión: 22 preparados ordinarios, 22 ranuras (4/3/3/3/3/2/2/1/1), competencia +6, cuatro usos de Forma salvaje y ocho formas conocidas. No se amplía el Bestiario ni el catálogo maestro.
- `advanceDruidToLevelTwenty` y `lowerDruidToLevelNineteen`: conservan historial de nivel 19, PG según dado elegido y Constitución, estado de slots y otros recursos compatibles. Insertar en índice 19, no anexar al final.
- Forma salvaje perpetua: evento opcional de iniciativa en `SharedPrincipalSheet`, tras una tirada satisfactoria. Si quedan cero cargas, recupera una. Confirmación manual disponible para iniciativa tirada fuera de la aplicación.
- Mago de la naturaleza (Archidruida): el jugador elige 1–4 cargas disponibles, creando una única ranura de nivel 2/4/6/8. `archdruidSlot` conserva nivel y gasto. Su presencia impide otra conversión en el mismo ciclo de descanso largo. No sustituye una ranura ordinaria. La UI permite marcar o corregir su gasto; las decisiones sobre lanzamiento son manuales.
- La ranura adicional puede gastarse en Resurgimiento salvaje y recuperarse con Recuperación natural si es de nivel 2 o 4, contabilizando su nivel en el máximo total. Índice virtual: longitud del vector de ranuras ordinarias.
- Decisión de producto: al completar un descanso largo se elimina la ranura adicional (gastada o disponible) y se habilita otra conversión. El texto de Archidruida no especifica duración explícita de la ranura creada. La mesa puede adjudicar otra interpretación; no se acumulan ranuras de días anteriores en esta versión.
- Longevidad se documenta como rasgo narrativo; no se modifica edad sin intervención del jugador.
- Descenso retira el recurso adicional y la nueva ranura ordinaria sin devolver cargas gastadas. El esquema 5 se conserva; no hay migración de base de datos.

## Validación realizada
Base del paso 119: commit `9c675759cc7ccf9381f0e3fb57cba080e7a3831c`. Archivos existentes contrastados mediante SHA de blob. Ocho archivos TS/TSX transpilados sin diagnósticos sintácticos. Cinco casos nuevos y cinco casos previos del paso 119 superados con ejecución aislada (motor real, Bestiario y validadores reales; dependencias y parte del catálogo simulados). No equivale a comprobación de tipos completa, Vitest real, lint, build ni prueba visual. No se ha modificado GitHub.

## Aceptación local
Ejecutar `pnpm lint`, `pnpm test`, `pnpm build` y `pnpm dev`. Subir 19→20 con ranuras altas gastadas, revisar el resumen, gastar cuatro cargas, tirar iniciativa, convertir cargas en varias combinaciones entre descansos, guardar/cargar, gastar/recuperar la ranura adicional, descansar y descender 20→19. Verificar que otras clases siguen tirando iniciativa normalmente.

## Siguiente etapa
Auditoría final de Druida 1–20 y Círculo de la Tierra, incluyendo la distinción entre crear y recuperar ranuras de Resurgimiento salvaje (la implementación previa recupera una ranura de nivel 1 gastada, mientras el SRD concede una ranura), componentes de conjuros, estadísticas efectivas de la forma y el catálogo, antes de declarar la clase cerrada.
