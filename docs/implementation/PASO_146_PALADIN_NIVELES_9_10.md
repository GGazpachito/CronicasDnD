# Paso 146 · Paladín niveles 9 y 10

Fecha: 15/12/2026. Base publicada: `0ede0092023d9ff4b82f6a200f1cfb9d782eb58e` (paso 145, CI 49564091447 completada con éxito). El usuario solicita continuar en entregas de dos niveles, conservando ascensos y descensos individuales.

## Reglas y alcance

Fuente: [SRD 5.2.1](https://media.dndbeyond.com/compendium-images/srd/5.2/SRD_CC_v5.2.1.pdf), pp. 53, 55–56 y 130–131; licencia y atribución existentes en NOTICE.md. Niveles 9/10: competencia +4, 9 preparados ordinarios, espacios 4/3/2, 2 usos de Canalizar divinidad, 45/50 puntos de Imposición de manos, 9/10d10 de golpe.

- Abjurar enemigos: acción de Magia, un uso compartido de Canalizar divinidad. Máximo de objetivos igual al modificador de Carisma, mínimo uno, visibles a 60 pies; salvación de Sabiduría contra CD de conjuros. Fallo: Asustado durante 1 minuto o hasta recibir daño, con la restricción de una sola de las opciones moverse, acción o acción adicional durante el turno. Se registra el gasto explícito; objetivos, salvaciones, turnos y duración se resuelven en mesa.
- Aura de valor: comparte activación con Aura de protección y Aura de devoción; añade Asustado a las inmunidades propias en el panel común mientras el aura está activa. En aliados, la condición previa se suspende mientras permanecen en el aura, sin eliminarse permanentemente. No se modelan posiciones ni condiciones de otras criaturas. Se conserva la hipótesis de inconsciencia a 0 PG del paso 144.
- Conjuros de nivel 3: Crear comida y agua, Luz del día, Disipar magia, Círculo mágico, Quitar maldición, Revivir. El Juramento de Devoción añade Faro de esperanza (solo concesión de subclase, no lista ordinaria) y Disipar magia. El catálogo maestro conserva las fichas previamente existentes y añade las que faltan; no duplica IDs. Las tiradas generales de hechizos y la aplicación de sus efectos se conservan según el contrato previo; los espacios de conjuro se gestionan manualmente salvo las operaciones específicas de castigos e invocación.
- Castigos con espacio de nivel 3: Castigo divino 4d8 (5d8 contra infernales o muertos vivientes), abrasador 3d6 inicial y 3d6 posterior, brillante 3d6; los críticos duplican los dados de impacto, no el daño posterior. El gratuito de Castigo divino sigue siendo de nivel 1.
- Encontrar corcel: nivel 2 gratuito o mediante espacio, CA 12, PG 25, 2d10 de golpe, daño 1d8+2; nivel 3 mediante espacio, CA 13, PG 35, 3d10 de golpe, daño 1d8+3. Toque curativo celestial 2d8+2/3. No vuela aún. El nivel depende del lanzamiento, no del personaje; el nuevo campo opcional `spellLevel` se interpreta como 2 si está ausente. El ataque, CD y competencia siguen derivados del Paladín. Los PG actuales y uso de acción adicional persisten. No se aplica automáticamente Aura de protección a la montura porque su posición es manual.

## Diseño y persistencia

Se conserva el esquema 7, sin migración SQL ni nuevas dependencias. Se añade `spellSlotsLevelThreeRemaining` obligatorio desde nivel 9 y prohibido antes, y los historiales `level8PreparedIds`, `level9PreparedIds` y sus respectivos trucos de Guerrero bendecido cuando proceda. Los límites de preparación siguen siendo referencias no bloqueantes; los IDs ajenos al repertorio o siempre preparados no pueden ocupar elecciones ordinarias.

El asistente de subida común mantiene elección de PG y permite sustituir un truco de Guerrero bendecido. Al descender 10→9 se retiran solo Aura de valor y elecciones posteriores; al descender 9→8 desaparecen las ranuras de nivel 3 y sus concesiones. Decisión explícita de implementación: si el corcel se invocó con un espacio de nivel 3, se retira al descender 9→8, con aviso en la vista previa; no se transforma en un corcel de nivel 2 ni devuelve el coste. Los corceles de nivel 2 permanecen. Se conserva el daño sufrido, los recursos de niveles compatibles y los usos gratuitos; al volver a habilitar un grupo de espacios se inicia con su capacidad reglamentaria. Los guardados anteriores no requieren cambios.

## Validación

La base se reconstruye a partir de los ZIP 141–145 y se contrasta con hashes de GitHub. 11 pruebas nuevas y 13 de regresión de 145 pasan en un entorno aislado que transpila y ejecuta los módulos de Paladín reales; Vitest, varios adaptadores compartidos y los catálogos de otras clases se simulan. Esto no sustituye la comprobación integral. La descarga directa de GitHub falla por resolución DNS. Pendientes `pnpm lint`, `pnpm test`, `pnpm build`, revisión visual y persistencia en PostgreSQL. No se escribe en el repositorio remoto.

## Siguiente paso

Paso 147: niveles 11 y 12. Golpes radiantes, tercer uso de Canalizar divinidad, tercer espacio de nivel 3, diez preparados ordinarios y tercera mejora o dote. Mantener el daño radiante pasivo en las tiradas pertinentes, sin automatizar resolución de impactos ni objetivos.
