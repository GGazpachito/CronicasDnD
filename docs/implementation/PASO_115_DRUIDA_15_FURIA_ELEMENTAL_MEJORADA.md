# Paso 115 — Druida 15: Furia elemental mejorada y conjuros de nivel 8

Fecha: 05/12/2026. Base: paso 114, `main`, commit `46e85a944c93068ff1b1aa8effa2d6bc006261c2`.

## Objetivo y criterios

Completar nivel 15 reutilizando los selectores y la hoja común. No se crea una nueva elección de Furia elemental. No se implementa un motor de combate ni se aplican efectos activos sin decisión del jugador.

## Reglas y arquitectura

- Competencia +5; cuatro trucos de clase (cinco con Mago de la naturaleza); 18 preparados ordinarios. Ranuras: 4/3/3/3/2/1/1/1. Tres usos de Forma salvaje y ocho formas conocidas, VD máximo recomendado 1 con vuelo. No hay nuevas bestias que desbloquear por Forma salvaje.
- Golpe primigenio: 2d8 adicionales, 4d8 en crítico. El jugador declara impacto, crítico, tipo de daño y límite de una vez por turno propio. El cálculo del número de dados se comparte entre Principal y Forma salvaje.
- Lanzamiento de conjuros potente: se conserva Sabiduría al daño y se añaden 300 pies a los trucos de clase o terreno con alcance original numérico de al menos 10 pies. Los alcances Personal/Toque no se modifican. Las fichas públicas conservan el alcance original; `rangeLabel` permite identificar la procedencia de la mejora en la hoja. Los trucos de dotes ajenos al repertorio de clase no se modifican por defecto, conforme al criterio anterior de Furia elemental.
- Recuperación natural: hasta ocho niveles combinados de ranuras gastadas, excluyendo ranuras individuales de nivel 6 o superior. Resurgimiento salvaje admite la nueva ranura disponible al quedarse sin cargas.
- Libro maestro: nuevas fichas `animal_shapes`, `earthquake`, `tsunami`; reutilización de `antipathy_sympathy`, `befuddlement`, `control_weather`, `incendiary_cloud`, `sunburst`. Inserción condicional por ID sin sobrescribir fichas existentes. Formas animales conserva su propio funcionamiento (bestias de hasta VD 4, tamaño Grande o menor); no añade nuevas formas de clase ni implementa transformaciones colectivas automáticas. Se consulta la regla completa para excepciones y aplicación de efectos.
- El esquema de guardado 5 incorpora opcionalmente el d8 y los tres repertorios del nivel 14; la validación exige el historial cuando se llega a 15. La bajada restaura elecciones, elimina únicamente la ranura de nivel 8, mantiene las heridas compatibles y conserva Santuario activo si existe. Se mantiene la convención anterior de revisión de repertorios en el asistente.

## Validación

Se comprobaron los hashes de los diez archivos existentes modificados contra GitHub (lectura). Transpilación TS/TSX sin errores de los diez archivos TS/TSX nuevos/modificados. Se ejecutaron las seis pruebas nuevas en un arnés aislado con el motor real del Druida, el Bestiario, la unión del catálogo y los conjuros nuevos; los catálogos externos, dotes, inventario y otras dependencias ausentes se simularon. Resultado: 6/6. Esto no sustituye Vitest, comprobación completa de tipos, lint, build ni prueba visual en navegador. La descarga directa de GitHub no está disponible en este entorno; el paquete usa archivos de los ZIP previos contrastados con `main`. No se modifica GitHub.

### Pruebas locales de aceptación

1. Cargar Druida de nivel 14 con Furia elemental de cada opción, subir a 15 y confirmar el resumen. Comprobar 18 preparados y nueva ranura de nivel 8.
2. En Golpe primigenio probar 2d8 y 4d8 crítico desde Principal y Forma salvaje. En lanzamiento potente probar Fulgor estelar (360 pies), Mensaje (420), Proyectil de fuego del terreno Árido (420) y Garrote mágico sin cambio; cambiar terreno y verificar el ajuste.
3. Verificar los ocho conjuros de nivel 8 en el Libro maestro y la lista del Druida. Probar dados de Terremoto y Tsunami. Confirmar que ninguna ficha pública cambia por Furia elemental.
4. Gastar ranuras, activar Santuario, guardar, cargar y descender 15→14. Debe conservar Santuario, restaurar repertorios previos y eliminar solo la nueva ranura. Comprobar Recuperación natural y Resurgimiento.
5. Ejecutar `pnpm lint`, `pnpm test`, `pnpm build` y `pnpm dev` en la instalación completa antes del commit.

## Referencias

SRD 5.2.1 (Wizards of the Coast LLC, licencia CC BY 4.0, https://www.dndbeyond.com/srd). Resúmenes originales en español. Reglas contrastadas: https://rules.omnisgm.com/en/dnd/srd-5.2/classes/druid/ y las fichas SRD de Animal Shapes, Earthquake y Tsunami.

## Próximo paso

Nivel 16: cuarta mejora de característica o dote alternativa, mismas ranuras, repertorios y límites de Forma salvaje. Reutilizar el sistema transversal, acumular efectos y conservar la bajada de nivel reversible.
