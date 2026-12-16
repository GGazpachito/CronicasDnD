# Paso 147 · Paladín niveles 11 y 12

## Alcance y base

Entrega incremental de dos niveles, con ascenso y descenso individual. Base: ZIP entregado del paso 146 (aceptado en local), superpuesto a los archivos completos de entregas anteriores. Durante la preparación, GitHub `main` devolvió el paso 145 (`0ede0092023d9ff4b82f6a200f1cfb9d782eb58e`), por lo que no se presupone que el 146 esté publicado. No se modifica GitHub ni se incluyen aplicadores.

Fuente: [System Reference Document 5.2.1](https://media.dndbeyond.com/compendium-images/srd/5.2/SRD_CC_v5.2.1.pdf), pp. 16, 53 y 55. Las reglas se resumen con redacción propia. El aviso de atribución existente en NOTICE.md permanece intacto.

## Progresión

| Nivel | Competencia | Imposición de manos | Preparados ordinarios | Espacios 1/2/3 | Canalizar divinidad |
|---|---:|---:|---:|---|---:|
| 10 | +4 | 50 | 9 | 4/3/2 | 2 |
| 11 | +4 | 55 | 10 | 4/3/3 | 3 |
| 12 | +4 | 60 | 10 | 4/3/3 | 3 |

Ocho conjuros siempre preparados se conservan; no se desbloquean nuevos niveles de conjuro. El límite implementado es 12. La transición de nivel conserva el daño sufrido (0 PG permanece a 0), usos gastados dentro de la capacidad compatible, PG temporales, equipo, corcel, compañeros e incapacidad declarada. Los incrementos de capacidad añaden únicamente los nuevos usos. El descenso a 10 reduce las capacidades de Canalizar divinidad y espacios de nivel 3 en uno sin borrar la montura compatible.

## Golpes radiantes

`paladin-radiant-strikes.ts` separa la clasificación del arma y la tirada de daño. Cada impacto con arma del grupo cuerpo a cuerpo (incluidas las arrojadizas de ese grupo) o golpe sin armas añade 1d8 Radiante; un crítico añade 2d8. No se aplica a armas clasificadas a distancia ni a ataques de conjuro. Se integra por el callback `onHitExtras` de BasicWeaponAttacks y una tarjeta separada de daño. No consume recursos, no modifica el d20, no cambia el tipo de daño del arma y no se modifica por el estilo de combate con arma a dos manos. No se aplica daño automáticamente a objetivos: el jugador confirma el impacto al tirar Daño. Se conserva la compatibilidad con castigos y Favor divino.

## Tercera dote y guardado

El motor aplica las elecciones de niveles 4, 8 y 12 en orden, usando el catálogo transversal y los prerrequisitos/duplicados existentes. `level12Improvement`, `level10PreparedIds`, `level11PreparedIds` y sus respectivos historiales de Guerrero bendecido son nuevos campos de entrada, validados según el nivel. El descenso elimina exclusivamente los campos que ya no corresponden y restaura las elecciones previas. Los PG máximos se recalculan a partir de Constitución y todos los dados históricos. No se modifica el esquema 7 ni se requiere migración de Prisma/PostgreSQL.

## Cambios de interfaz solicitados

Imposición de manos sigue como contador numérico de reserva, con una cantidad de gasto separada y botones ▼ y ▲ de un punto. No hay un desplegable con una opción por cada punto. Las flechas no consumen puntos: seleccionan la cantidad, limitada a la reserva disponible. Curación propia, curación ajena, eliminación de Envenenado y recuperación manual mantienen sus validaciones y gastos. Los botones se desactivan en los límites.

Arma sagrada se traslada a Recursos, bajo Canalizar divinidad, incluyendo el selector de arma cuerpo a cuerpo sostenida, activación, renovación, finalización y elección de daño radiante. El estado de arma y tipo de daño se mantiene en la página del Paladín para que Ataques lo consuma sin repetir controles. Seleccionar por sí solo no activa el rasgo; activarlo gasta un uso y mantiene el bono a ataque de la implementación previa, así como la sustitución opcional del tipo de daño. El estado de sesión termina al descansar, cargar, cambiar nivel o perder el arma, como antes. La bonificación no se aplica a otra arma. No se altera el motor de ataques compartido.

## Validación

- 19 archivos TS/TSX de la entrega transpilados sintácticamente con TypeScript sin errores (no equivale a comprobación de tipos).
- 13 pruebas nuevas y 11 del paso 146 superadas con un ejecutor aislado que ejecuta los módulos reales disponibles en los ZIP. Se simulan Vitest, origen, inventario, perfiles de armas, competencias, catálogo de conjuros de otras clases y otras dependencias ausentes; no se afirma que la suite completa haya pasado.
- La descarga completa del repositorio falla por resolución DNS. No se dispone de las dependencias completas del proyecto ni de una ejecución real de Next.js/PostgreSQL. Pendientes: `pnpm lint`, `pnpm test`, `pnpm build`, `pnpm dev` y comprobaciones manuales de interfaz, persistencia y regresión de clases anteriores.

## Aceptación manual

1. Subir 10→11→12, gastar recursos antes de subir y comprobar los límites 55/60, 4/3/3, tres usos de Canalizar divinidad y diez preparados ordinarios.
2. Tirar daño normal y crítico de espada, jabalina y golpe sin armas; comprobar el dado radiante separado y su ausencia en arco. Combinar con Castigo divino.
3. Elegir +2, +1/+1 o dote alternativa de nivel 12; comprobar CA, CD, auras, PG retroactivos y duplicados según prerrequisitos.
4. Comprobar flechas de Imposición de manos con reserva completa, parcial y vacía, curar y eliminar Envenenado; recuperar con descanso largo.
5. En Recursos seleccionar un arma y activar Arma sagrada; verificar gasto, bono solo en esa arma, cambio opcional a Radiante y finalización. Confirmar ausencia de selector en Ataques.
6. Guardar y cargar, bajar 12→11→10, comprobar historial, corcel, gastos y conservación de daño. Verificar clases anteriores.

## Continuidad

Paso 148: niveles 13 y 14; nuevos conjuros de nivel 4, competencia +5, Toque restaurador y escalado del corcel y castigos. Las entregas seguirán agrupadas de dos en dos hasta nivel 20, con auditoría integral posterior.
