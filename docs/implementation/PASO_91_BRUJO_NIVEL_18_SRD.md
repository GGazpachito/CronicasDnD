# Paso 91 — Brujo Infernal nivel 18 (SRD 5.2.1)

Fecha: 29 de noviembre de 2026  
Proyecto: **CrónicasDnD**  
Estado: paquete de actualización local; pendiente de aceptación manual por Axel antes de realizar el commit en `main`.

## 1. Objetivo

Ampliar la progresión del Brujo Infernal de nivel 17 a 18 dentro del SRD 5.2.1, manteniendo la hoja de personaje, el flujo compartido de creación/edición, el asistente de tres etapas y el estado manual de los recursos. No incorporar contenido de otros libros ni automatización de decisiones de combate.

**Referencia de reglas:** [SRD 5.2.1 oficial (inglés)](https://media.dndbeyond.com/compendium-images/srd/5.2/SRD_CC_v5.2.1.pdf), tabla *Warlock Features* y reglas de sustitución de invocaciones, trucos, preparados y Arcanum místico.

| Regla | Nivel 17 | Nivel 18 |
| --- | ---: | ---: |
| Bonificación por competencia | +6 | +6 |
| Invocaciones sobrenaturales | 9 | **10** |
| Trucos | 4 | 4 |
| Conjuros preparados ordinarios | 14 | 14 |
| Ranuras de Magia de Pacto | 4 | 4 |
| Nivel de ranura | 5 | 5 |
| Arcanum místicos | 6, 7, 8 y 9 | 6, 7, 8 y 9 |
| Dado de golpe añadido | — | **1d8 + Constitución** (mínimo 1) |

La décima invocación puede ser cualquiera disponible en el catálogo SRD para el nivel actual, respetando prerrequisitos y evitando duplicaciones. Se permite sustituir como máximo **una invocación anterior**, un truco, un preparado y un Arcanum místico de los cuatro existentes. El cambio de nivel **no recupera automáticamente** ranuras, Arcanum, otros recursos ni daño.

## 2. Cambios técnicos

- `packages/rules-engine/src/warlock.ts`: extiende el contrato de nivel a 18; incorpora `level18HitDieRoll` y `level18History`, validación de la décima invocación, histórico completo y PG recalculados. Se conserva `schemaVersion: 4` y la compatibilidad de datos previos.
- `packages/rules-engine/src/warlock-level-up.ts`: añade `advanceWarlockToLevelEighteen`; valida sustituciones y dependencias; preserva usos, daño y estado de sesión; agrega reversión 18→17 por `previewWarlockLevelDown` con el mismo diálogo y resumen común.
- `apps/web/src/components/WarlockLevelUpWizard.tsx`: habilita el mismo asistente `LevelUpDialogFrame` con selector d8, una nueva invocación, repertorios elegibles, cuatro Arcanum y vista previa.
- `apps/web/src/app/warlock/page.tsx`: botón Subir de nivel hasta 18, indicación del desbloqueo y final de tramo.
- `apps/web/src/app/create/page.tsx`, `README.md` y arquitecturas: actualizan el nivel máximo comunicado.
- `packages/rules-engine/tests/warlock-level-18-91.test.ts`: batería de regresión del nuevo nivel.

La arquitectura continúa separando **cálculo de reglas** (`rules-engine`), **interfaz** (Next.js) y **estado persistente**. No hay cambios en Prisma ni migración de base de datos. Los guardados de Brujo 17 o inferior siguen siendo válidos.

## 3. Verificación

Comandos de aceptación desde la raíz:

```powershell
pnpm lint
pnpm test
pnpm build
```

Comprobaciones manuales recomendadas:

1. Crear o cargar un Brujo Infernal 17 con nueve invocaciones y algunos recursos gastados.
2. Pulsar **Subir de nivel**, seleccionar el dado d8 y comprobar diez invocaciones, 14 preparados, cuatro trucos y Arcanum 6–9.
3. Sustituir opcionalmente una invocación previa, un truco, un conjuro preparado y un solo Arcanum; comprobar validación de combinaciones prohibidas.
4. Confirmar la subida: revisar PG, tiradas, competencia +6, cuatro ranuras de Pacto y cuatro rayos de Descarga sobrenatural.
5. Verificar que las ranuras gastadas, los Arcanum usados y el daño previo se conservan.
6. Guardar en PostgreSQL, cargar de nuevo y comprobar que persiste la décima invocación y el historial.
7. Bajar 18→17: recuperar las nueve invocaciones y decisiones anteriores, sin perder equipo, compañeros ni usos compatibles.
8. Confirmar que Guerrero, Mago y los niveles 1–17 del Brujo siguen funcionando y que la interfaz conserva sus tres etapas.

**Resultado de la prueba definitiva en el ordenador del autor:** pendiente de confirmación antes del commit.

## 4. Aporte para la memoria del TFG

- Progresión por incremento pequeño, controlada por contratos verificables.
- Separación entre opciones de catálogo, cálculo de rasgos y recursos voluntarios.
- Historial reversible de decisiones sin transformaciones destructivas.
- Reutilización de la interfaz de clases como mecanismo de consistencia y mantenibilidad.
- Evidencia de tests de regresión, lint, build y pruebas manuales del jugador.

## 5. Siguiente actualización propuesta

**Paso 92: Brujo Infernal nivel 19**, con el beneficio épico previsto por el SRD y quince preparados ordinarios, sin añadir reglas no autorizadas ni modificar la estructura común. El diseño exacto se contrastará con el catálogo SRD antes de implementarlo.
