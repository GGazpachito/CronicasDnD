# Paso 92 — Brujo Infernal nivel 19 (SRD 5.2.1)

Fecha: 29 de noviembre de 2026  
Proyecto: **CrónicasDnD**  
Estado: actualización local preparada; pendiente de verificación de Axel y de su commit en `main`.

## 1. Objetivo y fundamento

Completar el nivel 19 del Brujo / Patrón Infernal, manteniendo las decisiones de alcance del proyecto: hoja de apoyo, valores pasivos calculados, consumos marcados manualmente y sin sistema automático de combate. Referencia reglamentaria: **D&D SRD 5.2.1**, clase Brujo, tabla de progresión y rasgo de nivel 19 «Epic Boon».

El SRD indica que el Brujo de nivel 19 obtiene:

- Bonificador de competencia **+6**.
- **10** invocaciones sobrenaturales y **4** trucos.
- **15** conjuros ordinarios preparados (antes 14), más los del Patrón Infernal siempre preparados, Contactar con otro plano y los Arcanum independientes.
- **4** ranuras de Pacto de nivel **5** y Arcanum místicos de niveles 6, 7, 8 y 9, todos con sus consumos anteriores.
- Una dote de beneficio épico u otra dote para la que cumpla los requisitos.
- Un nuevo dado de golpe **d8** (5 de media o tirada manual).

## 2. Alcance de esta entrega

1. **Dote épica:** opciones del SRD ya representables sin automatizar decisiones activas: **Pericia en combate** (+1 a característica; el jugador declara la conversión de fallo en impacto) y **Visión verdadera** (+1 a característica y sentido pasivo a 60 pies). El límite de la característica otorgada por estas dotes es 30. Las otras dotes épicas y las dotes alternativas permitidas reglamentariamente quedan **pendientes de ampliar el catálogo**; no se inventan efectos ni se importan opciones de libros ajenos al SRD.
2. **Conjuros preparados:** 15 del catálogo del Brujo de niveles 1–5. El jugador añade uno y puede cambiar un preparado anterior (de los 14 debe conservar al menos 13). Los 8 conjuros gratuitos del Patrón Infernal y Contactar con otro plano no ocupan una plaza.
3. **Otras sustituciones:** mantiene 10 invocaciones y 4 trucos (como máximo una sustitución en cada repertorio), y permite cambiar uno de los cuatro Arcanum por otro de su mismo nivel.
4. **Puntos de golpe y características:** el dado de nivel 19 se guarda como `level19HitDieRoll`; `epicBoon` aumenta +1 la característica elegida. Si aumenta el modificador de Constitución, se recalculan **los 19 niveles** de PG, sin borrar el daño acumulado.
5. **Persistencia y reversibilidad:** `level19History` conserva el nivel 18; el descenso **19→18** retira la dote y el último preparado, y recupera las elecciones originales. Los recursos y las ranuras gastadas permanecen gastados. Se mantiene `schemaVersion: 4` para compatibilidad con guardados anteriores.
6. **Interfaz:** usa `LevelUpDialogFrame` de tres etapas, `LevelUpHitPointsPicker`, la misma búsqueda de conjuros y `WizardSpellDetails`; el beneficio épico aparece en **Rasgos → Dotes y origen**. Visión verdadera aparece asimismo en la sección de movimiento de la ficha.

## 3. Archivos destacados

- `packages/rules-engine/src/warlock.ts`: nivel 19, cálculo de estadísticas y PG, validación de campos y de historial.
- `packages/rules-engine/src/warlock-epic-boons.ts`: catálogo acotado y reutilización de validación de dotes épicas.
- `packages/rules-engine/src/warlock-level-up.ts`: subida 18→19, validación de sustituciones y bajada reversible 19→18.
- `packages/rules-engine/src/warlock-traits.ts`: rasgo visible en la hoja compartida.
- `apps/web/src/components/WarlockLevelUpWizard.tsx`: elecciones de nivel 19.
- `apps/web/src/app/warlock/page.tsx`: acceso a la subida hasta nivel 19 y resumen en ficha.
- `packages/rules-engine/tests/warlock-level-19-92.test.ts`: comprobación automatizada del hito.

## 4. Verificación local propuesta

En el proyecto extraído sobre la versión 91:

```bash
pnpm install --frozen-lockfile
pnpm lint
pnpm test
pnpm build
pnpm dev
```

Escenario manual:

1. Cargar un Brujo Infernal de nivel 18 guardado; confirmar diez invocaciones, catorce preparados y estado actual de las ranuras.
2. Subir a nivel 19, elegir **Visión verdadera** y aumentar **Carisma**. Añadir el decimoquinto preparado y confirmar.
3. Revisar +1 en Carisma, los nuevos modificadores si el cambio cruza un valor par, visión verdadera de 60 pies, dote en Rasgos y guardado/recarga.
4. Probar la alternativa **Pericia en combate** en otro personaje o tras deshacer la subida. Su activación en combate sigue bajo control manual del jugador.
5. Comprobar que una sustitución simultánea de dos Arcanum, un repertorio inválido o una dote no implementada bloquean la confirmación.
6. Gastar un Arcanum y una ranura antes de subir, bajar 19→18 y comprobar que el historial se restaura sin recuperar esos gastos.

## 5. Decisiones y deuda técnica

- Para no alterar otras clases, el Brujo reutiliza la validación de dotes ya implementadas del Mago, pero expone solo las dos opciones con proyección útil en su hoja monoclase. **No representa todavía todo el catálogo de dotes del SRD**, incluidas opciones alternativas legales para nivel 19; es trabajo separado de la auditoría del catálogo de dotes.
- Pericia en combate no hace que un fallo se convierta automáticamente en impacto; la mesa gestiona turno y activación. El proyecto automatiza únicamente sus valores pasivos.
- El historial restaura elecciones, no rehace gastos de recursos ni anula acciones ya ocurridas durante la partida.

## 6. Próximo hito

**Paso 93:** Brujo nivel 20 y rasgo **Maestro sobrenatural** (Eldritch Master), seguido por **Paso 94:** auditoría completa de Brujo 1–20, incluyendo límites actuales del catálogo y guardados entre niveles.
