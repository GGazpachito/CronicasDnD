# Seguimiento reciente del roadmap · CrónicasDnD

Complemento operativo de [ROADMAP_CRONICASDND.md](ROADMAP_CRONICASDND.md). Conserva sin reescribir la planificación estratégica y los registros históricos anteriores. Actualizar con cada entrega y distinguir implementación propuesta de aceptación local.

## Estado al paso 148 · 16/12/2026

Base publicada: paso 147, commit `9d89976601b6543a40054e543bf899b8d1be8b12`. CI completada con éxito (ejecución 49764097781). Paso 148 preparado como archivos completos, pendiente de aceptación local y publicación.

| Clase | Progresión | Subclase SRD |
|---|---|---|
| Guerrero | 1–20 | Campeón |
| Mago | 1–20 | Evocador |
| Brujo | 1–20 | Patrón Infernal |
| Druida | 1–20 | Círculo de la Tierra |
| Monje | 1–20 | Guerrero de la Mano Abierta |
| Paladín | 1–14 (148 pendiente de aceptación) | Juramento de Devoción |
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
- Siguiente paso 149: niveles 15 y 16, Castigo de protección y cuarta mejora de característica o dote.
- Continuar Paladín hasta 20 y auditarlo antes de iniciar la siguiente clase. No se ha fijado qué clase seguirá.

## Prioridades sin cambios

Completar las doce clases del SRD; luego cuentas y aislamiento, infraestructura modular por usuario, validación modular privada autorizada. Mantener aplazado el combate táctico, multiclase y la bifurcación Homebrew/módulos privados hasta decisión explícita. Los catálogos transversales conservan sus limitaciones actuales. La herramienta apoya al jugador: efectos situacionales, turnos y objetivos se adjudican en mesa.

## Aceptación del paso 147

Paso 146 aceptado por el usuario en local. La consulta de `main` durante la preparación devolvió el commit `0ede0092023d9ff4b82f6a200f1cfb9d782eb58e` (paso 145); se usa como base el ZIP entregado del paso 146 superpuesto a los anteriores. El paso 147 no sustituye al 146.

13 pruebas nuevas y 11 de regresión del paso 146 superadas mediante un ejecutor aislado; ejecuta los módulos de Paladín y dotes reales de los ZIP, con mocks de Vitest y dependencias compartidas ausentes (incluidas las proyecciones de origen, inventario, armas y catálogo). No equivale a la suite completa. Pendientes: `pnpm lint`, `pnpm test`, `pnpm build`, revisión visual y guardado/carga real. El problema DNS impide obtener el repositorio íntegro en el contenedor. No se ha modificado GitHub.

## Aceptación del paso 148

Base publicada del paso 147 verificada por hash para los archivos existentes modificados. CI anterior completada con éxito. Doce pruebas nuevas y 24 de regresión de los pasos 146 y 147 superadas en ejecución aislada con mocks de Vitest y dependencias compartidas no disponibles. No equivale a la suite completa. Pendientes: `pnpm lint`, `pnpm test`, `pnpm build`, revisión visual y guardado/carga real. Se mantiene el esquema 7, no hay migración. No se ha modificado GitHub.
