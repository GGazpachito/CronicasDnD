# Arquitectura del programa base SRD y futuros módulos de contenido

**Contrato de referencia, decisión arquitectónica 84 · 27 de noviembre de 2026.**

## 1. Decisión de producto

CrónicasDnD se desarrollará como **editor de personajes D&D 5e 2024 de núcleo estable y contenido ampliable**:

1. **Programa base:** únicamente reglas y materiales publicados en **SRD 5.2.1** bajo Creative Commons Atribución 4.0 Internacional. Este contenido está disponible desde el inicio y no requiere activar expansiones.
2. **Módulos opcionales:** paquetes identificables, versionados y activables por cuenta que aportan clases, subclases, especies, dotes, conjuros, invocaciones, objetos, monstruos u otras fichas. Cada módulo debe disponer de una base de derechos válida para su distribución.
3. **Contenido de usuario (futuro):** datos originales y caseros separados del catálogo oficial, con procedencia visible.

**Estado real en el paso 84:** solo existe el paquete activo `srd-5.2.1`. La activación por usuario, instalación, desinstalación y combinación de paquetes son diseño futuro, **no funcionalidades implementadas**. La declaración de identidad del núcleo está en `packages/rules-engine/src/content-packs.ts`.

**Límite jurídico y técnico:** el hecho de distribuir reglas dentro de un módulo, permitir que cada usuario lo active o no cobrar por el servicio **no autoriza** reproducir libros no incluidos en el SRD. Una extensión comercial requeriría autorización o licencia adecuada; para una aportación casera deben verificarse los derechos del autor. No se incorporarán paquetes no autorizados a los recursos suministrados por el servidor.

### Principio de libertad del jugador (decisión 97 · 30-11-2026)

**CrónicasDnD es una hoja de apoyo, no un videojuego ni un árbitro de reglas.** El catálogo SRD sirve para explicar cómo se juega conforme a sus reglas, pero el director de juego y los jugadores pueden acordar excepciones. Cuando una regla no es imprescindible para interpretar los datos, la interfaz debe permitir la elección y **mostrar la regla como orientación, no como bloqueo**.

| Situación | Respuesta de la aplicación |
| --- | --- |
| Una elección se aparta de un requisito del SRD pero los datos siguen siendo utilizables | Mostrar una advertencia explicada y su fuente; permitir continuar, editar y guardar |
| Datos dañados, identificadores de contenido inexistentes, tipos incompatibles o cantidades que no se pueden representar | Rechazar la operación con un mensaje preciso; nunca guardar una estructura corrupta |
| Efecto pasivo, aritmético y determinista de una elección | Calcularlo o ajustar sus tiradas desde el módulo correspondiente |
| Acción activa, elección de objetivo, adjudicación de una condición o una excepción acordada en mesa | Informar y dejar la decisión y su activación al jugador; no ejecutarla automáticamente |

**Implementación gradual:** el paso 97 introduce el contrato compartido `RuleAdvisory` y lo usa en el Pacto del Tomo (momento del descanso y conjuros previamente preparados). El resto de los validadores históricos de creación y progresión aún incluyen restricciones SRD bloqueantes; se revisarán progresivamente antes de afirmar que el programa entero permite todas las excepciones de mesa. Esta decisión no habilita conjuros ni clases no presentes en los catálogos distribuidos ni añade materiales ajenos al SRD.

## 2. Límites del contenido base verificados

Referencias oficiales: [SRD 5.2.1](https://www.dndbeyond.com/srd), [PDF inglés](https://media.dndbeyond.com/compendium-images/srd/5.2/SRD_CC_v5.2.1.pdf), [PDF español](https://media.dndbeyond.com/compendium-images/srd/5.2/SP_SRD_CC_v5.2.1.pdf).

| Área | Base SRD que implementa el proyecto | Exclusión aplicada en el paso 84 |
| --- | --- | --- |
| Clases y subclases | Guerrero/Campeón 1–20, Mago/Evocador 1–20, Brujo/Patrón Infernal 1–20 (actualización 93) | No se añaden otras subclases del PHB |
| Origen | Humano, elfo, enano, mediano; Acólito, Criminal, Erudito y Soldado | No se añaden especies ni trasfondos externos |
| Dotes de origen | Alerta, Iniciado en la Magia, Ataque salvaje, Competente | Artesano, Sanador, Afortunado, Músico, Peleador de taberna, Duro |
| Estilos de combate | Tiro con arco, Defensa, Combate con arma a dos manos, Combate con dos armas | Combate a ciegas, Duelo, Intercepción, Protección, Combate arrojadizo, Combate sin armas |
| Beneficios épicos | Pericia en combate; también Recuperación de conjuros y Visión verdadera en Mago | Fortaleza y Velocidad |
| Conjuros de Mago | **217 conjuros de los niveles 0–9**, mismos identificadores y niveles que la tabla SRD | 25 conjuros extra; véase registro de auditoría |
| Conjuros de Brujo | Trucos y niveles 1–9 del SRD (Arcanum de nivel 9 desde Brujo 17); invocaciones según disponibilidad | 18 referencias de conjuros extra, incluidas tres fichas exclusivas, retiradas en el paso 84 |
| Iniciado en la Magia | Listas SRD de Clérigo, Druida y Mago, trucos y conjuros de nivel 1 | Trucos externos de las tres listas |
| Bestiario | 7 familiares especiales de Pacto de la Cadena y 15 comunes/históricos | Renacuajo slaad |
| Objetos, armas, armaduras y estado | Catálogos y cálculos declarados en el motor, siempre limitados al SRD | No se deben añadir materiales comerciales sin procedencia y validación |

La cantidad de conjuros de clase puede ampliarse mediante módulos en una fase posterior; **el motor de reglas no debe volver a acoplarse a listas procedentes de un manual comercial**.

### Limitaciones funcionales del núcleo

- El Guerrero mantiene un selector de las cuatro dotes de origen; no se eliminan las competencias y las elecciones de `Iniciado en la Magia` o `Competente`.
- Los asistentes del Humano en Mago y Brujo aún limitan parte de sus dotes de origen a Alerta y Ataque salvaje. **Lecciones de los Primeros**, en cambio, ya admite las cuatro dotes SRD con sus parámetros desde el paso 96. La ampliación pendiente de las otras pantallas pertenece al núcleo, no a un módulo externo.
- Los beneficios épicos y las dotes generales no implementados se seguirán incorporando exclusivamente cuando figuren en el SRD.
- Se conserva la interfaz y el comportamiento común de subida/bajada de nivel, selección de media o dado de golpe, hoja, tiradas, descansos y fichas de acompañantes.

## 3. Separación futura de las capas

```mermaid
flowchart TD
    A["Cuenta del jugador"] --> B["Activaciones por usuario"]
    C["Núcleo SRD 5.2.1"] --> D["Resolutor de catálogo permitido"]
    B --> D
    E["Módulos adicionales autorizados"] --> D
    D --> F["Motor de reglas y validadores"]
    F --> G["Asistentes y hoja compartida"]
    F --> H["Bestiario y acompañantes"]
```

**Núcleo de reglas:** dados, características, competencia, defensa, turnos, inventario, persistencia, resolución de acciones y contrato común de progresión, independientes de la procedencia del contenido.

**Registro de contenidos:** todos los materiales se declaran una sola vez con `packId`, `contentId`, versión y fuente. Una clase referencia conjuros, dotes y monstruos del registro; no mantiene copias paralelas de sus definiciones.

**Aplicación concreta (paso 101):** el registro efectivo de conjuros existente es `SHARED_SPELL_RULES` con índice `SHARED_SPELL_BY_ID` y listas de acceso `SHARED_CLASS_SPELL_LISTS`. `/spells` consulta el mismo registro que las pestañas personales, sin tener permiso para aprender, preparar o gastar ranuras. Las clases siempre filtran y derivan su propia selección con el mismo `SpellLibraryPanel` y las reglas de su motor; por ejemplo, los conjuros temporales de origen del Guerrero se proyectan como una concesión individual y no como un catálogo alternativo. Antes de incorporar un conjuro nuevo se comprueba su ID en el índice para evitar duplicados. Este contrato se extenderá al resolutor por módulos y cuentas cuando esos hitos estén implementados.

**Vista:** formularios, fichas de criaturas y asistentes consumen únicamente opciones resueltas para la cuenta actual. No hacen supuestos de que un libro esté instalado ni codifican un repertorio exclusivo de una clase.

**Contrato de creación y edición, actualización 88:** toda clase presente o futura ofrece sus elecciones iniciales dentro de `CharacterCreationDialog`, un `<dialog>` accesible y separado de las siete pestañas de la hoja. La ficha comienza oculta mientras no se han confirmado las elecciones; al confirmar, se muestra la pestaña Principal. Editar abre el mismo marco con los valores actuales y permite cancelar restaurando las elecciones anteriores. Ninguna clase debe incrustar su editor en Principal ni modificar elecciones de subidas anteriores desde ese editor. El botón común `CharacterHeader` dice «Subir de nivel» y abre el asistente de progresión específico de la clase, siempre dentro de `LevelUpDialogFrame`. El botón «Guardar elecciones» confirma solamente el borrador de la ficha en memoria; la persistencia en PostgreSQL se sigue ejecutando explícitamente con `SaveLoadPanel`. La hoja y el motor de reglas no requieren cambiar al incorporar módulos autorizados.

**Convención visual ratificada tras el ajuste 88.2:** el formulario interno de toda clase se construye con `wizard-editor panel`, una cabecera de clase y las rejillas adaptables `wizard-editor-grid`. Se muestra primero identidad y origen frente a características y competencias; después aparecen opciones propias de clase, conjuros y equipo según proceda. No se utilizan navegaciones por pasos particulares dentro de la creación: todo el formulario es desplazable y termina en el único botón «Guardar elecciones» del marco común. Las diferencias de reglas cambian los campos, no la jerarquía ni el comportamiento del editor.

### Estándar obligatorio de incorporación de clases (ratificado en los pasos 88.2 y 89)

Toda clase nueva —o refactorización de una existente— cumplirá **dos contratos distintos, complementarios y compartidos**:

| Operación | Contenedor único | Contrato de interacción | Responsabilidad propia de clase |
| --- | --- | --- | --- |
| Crear personaje | `CharacterCreationDialog` + `wizard-editor panel` y `wizard-editor-grid` | Ventana separada de la ficha, formulario desplazable de dos columnas en escritorio, una en móvil, guardar/cancelar | Catálogos permitidos, elecciones iniciales, validación y cálculo |
| Editar creación | El mismo `CharacterCreationDialog`, precargado | Se trabaja sobre borrador; cancelar conserva lo anterior; guardar aplica y muestra Principal | Campos y prerrequisitos de las elecciones de origen |
| Subir de nivel | `LevelUpDialogFrame` + `LevelUpHitPointsPicker` | Novedades → elecciones → confirmación; solo el último paso modifica el estado | Progresión SRD, competencias, hechizos, invocaciones y PG |
| Bajar de nivel | `LevelDownDialog` + `LevelDownSummary` | Vista previa de pérdidas, cambios y conservación; requiere confirmación explícita | Historial reversible, opciones previas y recursos compatibles |
| Consultar personaje | `SharedPrincipalSheet`, `CharacterHeader`, pestañas compartidas | La ficha es de **consulta, tiradas y recursos**, no un formulario permanente de creación | Paneles de rasgos y acciones exclusivas de clase dentro de las pestañas |

**Invariantes verificables para cada clase:** mismo orden visual de identidad/origen y características/competencias; ninguna segunda barra de navegación propia en creación; mismas etiquetas «Guardar elecciones» y «Subir de nivel»; cancelación sin aplicar borradores; validación **también en el motor**; inventario, compañeros y recursos conservados al editar o progresar; persistencia explícita separada en `SaveLoadPanel`; misma adaptación responsive; ausencia de estilos/diálogos alternativos de Guerrero, Mago, Brujo o clases futuras.

El adaptador de clase solo suministra **datos permitidos, componentes de elecciones específicos y funciones puras de cálculo/validación**. No puede redefinir el ciclo de vida ni el marco modal común. Las fichas o módulos autorizados adicionales se integrarán en los mismos resolutores de catálogo y asistentes, sin introducir nuevas formas de crear, editar o subir de nivel. Las pruebas de aceptación deben recorrer crear → cancelar → editar → guardar → subir → bajar → serializar → restaurar, para **cada clase**.

**Persistencia:** registrar el identificador lógico y la versión de origen de cada opción adquirida; no duplicar fichas enteras. Las decisiones de progresión y los datos manuales del jugador siempre viven separados del catálogo.

**Procedencia y derechos:** cada paquete debe declarar su título, versión, URL de fuente, licencia, declaración de derechos, dependencias y categorías. `content-packs.ts` define el contrato preliminar. Este metadato **no constituye** por sí mismo autorización de uso: las licencias y los archivos deben revisarse antes de publicarse.

## 4. Resolución, activación y desactivación proyectadas

1. Cargar el paquete base validado, siempre activo.
2. Consultar los paquetes autorizados activados en la cuenta.
3. Validar manifiesto, integridad, dependencias, derechos y compatibilidad de versión.
4. Construir una vista del catálogo por **IDs estables y espacios de nombres**; rechazar colisiones de IDs y definiciones conflictivas.
5. Filtrar opciones por clase, nivel, requisitos, reglas y activación; reutilizar en la interfaz los componentes existentes.
6. Al desactivar un módulo, **no borrar automáticamente los personajes ni sus elecciones**. Marcar referencias como `contenido no disponible`, conservar el dato y ofrecer una migración explícita si procede.

No se aceptarán instrucciones ejecutables, scripts ni JSX dentro de los datos de un módulo. Los contenidos son **datos validados**, y las reglas de cálculo se implementan mediante operaciones declarativas o código propio revisado. Las acciones activas de partida siguen siendo decisión del jugador.

## 5. Plan de migración de personajes existentes

Los personajes creados con versiones anteriores pueden conservar selecciones como `tough`, `fortitude`, `speed`, `slaad_tadpole` o conjuros ya retirados del núcleo.

**Política obligatoria:** no modificar registros de Prisma ni borrar guardados al actualizar el catálogo. Mantener las estructuras de estado antiguas que sean necesarias para poder detectar versiones anteriores; al abrir un personaje, señalar las referencias no disponibles y ofrecer:

- Copia de seguridad/exportación del personaje original.
- Sustitución voluntaria por una alternativa válida del núcleo, preservando el resto de elecciones cuando sea posible.
- Reincorporación futura si un módulo **legalmente autorizado** aporta el ID y las reglas necesarias.

Una conversión automática silenciosa podría alterar PG, ataques, repertorios o la historia de subidas y bajadas de nivel. Esta migración visual aún queda pendiente; mientras tanto, un guardado con una elección retirada puede ser rechazado por la validación actual y debe explicarse al usuario.

## 6. Contratos de pruebas y documentación del TFG

Pruebas obligatorias al incorporar cada módulo: procedencia y derechos; unicidad de IDs; rechazo de opciones no activas; respeto a prerrequisitos; aislamiento entre usuarios; progresión reversible con datos adquiridos; guardado/restauración; ordenación del Bestiario; compatibilidad de fichas y tiradas; y ausencia de mutaciones de datos de módulos durante la partida.

**Prueba base del paso 84:** `packages/rules-engine/tests/srd-base-84.test.ts`. **Revisión de correspondencia con la lista SRD:** `node scripts/audit-srd-spells.mjs <texto extraído del PDF inglés mediante pdftotext -raw>`. El script compara 217 nombres oficiales, niveles e identificadores, con tabla de equivalencias para conjuros cuyos nombres comerciales cambiaron en el SRD.

Para la memoria del TFG registrar: problema de acoplamiento entre reglas y contenido licenciado; normalización de entidades y separación de responsabilidades; migraciones sin pérdida; resolución de dependencias; validaciones y protección frente a datos arbitrarios; pruebas de regresión; limitaciones legales, éticas y técnicas; resultados de cobertura de catálogo base.

## 7. Atribución del contenido SRD

Esta obra incluye material procedente del documento de referencia del sistema 5.2.1 («SRD 5.2.1») de Wizards of the Coast LLC, disponible en https://www.dndbeyond.com/srd. La licencia del SRD 5.2.1 se concede de acuerdo con la licencia internacional de Atribución 4.0 de Creative Commons, disponible en https://creativecommons.org/licenses/by/4.0/legalcode.

Se han realizado selecciones, adaptaciones de presentación, denominaciones y resúmenes propios en español, junto con cálculos y mecanismos de interacción originales. Deben mantenerse esta atribución, los enlaces a la licencia y la indicación de modificaciones en la distribución y la interfaz «Acerca de» del programa, así como verificar la redacción exacta requerida por la licencia aplicable.

### Paso 124 — Libertad de mesa y economía visual

Los límites de cantidad, lista y nivel de conjuros son referencias y se presentan mediante RuleAdvisoryList. Un dato conocido y representable no se rechaza por apartarse de la progresión SRD; sí se rechazan IDs inexistentes, duplicados y categorías incompatibles. Este contrato debe aplicarse a las nuevas clases. El prototipo no altera automáticamente las ranuras al aprender un conjuro de nivel superior.

Un rasgo sin tirada propia ni recurso propio no requiere un panel independiente: se documenta en Rasgos, usa los recursos generales y se resuelve en mesa. Si concede dados adicionales al ataque, se integra como modificador opcional en el módulo de ataque. Un descanso corto o largo es una acción de toda la hoja, no un reinicio de un componente: el adaptador de clase coordina todos los recursos modelados y todas las vistas comparten ese estado.

### Paso 125 — Efectos de conjuros que modifican ataques
Los conjuros que cambian el perfil de arma o añaden daño a impactos se registran por ID estable en spell-attack-effects.ts. No son tiradas de daño independientes. Las fichas personales declaran activación mediante casilla; cada efecto tiene configuración y ámbito, y las declaraciones coexistentes se combinan sin exclusión de concentración, lista de clase o multiclase. Los requisitos del SRD son orientativos. Los efectos de sustitución no se suman como dados adicionales: se transforma el perfil base, luego se agregan las partes de daño por impacto. Las condiciones del objetivo se declaran en cada tirada, sin adjudicación automática. La sesión de efectos pertenece a la ficha, no a cada pestaña. No se guarda todavía; al cargar otra ficha se limpia. En descansos se revisa su duración manualmente. El futuro estado persistente deberá identificar origen, instancia y objetivo sin restringir excepciones de mesa.

### Paso 126 — Monje
El adaptador character-origin calcula origen sin fabricar otra clase. El Monje usa el perfil de ataque compartido SheetAttackProfile, incluyendo ataques virtuales que no son inventario. La magia de origen usa la biblioteca y efectos de sesión comunes. Esquema 6, sin migración SQL. El nivel 1 es el único jugable; la tabla de 20 niveles es referencia, no una implementación de rasgos futuros.


### Paso 127 — Simplificación de elecciones y presentación

Las decisiones de cálculo que tengan una alternativa claramente favorable se resuelven por defecto en el perfil derivado (Monje: mayor FUE/DES y dado de mayor daño medio cuando corresponde Artes marciales). No se duplican selectores de reglas ni se incluyen instrucciones genéricas sobre la adjudicación de la mesa en cada módulo. Los avisos útiles expresan las condiciones concretas; las elecciones de equipo no se bloquean por falta de entrenamiento. Se mantienen las elecciones que cambian el efecto, las tiradas y los recursos que realmente necesita el jugador. Esta simplificación no introduce automatización de turnos, objetivos o concentración.


### Paso 128 — Reacciones y rasgos de subclase

La reacción Desviar ataques ofrece una reducción y una redirección en Recursos, con gasto explícito del contador general. No se introduce un estado de turno, objetivo o daño recibido. Técnica de la Mano Abierta no tiene módulo propio: sus efectos se describen en Rasgos, con CD derivada. El identificador de subclase se valida al nivel de desbloqueo y se conserva en la instantánea.
