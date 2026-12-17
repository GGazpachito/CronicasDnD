# Paso 168 · Pícaro niveles 17–19

Base: paso 167, `abd4456cedade046df8ca50cb7f086eeac9fc297`; CI anterior 50026079877 exitosa. Entrega incremental, sin modificaciones remotas.

## Reglas y alcance

Fuente: SRD 5.2.1, pp. 62–64 y 88, https://media.dndbeyond.com/compendium-images/srd/5.2/SRD_CC_v5.2.1.pdf. Atribución y licencia CC BY 4.0 según el README y el SRD.

| Nivel | Competencia | Furtivo | Rasgo |
|---|---:|---:|---|
| 17 | +6 | 9d6 | Reflejos de ladrón |
| 18 | +6 | 9d6 | Escurridizo |
| 19 | +6 | 10d6 | Beneficio épico u otra dote válida |

- Reflejos: dos turnos en primera ronda, iniciativa normal y la misma iniciativa menos 10. Se muestra el resultado derivado en el módulo compartido con un prop opcional. No hay segunda tirada, contador de rondas ni automatización de turnos.
- Escurridizo: los ataques enemigos no pueden tener ventaja salvo Incapacitado; aviso pasivo, resolución en mesa.
- Beneficio épico: selección exclusiva frente a dote alternativa. Reutiliza catálogo, validación de puntuaciones y requisitos, con Espíritu nocturno por defecto. Recuperación de conjuros no disponible por carecer de Lanzamiento de conjuros.
- Espíritu nocturno: interruptor de penumbra/oscuridad, resistencias salvo psíquico/radiante; invisibilidad manual. Destino: 2d4, se restaura con iniciativa o descanso corto/largo. Pericia en combate: marca manual y recuperación al comenzar el turno. Visión verdadera: 60 pies. Viaje dimensional: resolución manual. Ofensiva irresistible: daño fijo opcional tras 20 natural vinculado a la identidad del ataque (arma, característica, tipo, Tajo y Ligera), no se duplica en crítico; resistencias del enemigo en mesa.
- Golpe astuto mantiene las opciones sin bloqueos situacionales. Con 9d6 se pueden combinar Inconsciencia y Ceguera, sacrificando todos los dados.

## Arquitectura y persistencia

Esquema 9; los nuevos campos opcionales se validan por nivel y beneficio. No se introducen migraciones ni dependencias. El descenso conserva daño sufrido, equipo, pericias y estados compatibles; al bajar de 19 se elimina la elección y los estados épicos. Los componentes compartidos reciben una propiedad opcional para la segunda iniciativa; sin ella las otras clases conservan su comportamiento. Se reutilizan estilos del panel épico del Bárbaro con funciones del Pícaro.

## Pruebas y aceptación

13 pruebas nuevas y 103 anteriores del Pícaro (116 en total); regresión completa 1897 casos, sin fallos, con el ejecutor compatible con aserciones de Vitest y módulos internos reales. Comprobación estricta del motor mediante `tsc --strict --noEmit --target es2022 --moduleResolution bundler --module esnext --skipLibCheck packages/rules-engine/src/*.ts`. No equivale a Vitest original ni a compilación integral de Next.js. No se dispone de dependencias externas instaladas ni de pnpm en este entorno. Pendientes: `pnpm lint`, `pnpm test`, `pnpm build`, `pnpm dev`, navegador y PostgreSQL real.

Validación manual: ascender 16→19; comparar iniciativa e iniciativa−10; verificar Escurridizo; seleccionar cada beneficio, incluida dote alternativa; confirmar resistencia de Espíritu nocturno con penumbra/oscuridad y su retirada; Destino tras descanso e iniciativa; daño fijo de Ofensiva irresistible en ataque real con 20 natural; guardar/cargar y descender 19→16; verificar iniciativa compartida de otras clases.

Siguiente: nivel 20, Golpe de suerte (una vez por descanso corto o largo); auditoría integral posterior.
