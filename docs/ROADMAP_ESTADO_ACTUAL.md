# Seguimiento reciente del roadmap · CrónicasDnD

Complemento operativo de [ROADMAP_CRONICASDND.md](ROADMAP_CRONICASDND.md). Conserva sin reescribir la planificación estratégica y los registros históricos anteriores. Actualizar con cada entrega y distinguir implementación propuesta de aceptación local.

## Estado al paso 144 · 14/12/2026

Base publicada: paso 143, commit `572347dbf8b14d5de0d09ac73ad840df36ebbcf1`. El usuario confirma funcionamiento correcto; CI de esa revisión completada con éxito (ejecución 49392289844). Paso 144 preparado como archivos completos; pendiente de aceptación local y publicación.

| Clase | Progresión | Subclase SRD |
|---|---|---|
| Guerrero | 1–20 | Campeón |
| Mago | 1–20 | Evocador |
| Brujo | 1–20 | Patrón Infernal |
| Druida | 1–20 | Círculo de la Tierra |
| Monje | 1–20 | Guerrero de la Mano Abierta |
| Paladín | 1–6 (144 pendiente de aceptación) | Juramento de Devoción |
| Bárbaro, Bardo, Clérigo, Explorador, Pícaro y Hechicero | Pendiente | Pendiente |

## Continuidad

- Pasos 129–137: continuación del Monje hasta nivel 20; paso 138, auditoría integral.
- Paso 139: Paladín nivel 1, con guardado de esquema 7.
- Paso 140: nivel 2, estilo de combate, Castigo del Paladín y selector compacto de conjuros.
- [Paso 141](implementation/PASO_141_PALADIN_NIVEL_3_DEVOCION.md): nivel 3, Canalizar divinidad, Sentido divino, Juramento de Devoción, Arma sagrada y conjuros del juramento. Mantiene el esquema 7; no hay migración.
- [Paso 142](implementation/PASO_142_PALADIN_NIVEL_4_DOTE.md): nivel 4, mejora de característica o dote, estilos adicionales distintos, cinco preparados ordinarios y 20 puntos de Imposición de manos. Conserva el esquema 7.
- [Paso 143](implementation/PASO_143_PALADIN_NIVEL_5_CORCEL.md): nivel 5, Ataque adicional, Corcel fiel, competencia +3, conjuros de nivel 2, espacios 4/2 e Imposición de manos como contador numérico. La montura usa la ficha común de criaturas con proyección dependiente del Paladín; no se añade como bestia estática.
- [Paso 144](implementation/PASO_144_PALADIN_NIVEL_6_AURA.md): nivel 6, Aura de protección de 10 pies; bonificación pasiva a las seis salvaciones propias, suspensión por incapacidad y 0 PG (suposición de inconsciencia), estado persistente y progresión reversible. Los aliados aplican el modificador en mesa. No se altera Imposición de manos como contador numérico.
- Siguiente paso 145: nivel 7, Aura de devoción (inmunidad a Hechizado mientras el aura esté activa), siete preparados ordinarios y tres espacios de nivel 2. Mantener el contrato de activación del aura y el esquema 7 mientras sea viable.
- Continuar Paladín hasta 20 y auditarlo antes de iniciar la siguiente clase. No se ha fijado qué clase seguirá.

## Prioridades sin cambios

Completar las doce clases del SRD; luego cuentas y aislamiento, infraestructura modular por usuario, validación modular privada autorizada. Mantener aplazado el combate táctico, multiclase y la bifurcación Homebrew/módulos privados hasta decisión explícita. Los catálogos transversales conservan sus limitaciones actuales. La herramienta apoya al jugador: efectos situacionales, turnos y objetivos se adjudican en mesa.

## Aceptación del paso 144

Transpilación sintáctica: 13 archivos TypeScript/TSX sin errores. Ejecución aislada: 13 pruebas nuevas y 14 del paso 143 superadas con el motor real del Paladín y los módulos de características y competencias verificados por hash; otras dependencias compartidas y Vitest se simulan. Pendientes: `pnpm lint`, `pnpm test`, `pnpm build`, revisión visual y guardado/carga real. El paso 144 no está publicado; la CI del paso 143 no acredita el nuevo paquete.
