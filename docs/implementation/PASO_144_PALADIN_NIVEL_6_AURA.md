# Paso 144 · Paladín nivel 6 y Aura de protección

Fecha: 14/12/2026. Base publicada: `572347dbf8b14d5de0d09ac73ad840df36ebbcf1` (paso 143). El usuario confirma el funcionamiento correcto del paso 143; la CI de ese commit está completada con éxito (ejecución 49392289844). Esta entrega se prepara para instalación manual y todavía no está publicada ni aceptada.

## Objetivo y fuente

Completar nivel 6 del Paladín monoclase según SRD 5.2.1, pp. 53 y 55. Fuente oficial: https://media.dndbeyond.com/compendium-images/srd/5.2/SRD_CC_v5.2.1.pdf (CC BY 4.0, ver NOTICE.md). Se revisaron las páginas de la tabla de progresión y el rasgo. La subclase sigue siendo Juramento de Devoción; no se habilita el nivel 7 ni su aura contra Hechizado.

| Parámetro | Nivel 5 | Nivel 6 |
|---|---:|---:|
| Competencia | +3 | +3 |
| Dados de golpe | 5d10 | 6d10 |
| Imposición de manos | 25 | 30 |
| Preparados ordinarios | 6 | 6 |
| Siempre preparados | 6 | 6 |
| Espacios de nivel 1 | 4 | 4 |
| Espacios de nivel 2 | 2 | 2 |
| Canalizar divinidad | 2 | 2 |
| Ataques por acción Atacar | 2 | 2 |
| Aura de protección | — | 10 pies |

## Motor de reglas y contratos

- `paladinProgression` habilita nivel 6 y mantiene los datos reglamentarios de niveles futuros únicamente como referencia.
- `calculatePaladin(input, session?)` proyecta `auraProtection` con disponibilidad, actividad, radio, bono potencial y bono efectivo. El potencial es `max(1, modificador de Carisma)` desde nivel 6; el bono efectivo es cero si está inactiva. Sin contexto de sesión, el cálculo de referencia presupone aura disponible y activa al nivel adecuado. La página pasa el estado real; las transacciones que solo consultan máximos pueden seguir usando la API anterior.
- El bono efectivo se suma una sola vez a las seis salvaciones, después de calcular característica, competencia y mejoras mágicas. No concede competencia adicional, no altera habilidades, CA, ataques, iniciativa ni CD de conjuros. Ejemplo: Carisma 16 da +3 a cada salvación; Sabiduría 12 con competencia +3 pasa de +4 a +7.
- La condición declarada `auraIncapacitated` se guarda en `PaladinState`, solo a partir de nivel 6. El control manual no consume recursos; un descanso no borra automáticamente una condición que puede persistir. La proyección suspende el aura también a 0 PG, suponiendo inconsciencia. Curarse por encima de 0 reactiva el aura salvo que siga marcada la condición. La excepcional permanencia consciente a 0 PG no se modela aún; tampoco se implementa un sistema general de condiciones, alcance táctico ni selección de aura ajena. El jugador/DM aplica a aliados el bono dentro de 10 pies y resuelve la elección de una única aura si coinciden varias. No se aplica automáticamente a las fichas de compañeros, incluido el corcel, porque su proximidad no está registrada.
- `advancePaladinToLevelSix` y `lowerPaladinToLevelFive` conservan elecciones históricas (`level5PreparedIds`, `level5BlessedCantripIds`), dados de golpe, daño sufrido, PG temporales, equipo, subclase, dotes, compañeros y corcel, espacios consumidos, Canalizar divinidad y usos gratuitos. Se añaden cinco puntos de capacidad de Imposición de manos sin reponer los gastos; al descender se retiran cinco, con mínimo cero. El d10 natural de ascenso se valida; 0 PG no resucita. Se conserva el selector flexible de preparados y se puede sustituir un único truco de Guerrero bendecido, o ninguno. Se elimina el estado de aura al bajar a nivel 5.
- Esquema 7 sin migraciones de Prisma. La validación exige el booleano de incapacidad y los históricos correspondientes para nivel 6; los rechaza cuando el nivel no los concede. Los guardados 1–5 no requieren los campos nuevos. El JSON guarda elecciones y estado, no valores derivados.

## Interfaz

Nuevo asistente de nivel 6 mediante `LevelUpDialogFrame`, `LevelUpHitPointsPicker` y `CompactSpellPicker`. La vista previa muestra los PG, recursos y la salvación de Carisma antes/después, así como el estado del aura. `PaladinAuraPanel` en Principal muestra radio, bono efectivo y condición manual. `SharedPrincipalSheet` recibe los nuevos valores a través de su contrato existente (`savingThrowBonuses`); no se modifica el componente común ni su lógica de tiradas. El panel de Rasgos describe el funcionamiento y la no acumulación de auras. Se actualiza el menú de creación y la sección de rasgos del editor. La reserva de Imposición de manos mantiene el contador numérico del paso 143. No se introduce combate automatizado.

## Validación efectuada

Se recuperó la base mediante los paquetes anteriores y se verificaron los hashes de los archivos preexistentes afectados contra el árbol de GitHub del commit 572347d. La descarga íntegra del repositorio desde el contenedor sigue fallando por DNS; no se dispone de una instalación pnpm completa. La CI del paso 143 no acredita los cambios nuevos.

- Transpilación sintáctica TypeScript: 13 archivos TS/TSX nuevos/modificados, 0 errores. No es una comprobación completa de tipos.
- 13/13 casos nuevos superados y 14/14 casos del paso 143 superados mediante un adaptador Node de aserciones. Se ejecutó el motor real del Paladín y los módulos `abilities.ts` y `proficiencies.ts` del commit de referencia (ambos hashes verificados). Se simularon otras dependencias, entre ellas origen, inventario, catálogo de conjuros y Vitest. Las comprobaciones de catálogo en esa ejecución no equivalen a ejecutar su contenido real completo.
- Los tests históricos de pasos 140–143 se actualizan para no esperar que nivel 6 esté deshabilitado: el siguiente nivel aún no implementado es 7. Se añade `paladin-level-6-144.test.ts` para tabla, bono mínimo, seis salvaciones, incapacidad, 0 PG, descansos, recálculo de Carisma, ascenso/descenso, recursos, historial, validación de guardados y rasgos.
- Pendientes de ejecución en el repositorio completo: `pnpm lint`, `pnpm test`, `pnpm build`, `pnpm dev` y revisión real de guardados, carga y experiencia de usuario.

## Aceptación manual sugerida

1. Subir de 5 a 6 y comprobar 30 puntos máximos de Imposición de manos, 6d10, espacios 4/2, competencia +3, seis preparados ordinarios y seis concedidos.
2. Verificar los seis bonos de salvación y realizar tiradas. Marcar/desmarcar Incapacitado; el modificador efectivo debe desaparecer/volver sin gasto. Probar Carisma bajo, 0 PG, curación y edición de Carisma. Comprobar que no cambian habilidades, ataques ni CD.
3. Gastar recursos y guardar con el aura inactiva; recargar y verificar estado, recursos y corcel. Comprobar descansos, descenso a 5 y vuelta a 6. Revisar que los niveles anteriores y las clases compartidas no presenten regresiones.

## Siguiente paso

Paso 145, nivel 7: Aura de devoción, inmunidad a Hechizado mientras esté activa Aura de protección; siete preparados ordinarios y tres espacios de nivel 2. Conservar la separación entre proyección y estado manual.
