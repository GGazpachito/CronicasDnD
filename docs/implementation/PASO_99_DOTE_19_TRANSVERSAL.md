# Paso 99 — Elección de dote de nivel 19 para todas las clases implementadas

**Fecha:** 30 de noviembre de 2026  
**Base de instalación:** aplicar sobre el paquete del paso 98; contiene solo archivos modificados o nuevos.  
**Estado:** preparado para la verificación local del usuario. No se realiza commit remoto.

## Decisión funcional

En el nivel 19, **Guerrero, Mago y Brujo** pueden elegir **un beneficio épico** o, en su lugar, **otra dote del catálogo SRD implementado** que cumpla sus prerrequisitos. El selector compartido también permite la mejora habitual de puntuaciones. Ambas alternativas son excluyentes, y esta elección se aplica de forma transversal a futuras clases.

Se mantienen las decisiones de los jugadores para los efectos voluntarios de la dote. El motor calcula las mejoras de características, competencias y otros efectos pasivos disponibles. Los requisitos que protege el motor se explican con mensajes; la flexibilización de restricciones de mesa se abordará de manera gradual y separada.

## Implementación

- `level19-feats.ts` define la entrada y resolución común para las tres clases; `epicBoon` conserva su formato anterior para no invalidar guardados existentes.
- La progresión de Guerrero, Mago y Brujo acepta `level19Feat` como elección exclusiva del beneficio épico; se integra en el historial de dotes, efectos derivados y conjuros concedidos por dote.
- Los tres asistentes de subida de nivel incluyen selector «Beneficio épico» / «Otra dote o mejora de característica», reutilizando `FeatChoicePicker`.
- Las hojas de rasgos muestran la dote elegida, y los guardados validan y restauran el nuevo campo.
- El descenso 19→18 elimina la elección y recalcula sus efectos sin afectar a decisiones anteriores.

## Exclusiones expresas

- **No se amplía ahora el Humano ni ninguna especie.** El catálogo de especies y subespecies, con elecciones comunes a todas las clases, se diseñará más adelante.
- No se añaden nuevas dotes a un catálogo que todavía no está completo; la elección se limita a las dotes actualmente modeladas y compatibles con la clase y los requisitos.
- No se modifica la optimización de rendimiento entregada en el paso 98.

## Validación

- `pnpm lint`
- `pnpm test`
- `pnpm build`

Pruebas de regresión para las tres clases: dote no épica en nivel 19, cambios calculados, incompatibilidad con la elección simultánea de beneficio épico, guardar/cargar y descender al nivel 18. Comprobar manualmente los tres asistentes y el comportamiento al cambiar de pestaña en personajes de nivel alto.

## Paso siguiente propuesto

Auditar las restricciones restantes de progresión que podrían convertirse en avisos orientativos sin comprometer integridad. Después continuar con el modelado de las clases SRD pendientes. La ampliación de especies y subespecies debe plantearse como catálogo compartido, no como mejora exclusiva del Humano.
