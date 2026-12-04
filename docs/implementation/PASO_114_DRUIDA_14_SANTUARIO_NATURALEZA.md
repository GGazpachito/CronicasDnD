# Paso 114 — Druida nivel 14: Santuario de la naturaleza

**Fecha:** 4 de diciembre de 2026  
**Base:** paso 113, commit `54fb782a6bc9b202a8a350e7d7e18537894a80c0` de `main`.  
**Estado:** paquete incremental preparado; pendiente de validación integral local.

## Reglas y alcance

Fuente: SRD 5.2.1, Druida y Círculo de la Tierra, pp. 43–46, [documento oficial](https://media.dndbeyond.com/compendium-images/srd/5.2/SRD_CC_v5.2.1.pdf), CC BY 4.0. Resumen original, sin incorporar contenido ajeno al SRD.

Nivel 14: competencia +5, cuatro trucos de clase (cinco con Mago de la naturaleza), 17 preparados ordinarios y ranuras 4/3/3/3/2/1/1. Forma salvaje conserva tres usos, ocho formas conocidas, VD máximo 1 y vuelo. Recuperación natural mantiene siete niveles combinados; no admite ranuras de nivel 6 o superior. Se gana 1d8 (promedio 5) más Constitución y ajustes ya existentes.

- Santuario de la naturaleza: acción mágica y un uso de Forma salvaje. Vegetación espectral en cubo de 15 pies sobre el suelo, dentro de 120 pies. Dura un minuto o hasta incapacitación o muerte del Druida. Cobertura media (+2 CA y salvaciones de Destreza) para el Druida y aliados dentro de la zona; los aliados reciben también la resistencia correspondiente al terreno vigente, no la inmunidad a Envenenado. Acción adicional permite mover el cubo hasta 60 pies, dentro de alcance.
- Auxilio de la Tierra aumenta a 4d6 de daño necrótico y 4d6 de curación. Se mantiene la función de escalado previa y el gasto de un uso de Forma salvaje.
- No se añaden conjuros ni animales: no se desbloquean nuevos niveles de conjuro o umbrales de transformación.

## Decisiones arquitectónicas

`advanceDruidToLevelFourteen` y `lowerDruidToLevelThirteen` conservan las 17 ranuras, los recursos de recuperación, las mejoras previas y las heridas compatibles. Se registran `level14HitDieRoll`, `previousLevel13PreparedIds`, `previousLevel13CantripIds` y `previousLevel13KnownForms`; los repertorios previos se restauran al descender. No hay migración de esquema 5.

El nuevo campo opcional `DruidState.sanctuary` guarda únicamente `roundsRemaining` (1–10) e `inside` (booleano). Ausente significa inactivo. El motor valida la integridad del campo y su nivel de desbloqueo, aplica el gasto al confirmar la creación, conserva la transformación activa y las ranuras, y elimina la zona cuando vence, se termina manualmente, se descansa o se baja a 13. El descenso no devuelve cargas ya consumidas. Los guardados antiguos no necesitan el campo. Los valores fuera de rango o no booleanos no son representables como estado válido.

La cobertura se deriva con `druidSanctuaryCoverBonus`, no se persiste ni modifica la CA base. Principal suma el ajuste al valor de CA y a la salvación de Destreza que utiliza la tirada compartida. En Forma salvaje aparece el ajuste contextual junto a la ficha de consulta del animal; el bloque del Bestiario no se altera. `DruidSanctuaryPanel` es el mismo componente en Principal y Hechizos, con un único estado de personaje. La subclase conserva sus paneles y la distribución común. El asistente permite confirmar el nivel sin modificar repertorios o revisarlos dentro del mismo límite.

**Decisión de alcance:** no hay tablero de combate ni automatización de posiciones, objetivos, desplazamiento, condiciones, paso del tiempo o aplicación efectiva del daño. El jugador indica si está dentro del cubo, avanza asaltos o finaliza por incapacitación/muerte. Solo se registra un santuario activo por personaje; recrearlo consume otro uso y sustituye el registro, sin que la app decida si pueden coexistir zonas en la mesa. Las defensas de los aliados son informativas; no se modifican otros personajes. La cobertura no se aplica a la ficha de consulta del animal.

## Pruebas y aceptación

Se añade `druid-level-14-sanctuary-114.test.ts` (cinco casos). Comprueba la progresión 1–14, PG y recursos, descenso e historial, consumo de una carga, cobertura condicional, persistencia, expiración manual, descansos, rechazo de estados inválidos y escalado del rasgo. La transpilación aislada de los siete archivos TS/TSX nuevos/modificados y los cinco casos con dependencias externas simuladas se han ejecutado correctamente. Los archivos base modificados coinciden con sus blobs del repositorio. La suite integral Vitest, lint, comprobación completa de tipos, build y prueba visual siguen pendientes: el entorno tiene ZIP incrementales, no una instalación completa de dependencias, y no puede clonar directamente GitHub.

Criterios locales: subir de 13 a 14 usando el asistente; comprobar 17 ranuras y preparados; crear Santuario, marcar dentro/fuera y verificar +2 CA y salvación de Destreza; cambiar terreno y ver la resistencia de aliados; guardar/cargar; avanzar 10 asaltos; confirmar que ambos descansos y el descenso eliminan la zona; comprobar tiradas 4d6 de Auxilio y las cargas compartidas. Ejecutar `pnpm lint`, `pnpm test`, `pnpm build`, `pnpm dev` antes del commit.

## Siguiente hito

Paso 115, Druida nivel 15: Furia elemental mejorada y conjuros de nivel 8, con reutilización del Libro maestro. El Círculo de la Tierra queda modelado hasta su último nivel de rasgos, sujeto a la aceptación local del paso 114. La clase continúa hasta nivel 20.
