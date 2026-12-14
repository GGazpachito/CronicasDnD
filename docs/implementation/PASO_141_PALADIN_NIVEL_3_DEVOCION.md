# Paso 141 · Paladín nivel 3 y Juramento de Devoción

Base: `e91567367f428d65c91c5f56b27d0be1e18d8eb9` (paso 140). Entrega incremental de archivos completos, sin instalador. Estado: propuesta de implementación pendiente de aceptación local.

## Referencia y alcance

SRD 5.2.1, pp. 54–56, [documento oficial](https://media.dndbeyond.com/compendium-images/srd/5.2/SRD_CC_v5.2.1.pdf), CC BY 4.0; atribución general en NOTICE.md. Se reutilizan las fichas de conjuros existentes; no se añade contenido externo al SRD ni se habilita el nivel 4.

| Nivel | Competencia | Imposición de manos | Preparados ordinarios | Espacios nivel 1 | Canalizar divinidad |
|---|---:|---:|---:|---:|---:|
| 2 | +2 | 10 | 3 | 2 | 0 |
| 3 | +2 | 15 | 4 | 3 | 2 |

- Sentido divino: acción adicional, un uso de la reserva compartida; 60 pies, hasta 10 minutos o hasta quedar Incapacitado. La detección real se resuelve en mesa.
- Arma sagrada: al tomar la acción Atacar, un uso aplicado a un arma cuerpo a cuerpo que se sostiene; durante hasta 10 minutos, suma CAR al ataque (mínimo +1), sin aumento del daño. Permite elegir daño normal o radiante. Luz brillante 20 pies y tenue otros 20. Finaliza al repetir el rasgo, dejar de portar el arma o decidir terminarlo. Sin temporizador ni adjudicación automática de acciones.
- Descansos: corto recupera un uso gastado de Canalizar divinidad; largo recupera todos, además de los recursos ya existentes. Castigo divino sigue teniendo su uso gratuito independiente por descanso largo.
- Protección contra el bien y el mal y Escudo de fe siempre preparados por el juramento, además de Castigo divino. No ocupan los cuatro preparados ordinarios; los conjuros del juramento no conceden lanzamientos gratuitos.
- Guerrero bendecido puede conservar sus trucos o sustituir uno al subir. Se preserva la selección anterior para el descenso.

## Decisiones técnicas

Motor puro de nivel 3 en `paladin-level-three.ts`; selección histórica separada del estado de partida. La reserva se valida en esquema 7, requerida únicamente desde nivel 3; los guardados antiguos no requieren migración. El ascenso añade un dado de golpe d10 (o promedio 6), cinco puntos de curación, un espacio de conjuro y dos usos de Canalizar divinidad, preservando los gastos previos, daño y PG temporales. Descender retira los recursos y elecciones exclusivas y restaura la preparación y los trucos históricos. En el descenso se conserva el gasto en la medida que permite el nuevo máximo (sin valores negativos).

El asistente de nivel 3 reutiliza el marco, dado de golpe y selector compacto. Cabecera y galería identifican Juramento de Devoción. La reserva compartida figura en Recursos, mientras Arma sagrada se declara en Ataques y proyecta solo el arma elegida. El adaptador opcional de BasicWeaponAttacks cambia el tipo de daño de la tirada sin alterar sus dados ni los modificadores de daño; se mantienen los castigos y otros efectos existentes. Las armas normales se agrupan por tipo conforme al inventario actual; las armas mágicas se distinguen por instancia. Si se porta pero no se equipa un arma activa, no se proyecta el bonificador hasta volver a equiparla. La duración y finalización las controla el jugador; el efecto activo se pierde al descansar, cambiar nivel o cargar ficha. El uso gastado sí se guarda. Sin cambio de Prisma ni rutas API.

La preparación ordinaria mantiene la flexibilidad del proyecto: muestra advertencias por cantidad, pero bloquea duplicados y conjuros automáticos. No se imponen los tenets del juramento como sanciones ni se automatizan turnos, objetivos o iluminación.

## Archivos

- Motor: `paladin.ts`, `paladin-progression.ts`, `paladin-level-three.ts` (nuevo), `character-card.ts`.
- Web: `app/create/page.tsx`, `app/paladin/page.tsx`, `BasicWeaponAttacks.tsx`, `PaladinAttackPanel.tsx`, `PaladinChannelResources.tsx` (nuevo), `PaladinLevelThreeWizard.tsx` (nuevo), `PaladinOriginEditor.tsx`, `PaladinSpellLibrary.tsx`.
- Pruebas: `paladin-level-1-139.test.ts`, `paladin-level-2-140.test.ts` (actualización de expectativas de nivel máximo), `paladin-level-3-141.test.ts` (13 nuevos casos).
- Documentos: README, complemento de seguimiento del roadmap y este registro.

## Verificación realizada

- Recuperación de archivos por el conector GitHub, con contraste de hashes Git de las principales bases largas. La descarga íntegra falló por conectividad del entorno; no se dispone del proyecto instalado.
- TypeScript: transpilación sintáctica de los 15 archivos TS/TSX entregados, sin errores sintácticos. No equivale al análisis completo de tipos.
- Las 13 pruebas nuevas pasaron ejecutando el motor modificado y las funciones de nivel 2 utilizadas, con dependencias compartidas simuladas y un adaptador de aserciones Node. No se ejecutó Vitest real ni la suite histórica completa. Pendiente `pnpm lint`, `pnpm test`, `pnpm build`, navegador y PostgreSQL.

## Aceptación local

1. Crear Paladín 1; subir a 2 y 3; comprobar cabecera, galería, rasgos, cuatro preparados ordinarios y tres siempre preparados; 15 puntos de curación, tres espacios y dos usos de Canalizar divinidad.
2. Gastar Sentido divino y activar Arma sagrada sobre espada larga. Debe quedar 0/2. Verificar bonificación CAR al ataque (mínimo +1) y ausencia de aumento del daño; alternar tipo normal/radiante, comprobar otra arma y golpe sin armas no afectados. Finalizar efecto sin consumir otro uso.
3. Descanso corto: recuperar un uso, sin recuperar espacios ni Castigo divino gratuito. Largo: recuperar todos. Confirmar que no hay usos extra al repetir activación sin reserva.
4. Subir con gastos previos y después bajar a 2; verificar recursos y repertorio histórico, incluyendo Guerrero bendecido; verificar 0 PG y PG temporales. Guardar y recuperar niveles 1–3. Confirmar que el efecto activo se reinicia al cargar pero el gasto permanece.
5. Revisar otras clases, escritorio y móvil. Ejecutar `pnpm lint`, `pnpm test`, `pnpm build`. Solo tras aceptación subir la entrega.

Siguiente: nivel 4 del Paladín, mejora de característica o dote. El paso 141 no implementa esa elección.
