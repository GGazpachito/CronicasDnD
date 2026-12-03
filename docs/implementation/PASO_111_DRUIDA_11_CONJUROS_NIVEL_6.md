# Paso 111 — Druida nivel 11 y magia de nivel 6

## Alcance y reglas

- SRD 5.2.1, Druida nivel 11: competencia +4, cuatro trucos de clase (cinco con Mago de la naturaleza), dieciséis preparados, ranuras 4/3/3/3/2/1, d8 de PG con promedio 5. Forma salvaje y Círculo de la Tierra conservan las concesiones anteriores.
- Trucos con escalado por nivel: tercer tramo (no se multiplican los modificadores estáticos). Se reutiliza `spellDiceForCharacter`.
- Recuperación natural: hasta seis niveles de ranuras sumadas, cada ranura debe ser de nivel 1–5. La UI excluye las de nivel 6; el motor rechaza su recuperación incluso si se invoca directamente. El descanso largo sí repone todas las ranuras. Resurgimiento salvaje puede gastar cualquiera, incluida la de nivel 6, si se cumplen sus requisitos.
- Libro maestro: se agregan `conjure_fey`, `find_the_path`, `heal`, `heroes_feast`, `transport_via_plants`, `wall_of_thorns`, `wind_walk`; se reutilizan `flesh_to_stone`, `move_earth`, `sunbeam`. No se cambia la lista SRD de IDs. Conjurar feérico usa ataque mágico y daño 3d12 + Sabiduría; Festín de los héroes, tirada de aumento de PG 2d10; Muro de espinas, tiradas independientes de 7d8. Sanar tiene curación fija, sin dado ni modificador.

## Decisiones de arquitectura

No se crea una biblioteca ni un asistente específico adicional. `DruidLevelUpWizard` usa los componentes ya compartidos, y `SpellSlotDiamonds` representa la ranura adicional en Principal y Hechizos. La ficha y sus selecciones usan el mismo catálogo maestro. No se modifican las fichas del Bestiario ni se crean recursos de nivel 11 ajenos a la tabla. Los efectos activos, incluidas condiciones y curación de terceros, se registran o resuelven manualmente; no se automatiza la mesa. Las nuevas descripciones son resúmenes para consulta, con dados de ranura base; los efectos de sobrelanzamiento se indican en texto, no se implementa un selector nuevo de ranuras.

## Persistencia y reversibilidad

Se conserva `schemaVersion: 5`. Se añaden los campos opcionales `level11HitDieRoll`, `previousLevel10PreparedIds`, `previousLevel10CantripIds`, `previousLevel10KnownForms`, validados y admitidos por la lista de campos del guardado. La transición 10→11 añade una ranura sin gastar, mantiene heridas compatibles y recursos existentes. La transición inversa recorta el vector a 15 posiciones y restaura las elecciones previas sin afectar inventario, compañeros ni indicadores de descanso.

## Validación

Nuevas pruebas de progresión, guardado/descenso, deduplicación, recuperación, resurgimiento, escalado y entradas inválidas en `druid-level-11-spells-111.test.ts`. Ejecutar localmente `pnpm lint`, `pnpm test`, `pnpm build` y probar la interfaz con `pnpm dev` antes del commit. Verificar que se puede preparar un conjuro de nivel 6, gastar la ranura y recuperarla tras descanso largo, pero no con Recuperación natural. Verificar que al volver al nivel 10 desaparece la ranura y se restauran quince preparados.

## Fuente y atribución

System Reference Document 5.2.1 de Wizards of the Coast LLC, https://www.dndbeyond.com/srd, licencia Creative Commons Attribution 4.0 International, https://creativecommons.org/licenses/by/4.0/. Resúmenes adaptados al español, no textos oficiales de traducción. Se mantienen los avisos generales del repositorio.
