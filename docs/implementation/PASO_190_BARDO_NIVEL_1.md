# Paso 190 · Bardo nivel 1

**Fecha:** 18/12/2026. **Base:** copia local reconstruida a partir de los paquetes y paso 189 aceptado (referencia local `efe16c7`, sin contraste remoto). Entrega incremental sin nuevas dependencias ni migración de base de datos. Nuevo esquema de ficha 12, coexistente con los esquemas previos.

## Reglas y alcance

Referencia: [SRD 5.2.1 oficial](https://media.dndbeyond.com/compendium-images/srd/5.2/SRD_CC_v5.2.1.pdf), sección Bard y listas de conjuros, armas, herramientas y equipamiento. Descripciones resumidas en español. Licencia CC BY 4.0 según las atribuciones del proyecto.

| Rasgo | Nivel 1 |
|---|---|
| Característica de lanzamiento | CAR; ataque PB + CAR, CD 8 + PB + CAR |
| Competencia | +2 |
| PG | 8 + CON (mínimo 1) |
| Dados de golpe | 1d8; gestión en mesa |
| Salvaciones competentes | DES y CAR |
| Habilidades | Tres a elegir de todas las habilidades |
| Herramientas | Tres instrumentos musicales distintos |
| Armas / armaduras | Sencillas / ligeras |
| Equipo A | Cuero, 2 dagas, instrumento elegido, equipo de artista y 19 po |
| Equipo B | 90 po |
| Conjuros disponibles en catálogo de clase | 10 trucos / 23 conjuros de nivel 1 |
| Elecciones / espacios | 2 trucos, 4 preparados, 2 espacios de nivel 1 |
| Inspiración bárdica | d6; CAR mod. (mínimo 1) usos por descanso largo |

## Arquitectura

- Ruta `/bard`, creación, edición, carga y guardado explícito. Reutiliza el diálogo compartido, pestañas, características, habilidades, salvaciones, equipo, defensas, PG, salvaciones de muerte, inspiración heroica, agotamiento, compañeros y perfil.
- `bard.ts` valida elecciones, calcula hoja y gestiona estado, descansos y ajustes; `bard-inventory.ts` resuelve el equipo con procedencia compartida; `bard-spells.ts` incorpora la lista de clase y las dos fichas que faltaban en el maestro (Burla cruel y Susurros disonantes). No se duplican fichas existentes.
- El repertorio ordinario cambia al subir de nivel según el SRD; las casillas permiten corrección manual, igual que otras clases. Descanso largo no abre selector de conjuros. Las elecciones de magia de origen no se cuentan dos veces y sus bonificadores se muestran por fuente; para una tirada ordinaria prevalece Carisma si el Bardo también conoce el conjuro, con opción gratuita cuando corresponde.
- Inspiración bárdica con diamantes manuales. Se gasta al concederla y se puede tirar el d6 posteriormente, sin otro gasto. Se mantiene separada de Inspiración heroica y de los espacios de conjuro. El receptor puede utilizarla después de fallar una prueba de d20 en la siguiente hora.
- Golpe verdadero conocido de clase (CAR) o de origen (característica de su concesión) puede activarse en Ataques para un arma competente, sin daño de arma adicional por nivel 1. No se aplica a un ataque desarmado ni adicional de Ligera. El tipo radiante es opcional; se desactiva al resolver daño o manualmente tras un fallo. La proyección común conserva bonificaciones externas. Las armaduras medias o pesadas sin entrenamiento impiden lanzamiento y afectan a pruebas, salvaciones y ataques de FUE/DES; un escudo sin entrenamiento no aporta CA.
- Recuperación de PG, espacios e Inspiración bárdica en descanso largo; Agotamiento compartido baja un punto. Descanso corto no restaura estos recursos a nivel 1. Tiradas con tarjetas comunes; no se consume espacio o uso automáticamente al tirar.

## Límites deliberados

Se mantienen las especies, trasfondos y dotes de origen compartidos ya habilitados en el proyecto; no se amplían en este paso. Las elecciones mágicas ordinarias tienen límites orientativos para correcciones, con avisos si difieren del número esperado. Duplicados de competencias de origen no suman dos veces y se advierten. La selección de receptor, posiciones, duración, condiciones de lanzamiento, concentración y resolución de mesa no se automatizan. No hay progreso de nivel 2 todavía: la siguiente entrega propone Pericia y Aprendiz de todo, y a nivel 3 el Colegio del Saber. El uso del truco Golpe verdadero en las demás clases y su escalado a niveles posteriores no se implementan aquí.

## Verificación

- Vitest real: 196 archivos, 2.361 pruebas superadas (23 casos nuevos del Bardo; 2.338 casos previos).
- ESLint correcto; compilación Next.js de producción con TypeScript correcto, usando el cliente Prisma ya generado. No se repitió `prisma generate` por la restricción de acceso a la infraestructura externa previamente observada.
- SSR: editor de origen, biblioteca, recursos, ataques y elección de característica efectiva, tarjetas de tirada; diez rutas HTTP 200, incluida creación de Bardo, carga y varias clases anteriores.
- Pendientes: prueba interactiva en el navegador del usuario, persistencia sobre PostgreSQL real y CI remota. No se ha modificado GitHub desde esta sesión.
