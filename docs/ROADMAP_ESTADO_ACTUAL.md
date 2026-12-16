# Seguimiento reciente del roadmap · CrónicasDnD

Complemento operativo de [ROADMAP_CRONICASDND.md](ROADMAP_CRONICASDND.md). Conserva sin reescribir la planificación estratégica y los registros históricos anteriores. Actualizar con cada entrega y distinguir implementación propuesta de aceptación local.

## Estado al paso 151 · 16/12/2026

Base publicada: paso 150, commit `e891f800f7d1d34e562aee27309361074a10eb53`. CI completada con éxito (ejecución 49770678151). Paso 150 aceptado localmente; paso 151 incremental preparado sobre esa base, pendiente de aceptación y publicación.

| Clase | Progresión | Subclase SRD |
|---|---|---|
| Guerrero | 1–20 | Campeón |
| Mago | 1–20 | Evocador |
| Brujo | 1–20 | Patrón Infernal |
| Druida | 1–20 | Círculo de la Tierra |
| Monje | 1–20 | Guerrero de la Mano Abierta |
| Paladín | 1–20 (151 pendiente de aceptación y auditoría) | Juramento de Devoción |
| Bárbaro, Bardo, Clérigo, Explorador, Pícaro y Hechicero | Pendiente | Pendiente |

## Continuidad

- Pasos 129–137: continuación del Monje hasta nivel 20; paso 138, auditoría integral.
- Paso 139: Paladín nivel 1, con guardado de esquema 7.
- Paso 140: nivel 2, estilo de combate, Castigo del Paladín y selector compacto de conjuros.
- [Paso 141](implementation/PASO_141_PALADIN_NIVEL_3_DEVOCION.md): nivel 3, Canalizar divinidad, Sentido divino, Juramento de Devoción, Arma sagrada y conjuros del juramento. Mantiene el esquema 7; no hay migración.
- [Paso 142](implementation/PASO_142_PALADIN_NIVEL_4_DOTE.md): nivel 4, mejora de característica o dote, estilos adicionales distintos, cinco preparados ordinarios y 20 puntos de Imposición de manos. Conserva el esquema 7.
- [Paso 143](implementation/PASO_143_PALADIN_NIVEL_5_CORCEL.md): nivel 5, Ataque adicional, Corcel fiel, competencia +3, conjuros de nivel 2, espacios 4/2 e Imposición de manos como contador numérico. La montura usa la ficha común de criaturas con proyección dependiente del Paladín; no se añade como bestia estática.
- [Paso 144](implementation/PASO_144_PALADIN_NIVEL_6_AURA.md): nivel 6, Aura de protección de 10 pies; bonificación pasiva a las seis salvaciones propias, suspensión por incapacidad y 0 PG (suposición de inconsciencia), estado persistente y progresión reversible. Los aliados aplican el modificador en mesa. No se altera Imposición de manos como contador numérico.
- [Paso 145](implementation/PASO_145_PALADIN_NIVELES_7_8.md): niveles 7 y 8, Aura de devoción, siete preparados ordinarios, tres espacios de nivel 2, segunda mejora de característica o dote y elecciones históricas. A petición del usuario, las entregas agrupan dos niveles; el personaje sigue avanzando y retrocediendo de uno en uno.
- [Paso 146](implementation/PASO_146_PALADIN_NIVELES_9_10.md): niveles 9 y 10, Abjurar enemigos, competencia +4, nueve preparados ordinarios y ocho siempre preparados, espacios 4/3/2, escalado de castigos y corcel, Aura de valor.
- [Paso 147](implementation/PASO_147_PALADIN_NIVELES_11_12.md): niveles 11 y 12, Golpes radiantes (+1d8 radiante por impacto elegible, 2d8 en crítico), tres usos de Canalizar divinidad, tres espacios de nivel 3, diez preparados ordinarios, tercera mejora de característica o dote, flechas para la cantidad de Imposición de manos y traslado de Arma sagrada a Recursos.
- [Paso 148](implementation/PASO_148_PALADIN_NIVELES_13_14.md): niveles 13 y 14, competencia +5, once preparados ordinarios, Libertad de movimiento y Guardián de la fe siempre preparados, espacios 4/3/3/1, escalado de castigos y corcel volador, Toque restaurador con coste de 5 por condición.
- [Paso 149](implementation/PASO_149_PALADIN_NIVELES_15_16.md): niveles 15 y 16, Castigo de protección (cobertura media hasta el comienzo del próximo turno tras Castigo divino), doce preparados ordinarios, espacios 4/3/3/2, cuarta mejora de característica o dote y Toque restaurador en desplegable multiselección.
- [Paso 150](implementation/PASO_150_PALADIN_NIVELES_17_18.md): niveles 17 y 18, conjuros de nivel 5, competencia +6, escalado de corcel y castigos, y Expansión del aura a 30 pies.
- [Paso 151](implementation/PASO_151_PALADIN_NIVELES_19_20.md): beneficio épico o dote y Halo sagrado.
- Siguiente paso 152: auditoría integral del Paladín 1–20 y Juramento de Devoción.
- Continuar Paladín hasta 20 y auditarlo antes de iniciar la siguiente clase. No se ha fijado qué clase seguirá.

## Prioridades sin cambios

Completar las doce clases del SRD; luego cuentas y aislamiento, infraestructura modular por usuario, validación modular privada autorizada. Mantener aplazado el combate táctico, multiclase y la bifurcación Homebrew/módulos privados hasta decisión explícita. Los catálogos transversales conservan sus limitaciones actuales. La herramienta apoya al jugador: efectos situacionales, turnos y objetivos se adjudican en mesa.

## Aceptación del paso 147

Paso 146 aceptado por el usuario en local. La consulta de `main` durante la preparación devolvió el commit `0ede0092023d9ff4b82f6a200f1cfb9d782eb58e` (paso 145); se usa como base el ZIP entregado del paso 146 superpuesto a los anteriores. El paso 147 no sustituye al 146.

13 pruebas nuevas y 11 de regresión del paso 146 superadas mediante un ejecutor aislado; ejecuta los módulos de Paladín y dotes reales de los ZIP, con mocks de Vitest y dependencias compartidas ausentes (incluidas las proyecciones de origen, inventario, armas y catálogo). No equivale a la suite completa. Pendientes: `pnpm lint`, `pnpm test`, `pnpm build`, revisión visual y guardado/carga real. El problema DNS impide obtener el repositorio íntegro en el contenedor. No se ha modificado GitHub.

## Aceptación del paso 148

Base publicada del paso 147 verificada por hash para los archivos existentes modificados. CI anterior completada con éxito. Doce pruebas nuevas y 24 de regresión de los pasos 146 y 147 superadas en ejecución aislada con mocks de Vitest y dependencias compartidas no disponibles. No equivale a la suite completa. Pendientes: `pnpm lint`, `pnpm test`, `pnpm build`, revisión visual y guardado/carga real. Se mantiene el esquema 7, no hay migración. No se ha modificado GitHub.


## Aceptación del paso 149

Paso 148 publicado; CI previa completada con éxito. Se verifican los hashes de los archivos base modificados con el árbol de `main`. 13 pruebas nuevas y 36 de regresión de pasos 146–148 superadas en un ejecutor aislado con mocks de Vitest y dependencias compartidas. Transpilación sintáctica de 21 archivos TS/TSX sin errores. No equivalen a suite completa, comprobación integral de tipos, lint, build o prueba de la interfaz y PostgreSQL. La descarga directa de GitHub falla por resolución DNS. Se mantiene el esquema 7; no hay migración. El turno y la aplicación de cobertura a aliados se adjudican en mesa. No se han modificado archivos en GitHub.

## Aceptación del paso 150

Paso 149 publicado y CI completada con éxito. Once pruebas nuevas y 49 de regresión de pasos 146–149 superadas en un ejecutor aislado con mocks de Vitest y dependencias compartidas. 28 archivos TS/TSX sin errores de transpilación sintáctica. Pendientes: suite completa, comprobación de tipos, lint, build, interfaz y PostgreSQL. La descarga directa de GitHub falla por resolución DNS. Se mantiene el esquema 7; sin migración. No se han modificado archivos en GitHub.

## Aceptación del paso 151

Paso 150 publicado y CI completada con éxito (49770678151). 23 hashes de base coincidentes, 29 fuentes TS/TSX sin errores de transpilación sintáctica, 14 pruebas nuevas y 60 de regresión de pasos 146–150 superadas en un ejecutor aislado (mocks de Vitest y dependencias compartidas). La descarga directa del repositorio sigue fallando por DNS. Pendientes: suite completa, comprobación de tipos, lint, build, interfaz y persistencia real. Sin migración, esquema 7. Los efectos de mesa y la duración de Halo sagrado se declaran manualmente. Paso 151 pendiente de aceptación; siguiente paso 152: auditoría integral del Paladín 1–20. No se ha modificado GitHub.
