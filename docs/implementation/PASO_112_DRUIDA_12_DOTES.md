# Paso 112 — Druida nivel 12: tercera mejora o dote

Fecha: 03/12/2026. Base: paso 111.

## Reglas y alcance

Fuente: SRD 5.2.1, pp. 41 y 43, 87–88 (CC BY 4.0; atribución general del repositorio en NOTICE.md). https://media.dndbeyond.com/compendium-images/srd/5.2/SRD_CC_v5.2.1.pdf

- Competencia +4; 4 trucos de clase (5 con Mago de la naturaleza); 16 preparados ordinarios; ranuras 4/3/3/3/2/1.
- 3 usos de Forma salvaje, 8 formas conocidas, VD máximo recomendado 1, con vuelo. No hay nueva capacidad del Círculo de la Tierra.
- Mejora general +2 o +1/+1, o dote alternativa del catálogo transversal. Los rasgos activos se resuelven durante la partida. No se amplía aquí el catálogo de especies ni el de dotes.

## Decisiones de implementación

- Reutilizar `applyFighterAbilityImprovement`, con contexto de clase, trasfondo y elecciones de niveles 4 y 8, para no duplicar el validador compartido. Mantener el tratamiento de requisitos y límites que ya usa el Druida.
- El motor acumula las puntuaciones, habilidades, herramientas y concesiones de magia. Las concesiones de nivel 12 usan `sourceInstance: 'nivel 12'`. Alerta suma competencia a iniciativa sin apilarla.
- Los modificadores derivados se recalculan a partir de las características finales, incluido el efecto retroactivo de Constitución en PG. Se conservan las heridas compatibles al modificar PG máximos.
- El asistente muestra la tercera mejora con el selector común y los seis valores de característica en la confirmación. Conserva los 16 preparados iniciales y permite revisar los repertorios; no genera un preparado extra.
- Mantener esquema 5, ampliando los campos de entrada permitidos: `level12Improvement`, `level12HitDieRoll`, `previousLevel11PreparedIds`, `previousLevel11CantripIds`, `previousLevel11KnownForms`. En niveles anteriores deben estar ausentes.
- Descenso 12→11 retira exclusivamente los datos propios del nivel 12 y restaura el repertorio anterior. Se conserva el vector de ranuras gastadas, los recursos de descanso, inventario, perfil y demás datos compatibles. Si el personaje cambió una forma conocida tras la subida y estaba transformado en ella, vuelve a su forma natural cuando esa forma deja de ser conocida al descender.

## Validación

Cinco casos nuevos en `packages/rules-engine/tests/druid-level-12-feats-112.test.ts`: mejoras acumuladas y PG; +1/+1 y Alerta; competencias y magia de varias dotes; requisitos y estructura; restauración de elecciones y transformación. Los cinco casos han pasado mediante un ejecutor aislado con dependencias simuladas (entre otras, inventario, catálogo de conjuros base y validación de origen); se ejecutaron las implementaciones reales de Druida, progresión, dotes y concesiones mágicas. Transpilación sin diagnósticos sintácticos de los cuatro archivos TS/TSX modificados o nuevos. No equivale a comprobación de tipos completa, Vitest real, lint ni build; el repositorio completo y sus dependencias no están disponibles en este entorno.

En local: `pnpm lint`, `pnpm test`, `pnpm build`, `pnpm dev`. Probar subida 11→12 con +2 Constitución y con dote, guardar y cargar, revisar las tres dotes en Rasgos, gastar ranuras y cargas, bajar al 11 y comprobar los recursos y las elecciones.

## Próximo paso

Nivel 13: competencia +5, 17 preparados y primera ranura de nivel 7. Ampliar el catálogo maestro únicamente con los conjuros SRD que falten. Recuperación natural mantiene su prohibición de recuperar ranuras de nivel 6 o superior y aumenta su presupuesto combinado a 7.
