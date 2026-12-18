# Paso 182 · Clérigo niveles 2–3

Paso 181 aceptado. Reglas de referencia: [SRD 5.2.1](https://media.dndbeyond.com/compendium-images/srd/5.2/SRD_CC_v5.2.1.pdf), CC BY 4.0, resúmenes propios.

## Novedades

- Orden divina: se sustituyen las casillas sobredimensionadas por un desplegable nativo con la misma clase de estilo que los selectores de origen, conservando ambas opciones y su descripción.
- Nivel 2: Canalizar divinidad (dos usos, recuperar uno en descanso corto y todos en largo). Chispa divina: 1d8 + SAB, curación de otra criatura o daño radiante/necrótico con salvación de Constitución para mitad. Expulsar muertos vivientes: salvación SAB; se muestran la CD y los efectos del rasgo.
- Nivel 3: Dominio de la Vida, Discípulo de la Vida (2 + nivel del espacio en curaciones elegibles) y Preservar vida (15 PG repartidos entre criaturas maltrechas, sin superar la mitad del máximo individual). Bendición, Curar heridas, Ayuda y Restablecimiento menor siempre preparados, sin ocupar plazas ordinarias.
- Progresión: cinco y seis preparados ordinarios en niveles 2 y 3; espacios 3/0 y 4/2; 17 nuevos conjuros de nivel 2 disponibles. Calmar emociones y Arma espiritual incorporados al catálogo común; restantes reutilizados. Selección de espacio para tiradas que escalan y curación de Discípulo de la Vida.
- Subidas de nivel con el asistente de tres pasos, tarjetas de novedades, dado de golpe d8 y gestión de preparados. Bajada de un nivel con restauración de elecciones anteriores, corrección de recursos y mantenimiento de daño y usos gastados compatibles.
- Guardado de esquema 11 compatible con personajes del paso 181, sin migración.

## Decisiones y límites

El selector del nivel de espacio determina la tirada, no consume automáticamente espacios. El usuario gestiona el contador de espacios y los usos gratuitos; si un conjuro coincide con una fuente gratuita, la elección de espacio 0 usa esa fuente sin Discípulo de la Vida. No se añade selector de múltiples fuentes gratuitas por lanzamiento. La duración, salvaciones de objetivos, condiciones y distribución a otros personajes siguen adjudicándose en mesa. Preservar vida puede aplicar únicamente la parte propia de curación de forma automática. Límites de preparados y trucos ordinarios mantienen avisos flexibles de mesa; no conceden recursos adicionales.

## Prueba local propuesta

1. Abrir la creación de Clérigo, alternar entre Protector y Taumaturgo, verificar altura, descripción, competencias y trucos. Abrir un personaje de nivel 1 guardado antes de esta actualización.
2. Subir a nivel 2 y comprobar las tarjetas, los PG, 5 preparados, 3 espacios y dos usos de Canalizar divinidad. Usar Chispa divina y Expulsar muertos vivientes, corregir usos y comprobar descanso corto/largo.
3. Subir a nivel 3. Verificar los cuatro conjuros de dominio separados, seis preparados ordinarios y espacios 4/2. Tirar Curar heridas y Palabra de curación con ambos niveles de espacio; Oración de curación con nivel 2. Probar Preservar vida con diferentes PG actuales.
4. Guardar y abrir, cambiar preparados mediante descanso largo y descender 3→2→1 verificando la retirada del dominio, espacios de nivel 2, Canalizar divinidad y restauración de elecciones de nivel.
5. Ejecutar `pnpm lint`, `pnpm test`, `pnpm build` y `node scripts/audit-cleric-render.cjs`.

## Comprobaciones realizadas

25 pruebas nuevas; 188 archivos y 2.162 pruebas aprobadas en Vitest original (suites rápida y normal). ESLint, TypeScript, build y render estático React del editor, recursos, biblioteca y asistente correctos. Rutas /create, /cleric?new=1, /cleric, /load, /spells, /ranger, /paladin, /druid y /wizard: HTTP 200. Pendiente prueba visual/interactiva en un navegador real (binario Chromium ausente), persistencia PostgreSQL y CI remota. No se publica ni modifica GitHub desde este entorno.

Siguiente propuesta: niveles 4–6.
