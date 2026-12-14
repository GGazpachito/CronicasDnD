# Seguimiento reciente del roadmap · CrónicasDnD

Complemento operativo de [ROADMAP_CRONICASDND.md](ROADMAP_CRONICASDND.md). Conserva sin reescribir la planificación estratégica y los registros históricos anteriores. Actualizar con cada entrega y distinguir implementación propuesta de aceptación local.

## Estado al paso 142 · 14/12/2026

Base publicada: paso 141, commit `62fd4f51f247798da2eb87b24d83f420875f92a6`. El usuario confirma funcionamiento correcto; CI de esa revisión completada con éxito. Paso 142 preparado como archivos completos; pendiente de aceptación local y publicación.

| Clase | Progresión | Subclase SRD |
|---|---|---|
| Guerrero | 1–20 | Campeón |
| Mago | 1–20 | Evocador |
| Brujo | 1–20 | Patrón Infernal |
| Druida | 1–20 | Círculo de la Tierra |
| Monje | 1–20 | Guerrero de la Mano Abierta |
| Paladín | 1–4 (142 pendiente de aceptación) | Juramento de Devoción |
| Bárbaro, Bardo, Clérigo, Explorador, Pícaro y Hechicero | Pendiente | Pendiente |

## Continuidad

- Pasos 129–137: continuación del Monje hasta nivel 20; paso 138, auditoría integral.
- Paso 139: Paladín nivel 1, con guardado de esquema 7.
- Paso 140: nivel 2, estilo de combate, Castigo del Paladín y selector compacto de conjuros.
- [Paso 141](implementation/PASO_141_PALADIN_NIVEL_3_DEVOCION.md): nivel 3, Canalizar divinidad, Sentido divino, Juramento de Devoción, Arma sagrada y conjuros del juramento. Mantiene el esquema 7; no hay migración.
- [Paso 142](implementation/PASO_142_PALADIN_NIVEL_4_DOTE.md): nivel 4, mejora de característica o dote, estilos adicionales distintos, cinco preparados ordinarios y 20 puntos de Imposición de manos. Conserva el esquema 7.
- Siguiente paso 143: nivel 5, Ataque adicional, Corcel fiel, competencia +3, conjuros de nivel 2 y tabla de espacios 4/2. Revisar la ficha y las opciones de la montura en el Bestiario y los compañeros antes de ampliar esos sistemas.
- Continuar Paladín hasta 20 y auditarlo antes de iniciar la siguiente clase. No se ha fijado qué clase seguirá.

## Prioridades sin cambios

Completar las doce clases del SRD; luego cuentas y aislamiento, infraestructura modular por usuario, validación modular privada autorizada. Mantener aplazado el combate táctico, multiclase y la bifurcación Homebrew/módulos privados hasta decisión explícita. Los catálogos transversales conservan sus limitaciones actuales. La herramienta apoya al jugador: efectos situacionales, turnos y objetivos se adjudican en mesa.

## Aceptación del paso 142

Se han transpilado sintácticamente los 15 archivos TypeScript/TSX nuevos o modificados sin errores. Los 14 casos nuevos pasan en un adaptador de aserciones Node con dependencias compartidas simuladas y funciones de referencia reproducidas. No equivale a Vitest ni a comprobación de tipos. Pendientes: `pnpm lint`, `pnpm test`, `pnpm build`, revisión visual y guardado/carga real. El paso 142 no está publicado; la CI del paso 141 no acredita el nuevo paquete.
