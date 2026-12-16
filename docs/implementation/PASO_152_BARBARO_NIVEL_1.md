# Paso 152 · Bárbaro de nivel 1

## Contexto y alcance

Base: ZIP íntegro de `main` aportado por el usuario, commit `ca3c4c3f9460716e83f559e9b6e7a097ff5d0feb` (paso 151, CI 49779381094 superada). El usuario acepta el Paladín y decide comenzar el Bárbaro sin completar la auditoría exhaustiva adicional. No se certifica dicha auditoría.

Referencia: [SRD 5.2.1, CC BY 4.0](https://media.dndbeyond.com/compendium-images/srd/5.2/SRD_CC_v5.2.1.pdf), sección Barbarian. Se implementa únicamente nivel 1; la tabla futura no habilita los siguientes niveles. Senda del Berserker prevista a partir del 3.

## Motor de reglas

- Dado de golpe d12, PG iniciales 12 + CON, competencia +2, salvaciones de Fuerza y Constitución, dos habilidades y dos maestrías de armas cuerpo a cuerpo. Origen y equipo compartidos. Paquete de clase: hacha a dos manos, cuatro hachas de mano, paquete de explorador y 15 po, o 75 po.
- Defensa sin armadura: 10 + DES + CON, admite escudo; se utiliza la fórmula legal más favorable sin armadura. Con armadura se aplica el cálculo de equipo habitual. Armadura pesada sin entrenamiento impide Furia y lanzamiento de conjuros, e impone las desventajas correspondientes. Armas pesadas: desventaja si falta la puntuación requerida de 13.
- Furia: dos usos, +2 al daño de impactos con Fuerza (incluido golpe sin armas), resistencia a contundente, perforante y cortante, ventaja en pruebas y salvaciones de Fuerza. No concede ventaja al ataque. El daño fijo no se duplica con crítico. Termina por incapacidad o armadura pesada; se presume incapacidad a 0 PG. Recuperación de un uso en descanso corto y de todos en largo. Duración, extensión y finalización voluntaria se gestionan manualmente; no se automatizan turnos, objetivos ni reducción de daño. La ficha advierte que no permite lanzar conjuros ni concentrarse; el catálogo sigue consultable sin tiradas de conjuro durante Furia. La concentración y los efectos externos se adjudican en mesa.
- Maestrías: dos tipos distintos elegidos al crear el personaje; sustitución de uno al descanso largo. Se muestran propiedades y CD aplicables. Efectos sobre objetivos se resuelven manualmente. Selección de característica de Sutileza. Se reutilizan perfiles y tiradas de armas compartidos.

## Integración

Nueva ruta `/barbarian`, editor de origen, hoja Principal, Recursos, Ataques, Hechizos de origen, equipo, compañeros, perfil y guardado. Se reutilizan componentes compartidos; las modificaciones transversales son optativas para no alterar las demás clases. No hay ranuras de clase. El avance de nivel está deshabilitado hasta el paso siguiente.

Esquema de snapshot 8, validación en servidor, galería y carga por clase; sin migración de Prisma. La Furia activa y los usos se guardan; la duración restante corresponde al jugador. La edición preserva daño, temporales y recursos compatibles. No se realizan cambios en GitHub.

## Comprobaciones y límites

- TypeScript estricto: todos los archivos de motor de reglas comprobados con `tsc --noEmit --target es2017 --lib esnext,dom --moduleResolution bundler --module esnext --strict --skipLibCheck packages/rules-engine/src/*.ts`.
- 14 casos nuevos y 1634 existentes (1648 en total) ejecutados con código real del repositorio mediante un ejecutor local compatible con las aserciones usadas de Vitest; sin mocks de dependencias internas. No equivale a ejecutar Vitest real.
- La descarga del repositorio se resuelve mediante el ZIP aportado. La instalación de pnpm/dependencias sigue bloqueada por resolución DNS de registry.npmjs.org (EAI_AGAIN). Pendientes: lint, Vitest real, build de Next.js, revisión visual, persistencia PostgreSQL y aceptación local.

## Aceptación local

Ejecutar `pnpm lint`, `pnpm test`, `pnpm build`, `pnpm dev`. Crear un Bárbaro, probar Furia y sus límites, arma con Fuerza y con Destreza, crítico, golpe sin armas, escudo y armaduras, descansos y sustitución de maestría, magia de origen, guardado/carga y regresión visual de clases previas. Siguiente paso: niveles 2 y 3 (Sentido del peligro, Ataque temerario, Conocimiento primigenio y Berserker).
