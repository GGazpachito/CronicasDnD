# Paso 158 — Bárbaro niveles 15 a 17

Base: `ae2ce7bfc4a5089c0ca2d3341917142bff4c4023`, paso 157 con corrección de lint. CI previa 49882203871 completada con éxito.

## Referencia y alcance

SRD 5.2.1, tabla de Bárbaro y rasgos de niveles 15 y 17 (pp. 28 y 30), contrastados en la transcripción del SRD https://srd-reference-production.up.railway.app/es/docs/srd-5-2-1/classes/barbaro . Referencia oficial: https://media.dndbeyond.com/compendium-images/srd/5.2/SRD_CC_v5.2.1.pdf .

| Nivel | Competencia | Usos de Furia | Daño Furia | Maestrías | Mejora o dote | Golpe brutal |
|---|---:|---:|---:|---:|---:|---|
| 15 | +5 | 5 | +3 | 4 | 3 | 1d10, un efecto |
| 16 | +5 | 5 | +4 | 4 | 4 | 1d10, un efecto |
| 17 | +6 | 6 | +4 | 4 | 4 | 2d10, hasta dos efectos distintos |

## Arquitectura

- `barbarian.ts`: cuarta mejora integrada en la cadena de validación de dotes, `persistentRageUsed` opcional y validado a partir del 15, recuperación explícita, recuperación del uso del rasgo en descanso largo, daño y selección de Golpe brutal dependientes del nivel. Se mantienen los nombres de funciones ordinarias sin prefijo `use` para no activar rules-of-hooks.
- `barbarian-level-two-three.ts`: ascenso individual, preservación de daño, recursos y elecciones; descenso 17→16 retira el escalado de Golpe brutal, competencia y sexto uso; 16→15 retira cuarta elección y escalado de Furia; 15→14 elimina el estado de Furia persistente.
- Interfaz: interruptor compacto de recuperación opcional junto a iniciativa, consume la disponibilidad solo al recuperar usos realmente gastados; se desmarca tras la tirada. En Recursos se actualiza la duración y la condición de finalización. No se añade estado general de incapacidad ni se automatizan turnos. El segundo efecto de Golpe brutal se elige con un desplegable que excluye el primero; el daño adicional se tira una sola vez (2d10 o 4d10 en crítico). Se conserva Represalia como rasgo manual.
- Guardado: esquema 8, sin migración ni dependencias nuevas. Los guardados anteriores no necesitan los campos nuevos. El interruptor de recuperación y las elecciones tácticas pendientes son de sesión; el uso gastado de Furia persistente sí persiste. El motor recibe la recuperación a través del callback de iniciativa de la hoja; no simula un combate global.

## Comprobaciones

Tipado estricto de todas las fuentes del motor, 14 pruebas nuevas y 1721 de regresión (1735 casos sin fallos) con ejecutor compatible con aserciones de Vitest y sin mocks de dependencias internas. No equivale al Vitest original. Validación sintáctica de los archivos TypeScript/TSX modificados. Los 16 archivos de base modificados coinciden por hash con el árbol publicado. No hay dependencias web instaladas; no se ha ejecutado ESLint original, build Next.js, navegador ni persistencia real.

Comprobación local: `pnpm lint`, `pnpm test`, `pnpm build`, `pnpm dev`. Subir 14→17, comprobar recuperación de Furia al tirar iniciativa con y sin opción marcada, gasto y descanso corto/largo, cuarta mejora, Frenesí 4d6, seis usos, dos efectos diferentes y críticos, guardar/cargar y descender 17→14. Verificar que las clases anteriores permanecen funcionales.

Siguiente: paso 159, niveles 18–20 (Poder indomable, beneficio épico o dote y Campeón primigenio). No se ha modificado GitHub.
