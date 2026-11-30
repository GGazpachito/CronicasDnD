# Paso 93 — Brujo Infernal nivel 20 (SRD 5.2.1)

Fecha: 29 de noviembre de 2026  
Proyecto: **CrónicasDnD**  
Estado: paquete local de actualización; pendiente de verificación de Axel antes del commit en `main`.

## 1. Objetivo

Completar la progresión de la tercera clase modelada, **Brujo / Patrón Infernal**, hasta el nivel máximo 20. El SRD 5.2.1 define en este nivel el rasgo **Maestro sobrenatural (Eldritch Master)**. Este rasgo modifica Astucia mágica (nivel 2): al utilizarla, se recuperan todas las ranuras de Magia de Pacto gastadas, en lugar de recuperar como máximo la mitad del total de ranuras redondeada hacia arriba.

La fuente reglamentaria es **D&D SRD 5.2.1** de Wizards of the Coast, clase Warlock, apartados "Level 2: Magical Cunning", "Level 20: Eldritch Master" y tabla de clase.

## 2. Reglas del nivel 20

| Elemento | Nivel 19 | Nivel 20 |
| --- | --- | --- |
| Competencia | +6 | +6 |
| Invocaciones | 10 | 10 |
| Trucos | 4 | 4 |
| Preparados ordinarios | 15 | 15 |
| Ranuras de Pacto | Cuatro de nivel 5 | Cuatro de nivel 5 |
| Arcanum místicos | Uno por nivel 6, 7, 8 y 9 | Se mantienen |
| Astucia mágica | Hasta dos ranuras gastadas | **Todas las ranuras gastadas**, hasta cuatro |
| Usos de Astucia mágica | Uno por descanso largo | Sigue siendo uno |
| Dote épica | Elegida en nivel 19 | Se conserva |
| Puntos de golpe | 19 dados de golpe d8 | 20 dados de golpe d8 |

Se admite una sustitución opcional en cada repertorio: **una invocación, un truco, un conjuro preparado ordinario y un Arcanum de igual nivel**. Las invocaciones deben mantener sus requisitos; los preparados siguen siendo del catálogo SRD del Brujo. No aparece una dote ni un uso de recurso nuevo.

## 3. Comportamiento implementado

- El motor `warlockMagicalCunning` consulta el nivel. Entre 2 y 19 conserva la regla anterior; desde 20 recupera todas las ranuras gastadas. **Solo restaura las gastadas**, sin tocar usos de Arcanum ni `magicalCunningUsed` antes de validar si la acción puede hacerse.
- El jugador decide cuándo ejecutar el rito desde la misma interfaz existente. Solo se habilita si queda alguna ranura gastada y Astucia mágica no se utilizó desde el último descanso largo.
- Al subir 19→20, `level20HitDieRoll` guarda el último d8 (5 de media o tirada manual). Se conserva el daño acumulado y todo recurso usado, incluida Astucia mágica.
- El campo `level20History` guarda las elecciones exactas del nivel 19. Al bajar 20→19, se retira Maestro sobrenatural, se limita otra vez Astucia mágica a dos ranuras y se restablecen las elecciones anteriores, sin deshacer consumos de recursos ya realizados.
- El `schemaVersion: 4` del guardado sigue siendo válido para personajes antiguos: se añaden campos opcionales admitidos solo desde el nivel 20.
- El rasgo se muestra en la pestaña **Rasgos**, en **Principal** y en la acción de Magia de Pacto. No se duplica el sistema de descansos ni se automatizan los conjuros.

## 4. Archivos del hito

- `packages/rules-engine/src/warlock.ts`: nivel 20, dado, validación histórica y Astucia mágica mejorada.
- `packages/rules-engine/src/warlock-level-up.ts`: avance y descenso reversibles 19↔20.
- `packages/rules-engine/src/warlock-traits.ts`: ficha de Maestro sobrenatural y actualización de Astucia mágica.
- `apps/web/src/components/WarlockLevelUpWizard.tsx`: tres etapas del asistente, selección de d8, sustituciones y confirmación.
- `apps/web/src/app/warlock/page.tsx`: desbloqueo de subida, indicadores y activación del rasgo.
- `packages/rules-engine/tests/warlock-level-20-93.test.ts`: pruebas de recursos, historial, elecciones y guardado.
- `README.md`, portada y documentación de arquitectura y roadmap: estado actualizado a nivel 20.

## 5. Comprobación manual de Axel

```bash
pnpm install --frozen-lockfile
pnpm lint
pnpm test
pnpm build
pnpm dev
```

1. Carga un Brujo / Patrón Infernal de nivel 19 con su dote épica y márcale cuatro ranuras de Pacto gastadas; sube a nivel 20.
2. Comprueba que **las cuatro ranuras siguen gastadas** al confirmar la subida y que Astucia mágica no se recupera si ya estaba utilizada.
3. Con Astucia mágica disponible, pulsa **Maestro sobrenatural** después de confirmar en la mesa el rito de un minuto. Deben recuperarse **las cuatro ranuras** y quedar el uso agotado.
4. Gasta otra ranura y comprueba que no puedes volver a usar Astucia mágica antes de un descanso largo. Después del descanso largo debe volver a estar disponible.
5. Confirma que los Arcanum siguen gastados si se gastaron antes y no se recuperan con Maestro sobrenatural.
6. Guarda y recarga el personaje. Desciende 20→19 y comprueba que se conservan el beneficio épico y los recursos compatibles, y que Astucia mágica vuelve a recuperar solo dos ranuras.
7. Verifica con un segundo personaje que se puede sustituir un conjuro, un truco, una invocación y un Arcanum, pero no dos de cada tipo.

## 6. Limitaciones y siguiente paso

- La activación del rito es voluntaria. La aplicación no decide cuándo transcurre un minuto en la partida ni obliga al jugador a consumir recursos sin su consentimiento.
- Las dotes épicas y otras dotes generales no implementadas del SRD siguen pendientes; la progresión 1–20 completa de la clase no significa que su catálogo de opciones esté auditado al cien por cien.
- **Paso 94 propuesto:** auditoría integral de Brujo 1–20: progresión cruzada, reglas del SRD, catálogos y límites explícitos, guardado/carga, edición, descenso y pruebas de interfaz. Tras cerrar la auditoría, elegir la siguiente clase SRD para modelar.
