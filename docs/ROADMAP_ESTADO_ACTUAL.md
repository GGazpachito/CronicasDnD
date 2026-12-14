# Seguimiento reciente del roadmap · CrónicasDnD

Complemento operativo de [ROADMAP_CRONICASDND.md](ROADMAP_CRONICASDND.md). Conserva sin reescribir la planificación estratégica y los registros históricos anteriores. Actualizar con cada entrega y distinguir implementación propuesta de aceptación local.

## Estado al paso 143 · 14/12/2026

Base publicada: paso 142, commit `df59159b2240188fcce30b81cfca06fbb7d6bf0d`. El usuario confirma funcionamiento correcto; CI de esa revisión completada con éxito. Paso 143 preparado como archivos completos; pendiente de aceptación local y publicación.

| Clase | Progresión | Subclase SRD |
|---|---|---|
| Guerrero | 1–20 | Campeón |
| Mago | 1–20 | Evocador |
| Brujo | 1–20 | Patrón Infernal |
| Druida | 1–20 | Círculo de la Tierra |
| Monje | 1–20 | Guerrero de la Mano Abierta |
| Paladín | 1–5 (143 pendiente de aceptación) | Juramento de Devoción |
| Bárbaro, Bardo, Clérigo, Explorador, Pícaro y Hechicero | Pendiente | Pendiente |

## Continuidad

- Pasos 129–137: continuación del Monje hasta nivel 20; paso 138, auditoría integral.
- Paso 139: Paladín nivel 1, con guardado de esquema 7.
- Paso 140: nivel 2, estilo de combate, Castigo del Paladín y selector compacto de conjuros.
- [Paso 141](implementation/PASO_141_PALADIN_NIVEL_3_DEVOCION.md): nivel 3, Canalizar divinidad, Sentido divino, Juramento de Devoción, Arma sagrada y conjuros del juramento. Mantiene el esquema 7; no hay migración.
- [Paso 142](implementation/PASO_142_PALADIN_NIVEL_4_DOTE.md): nivel 4, mejora de característica o dote, estilos adicionales distintos, cinco preparados ordinarios y 20 puntos de Imposición de manos. Conserva el esquema 7.
- [Paso 143](implementation/PASO_143_PALADIN_NIVEL_5_CORCEL.md): nivel 5, Ataque adicional, Corcel fiel, competencia +3, conjuros de nivel 2, espacios 4/2 e Imposición de manos como contador numérico. La montura usa la ficha común de criaturas con proyección dependiente del Paladín; no se añade como bestia estática.
- Siguiente paso 144: nivel 6, Aura de protección y su bonificación pasiva a salvaciones propias; los aliados aplican el modificador en mesa. No activar aún el Aura de Devoción del nivel 7.
- Continuar Paladín hasta 20 y auditarlo antes de iniciar la siguiente clase. No se ha fijado qué clase seguirá.

## Prioridades sin cambios

Completar las doce clases del SRD; luego cuentas y aislamiento, infraestructura modular por usuario, validación modular privada autorizada. Mantener aplazado el combate táctico, multiclase y la bifurcación Homebrew/módulos privados hasta decisión explícita. Los catálogos transversales conservan sus limitaciones actuales. La herramienta apoya al jugador: efectos situacionales, turnos y objetivos se adjudican en mesa.

## Aceptación del paso 143

Se han transpilado sintácticamente los 20 archivos TypeScript/TSX nuevos o modificados sin errores. Los 14 casos nuevos pasan con un adaptador Node de aserciones y dependencias compartidas simuladas. El catálogo maestro real completo no se ha ejecutado. Pendientes: `pnpm lint`, `pnpm test`, `pnpm build`, revisión visual y guardado/carga real. El paso 143 no está publicado; la CI del paso 142 no acredita el nuevo paquete.
