# Paso 139 — Paladín nivel 1 y comienzo del Juramento de Devoción

Base: `245d8f5d2aa3cabb56cdcf86662d87405d206366` (auditoría del Monje, paso 138).

## Alcance y fuente

Sexta clase del proyecto. Se modela el nivel 1 del Paladín del SRD 5.2.1 (pp. 53–57), y se deja el Juramento de Devoción identificado para nivel 3. Fuente: https://media.dndbeyond.com/compendium-images/srd/5.2/SRD_CC_v5.2.1.pdf. Atribución y licencia: las del contenido SRD ya incorporadas al proyecto. Las fichas son resúmenes propios de apoyo a la partida.

## Decisiones de implementación

- `paladin.ts` mantiene separadas selección, proyección y estado de partida. Calcula características, competencia, salvaciones de Sabiduría y Carisma, CA, PG, iniciativa, equipo y CD/ataque mágico por Carisma. Admite las opciones de origen existentes, sin extender todavía el catálogo de especies y trasfondos.
- `paladin-inventory.ts` usa el inventario común y registra la procedencia de los lotes. Paquete A: cota de malla, escudo, espada larga, seis jabalinas, símbolo sagrado, equipo de sacerdote y 9 po. Paquete B: 150 po. La armadura pesada no reduce su CA por Destreza negativa. Los precios que el catálogo no normaliza aún se gestionan como botín.
- Dos maestrías distintas: indicación en las armas equipadas y explicaciones reutilizadas en Rasgos. Se editan desde el diálogo de elecciones; el jugador gestiona el momento del descanso largo. No se adjudican efectos a objetivos.
- Imposición de manos: reserva de 5, curación propia o ajena voluntaria, eliminación de Envenenado por 5 puntos; no se automatizan las condiciones ni las fichas de objetivos. Curación propia no supera los PG perdidos. El descanso corto no repone la reserva ni los espacios; el largo los repone. Los dados de golpe solo se muestran como dato informativo. Se conserva el principio de control manual de los dados de golpe aprobado durante el Monje.
- Magia desde nivel 1: dos preparados como referencia y dos espacios de nivel 1. Los trece conjuros iniciales se incorporan al catálogo común por identificador, reutilizando fichas preexistentes y añadiendo las ausentes. La preparación flexible muestra desviaciones de cantidad; no concede espacios adicionales ni conjuros de niveles ajenos. El cambio reglamentario de un preparado al acabar descanso largo queda a cargo del jugador. La magia de origen se añade separadamente. Las tiradas no gastan espacios de forma implícita. Los conjuros de castigo tienen tiradas base consultables; la integración de dados adicionales de castigo con el ataque, escalado por ranura y crítico se revisará en el siguiente paso. No se activa todavía el rasgo Castigo del Paladín.
- Se reutilizan las siete pestañas, el diálogo de creación, las tarjetas de ataque, los diamantes de espacios, el módulo de descanso, los perfiles y el guardado. No se incorporan nuevos estilos CSS ni lógica de combate.
- El esquema de guardado 7 discrimina Paladín y valida elecciones y recursos. No cambia el esquema Prisma: `characterClass` es texto y `selection` JSON. Los esquemas 2–6 siguen en sus rutas de validación. Se incorpora la clase en creación, galería, API, perfil y contrato de dado de golpe.
- La edición conserva daño y recursos, incluido el caso de cero PG. No se añade automatización de condiciones, turnos, concentración de conjuros, ni objetivos.

## Validación efectuada y pendiente

Transpilación sintáctica de los archivos TypeScript/TSX; 14 casos nuevos de motor ejecutados en un entorno aislado con dependencias simuladas y adaptador de aserciones Node (no Vitest real). Se cubren cálculos iniciales, lotes, CA con Destreza negativa, ataques, maestrías, preparación, curación, descansos, edición y serialización. Se adaptan las expectativas históricas del catálogo de clases (68) y dado de golpe (70). No se ha ejecutado la suite completa, comprobación de tipos, ESLint, build, interfaz ni PostgreSQL; el entorno no puede clonar el repositorio. Validar en el proyecto con `pnpm lint`, `pnpm test`, `pnpm build`, `pnpm dev` y crear, guardar y recuperar el personaje.

## Próximo paso

Niveles 2–3: Estilo de combate y Castigo del Paladín, Canalizar divinidad, Sentido divino, Juramento de Devoción, conjuros del juramento y Arma sagrada. Integrar las decisiones y las tiradas pertinentes en los módulos existentes. Las subidas deben usar el asistente de nivel y el d10/promedio 6 compartidos, con descenso reversible. La tabla de referencia no significa que esos niveles ya sean jugables.
