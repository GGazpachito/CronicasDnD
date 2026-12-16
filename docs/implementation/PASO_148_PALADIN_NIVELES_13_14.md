# Paso 148 · Paladín niveles 13 y 14

## Base y alcance

16/12/2026. Base: paso 147, commit `9d89976601b6543a40054e543bf899b8d1be8b12`, CI 49764097781 completada correctamente. Entrega incremental de archivos completos, sin modificar el repositorio remoto. El ascenso y descenso del personaje siguen siendo individuales. No se alteran los controles de flechas de Imposición de manos ni la gestión de Arma sagrada desde Recursos.

## Reglas y arquitectura

Fuente: [SRD 5.2.1, CC BY 4.0](https://media.dndbeyond.com/compendium-images/srd/5.2/SRD_CC_v5.2.1.pdf), pp. 53, 55–56, 111–112, 122, 130–131, 134, 137, 145. Atribución en NOTICE.md. Los niveles 13 y 14 tienen competencia +5, 11 preparados ordinarios, diez concesiones permanentes, espacios 4/3/3/1 y tres usos de Canalizar divinidad. La reserva de Imposición de manos pasa a 65 y 70. No se concede una dote adicional hasta nivel 16.

- Catálogo maestro: las cuatro opciones ordinarias de nivel 4 son Aura de vida, Destierro, Protección contra la muerte y Localizar criatura. Libertad de movimiento y Guardián de la fe son concesiones del Juramento de Devoción; no cuentan como preparados ordinarios. Se conservan las entradas canónicas existentes y se completan las ausentes por ID. Se corrige el resumen compartido de Libertad de movimiento: concede velocidad de nado igual a la velocidad normal, no inmunidad general a penalizaciones de ataque bajo el agua.
- `spellSlotsLevelFourRemaining` se valida exclusivamente a partir de nivel 13. El espacio es independiente de los demás; descanso largo recupera el máximo y descanso corto no lo restaura. El módulo de ataques usa el mismo servicio de gasto para los tres castigos y permite registrar el daño posterior de Castigo abrasador a nivel 4; el uso gratuito de Castigo divino sigue siendo nivel 1.
- Encontrar corcel admite un espacio de nivel 4: CA 14, 45 PG, 4d10 dados de golpe, 60 pies de movimiento y 60 de vuelo, 1d8+4 daño y 2d8+4 curación celestial. Una montura anterior conserva su nivel de lanzamiento; la gratuita es siempre nivel 2. La ficha de Compañeros sigue usando la proyección común.
- Toque restaurador: seis condiciones nuevas (Cegado, Hechizado, Ensordecido, Asustado, Paralizado, Aturdido); Envenenado ya estaba disponible desde nivel 1. Se seleccionan una o varias condiciones de una única criatura y opcionalmente curación en una sola operación, con coste de 5 por condición más los PG elegidos. El motor impide duplicados, condiciones desconocidas, exceso de reserva y exceso de curación propia. El gasto por condición no cura PG. Los objetivos y estados reales (incluida la incapacidad declarada) se confirman manualmente, al igual que la posibilidad de realizar la acción adicional. No se crea un motor de condiciones ni se automatizan efectos temporales de los conjuros.
- Historial `level12PreparedIds`, `level12BlessedCantripIds`, `level13PreparedIds`, `level13BlessedCantripIds`; se verifica cada elección y la sustitución máxima de un truco de Guerrero bendecido por ascenso. Descenso 14→13 retira Toque restaurador, conserva espacio de nivel 4 y corcel. Descenso 13→12 retira el espacio y concesiones y, por coherencia con paso 146, retira un corcel invocado con espacio de nivel 4 mostrando aviso en el diálogo. Los corceles de nivel 2 o 3 se conservan. Se conserva el daño sufrido y los gastos compatibles.
- Guardado de esquema 7; sin cambio Prisma, dependencias ni migración. Las validaciones nuevas rechazan los campos de niveles futuros en guardados de nivel inferior.

## Pruebas y límites

Doce casos nuevos de Vitest incluidos, más actualización de las aserciones históricas del nivel máximo y del nivel máximo del corcel. Se ejecutaron 12 casos nuevos, 13 del paso 147 y 11 del paso 146 (36 en total, todos superados) mediante ejecutor aislado de Node con módulos reales del Paladín y simulación de Vitest y dependencias ausentes (incluidas características, origen, inventario, armas y catálogo de otras clases). No se ejecutó el Vitest completo. Comprobación sintáctica TypeScript/TSX sin errores; no equivale a comprobación de tipos. La descarga directa de GitHub falló por DNS. Pendientes en el proyecto completo: `pnpm lint`, `pnpm test`, `pnpm build`, `pnpm dev` y validación visual y persistencia real.

## Verificación manual

Ascender 12→13→14; revisar los cuatro grupos de espacios, repertorio y concesiones, conservar gastos y probar los descansos. Probar castigos y crítico con espacio de nivel 4, invocar corcel gratuito y de nivel 4 y verificar estadísticas y vuelo. Probar Toque restaurador con varias condiciones y sin curación y con curación; verificar límites y que las flechas de cantidad siguen funcionando. Guardar y cargar ambos niveles; descender 14→13→12 y verificar retirada de la montura incompatible, conservación de la compatible y de las elecciones previas. Comprobar el resto de clases y el catálogo compartido.

## Continuidad

Paso 149: nivel 15, Castigo de protección, más preparados y espacios; nivel 16, cuarta mejora de característica o dote. Mantener el modelo de hoja de personaje de apoyo al jugador y no resolver combate automáticamente.
