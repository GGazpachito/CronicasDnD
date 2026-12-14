# Roadmap de CrónicasDnD

**Versión:** 1.0  
**Fecha de definición:** 29 de noviembre de 2026  
**Estado:** hoja de ruta estratégica aprobada en su secuencia principal; la bifurcación final queda abierta.  
**Repositorio:** [GGazpachito/CronicasDnD](https://github.com/GGazpachito/CronicasDnD)

> Este documento es la referencia de prioridades futuras. Los documentos de `docs/implementation/` conservan la cronología de decisiones ya ejecutadas y no deben reescribirse retrospectivamente. No se fijan fechas ni estimaciones sin medir previamente el trabajo.

## 1. Visión del producto y principios

CrónicasDnD es una **hoja de personaje digital y extensible** para D&D 5.ª edición revisada en 2024, no un videojuego. Automatiza **cálculos pasivos** (características, competencias, rasgos, objetos, recursos derivados) y ofrece **tiradas de dados** desde el módulo pertinente. Las decisiones narrativas y las acciones durante la partida corresponden a los jugadores y a quien dirige la mesa. Un sistema de combate más amplio podrá estudiarse después, sin alterar ese principio.

Principios arquitectónicos que se mantienen en todas las fases:

1. **Motor de reglas separado de la interfaz** (TypeScript, `packages/rules-engine`) y datos de contenido identificados de manera estable.
2. **Interfaz común para todas las clases:** `CharacterCreationDialog`, `CharacterTabs`, `SharedPrincipalSheet`, `LevelUpDialogFrame`, `LevelDownDialog` y componentes compartidos, siguiendo los contratos de `docs/architecture/`.
3. **Persistencia fiable:** guardar elecciones, historial reversible, estado manual de la sesión y datos del personaje; conservar compatibilidad con guardados anteriores.
4. **Núcleo SRD 5.2.1:** contenido distribuible bajo sus condiciones de licencia y atribución; los módulos privados, los módulos autorizados y los datos Homebrew se mantienen separados.
5. **Seguridad y trazabilidad:** cada fase tendrá pruebas y criterios de aceptación; las decisiones relevantes se registrarán como evidencia para la memoria del TFG.
6. **Sin automatización invasiva:** los recursos de uso voluntario se marcan por acción del jugador; el programa aplica límites y cálculos, pero no toma decisiones de juego.
7. **Reglas como orientación:** si una elección se aparta del SRD pero se puede representar correctamente, se avisa y se deja decidir a la mesa. Un error de formato o de integridad de los datos sí debe impedir guardar. El cambio se incorpora progresivamente, empezando por el Tomo del Brujo en el paso 97.

## 2. Punto de partida (auditoría 30-11-2026)

| Área | Estado constatado |
| --- | --- |
| Guerrero / Campeón | Progresión 1–20 implementada |
| Mago / Evocador | Progresión 1–20 implementada |
| Brujo / Patrón Infernal | Progresión 1–20 implementada en el paquete 93; la auditoría 94 recupera archivos omitidos en el commit remoto y corrige los dos conjuros gratuitos del nivel 9 |
| Interfaz compartida | Creación, edición, pestañas de hoja, conjuros, equipo, recursos, tiradas y compañeros |
| Persistencia | PostgreSQL y Prisma en entorno de desarrollo; guardado explícito |
| Pruebas | Vitest y compilación Next.js en CI; añadir comprobación de lint al CI |
| Cuentas de usuario | **Pendiente**; no existe aún un servicio multiusuario con aislamiento y autenticación completos |
| Activación de módulos por cuenta | **Pendiente**; `content-packs.ts` contiene un contrato preliminar, no instalación funcional |
| Editor Homebrew | **Pendiente** |

**Tras el paso 95 (incorporado al repositorio):** las dotes alternativas comparten catálogo entre Guerrero, Mago y Brujo. El paso 96 trabaja la repetibilidad de las invocaciones del Brujo y amplía los conjuros del Pacto del Tomo. Ver [paso 95](implementation/PASO_95_DOTES_TRANSVERSALES_SRD.md) y [paso 96](implementation/PASO_96_INVOCACIONES_REPETIBLES_Y_TOMO_SRD.md).

## 3. Secuencia obligatoria de hitos

Las fases 1 a 4 tienen **orden secuencial**. Una fase puede preparar contratos de la siguiente, pero no se considera terminada hasta cumplir sus criterios de aceptación. El orden no se altera sin una decisión explícita documentada.

### Hito 1 — Modelar todas las clases del SRD 5.2.1

**Estado:** en curso. **Prioridad:** inmediata y máxima.

**Objetivo:** completar la progresión de **nivel 1 a 20** de todas las clases disponibles en el SRD 5.2.1, con sus opciones y la subclase incluida en ese núcleo cuando corresponda. No ampliar el catálogo base con material de otros libros.

**Clases a cubrir:** Bárbaro, Bardo, Clérigo, Druida, Guerrero, Monje, Paladín, Explorador, Pícaro, Hechicero, Brujo y Mago. Los nombres de reglas, subclases y opciones concretas se verificarán siempre con el SRD 5.2.1 antes de implementarlos.

**Siguiente tramo funcional:**
- Paso 91 completado: Brujo nivel 18 (décima invocación), validado localmente e incorporado a `main`.
- Paso 92 completado: Brujo nivel 19 (beneficio épico y quince preparados), validado localmente e incorporado a `main`.
- Paso 93: Brujo nivel 20 (Maestro sobrenatural). El commit `8deb266` contiene sus dos archivos nuevos pero **omitió las diez modificaciones necesarias en código/documentación**; las integra el paquete 94 para no dejar el nivel 20 inaccesible.
- Paso 94 integrado en `main`: auditoría transversal del Brujo 1–20 y corrección del Patrón Infernal nivel 9 (Geas + Plaga de insectos).
- Paso 95 incorporado a `main`: elecciones alternativas compartidas en las tres clases presentes y ampliación de los beneficios épicos SRD.
- Paso 96 incorporado a `main`: invocaciones repetibles parametrizadas por truco o dote, preservadas en progresión, guardados e historial; Pacto del Tomo ampliado a las listas SRD ya modeladas de Clérigo, Druida, Mago y Brujo.
- Paso 97 preparado para validación local: cálculo de Descarga agonizante, Lanza sobrenatural y Descarga repelente sobre sus trucos elegidos en la biblioteca compartida; contrato de advertencias no bloqueantes aplicado al Pacto del Tomo y criterio de libertad del jugador registrado en la arquitectura.
- Paso 98 preparado como paquete incremental **sobre el paso 97**: auditoría de rendimiento y corrección de las validaciones históricas redundantes del Brujo; bibliotecas de conjuros memoizadas al cambiar de pestaña; modo de pruebas rápidas opcional conservando la batería aislada habitual. Ver `docs/implementation/PASO_98_AUDITORIA_RENDIMIENTO.md`.
- Paso 99 preparado como paquete incremental **sobre el paso 98**: elección transversal de nivel 19 (beneficio épico **o** dote alternativa / mejora de característica) para Guerrero, Mago y Brujo; persistencia, hoja e historial reversibles. Ver `docs/implementation/PASO_99_DOTE_19_TRANSVERSAL.md`.
- Paso 100 preparado como paquete incremental **sobre el paso 99**: inicio del **Druida SRD** en niveles 1–2, con Orden Primordial, magia natural enlazada a `SHARED_SPELL_RULES`, nuevo identificador de clase en persistencia y pestaña específica **Forma salvaje**. El animal consulta el Bestiario; se incorporan lobo y caballo de monta, dos bestias SRD recomendadas. Ver `docs/implementation/PASO_100_DRUIDA_1_2_FORMA_SALVAJE.md`.
- Paso 101 preparado como paquete incremental **sobre el paso 100**: homogeneización de los paneles del Druida, incorporación de `EquipmentPanel` y del inventario transaccional SRD de Druida con compatibilidad de guardados anteriores; **Libro de conjuros** global (`/spells`) con filtros por clase/nivel/escuela/ritual y uso del catálogo `SHARED_SPELL_RULES` en las vistas de Mago, Brujo, Druida y Guerrero. La pestaña Forma salvaje gana espacio visual y marca con **★** cada bestia conocida en el desplegable. No adelanta subclase ni nivel 3. Ver `docs/implementation/PASO_101_HOJA_DRUIDA_LIBRO_CONJUROS.md`.
- Paso 102 preparado como paquete incremental **sobre el paso 101**: corrección del contrato de «Todos los conjuros» para que cada clase consulte la unión **completa** del Libro maestro, aunque sus conjuros elegibles sean una lista parcial; filtros de clase globales y carga incremental de fichas. Creación de Druida con vista previa del origen/características y selector de hechizos con fichas; subida al nivel 2 con selector de PG compartido, fichas mágicas y preview de animales desde el Bestiario. No añade niveles ni altera guardados. Ver `docs/implementation/PASO_102_CATALOGO_Y_ASISTENTES_DRUIDA.md`.
- Paso 103 preparado como paquete incremental **sobre el paso 102**: **Druida nivel 3** y **Círculo de la Tierra** (Árido, Polar, Templado, Tropical); Auxilio de la Tierra, cuatro ranuras de nivel 1 y dos de nivel 2, seis preparados ordinarios y tres conjuros del terreno siempre preparados, vinculados a la biblioteca común. Se incorporan los **12 conjuros de nivel 2 que faltaban** para completar los 21 conjuros de ese nivel de la lista de Druida. Subida y descenso 2↔3 reversibles con conservación del daño, recursos, inventario y decisiones anteriores. `BasicWeaponAttacks` ofrece ahora ataques y daño reales del equipo equipado, incluyendo competencia de Guardián y mejoras +1/+2/+3 por arma mágica; el resumen de la subida recupera las tarjetas de confirmación comunes. Ver `docs/implementation/PASO_103_DRUIDA_3_CIRCULO_TIERRA_ATAQUES.md`.
- Paso 104 preparado como paquete incremental **sobre el paso 103**: **Druida nivel 4** con Mejora de característica **o dote transversal** (`FeatChoicePicker`), 3 trucos de clase (más el adicional de Mago de la naturaleza si corresponde), siete preparados ordinarios, ranuras **4+3** y seis formas conocidas con VD orientativo máximo **1/2 y sin vuelo**. Las bonificaciones pasivas de las dotes se proyectan en estadísticas, tiradas y PG; los conjuros concedidos por Iniciado en la Magia usan la misma biblioteca y el panel compartido. Subida/descenso 3↔4 reversible sin nueva versión de snapshot, con los mismos componentes de hoja y confirmación. Ver `docs/implementation/PASO_104_DRUIDA_4_DOTES_TRUCOS_FORMAS.md`.
- Paso 105 preparado como paquete incremental **sobre el paso 104**: **Druida nivel 5**, Resurgimiento salvaje con intercambios confirmados de ranura ↔ Forma salvaje, nueve preparados ordinarios, conjuros de nivel 3, ranuras **4+3+2** y cuatro conjuros siempre preparados del Círculo de la Tierra. Se registran las **ocho bestias SRD de VD 1/2 que faltaban en el Bestiario compartido** (siete disponibles sin vuelo; la avispa gigante señala su restricción hasta nivel 8). El selector ofrece grupos por VD y acceso rápido a estas fichas; el motor conserva el descenso 5→4, los guardados anteriores y las decisiones manuales. Los nueve conjuros nuevos se incorporan una sola vez al Libro maestro y se reutilizan los otros cuatro. Ver `docs/implementation/PASO_105_DRUIDA_5_BESTIARIO_VD_MEDIO.md`.
- Paso 106 preparado como paquete incremental **sobre el paso 105**: **Druida nivel 6**, **diez** conjuros ordinarios preparados de niveles 1–3, ranuras **4+3+3**, tercera carga de Forma salvaje y **Recuperación natural** del Círculo de la Tierra (lanzamiento de un conjuro de nivel 1+ del terreno sin ranura, 1/descanso largo; restauración de ranuras gastadas por una suma máxima de tres niveles después de descanso corto, 1/descanso largo). Ambos beneficios conservan indicadores independientes, son explícitos y se reinician tras descanso largo. Hay subida 5→6 y descenso 6→5 reversibles con snapshot esquema 5. **Corrección visual:** se retiran los botones de acceso rápido a bestias VD 1/2; se mantienen en el selector por VD con ★ y fichas del Bestiario. No hay nuevo umbral de VD ni nuevas bestias que añadir en nivel 6. Ver `docs/implementation/PASO_106_DRUIDA_6_RECUPERACION_NATURAL.md`.
- **Prioridad arquitectónica ratificada:** la hoja de cada nueva clase debe respetar exactamente las mismas siete pestañas y distribución interna (`sheet-tab-panel`, `SharedPrincipalSheet`, `EquipmentPanel`, `SharedSpellsLayout`, `TraitsPanel`, `CharacterProfilePanel`, `SharedCompanionsPanel`), con extensiones separadas justificadas por rasgos. `SHARED_SPELL_RULES` es la **única fuente de fichas de conjuros** y el Libro global es su vista de consulta, no otra base de datos. Las tiradas de ataque del equipo deben leer el inventario real y los modificadores pasivos calculados, dejando la resolución de impactos y efectos en manos del jugador.
- **Secuencia acordada para el Druida:** completar niveles 1–20 de manera incremental. El nivel 3 inicia **Círculo de la Tierra**, única subclase del Druida en SRD 5.2.1, con sus cuatro terrenos. El paso 118 está incorporado a `main` (commit `0b26a451936e95ce473e19c992baf77e020a7432`); el paso 119 prepara el nivel 19, pendiente de validación local. Todos los niveles de rasgos del Círculo de la Tierra están modelados. **Próximo hito: nivel 20**, Archidruida, veintidós preparados y segunda ranura de nivel 7; la pestaña Forma salvaje pertenece al Druida base. **Regla permanente:** al desbloquear un nuevo límite de VD o movimiento, comprobar si el Bestiario contiene todas las bestias elegibles del SRD; añadir primero las que falten como fichas compartidas y después habilitarlas en el selector, nunca inventar bloques en la clase. Mantener advertencias orientativas, libertad de la mesa, Libro maestro único y subida/descenso reversibles. Las bestias de cualquier VD se muestran únicamente en el selector, no en un bloque adicional de botones rápidos.
- Después: revisar los restantes bloqueos SRD de creación/progresión para convertir restricciones representables en advertencias, sin debilitar la integridad de datos; incorporar las listas de las clases aún ausentes.
- **Especies y subespecies:** ampliar las elecciones del Humano, junto con las de todas las demás especies, en una fase futura de **catálogo compartido entre clases**, evitando soluciones por clase o parciales para el Humano en esta actualización.
- Después: incorporar las clases SRD todavía ausentes. **Su orden interno se decidirá** según complejidad, dependencias reutilizables y cobertura de pruebas; no queda fijado aquí.

**Contrato de entrega para cada nivel y clase:** cálculo correcto; elecciones SRD y prerrequisitos; progresión y descenso con historial; PG por dado o promedio; hoja y tiradas; serialización y compatibilidad; pruebas automáticas y revisión visual de escritorio/móvil. Deben reutilizarse los componentes compartidos.

**Precisión sobre el estado del Brujo:** tener veinte niveles funcionales no significa que todas sus elecciones del SRD estén disponibles. El paso 95 habilita alternativas de dotes en niveles 4/8/12/16 y expande el catálogo épico del nivel 19. El paso 96 añade invocaciones repetibles con parámetros y amplía el Tomo con conjuros de listas ya modeladas; el paso 97 permite calcular sus efectos de daño y alcance en otros trucos. El paso 99 habilita la alternativa de nivel 19 para las tres clases actuales. Quedan pendientes la ampliación progresiva del catálogo de dotes SRD, las listas de las otras clases y una revisión de validaciones que aún bloquean excepciones de mesa. Esta deuda no se confunde con contenido comercial fuera del SRD.

**Criterio de finalización:** las doce clases del SRD pueden crearse, progresar de 1 a 20, mostrar sus rasgos y recursos, guardar/cargar y regresar niveles sin pérdidas indebidas; se supera una auditoría cruzada de catálogo y regresiones. No implica haber implementado todas las subclases de libros comerciales ni el multiclase.

### Hito 2 — Cuentas de usuario y personajes aislados

**Estado:** planificado. **Dependencia:** hito 1 terminado.

**Objetivo:** proporcionar una interfaz de cuentas y que **cada cuenta tenga acceso únicamente a sus propios personajes**, independientemente de los personajes de otras cuentas.

**Alcance mínimo:**
- Registro/inicio y cierre de sesión, recuperación de acceso mediante un proveedor o mecanismo que se elegirá al diseñar esta fase.
- Identidad estable de cuenta en base de datos y relación entre cuenta y personajes.
- Vista «Mis personajes»: crear, listar, cargar, editar y eliminar exclusivamente los propios.
- Autorización **en servidor** para todas las operaciones de lectura, modificación y eliminación; una URL o ID ajeno no debe conceder acceso.
- Migración controlada de personajes existentes del entorno local, con exportación o copia previa y sin asignaciones silenciosas.
- Estados de carga/error, accesibilidad y pruebas de aislamiento entre, como mínimo, dos cuentas de ensayo.

**Criterio de finalización:** dos cuentas distintas mantienen personajes diferentes; ninguna puede leer, modificar ni eliminar los de la otra, incluso enviando peticiones directas a la API. Persisten los datos tras cerrar sesión y volver a entrar.

**Decisiones pendientes:** proveedor de autenticación, política de recuperación, despliegue, copias de seguridad, sesión y protección de datos.

### Hito 3 — Infraestructura modular por cuenta

**Estado:** planificado. **Dependencia:** hito 2 terminado.

**Objetivo:** construir la **base técnica para instalar, activar, desactivar y retirar módulos** vinculados a una cuenta, sin necesidad de ampliar permanentemente el núcleo.

**Alcance mínimo:**
- Manifiesto de módulo: ID, versión, procedencia, licencia, compatibilidad, dependencias y categorías.
- Registro y resolución de catálogos: **núcleo SRD siempre disponible** más módulos permitidos y activados en la cuenta actual.
- Interfaz «Mis módulos»: consultar módulos, activar/desactivar, comprobar compatibilidad y dependencias; la instalación o retirada efectiva se implementará conforme al modelo elegido.
- Aislamiento entre cuentas: las opciones disponibles para una cuenta no aparecen ni se validan como activas en otra.
- Adaptadores de datos para clases, subclases, especies/razas, trasfondos, dotes, conjuros, objetos y criaturas, ampliables por nuevas categorías.
- Persistir el origen y la versión de las elecciones del personaje; si se desactiva un módulo, **no borrar ni sustituir silenciosamente** elecciones antiguas. Presentar estado de contenido no disponible y una migración o exportación explícita.
- Rechazar IDs duplicados no permitidos, dependencias inválidas, contenido mal formado y modificaciones no autorizadas.
- Pruebas de activación, desactivación, versiones, datos históricos, prerrequisitos y separación por cuenta.

**Criterio de finalización:** instalar/activar un módulo de prueba inocuo y diseñado para ello modifica únicamente el catálogo permitido de la cuenta que lo activa; desactivarlo oculta sus nuevas opciones sin destruir personajes anteriores; el motor y la hoja siguen funcionando.

**No incluido todavía:** mercado público, publicación abierta de módulos, distribución de libros comerciales ni editor Homebrew completo.

### Hito 4 — Validación de la arquitectura con módulos privados de prueba

**Estado:** planificado. **Dependencia:** hito 3 terminado.

**Objetivo:** comprobar que el diseño admite contenido adicional complejo, no solo casos ficticios triviales. Se prevén **algunos prototipos privados** de subclases que no figuran en el SRD, como escenarios funcionales de ensayo, con los derechos de uso que correspondan.

**Pruebas mínimas:**
1. Módulo de subclase con progresión, requisitos, rasgos pasivos y recursos de activación manual.
2. Activación y desactivación en una cuenta sin afectar a otra.
3. Creación de personaje y progresión con contenido del módulo.
4. Guardado, carga, descenso de nivel y recuperación de datos tras desactivación.
5. Dos módulos simultáneos para detectar conflictos, dependencias y colisiones de IDs.
6. Comparación del mismo personaje con módulo activo e inactivo, sin corrupción del guardado.

**Límite de contenido y publicación:** ser un ensayo privado **no equivale automáticamente a una licencia para reproducir o distribuir material ajeno**. Antes de introducir datos o textos de libros ajenos al SRD se verificará su autorización; cuando no exista, se usarán casos originales de prueba que ejerciten mecánicas equivalentes sin copiar contenido protegido. Los materiales no autorizados no se subirán al repositorio público, al servidor público, a la CI ni a paquetes distribuidos. La arquitectura general sí podrá documentarse sin reproducir contenido protegido.

**Criterio de finalización:** la batería modular demuestra compatibilidad, aislamiento, reversión y preservación de datos. Los defectos estructurales encontrados quedan corregidos y probados antes de tomar el camino siguiente.

## 4. Bifurcación estratégica tras el hito 4

**Punto de decisión:** cuando la modularidad haya superado pruebas reales, escoger una de las siguientes rutas, o planificar ambas por etapas. **No se selecciona ninguna todavía.**

| Camino | Objetivo | Ventajas | Costes y límites |
| --- | --- | --- | --- |
| **A. Continuar creando módulos privados** | Añadir para uso personal más opciones de contenido conforme a los derechos aplicables | Amplía repertorio de juego y sigue poniendo a prueba la arquitectura | Mucho trabajo de modelado y mantenimiento; no implica derecho a publicar contenido no SRD |
| **B. Sistema Homebrew por usuario** | Permitir que cada cuenta cree y gestione sus propias clases, razas/especies, subclases, hechizos, objetos y otros elementos | Plataforma extensible sin modificar código por cada creación | Requiere editor de contenido, validadores, dependencias, versionado, UX compleja y control de permisos/procedencia |

### Si se elige A — Expansiones privadas

- Priorizar módulos de mayor interés para uso propio.
- Mantener cada módulo separado, versionado y probado.
- Documentar compatibilidad, prerrequisitos, cobertura y límites jurídicos.
- Evitar que los paquetes privados se conviertan accidentalmente en contenido público.

### Si se elige B — Plataforma Homebrew

Construir un editor asociado a cada cuenta, por fases:

1. Infraestructura común: borradores, publicación dentro de la cuenta, identificadores, tipos de campo, validaciones, referencias, versiones y dependencia entre entidades.
2. Primer tipo sencillo de contenido como prueba del editor, antes de abordar clases completas.
3. Hechizos, objetos, especies/razas, trasfondos, dotes y rasgos personalizados.
4. Subclases y clases: progresión 1–20, elecciones, recursos, prerrequisitos y efectos compatibles con el motor.
5. Importación/exportación de contenido original y restauración de versiones.
6. Opciones futuras de compartir contenido **solo tras** diseñar permisos, moderación, derechos y seguridad.

**Criterio de finalización inicial:** un usuario crea un contenido original desde la interfaz, lo valida, lo activa para su cuenta, lo utiliza en un personaje y puede editarlo/versionarlo sin alterar personajes ajenos ni perder sus datos históricos.

## 5. Líneas de trabajo posteriores o transversales

Las siguientes líneas siguen siendo posibles, pero **no se intercalan automáticamente** en la secuencia anterior:

- **Combate:** interfaz futura de apoyo a la partida; decisiones y acciones seguirán en manos de los jugadores.
- **UX y accesibilidad:** navegación con teclado, uso móvil, claridad de rasgos, formularios y respuesta de errores.
- **Exportación y portabilidad:** ficha de personaje, copia de seguridad y, cuando proceda, datos de contenido.
- **Despliegue y operación:** hosting, observabilidad, copias de seguridad, recuperación, límites de uso y protección de cuentas.
- **Seguridad y privacidad:** revisión periódica de autenticación, autorización, tratamiento de datos y dependencias.
- **Multiclase u otras variantes de reglas:** fuera del alcance comprometido por ahora; requieren decisión separada.

La prioridad entre estas líneas y los hitos principales deberá decidirse explícitamente si surge una necesidad bloqueante.

## 6. Calidad, documentación y evidencia del TFG

**En cada actualización:**

- Explicar objetivo, reglas o requisitos de referencia, decisiones, archivos afectados, limitaciones y riesgos.
- Aportar pruebas unitarias y de regresión para reglas nuevas y contratos existentes.
- Ejecutar `pnpm lint`, `pnpm test` y `pnpm build`; registrar el resultado y comprobar el estado de CI.
- Probar manualmente los recorridos nuevos en la interfaz y la persistencia real cuando se vea afectada.
- Actualizar los documentos normativos vigentes y este roadmap si cambia un hito o decisión.
- Conservar los registros históricos `PASO_XX` como cronología para la memoria del TFG.
- Registrar qué decisiones corresponden al equipo, qué fuentes se utilizaron y cómo se empleó la IA como herramienta de apoyo, sin atribuirle autoría académica.

**Registro sugerido por hito del TFG:** problema → alternativas → decisión y justificación → diseño → implementación → pruebas y resultados → limitaciones → siguiente mejora.

**Deuda documental actual:** revisar `docs/PLAN_DESARROLLO.md` (lista de fases antigua) y evitar que documentos históricos previos a la auditoría SRD del paso 84 se interpreten como estado normativo actual.

## 7. Estados y seguimiento

Estados permitidos: **pendiente**, **en curso**, **en verificación**, **completado**, **bloqueado**, **decisión abierta**.

| Hito | Estado inicial | Condición de cambio |
| --- | --- | --- |
| 1. Todas las clases SRD | **En curso** | Auditoría de todas las clases 1–20 superada |
| 2. Cuentas y personajes aislados | Pendiente | Aceptación de autenticación, API y aislamiento entre cuentas |
| 3. Modularidad por cuenta | Pendiente | Activación/desactivación segura y persistencia compatible |
| 4. Módulos privados de prueba | Pendiente | Pruebas modulares y revisión de derechos completadas |
| 5A. Más módulos privados | Decisión abierta | Elección posterior al hito 4 |
| 5B. Editor Homebrew | Decisión abierta | Elección posterior al hito 4 |

### Decisiones explícitamente pendientes

- Orden de las nueve clases SRD aún no modeladas tras completar Brujo.
- Proveedor de autenticación y arquitectura de cuentas.
- Formato final, instalación y gestión de versiones de módulos.
- Selección concreta de escenarios de prueba privados y verificación de derechos.
- Elección de camino A, camino B o ambos por etapas.
- Calendario, esfuerzo, alcance exacto del MVP público y prioridades de funcionalidades transversales.

---

## Referencias del repositorio

- [Alcance MVP](requisitos/ALCANCE_MVP.md)
- [Arquitectura modular SRD](architecture/ARQUITECTURA_MODULAR_SRD.md)
- [Arquitectura de progresión](architecture/ARQUITECTURA_PROGRESION_NIVELES.md)
- [Hoja común](architecture/ESTRUCTURA_HOJA_COMUN.md)
- [Auditoría SRD del paso 84](implementation/PASO_84_AUDITORIA_SRD_Y_ARQUITECTURA_MODULAR.md)
- [Paso 90: Brujo nivel 17](implementation/PASO_90_BRUJO_NIVEL_17_SRD.md)
- [Paso 91: Brujo nivel 18](implementation/PASO_91_BRUJO_NIVEL_18_SRD.md)
- [Paso 92: Brujo nivel 19](implementation/PASO_92_BRUJO_NIVEL_19_SRD.md)
- [Paso 93: Brujo nivel 20](implementation/PASO_93_BRUJO_NIVEL_20_SRD.md)
- [Avisos y atribuciones](../NOTICE.md)

**Regla de revisión:** cambiar esta hoja de ruta únicamente cuando se modifique una prioridad, se complete un hito o se tome una decisión antes abierta. Anotar fecha y fundamento del cambio en el commit correspondiente.

- **Paso 107:** Druida nivel 7, elección de Furia elemental, once preparados, 4+3+3+1 ranuras, quinto conjuro del terreno y Recuperación natural hasta cuatro niveles de ranuras. Cuatro fichas nuevas del nivel 4 se incorporan solo si falta su ID; el resto se reutiliza. Ver `docs/implementation/PASO_107_DRUIDA_7_FURIA_ELEMENTAL.md`.

- **Paso 108 (03/12/2026):** Druida nivel 8, segunda mejora/dote compartida, doce preparados, ranuras 4/3/3/2 y ocho formas conocidas hasta VD 1 con vuelo. Se añaden 39 fichas de bestias del SRD al Bestiario, sin duplicar registros. Próximo hito: nivel 9 y conjuros de nivel 5. Ver `docs/implementation/PASO_108_DRUIDA_8_DOTES_FORMAS_VOLADORAS.md`.

- **Paso 109 (03/12/2026):** Druida nivel 9, competencia +4, catorce preparados, ranuras 4/3/3/3/1 y sexto conjuro del terreno. Ocho nuevas fichas de nivel 5 en el Libro maestro, sin duplicados; Recuperación natural hasta cinco niveles de ranuras. Forma salvaje conserva sus límites. Próximo hito: nivel 10, Protección de la naturaleza, Auxilio de la Tierra 3d6 y nuevo truco. Ver `docs/implementation/PASO_109_DRUIDA_9_CONJUROS_NIVEL_5.md`.

- **Paso 110 (03/12/2026):** Druida nivel 10: cuatro trucos de clase (cinco con Mago de la naturaleza), quince preparados, ranuras 4/3/3/3/2, Protección de la naturaleza y Auxilio de la Tierra 3d6. Protección se deriva del terreno, no se persiste ni se duplica en el Bestiario. No hay nuevas bestias ni conjuros que añadir. Próximo hito: nivel 11 y magia de nivel 6. Ver `docs/implementation/PASO_110_DRUIDA_10_PROTECCION_NATURALEZA.md`.

- **Paso 111 (03/12/2026):** Druida nivel 11: dieciséis preparados ordinarios, ranuras 4/3/3/3/2/1 y tercer tramo de los trucos escalables. Siete fichas nuevas del nivel 6, tres reutilizadas. Recuperación natural suma hasta seis niveles de ranuras, excluyendo ranuras de nivel 6 o superior. Sin cambios de Forma salvaje ni conjuros del terreno. Próximo hito: nivel 12, tercera mejora o dote compartida. Ver `docs/implementation/PASO_111_DRUIDA_11_CONJUROS_NIVEL_6.md`.

- **Paso 112 (03/12/2026):** Druida nivel 12: tercera mejora de característica o dote compartida (tras niveles 4 y 8); recalcula puntuaciones, PG retroactivos, iniciativa, competencias y concesiones de magia según la elección. Mantiene dieciséis preparados, ranuras 4/3/3/3/2/1 y los límites de Forma salvaje. Descenso reversible y guardado esquema 5. Próximo hito: nivel 13, competencia +5 y magia de nivel 7. Ver `docs/implementation/PASO_112_DRUIDA_12_DOTES.md`.

- **Paso 113 (03/12/2026):** Druida nivel 13, competencia +5, diecisiete preparados ordinarios y ranuras 4/3/3/3/2/1/1. Dos fichas nuevas del nivel 7, cuatro reutilizadas. Recuperación natural admite siete niveles combinados y sigue excluyendo ranuras de nivel 6 o superior. Forma salvaje conserva sus límites. Próximo hito: nivel 14, Santuario de la naturaleza y Auxilio de la Tierra 4d6. Ver `docs/implementation/PASO_113_DRUIDA_13_CONJUROS_NIVEL_7.md`.

- **Paso 114 (04/12/2026):** Druida nivel 14, Santuario de la naturaleza con estado manual de zona activa, duración y presencia; cobertura media contextual en Principal y resistencia del terreno para aliados indicados en mesa. Auxilio de la Tierra escala a 4d6. Se conservan 17 preparados, 17 ranuras y ocho formas conocidas. Descenso reversible y guardado esquema 5. Próximo hito: nivel 15, Furia elemental mejorada y conjuros de nivel 8. Ver `docs/implementation/PASO_114_DRUIDA_14_SANTUARIO_NATURALEZA.md`.

- **Paso 115 (05/12/2026):** Druida nivel 15, dieciocho preparados ordinarios y ranuras 4/3/3/3/2/1/1/1. Furia elemental mejorada: Golpe primigenio 2d8 (4d8 crítico), o +300 pies al alcance elegible de trucos de Druida conocidos por clase o terreno; sin nueva elección ni cambio en las fichas del Libro maestro. Tres fichas nuevas del nivel 8 y cinco reutilizadas. Recuperación natural hasta ocho niveles combinados, sin ranuras de nivel 6 o superior. Descenso reversible y guardado esquema 5; conserva el Santuario. Próximo hito: nivel 16, cuarta mejora o dote. Ver `docs/implementation/PASO_115_DRUIDA_15_FURIA_ELEMENTAL_MEJORADA.md`.

- **Paso 116 (10/12/2026):** Druida nivel 16, cuarta mejora de característica o dote compartida (tras niveles 4, 8 y 12). Recalcula características, PG, iniciativa, competencias y concesiones de magia; mantiene 18 preparados ordinarios, 18 ranuras, tres cargas y ocho formas conocidas. Descenso reversible y guardado esquema 5; conserva el Santuario y los recursos compatibles. Sin cambios en Bestiario ni Libro maestro. Próximo hito: nivel 17 y conjuros de nivel 9. Ver `docs/implementation/PASO_116_DRUIDA_16_DOTES.md`.

- **Paso 117 (10/12/2026):** Druida nivel 17: competencia +6, diecinueve preparados, ranuras 4/3/3/3/2/1/1/1/1, cuatro cargas de Forma salvaje y escalado común de trucos. Dos nuevas fichas de nivel 9 y dos reutilizadas. Recuperación natural hasta nueve niveles combinados; excluye ranuras de nivel 6 o superior. Descenso reversible y esquema 5; Bestiario sin cambios. Próximo hito: nivel 18 y Conjuros de bestia. Ver `docs/implementation/PASO_117_DRUIDA_17_CONJUROS_NIVEL_9.md`.

- **Paso 118 (11/12/2026):** Druida nivel 18: veinte preparados ordinarios y ranuras 4/3/3/3/3/1/1/1/1. Conjuros de bestia permite lanzar magia en Forma salvaje, excepto con componentes materiales con coste indicado o consumidos; Hechizos muestra avisos de acuerdo con la transformación y conserva las tiradas manuales. La tercera ranura de nivel 5 se inserta sin cambiar los gastos de los niveles 6–9, y la bajada elimina solo esa ranura. La hoja agrupa ranuras mediante el motor. Se conserva el esquema 5; no se amplían el Bestiario ni el Libro maestro. Próximo hito: nivel 19, beneficio épico o dote alternativa compartida. Ver `docs/implementation/PASO_118_DRUIDA_18_CONJUROS_BESTIA.md`.

- **Paso 119 (11/12/2026):** Druida nivel 19, beneficio épico **o** dote alternativa mediante `applyLevel19Choice` y los catálogos existentes. Veintiún preparados, ranuras 4/3/3/3/3/2/1/1/1 y Recuperación natural de hasta diez niveles combinados. Visión verdadera de 60 pies y resistencias de Espíritu nocturno según iluminación declarada; tiradas de Destino y Recuperación de conjuros manuales. Se inserta la segunda ranura de nivel 6 sin alterar los gastos de niveles 7–9 y se restaura el nivel 18 al descender. Esquema 5 compatible; sin cambios en Bestiario ni Libro maestro. Próximo hito: nivel 20 y Archidruida. Ver `docs/implementation/PASO_119_DRUIDA_19_BENEFICIO_EPICO.md`.

### Paso 120 · Druida nivel 20 — Archidruida

Progresión 1–20 modelada, incluida la subclase Círculo de la Tierra. 22 preparados ordinarios y 22 ranuras ordinarias. Archidruida recupera un uso de Forma salvaje al tirar iniciativa sin cargas, permite convertir cargas en una ranura adicional y registra Longevidad. El estado opcional de la ranura es independiente del vector de ranuras ordinarias; se mantiene el esquema 5. Validación aislada de cinco pruebas nuevas y cinco de regresión; aceptación local, Vitest completo, lint y build pendientes. Próximo hito: auditoría integral del Druida (reglas, catálogo, equipo, forma activa y persistencia) antes de cerrar la cuarta clase. Ver `docs/implementation/PASO_120_DRUIDA_20_ARCHIDRUIDA.md`.

### Paso 121 — Auditoría Druida 1–20 (primera entrega)

Contraste de tabla de progresión, lista de conjuros y Círculo de la Tierra con el SRD 5.2.1, pp. 41–46. Correcciones de creación de ranura por Resurgimiento salvaje y mínimo de PG por nivel; pruebas transversales propuestas. Incluye proyección efectiva de Forma salvaje, Compañero salvaje y avisos de Conjuros de bestia contrastados con las listas SRD. Pendientes ejecución local, efectos situacionales/equipo de la forma y revisión individual de bloques/componentes. No se declara cerrado el Druida ni se decide la siguiente clase. Ver `docs/implementation/PASO_121_AUDITORIA_DRUIDA.md`.

### Paso 122 — Auditoría del Druida (segunda entrega)
Se contrasta el catálogo de 64 bestias individuales de VD 0–1 del capítulo de animales del SRD, se añade la Mosca gigante del bloque de la figurilla de ébano y se completan rasgos y acciones resumidos en fichas existentes y se añaden metadatos de componentes con coste/consumo para Conjuros de bestia. Se registra explícitamente el equipo de Forma salvaje y se proyecta la CA efectiva sin modificar el inventario natural. Pendientes las pruebas completas y aceptación local, la revisión de interacciones específicas de otros objetos y efectos de mesa y la cobertura individual de todos los textos de conjuros; no se declara cerrada la clase. Ver `docs/implementation/PASO_122_AUDITORIA_DRUIDA_EQUIPO_BESTIARIO.md`.

### Paso 123 — Cierre técnico propuesto de la auditoría Druida
Se agrupan interacciones y cierre en una entrega. Se corrigen CA y salvaciones con objetos ya existentes, escudo mágico, separación de defensas naturales/forma activa, elección de PG temporales, comparación de competencias y discrepancias concretas de conjuros; se mantiene el contrato de no automatizar combate. Catálogos: 124 referencias de clase y 137 con terrenos, 65 bestias individuales, esquema 5. No se amplía el sistema de objetos mágicos. Ver docs/implementation/PASO_123_CIERRE_AUDITORIA_DRUIDA.md. Cierre del alcance funcional condicionado a aceptación local (lint, test, build y revisión visual); no implica certificación de todas las redacciones de conjuros, ni de funcionalidades transversales aún no implementadas. Siguiente decisión tras aceptación: elegir la quinta clase SRD.

### Paso 124 — Ajustes de aceptación del Druida y contratos transversales

Se corrige la visibilidad de trucos, se permite aprender/olvidar/preparar/despreparar conjuros del catálogo sin límites reglamentarios bloqueantes, se preservan historiales flexibles, se agrupan intercambios de Resurgimiento por nivel, se integra Golpe primigenio en daño y se comparten cargas y descansos. Santuario queda en Rasgos. Se documenta el contrato para futuras clases: libertad de mesa, tiradas integradas, recursos únicos y descansos globales. Pendiente aceptación local (lint, test, build y revisión visual). La quinta clase sigue sin decidirse. Ver docs/implementation/PASO_124_AJUSTES_DRUIDA_DESCANSOS.md.

### Paso 125 — Efectos de conjuros declarados
Antes de comenzar la quinta clase, se incorpora un contrato compartido de efectos de ataque con Garrote mágico, Maleficio, Arma mágica, Conjurar elementales menores y Agrandar/reducir. El escalado de elementales menores se corrige al SRD 5.2.1. Se aplican por proyección en las hojas existentes; no hay nuevo sistema de combate ni multiclase. Pendiente aceptación de integración y revisión futura de otros conjuros situacionales e instantáneos, persistencia de efectos y fuentes múltiples. Ver docs/implementation/PASO_125_EFECTOS_CONJUROS_ATAQUES.md.

### Paso 126 — Quinta clase
Inicio del Monje, nivel 1 y guardado v6. Siguiente: nivel 2 (Concentración, movimiento sin armadura, Metabolismo extraordinario), después Mano Abierta en nivel 3. La integración pendiente del paso 125 se reconcilia con el commit publicado, sin alterar los cuatro archivos nuevos ya versionados. Ver docs/implementation/PASO_126_MONJE_NIVEL_1.md.


### Paso 127 — Monje nivel 2

Concentración, movimiento sin armadura y Metabolismo extraordinario; progresión reversible 1↔2 con el asistente común. Ataques simplificados por perfil automático, sin opciones redundantes. Aceptación de integración pendiente. Siguiente: nivel 3, Guerrero de la Mano Abierta y Desviar ataques. Ver [PASO_127_MONJE_NIVEL_2.md](implementation/PASO_127_MONJE_NIVEL_2.md).


### Paso 128 — Monje nivel 3

Guerrero de la Mano Abierta, Desviar ataques y concentración máxima 3. Transición reversible, guardado v6 y galería. Corrección del test transversal 70 no versionada en el paso 127. Aceptación local pendiente. Siguiente: nivel 4, dote o mejora de característica y Caída lenta. Ver [PASO_128_MONJE_NIVEL_3.md](implementation/PASO_128_MONJE_NIVEL_3.md).
