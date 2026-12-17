# Paso 170 · Auditoría del Pícaro y del Ladrón (niveles 1–20)

**Fecha:** 17/12/2026. **Base:** `db22b5cfc47cf501e38ccd52f68770973aa357ea`, paso 169 publicado en `main`. [CI de la base 50033550149](https://github.com/GGazpachito/CronicasDnD/actions/runs/50033550149), resultado correcto. **Estado:** revisión reglamentaria y estática con correcciones preparadas; pendiente aceptación local e integración completa. ZIP incremental de archivos completos, sin aplicadores, no publicado por el asistente.

## 1. Referencia y alcance

[SRD 5.2.1 oficial](https://media.dndbeyond.com/compendium-images/srd/5.2/SRD_CC_v5.2.1.pdf), pp. 61–64 (Pícaro y Ladrón). Se han examinado las cuatro páginas originales y contrastado la tabla con `rogue-progression.ts`. Se revisaron `rogue.ts`, `rogue-inventory.ts`, `rogue-magic-device.ts`, `rogue-level-two-three.ts`, la página del Pícaro, sus adaptadores de origen/progresión/ataques/recursos/magia/beneficios épicos y las partes pertinentes de los componentes comunes de hoja, defensas, equipo y biblioteca. Se aplican los contratos de `ESTRUCTURA_HOJA_COMUN.md`, `ARQUITECTURA_PROGRESION_NIVELES.md`, `ARQUITECTURA_MODULAR_SRD.md` y `CONTRATO_RECURSOS_Y_TIRADAS.md`.

No se introduce multiclase, combate táctico, un catálogo de objetos adicional ni automatización de decisiones de mesa. Se mantiene la subclase Ladrón y el esquema de guardado 9, sin migración ni nuevas dependencias.

## 2. Matriz de progresión verificada

| Nivel | Competencia | Furtivo | Adquisición principal |
|---:|---:|---:|---|
| 1 | +2 | 1d6 | Pericia (2), Ataque furtivo, Jerga, idioma adicional, dos maestrías |
| 2 | +2 | 1d6 | Acción astuta |
| 3 | +2 | 2d6 | Puntería firme, Ladrón: Manos rápidas y Trabajo en las alturas |
| 4 | +2 | 2d6 | Mejora o dote |
| 5 | +3 | 3d6 | Golpe astuto y Esquiva asombrosa |
| 6 | +3 | 3d6 | Pericia (4 en total) |
| 7 | +3 | 4d6 | Evasión y Talento fiable |
| 8 | +3 | 4d6 | Mejora o dote |
| 9 | +4 | 5d6 | Sigilo supremo |
| 10 | +4 | 5d6 | Mejora o dote |
| 11 | +4 | 6d6 | Golpe astuto mejorado |
| 12 | +4 | 6d6 | Mejora o dote |
| 13 | +5 | 7d6 | Uso de objetos mágicos (4 vinculaciones) |
| 14 | +5 | 7d6 | Golpes arteros |
| 15 | +5 | 8d6 | Mente escurridiza |
| 16 | +5 | 8d6 | Mejora o dote |
| 17 | +6 | 9d6 | Reflejos de ladrón |
| 18 | +6 | 9d6 | Escurridizo |
| 19 | +6 | 10d6 | Beneficio épico u otra dote |
| 20 | +6 | 10d6 | Golpe de suerte |

La tabla del motor coincide con la referencia: umbrales de 15 indicadores booleanos, competencia, furtivo, máximo de pericias, maestrías y vinculaciones. No se modifican sus fórmulas.

## 3. Revisión funcional estática

| Área | Resultado de lectura / límite |
|---|---|
| Origen y nivel 1 | d8, salvaciones DES/INT, cuatro habilidades, armas sencillas y marciales con Sutileza o Ligera, armadura ligera, herramientas y equipo inicial presentes. Se conserva la excepción de habilidades fuera de la lista como aviso. Las dos pericias iniciales exigen competencia y las dos de nivel 6 pueden proceder de dotes anteriores. |
| Ataque furtivo | Daño independiente, escala 1–10d6, duplica los dados en crítico. El jugador confirma impacto, arma, circunstancia y límite por turno. |
| Golpe astuto | Costes de 1d6 para Veneno, Derribo, Retirada y Sigilo; costes 2/6/3 para Golpes arteros. Hasta dos efectos distintos desde nivel 11, coste previo a la duplicación en crítico; CD 8 + DES + competencia. El requisito del kit se comunica por aviso. |
| Rasgos reactivos y situacionales | Esquiva asombrosa, Evasión, Acción astuta, Manos rápidas, Puntería firme y Escurridizo se adjudican en mesa. Talento fiable proyecta el mínimo en habilidades competentes y en Arcanos del pergamino; herramientas resueltas externamente. No crea una resistencia ficticia. |
| Ladrón | Velocidad de escalada igual al movimiento, salto opcional con DES; cuatro vinculaciones desde 13; d6 de cargas, prueba de Arcanos para pergaminos de nivel 2–9 (CD 10 + nivel), segunda iniciativa original −10 desde 17. El jugador gestiona cobertura, acciones y objetos. |
| Mente escurridiza | Añade SAB/CAR a las salvaciones entrenadas, no a las pruebas de característica. |
| Nivel 19–20 | Elección épica o dote; Golpe de suerte sustituye dado fallido por 20 conservando el modificador, recurso compartido recuperable en ambos descansos. Se mantiene el registro manual y la gestión de efectos externos. |
| Reversibilidad | El código de descenso retira elecciones por umbral, reduce pericias al bajar de 6, desvincula el cuarto objeto al bajar de 13, elimina estado de beneficio épico al bajar de 19 y de suerte al bajar de 20. Conserva los demás datos compatibles. |
| Guardado | Esquema 9 con validación de entradas/estado y compatibilidad histórica. Se conserva `spentHitDice`; no se altera el formato de snapshots. |
| Defensas compactas | Se conserva el `SharedDefensesPanel` y el comportamiento del paso 169; no se ha repetido una prueba real de navegador en esta entrega. |

Estas conclusiones proceden de lectura de código y de la tabla ejecutada de forma aislada. No equivalen a certificar todos los recorridos de React, la API ni los guardados reales.

## 4. Hallazgos y cambios

### 4.1. Recursos y dados de golpe

El contrato del paso 129 prescribe mostrar los dados de golpe como dato informativo y gestionar su curación manualmente en mesa, también al revisar las clases posteriores. El Pícaro mantenía el selector de gasto, una tirada de curación dentro del descanso corto y seis textos repetidos (Ataque furtivo, Acción astuta, Manos rápidas, Esquiva asombrosa, Evasión y Talento fiable).

- `RogueResources.tsx`: se retiran esos textos y el selector de gasto. Permanecen Golpe de suerte desde nivel 20, cambio de maestrías durante descanso largo y botones de descanso compartidos.
- `page.tsx`: se muestra el total de dados (ej. 20d8); el descanso corto invoca `shortRestRogue(input,state)` sin lanzar dados ni curar automáticamente. Se sigue invalidando la revisión de tiradas y restaurando los recursos reglamentarios. El descanso largo conserva su lógica previa.
- `rogue-level-two-three.ts`: el resumen de descenso muestra el total (ej. 20d8 → 19d8), no el disponible. Se conservan el estado histórico y los argumentos del motor para no romper guardados ni pruebas anteriores.
- `RogueEpicBoonPanel.tsx`: en Recursos solo se muestran beneficios con controles propios (Destino, Pericia en combate y Espíritu nocturno). Visión verdadera permanece en movimiento y Rasgos; Ofensiva irresistible se mantiene en Ataques/Rasgos; Viaje dimensional en Rasgos. No se altera su funcionamiento.

### 4.2. Pergaminos

El adaptador de Equipo no presentaba el aviso de armadura o escudo sin entrenamiento que ya existe en Hechizos. Se añade el aviso en `RogueMagicDevicePanel.tsx`, sin bloquear la ayuda de tirada ni adjudicar automáticamente excepciones de mesa. Si la prueba de Arcanos falla y Golpe de suerte está disponible, se presenta como fallo provisional; una vez corregida, se compara el nuevo total con la misma CD. El uso/destrucción del pergamino continúa siendo manual.

### 4.3. Estadísticas mágicas de origen

`RogueSpellLibrary.tsx` mostraba como CD/ataque general la primera fuente aun cuando las demás tuvieran bonos diferentes. Ahora las tarjetas generales muestran «—» si no existe un bono común; el detalle conserva ataque y CD de cada fuente y los conjuros concedidos conservan los bonos por identificador. No hay ranuras de clase.

**Límite mantenido:** si el mismo conjuro procede de varias fuentes, la tirada integrada utiliza la primera fuente, como antes; se muestran por separado las estadísticas de todas ellas. Resolver la elección activa entre fuentes en toda la biblioteca es deuda transversal y no se modifica en este paso. Las ayudas de conjuros no concedidos conservan el comportamiento orientativo previo.

## 5. Pruebas y trazabilidad

### Pruebas realizadas en esta entrega

- Se verifican seis archivos base modificados y los dos archivos de la tabla (ocho hashes Git coincidentes con el árbol del commit 169). Se reconstruyen exactamente a partir de la lectura de GitHub antes de aplicar cambios.
- `tsc --strict --target ES2022 --module commonjs --noEmit` sobre `abilities.ts` y `rogue-progression.ts`: correcto (TypeScript 5.8.3 disponible en el entorno).
- 21 casos de `rogue-audit-table-170.test.ts` superados: cada uno de los veinte niveles y entradas inválidas/límite/subclase. Se ejecutan los dos módulos reales, con adaptador local de las aserciones `toBe`/`toThrow`; no es la ejecución de Vitest original.
- Transpilación sintáctica de los ocho archivos TS/TSX de la entrega sin errores (no equivale a comprobación integral de tipos).
- Ocho comprobaciones aisladas de los cuatro componentes modificados: ausencia de selector y textos duplicados, descanso corto sin argumentos, maestrías conservadas, disponibilidad de suerte, estadística mágica homogénea/heterogénea, beneficios con controles, aviso de armadura, fallo provisional de pergamino y resultado corregido. Se ejecuta el código JSX transpilado con un simulador mínimo de React y dependencias; no es una prueba de navegador ni de integración real.

### Pruebas nuevas pendientes de ejecutar con el proyecto

`rogue-audit-integration-170.test.ts` añade siete casos de integración: recorrido completo y snapshots, previsualización del total de dados, descanso corto sin curar y compatibilidad, descanso largo y maestrías, presencia de rasgos, presupuesto de furtivo y pergaminos. No se han ejecutado por no disponer del grafo completo de dependencias del motor. No se da por superada la batería anterior de regresión ni los siete casos nuevos.

**Bloqueo de entorno:** `git clone --depth 1` falla por DNS (`Could not resolve host: github.com`), la descarga alternativa del ZIP tampoco ha sido accesible y no se dispone de pnpm. La conexión de GitHub permite leer archivos concretos y comprobar hashes, pero no se ha materializado el repositorio completo en el contenedor. No se ha ejecutado `pnpm lint`, `pnpm test`, `pnpm build`, Next.js en navegador ni PostgreSQL. La CI exitosa citada corresponde exclusivamente a la base 169.

### Archivos base modificados (SHA de blob anterior)

| Ruta | SHA |
|---|---|
| `apps/web/src/app/rogue/page.tsx` | `a75a36fd7efd72a4ec4e148217572edb3d265d4e` |
| `apps/web/src/components/RogueResources.tsx` | `8912c0eac4fb2942297350ac0f048078e43c0992` |
| `apps/web/src/components/RogueEpicBoonPanel.tsx` | `325572f50d551192dad2de804003df5e7f650ef0` |
| `apps/web/src/components/RogueMagicDevicePanel.tsx` | `30429d2edff71f3d8859104012380111f353ffdd` |
| `apps/web/src/components/RogueSpellLibrary.tsx` | `3be0b110dbb233300c2c4fefbb2bfda0eb7ac01d` |
| `packages/rules-engine/src/rogue-level-two-three.ts` | `71e0be1decf057bb5140c42d2102b6ddad967697` |

Las dos pruebas y este documento son archivos nuevos. No se sustituye README ni el seguimiento general del roadmap en esta entrega de auditoría todavía pendiente de integración; siguen señalando la auditoría como siguiente paso. No se altera la planificación estratégica. No se declara cerrado el hito 1 ni se decide la novena clase.

## 6. Aceptación local propuesta

Copiar las carpetas `apps`, `packages` y `docs` del ZIP a la raíz del proyecto sobre el paso 169, revisando antes modificaciones propias. No se requieren migraciones, nuevas dependencias ni comandos de sustitución. Ejecutar `pnpm lint`, `pnpm test`, `pnpm build` y `pnpm dev`.

1. Crear Pícaro de nivel 1; verificar PG, habilidades, dos pericias, idioma, maestrías, equipo y ataques. Probar una excepción de habilidad y confirmar que es un aviso.
2. Ascender a 3, 5, 6, 7, 9, 11, 13, 14, 15, 17, 18, 19 y 20 (de uno en uno). Verificar rasgos, elecciones, estadísticas y conservación de PG/datos. Comprobar el descenso completo y la previsualización de dados totales.
3. En nivel 7 o posterior, comprobar Talento fiable, tiradas con ventaja/desventaja, furtivo independiente, crítico y costes de Golpe astuto. En nivel 14 o superior, comprobar la combinación de efectos y el límite de dados.
4. Confirmar que Recursos no contiene selector de dados de golpe ni textos repetidos. En nivel 20, gastar suerte, restar PG y pulsar descanso corto: suerte disponible, PG sin cambios. Curar desde el módulo de PG. Cambiar maestrías tras descanso largo; verificar restauración de PG y recursos.
5. En nivel 13, comprobar cuatro vinculaciones, d6 de cargas, pergaminos niveles 0/1 y 2–9, Arcanos competente/no competente. Equipar escudo sin entrenamiento y comprobar aviso en Equipo. En nivel 20, fallar un pergamino, usar suerte y comprobar el nuevo total sin destrucción automática.
6. Crear o editar un personaje con dos fuentes de magia de características diferentes (p. ej. linaje élfico y dote de Iniciado en la magia con característica distinta). Si los modificadores difieren, las tarjetas generales muestran «—»; los detalles indican ataque/CD por fuente. Con bonos iguales, verificar las tarjetas normales.
7. Con Espíritu nocturno, activar y desactivar penumbra; comprobar que las defensas no desplazan tarjetas vecinas. Comprobar que Escurridizo aparece solo en Rasgos, que los beneficios sin control no se duplican en Recursos y que Ofensiva irresistible mantiene su control en Ataques cuando corresponda.
8. Guardar y cargar personajes de niveles 1, 13, 19 y 20, incluyendo guardados anteriores al paso 170, cuatro vinculaciones, PG temporales, daño y suerte gastada. Descender 13→12 y 20→19 y repetir la persistencia. Verificar los resultados de CI tras publicar.

**Cierre condicionado:** completar la aceptación anterior y resolver cualquier regresión antes de considerar finalizada la auditoría funcional y seleccionar la siguiente clase. Persisten los límites transversales documentados de catálogo de dotes/conjuros/objetos, efectos situacionales y magia con fuentes múltiples. La auditoría exhaustiva del Paladín sigue aplazada.
