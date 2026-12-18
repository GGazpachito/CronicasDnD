# CrónicasDnD · Editor de personajes compatible con 5E

CrónicasDnD es una aplicación web en desarrollo para crear, actualizar y gestionar personajes de juego de rol con reglas de quinta edición revisadas en 2024. Su objetivo es funcionar como una **hoja de personaje digital**: calcula los valores derivados y permite realizar tiradas, mientras que las decisiones narrativas, las acciones y el desarrollo de la partida siguen en manos de los jugadores y de quien dirige la mesa.

## Estado actual

- Guerrero y subclase Campeón: progresión de niveles 1 a 20.
- Mago y subclase Evocador: progresión de niveles 1 a 20.
- Brujo y Patrón Infernal: progresión implementada de nivel 1 a 20 (Maestro sobrenatural, beneficio épico, quince preparados ordinarios, diez conjuros adicionales del patrón desde nivel 9, cuatro Arcanum místicos, cuatro ranuras de Pacto y diez invocaciones). Las dotes alternativas y algunas elecciones repetibles del SRD aún están limitadas.
- Druida y Círculo de la Tierra: progresión de niveles 1 a 20 y auditoría integral (pasos 121–124).
- Monje y Guerrero de la Mano Abierta: progresión de niveles 1 a 20 y auditoría integral (paso 138).
- Paladín y Juramento de Devoción: progresión 1–20 completada y aceptada localmente en el paso 151; cierre exhaustivo de auditoría aplazado por decisión del usuario.
- Bárbaro y Senda del Berserker: niveles 1–20 implementados en el paso 159, auditados en el paso 160 y publicados con CI satisfactoria. Furia manual (seis usos desde nivel 17), Frenesí, cuatro mejoras o dotes, cuatro maestrías, Ataque adicional, Movimiento rápido, Furia inconsciente, Instinto salvaje, Abalanzamiento instintivo, Golpe brutal mejorado, Represalia manual, Furia implacable, Presencia intimidatoria y Furia persistente. Golpe brutal alcanza 2d10 y hasta dos efectos distintos. Poder indomable, beneficio épico o dote de nivel 19 y Campeón primigenio. Furia persistente permite marcar la recuperación con la reserva llena sin consumir el rasgo.
- Pícaro: niveles 1–20 implementados (pasos 161–169), con Pericia, Ataque furtivo como tirada independiente, Jerga de ladrones, dos maestrías, Acción astuta, Puntería firme, Ladrón, cinco mejoras o dotes (4, 8, 10, 12 y 16), Golpe astuto, Esquiva asombrosa, cuatro pericias, Evasión, Talento fiable y Sigilo supremo (Ataque sigiloso por 1d6), Golpe astuto mejorado y Uso de objetos mágicos (cuatro vinculaciones, tiradas de cargas y pergaminos en Equipo), Golpes arteros (costes variables y hasta dos efectos) y Mente escurridiza (competencia en salvaciones SAB y CAR), Reflejos de ladrón, Escurridizo, beneficio épico o dote alternativa y Golpe de suerte. Esquema de guardado 9. Auditoría del paso 170 aceptada por el usuario antes de comenzar Explorador.
- Explorador: niveles 1–20 implementados (pasos 171–179); Enemigo predilecto, dos maestrías, conjuros de Sabiduría de niveles 1–5, Explorador hábil (Pericia e idiomas), cuatro estilos de combate o Guerrero druídico, mejoras o dotes de niveles 4, 8, 12 y 16, Ataque adicional, Errante, Pericia adicional, Incansable, Cazador implacable, Velo de la naturaleza, Cazador preciso, Sentidos ferales, beneficio épico o dote y Matador de enemigos. Marca del cazador se activa mediante un interruptor compartido y se suma al daño de impacto; Presa superior es opcional, con resultado separado para el segundo objetivo. Esquema 10 compatible con guardados previos. Paso 179 aceptado; [auditoría integral del paso 180](docs/implementation/PASO_180_AUDITORIA_EXPLORADOR.md) preparada: descanso largo con sustitución de un conjuro, contadores separados y Presa superior integrada en Hechizos. Aceptada por el usuario.
- Clérigo: niveles 1–20 implementados ([paso 188](docs/implementation/PASO_188_CLERIGO_NIVELES_19_20.md) aceptado; [auditoría paso 189](docs/implementation/PASO_189_AUDITORIA_CLERIGO.md) aceptada). Orden divina, Canalizar divinidad, Dominio de la Vida, cuatro mejoras o dotes, beneficio épico u otra dote de nivel 19, Golpes benditos mejorados, Curación suprema e Intervención divina superior con contador manual y espera de Deseo. 7 trucos y 102 conjuros SRD de niveles 1–9, diez preparados de dominio desde nivel 9 y esquema 11 compatible.
- Bardo: [nivel 1 (paso 190)](docs/implementation/PASO_190_BARDO_NIVEL_1.md), tres habilidades y tres instrumentos a elegir, magia de Carisma, 10 trucos y 23 conjuros SRD de nivel 1, dos espacios, Inspiración bárdica d6 con contador manual, equipo inicial y guardado esquema 12. Próximo: Pericia, Aprendiz de todo y Colegio del Saber. Pendiente aceptación local.
- Agotamiento transversal en Principal para las once clases: seis puntos marcables y desmarcables, efectos acumulativos y recuperación por descanso largo (también corto para el Explorador con Incansable). Guardado por personaje; no se modifican las cifras base de la hoja ni se automatizan todas las tiradas.
- Hoja de personaje compartida, equipo, conjuros, tiradas, recursos, guardado y carga de personajes.
- Creación y edición inicial de las once clases mediante un diálogo modal reutilizable. La hoja se muestra tras confirmar las elecciones; los cambios posteriores de nivel se realizan desde «Subir de nivel» donde ya existe progresión.
- Bestiario y fichas de compañeros con datos reutilizables.
- Motor de reglas en TypeScript separado de la interfaz Next.js.
- Persistencia local con PostgreSQL y Prisma.

La actualización 84 realizó una auditoría para limitar el **catálogo activo del programa base al SRD 5.2.1**. El diseño de futuros módulos ampliables se documenta en [`docs/architecture/ARQUITECTURA_MODULAR_SRD.md`](docs/architecture/ARQUITECTURA_MODULAR_SRD.md); la activación de módulos por usuario **aún no está implementada**.

La [auditoría transversal del Brujo 1–20](docs/implementation/PASO_94_AUDITORIA_BRUJO_1_20_SRD.md) comprueba su tabla de progresión y corrige la incorporación de Geas y Plaga de insectos al Patrón Infernal en nivel 9. También registra los límites pendientes del catálogo opcional y la recuperación de cambios de código omitidos del commit del paso 93.

La actualización 88 unificó las ventanas de creación y edición, retiró los paneles heredados y la vista técnica duplicada del Guerrero y separó las elecciones iniciales de la progresión. «Guardar elecciones» aplica la ficha localmente; el guardado persistente en PostgreSQL sigue siendo explícito desde la hoja.

El ajuste 88.2 completó la uniformidad visual: Guerrero utiliza ahora el mismo formulario desplazable de dos columnas que Mago y Brujo, con secciones comunes de origen, características y competencias y apartados específicos de combate y equipo. Ya no existe un navegador de cinco pasos exclusivo de Guerrero.

El proyecto no es un servicio público de producción terminado. En concreto, la API de guardado utiliza una base de datos local y no se ofrece como una plataforma multiusuario con autenticación o controles de acceso completos.

## Requisitos

- Node.js 24 o superior.
- pnpm (el repositorio incluye el archivo de bloqueo).
- Docker Desktop o una instalación local de PostgreSQL.
- Git.

## Desarrollo local

Desde la raíz del repositorio:

```bash
pnpm install --frozen-lockfile
docker compose up -d
pnpm db:generate
pnpm dev
```

Abrir `http://localhost:3000`. Crear los archivos de entorno a partir de `.env.example` y `apps/web/.env.local.example`. La configuración local de Prisma requiere `DATABASE_URL` en la raíz. **No subir claves, credenciales ni archivos `.env` reales a GitHub.** Las contraseñas de los ejemplos corresponden únicamente a una base de datos de desarrollo local.

## Comprobaciones

```bash
pnpm test
pnpm build
pnpm lint
```

## Organización

- `apps/web`: interfaz Next.js y API de personajes.
- `packages/rules-engine`: reglas, cálculos, progresión y sesiones.
- `packages/game-data`: esquemas para datos de juego.
- `packages/database`: Prisma y migraciones.
- `packages/shared`: tipos compartidos.
- `docs`: decisiones, arquitectura y evolución del proyecto.

## Atribuciones y derechos

Parte del contenido de reglas utilizado por CrónicasDnD procede del **System Reference Document 5.2.1 (SRD 5.2.1)**, que Wizards of the Coast LLC publica bajo **Creative Commons Atribución 4.0 Internacional (CC-BY-4.0)**. La atribución íntegra requerida y la explicación de las adaptaciones están en [`NOTICE.md`](NOTICE.md) y son accesibles también desde la página **Atribuciones y licencias** de la aplicación (`/atribuciones`).

La licencia CC-BY-4.0 se aplica al **material del SRD**, no automáticamente a todo el código, los recursos visuales o las dependencias de CrónicasDnD. Por ahora, el código propio **no se ofrece bajo una licencia general de software de código abierto**: publicar el repositorio para consulta no concede por sí mismo permisos generales de reproducción, modificación o redistribución. Una licencia de software separada puede acordarse y añadirse posteriormente.

Este proyecto es independiente y no está afiliado ni respaldado por Wizards of the Coast. La arquitectura modular prevista no constituye una autorización para distribuir material procedente de libros comerciales ajenos al SRD.

## Estado de la documentación

La auditoría de contenido está descrita en [`docs/implementation/PASO_84_AUDITORIA_SRD_Y_ARQUITECTURA_MODULAR.md`](docs/implementation/PASO_84_AUDITORIA_SRD_Y_ARQUITECTURA_MODULAR.md). Las notas de implementación registran los avances y las limitaciones conocidos para su posible utilización en la memoria del TFG.

La auditoría del Druida (niveles 1–20 y Círculo de la Tierra) se documenta en los pasos 121–123. El [paso 123](docs/implementation/PASO_123_CIERRE_AUDITORIA_DRUIDA.md) reúne las correcciones finales dentro del alcance funcional actual; la aceptación de integración es requisito para pasar a otra clase. Los sistemas transversales pendientes se conservan en el roadmap.

Los ajustes de aceptación del Druida y los contratos de descansos globales, repertorio flexible y rasgos integrados se recogen en el [paso 124](docs/implementation/PASO_124_AJUSTES_DRUIDA_DESCANSOS.md).

El [paso 125](docs/implementation/PASO_125_EFECTOS_CONJUROS_ATAQUES.md) introduce efectos de ataque declarados por el jugador, reutilizados por las clases existentes y por las futuras clases. Su estado es de sesión; el inventario y los guardados conservan su estructura.

El Monje completa su progresión hasta nivel 20 y su auditoría integral en el paso 138. El Paladín inicia su desarrollo en el paso 139, incorpora Estilo de combate y Castigo del Paladín en el paso 140 y recibe Canalizar divinidad, Sentido divino y Juramento de Devoción en el [paso 141](docs/implementation/PASO_141_PALADIN_NIVEL_3_DEVOCION.md).

La planificación estratégica se conserva en [ROADMAP_CRONICASDND.md](docs/ROADMAP_CRONICASDND.md). Su seguimiento reciente se complementa mediante [ROADMAP_ESTADO_ACTUAL.md](docs/ROADMAP_ESTADO_ACTUAL.md), con el punto de continuación y el estado de aceptación. El [paso 142](docs/implementation/PASO_142_PALADIN_NIVEL_4_DOTE.md) incorpora la primera mejora de característica o dote. El [paso 143](docs/implementation/PASO_143_PALADIN_NIVEL_5_CORCEL.md) incorpora Ataque adicional, Corcel fiel, conjuros de nivel 2 y un contador numérico de Imposición de manos. El [paso 144](docs/implementation/PASO_144_PALADIN_NIVEL_6_AURA.md) integra Aura de protección en las seis salvaciones propias, con estado de incapacidad y progresión reversible. El [paso 145](docs/implementation/PASO_145_PALADIN_NIVELES_7_8.md) incorpora Aura de devoción y la segunda mejora de característica o dote. Las entregas de desarrollo pasan a agrupar dos niveles, conservando las subidas y bajadas individuales en la hoja. El [paso 146](docs/implementation/PASO_146_PALADIN_NIVELES_9_10.md) incorpora Abjurar enemigos, espacios y conjuros de nivel 3, escalado del corcel y los castigos, y Aura de valor. El [paso 147](docs/implementation/PASO_147_PALADIN_NIVELES_11_12.md) incorpora Golpes radiantes, tercera mejora de característica o dote, aumento de recursos y los ajustes de interfaz de Imposición de manos y Arma sagrada. El [paso 148](docs/implementation/PASO_148_PALADIN_NIVELES_13_14.md) incorpora conjuros y espacios de nivel 4, competencia +5, corcel volador según el lanzamiento y Toque restaurador. El [paso 149](docs/implementation/PASO_149_PALADIN_NIVELES_15_16.md) incorpora Castigo de protección, cuarta mejora de característica o dote y el desplegable multiselección de Toque restaurador. El [paso 150](docs/implementation/PASO_150_PALADIN_NIVELES_17_18.md) incorpora conjuros de nivel 5, competencia +6, escalado de los castigos y del corcel y Expansión del aura a 30 pies. El [paso 151](docs/implementation/PASO_151_PALADIN_NIVELES_19_20.md) completa la progresión con el beneficio épico o dote y Halo sagrado. El [paso 152](docs/implementation/PASO_152_BARBARO_NIVEL_1.md) inicia el Bárbaro de nivel 1 sobre el repositorio completo aportado por el usuario. El [paso 153](docs/implementation/PASO_153_BARBARO_NIVELES_2_3.md) incorpora los niveles 2 y 3, los controles compactos de Furia y las tiradas puras de característica en todas las clases. El [paso 154](docs/implementation/PASO_154_BARBARO_NIVELES_4_5.md) incorpora la primera mejora o dote, la tercera maestría en nivel 4 y Ataque adicional y Movimiento rápido en nivel 5. El [paso 155](docs/implementation/PASO_155_BARBARO_NIVELES_6_8.md) incorpora Furia inconsciente, cuatro usos de Furia, Instinto salvaje, Abalanzamiento instintivo y la segunda mejora o dote. Las entregas pasan a agrupar tres niveles, sin alterar los ascensos individuales. El [paso 156](docs/implementation/PASO_156_BARBARO_NIVELES_9_11.md) incorpora Golpe brutal, competencia +4, Furia +3, Frenesí 3d6, Represalia, cuarta maestría y Furia implacable. El [paso 157](docs/implementation/PASO_157_BARBARO_NIVELES_12_14.md) incorpora la tercera mejora o dote, el quinto uso de Furia, competencia +5, dos efectos nuevos de Golpe brutal y Presencia intimidatoria; elimina el botón específico de Represalia sin retirar el rasgo. El [paso 158](docs/implementation/PASO_158_BARBARO_NIVELES_15_17.md) incorpora Furia persistente, cuarta mejora o dote, Furia +4, competencia +6, sexto uso y Golpe brutal de 2d10 con hasta dos efectos distintos. El [paso 159](docs/implementation/PASO_159_BARBARO_NIVELES_18_20.md) completa la progresión 1–20 con Poder indomable, beneficio épico o dote alternativa y Campeón primigenio; corrige la disponibilidad del interruptor de Furia persistente. El [paso 160](docs/implementation/PASO_160_AUDITORIA_BARBARO.md) contrasta la progresión completa, corrige el reinicio de salvaciones de muerte al curarse y vincula los daños adicionales declarados a la modalidad real del ataque. El [paso 161](docs/implementation/PASO_161_PICARO_NIVEL_1.md) inicia el Pícaro con nivel 1, reutiliza los módulos comunes de origen, equipo, tiradas y guardado e incorpora las elecciones de Pericia, idiomas y Ataque furtivo. El [paso 162](docs/implementation/PASO_162_PICARO_NIVELES_2_3.md) añade Acción astuta, Puntería firme, Ladrón, ascensos y descensos individuales y simplifica Ataque furtivo a un botón de daño independiente. El [paso 163](docs/implementation/PASO_163_PICARO_NIVELES_4_5.md) añade la mejora o dote de nivel 4, Golpe astuto, Esquiva asombrosa y la confirmación de nivel con tarjetas y bloques visuales compartidos. El [paso 164](docs/implementation/PASO_164_PICARO_NIVELES_6_7.md) incorpora Pericia adicional, Evasión y Talento fiable. Retira el módulo específico de herramientas de ladrón y convierte el requisito del kit de envenenador en aviso no bloqueante. El [paso 165](docs/implementation/PASO_165_PICARO_NIVELES_8_10.md) incorpora las mejoras o dotes de nivel 8 y 10 y Sigilo supremo del Ladrón (Ataque sigiloso). Las entregas del Pícaro pasan a agrupar tres niveles, manteniendo ascensos y descensos individuales. El [paso 166](docs/implementation/PASO_166_PICARO_NIVELES_11_13.md) añade Golpe astuto mejorado, cuarta mejora o dote y Uso de objetos mágicos del Ladrón. Próxima entrega: niveles 14–16.

El [paso 167](docs/implementation/PASO_167_PICARO_NIVELES_14_16.md) incorpora Golpes arteros, Mente escurridiza y la quinta mejora o dote. Se mantiene la resolución manual de condiciones y el límite estructural de dados disponibles.

El [paso 168](docs/implementation/PASO_168_PICARO_NIVELES_17_19.md) incorpora Reflejos de ladrón (segunda iniciativa en primera ronda), Escurridizo y beneficio épico o dote de nivel 19. Próximo paso: nivel 20 y auditoría posterior.

El [paso 169](docs/implementation/PASO_169_PICARO_NIVEL_20.md) completa el Pícaro con Golpe de suerte: un uso por descanso corto o largo, sustitución opcional del dado de una prueba fallida por 20 y registro manual para tiradas externas. Acota el módulo compartido de resistencias e inmunidades y deja Escurridizo exclusivamente en Rasgos. Siguiente paso: auditoría integral del Pícaro.
