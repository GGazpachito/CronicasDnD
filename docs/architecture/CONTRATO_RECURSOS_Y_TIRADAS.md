# Contrato de recursos y tiradas (paso 129)

Este documento complementa `ESTRUCTURA_HOJA_COMUN.md`, `ARQUITECTURA_MODULAR_SRD.md` y `ARQUITECTURA_PROGRESION_NIVELES.md`. En caso de contradicción sobre los siguientes puntos, prevalece la decisión más reciente de este paso.

## Recursos de clase

- El apartado Recursos contiene únicamente los recursos y controles de tiradas propios de la clase. No se crean contadores ni paneles individuales para rasgos que no los necesitan.
- Los dados de golpe totales se muestran únicamente como dato informativo. No se muestran dados restantes, selector de gasto ni tirada de curación por descanso corto en Recursos del Monje. Su gestión durante la partida corresponde al jugador, utilizando el ajuste de PG existente para registrar la curación.
- Los dados naturales seleccionados al subir de nivel son un concepto diferente: permanecen registrados para calcular el máximo de PG y sus modificaciones retroactivas. No se eliminan del contrato de progresión.
- Los botones de descanso siguen siendo globales a la hoja. En el Monje, el corto restaura concentración sin curar PG; el largo restaura PG, concentración, uso de Metabolismo extraordinario y demás estados previamente contemplados. No se modifican las hojas de otras clases en este paso; la misma política de Recursos deberá aplicarse en sus siguientes revisiones.
- Se conserva `spentHitDice` en el esquema 6 y el argumento opcional `rolls` de `shortRestMonk` para compatibilidad con los guardados y pruebas existentes. No se utiliza ese contador para presentar disponibilidad ni se ofrece su gestión desde la interfaz del Monje. No requiere migración ni eliminación de datos.

## Resultados de tiradas

- Las tiradas de reducción y redirección de Desviar ataques se presentan mediante `WeaponRollCards`, con dados individuales, modificador, fórmula y total destacados. La redirección muestra CD de DES y tipo de daño original.
- La presentación no debe implementar de nuevo las fórmulas: utiliza los resultados del motor. El gasto de concentración y la validación permanecen en la acción `redirectMonkAttack`.
- Un rasgo con valor fijo, como Caída lenta, se presenta en Rasgos con su valor calculado, sin botón para tirar ni recurso inventado.
- Se conserva la simplificación del paso 127: los perfiles de ataque eligen automáticamente las alternativas favorables cuando corresponden, sin selectores redundantes; los textos muestran solamente las reglas necesarias.

## Entrega de actualizaciones

Desde el paso 129, el formato de entrega es un ZIP incremental con archivos fuente completos, en sus rutas relativas al repositorio, para copia manual. No incluye aplicadores, comandos de sustitución ni operaciones automáticas de Git. Se revisan los archivos locales antes de reemplazarlos para no perder ediciones propias. El commit y la validación siguen siendo explícitos.

## Paso 130: recursos propios de subclase y elección de daño

- Un rasgo que consume un recurso compartido sin tirada propia (Golpe aturdidor) queda en Rasgos, con coste y CD calculada. Ataque adicional se muestra como número de ataques por acción de Ataque y no introduce gestión de turnos ni tiradas múltiples automáticas.
- Golpes potenciados añade una elección de tipo de daño al golpe sin armas, no al resto de armas: normal (contundente) o fuerza. Es una elección de sesión, no un atributo persistente; se inyecta en el perfil proyectado de `BasicWeaponAttacks` antes de aplicar efectos de conjuros. No altera dados, característica o bonificación; no requiere que Artes marciales esté activa.
- Plenitud corporal posee un contador propio por descanso largo y una tirada de curación en Recursos. Se guarda el número de usos gastados (`wholenessOfBodySpent`) desde nivel 6. El máximo se deriva de SAB (mínimo 1). Reducir SAB no devuelve usos ni invalida la ficha; el disponible se limita a cero. La curación usa el dado marcial vigente + SAB (mínimo 1), respeta PG máximos y no consume concentración ni dados de golpe. Se permite marcar usos manualmente y revertir una marca; la recuperación manual de usos no revierte curaciones.
- La tarjeta de Plenitud corporal utiliza `WeaponRollCards` y distingue la tirada reglamentaria de los PG realmente recuperados. El descanso corto no repone este recurso; el largo sí. Los controles de dados de golpe no se reintroducen.
- Se agrupan dos niveles de desarrollo por actualización, conservando el asistente de subida/bajada de un solo nivel y el ZIP de archivos completos sin aplicador.

## Paso 131: Evasión y mejoras acumuladas

- Evasión aparece en Rasgos desde nivel 7. Modifica el resultado de determinados efectos con salvación de Destreza, no concede resistencia permanente ni cambia el bonificador de salvación. No crea controles de daño, contador o tirada propios.
- Las mejoras de nivel 4 y 8 se guardan por separado y se aplican cronológicamente al origen. Las dotes posteriores reciben el contexto de las anteriores; las competencias no se duplican y la magia conserva la instancia de nivel. La bajada 8→7 retira solo la segunda elección.
- El máximo de Plenitud corporal depende de SAB vigente; los usos gastados se conservan en 6↔7↔8. Se mantiene la misma política de descanso y recursos de clase.

## Paso 132: técnicas de concentración intensificadas

- Movimiento acrobático (nivel 9) se proyecta según armadura/escudo, no según armas. No añade una velocidad de escalada o nado independiente. Autorrestauración (nivel 10) se describe como eliminación de una condición al final del turno y excepción de Agotamiento por falta de comida/bebida; no concede inmunidades permanentes.
- Ráfaga de golpes y Paso del viento actualizan sus rasgos existentes. Defensa paciente intensificada añade una sola acción explícita en Recursos: 2 dados marciales de PG temporales por 1 punto del contador común. Usa el motor puro y WeaponRollCards; no crea un contador nuevo ni cura PG actuales. Los PG temporales no se acumulan: se conserva la cifra mayor. No se aplica automáticamente Esquivar ni Destrabarse.
- Se preservan ambas dotes, los usos gastados y el esquema 6 al subir/bajar entre 8, 9 y 10. Los PG temporales existentes permanecen aunque se retire la capacidad que los generó. No se restablecen los dados de golpe en Recursos.

## Paso 133: dado marcial y tercera elección de mejora

- Paso veloz (Mano Abierta, nivel 11) figura en Rasgos: permite usar Paso del viento inmediatamente después de otra acción adicional distinta de Paso del viento. No se crea contador, tirada ni control de acciones; se conserva el coste normal de la variante elegida.
- Dado marcial d10 desde nivel 11: golpe sin armas, redirección, Plenitud corporal, Metabolismo extraordinario y Defensa paciente (2d10) usan el mismo valor derivado. Desviar ataques conserva su dado de reducción d10, independiente del dado marcial.
- `level12Improvement` es una tercera elección independiente. El motor aplica niveles 4, 8 y 12 en orden, aportando a cada dote el contexto de las anteriores; las competencias y fuentes mágicas conservan su proyección común. El retroceso 12→11 retira exclusivamente esa elección; 11→10 retira Paso veloz y vuelve al dado marcial d8. No se reinician los recursos gastados, ni se alteran los PG temporales previamente obtenidos. Esquema 6 compatible con niveles anteriores.

## Paso 134: salvaciones y Desviar energía

- Desviar energía (nivel 13) amplía Desviar ataques a impactos de cualquier tipo de daño. La reacción, fórmula de reducción, condición de redirección, coste, CD y presentación común no cambian. No es una resistencia permanente ni permite reducir daño ajeno a impactos de ataque.
- Superviviente disciplinado (nivel 14) deriva competencia en las seis salvaciones de característica sin duplicar la competencia previa, preserva sus modos y bonificadores de equipo. La repetición de una salvación fallida usa un punto del contador existente y el resultado nuevo, sin detectar automáticamente la CD. En ventaja/desventaja se elige un único dado para sustituir y se recalcula la selección según el modo original.
- `SharedPrincipalSheet` expone una acción opcional `savingThrowReroll` junto a la última salvación vigente; la clase aporta la etiqueta, disponibilidad y transacción del motor. El resultado sustituye al anterior en `RollOutput`. El componente no adjudica éxito ni tiene conocimiento de recursos de clase. No se altera la interfaz de otras clases. Las salvaciones de muerte conservan los marcadores manuales de la arquitectura anterior; no se añade una tirada automática de muerte.
- Progresión reversible 12↔13↔14, competencia +5 desde 13 y movimiento sin armadura +25 pies desde 14. Se mantiene el esquema 6, sin nuevos campos persistentes ni contador de repetición independiente.

## Paso 135: recuperación en iniciativa y cuarta mejora

- Concentración perfecta (nivel 15) recupera hasta tener 4 puntos al tirar iniciativa si hay 3 o menos y no se elige Metabolismo extraordinario. `resolveMonkInitiativeFocus` recibe un dado marcial solo si se elige Metabolismo; en ese caso devuelve exclusivamente su transición. No se crea contador ni curación para Concentración perfecta.
- `SharedPrincipalSheet` admite `initiativeOptions` opcional y conserva su evento `onInitiativeRolled` tras una tirada válida. Desde nivel 15, una casilla junto a iniciativa permite elegir Metabolismo extraordinario si está disponible; Recursos muestra su estado, sin duplicar la activación. La elección es temporal y se limpia al tirar, cargar, cambiar nivel o realizar un descanso largo. Antes de nivel 15 se conserva el control anterior. No se modifica la interfaz de otras clases.
- `level16Improvement` conserva la cuarta elección independiente. El motor aplica niveles 4, 8, 12 y 16 en orden y aporta el contexto de todas las dotes anteriores. El descenso 16→15 retira solo esa elección; 15→14 retira Concentración perfecta. No hay recuperación por progresión salvo el punto nuevo del máximo de concentración. Se conservan daño y usos gastados; esquema 6 compatible con niveles anteriores.

### Paso 136 — Gasto y tirada diferidos

Palma vibrante separa el coste explícito de activación (4 puntos al impactar) de la tirada posterior (10d12, CON mitad). La detonación puede hacerse sin concentración disponible, incluso en otra sesión; no existe un segundo gasto ni se persiste un objetivo, plazo o turno. `WeaponRollCards` presenta los diez dados y el resultado para salvación superada. Defensa superior es temporal, usa los puntos comunes (3), no tiene dados ni contador propio y queda en Rasgos: no añade resistencias permanentes al cálculo de la hoja. Los nuevos niveles mantienen la progresión adyacente y los guardados v6.

### Paso 137 — Última dote y Cuerpo y mente

El Monje termina su progresión de niveles 1–20. La elección de nivel 19 usa `Level19Choice` y `applyLevel19Choice`, con `epicBoon` o `level19Feat` mutuamente excluyentes; el motor aplica después Cuerpo y mente (+4 DES y SAB, límite 25) en nivel 20. Las características de origen permanecen intactas. El descenso conserva las elecciones anteriores y el daño compatible, retira solo la última mejora y recalcula los máximos.

Destino es una excepción con dados propios y uso recuperable: `epicFateUsed` solo existe cuando se ha elegido esa dote, se consume al tirar 2d4, se recupera con iniciativa o descanso corto/largo y se conserva al subir/bajar entre 19 y 20. No consume concentración ni altera una prueba ajena automáticamente. Espíritu nocturno incorpora una declaración de iluminación local a la sesión que proyecta resistencias sin convertirlas en permanentes; Visión verdadera se muestra como sentido pasivo. Pericia en combate, Viaje dimensional y Ofensiva irresistible mantienen sus efectos situacionales en Rasgos, incluido el valor calculado del daño adicional. No se automatizan turnos, adjudicación de impactos ni objetivos. El esquema 6 conserva su versión; el nuevo campo de estado es condicional y no afecta a guardados anteriores.

### Paso 138 — Auditoría de cierre del Monje

- Metabolismo extraordinario se vincula a la tirada de iniciativa desde el nivel 2. La elección se realiza junto al botón de iniciativa; el contador de Recursos solo indica disponibilidad. `resolveMonkInitiativeFocus` es la única transición de iniciativa de la clase: antes del nivel 15 una iniciativa ordinaria no recupera concentración; desde el 15 aplica Concentración perfecta si procede, y desde el 19 también recupera Destino cuando corresponde. La curación de Metabolismo utiliza `WeaponRollCards` y distingue la tirada de la curación efectiva. No se crea un recurso nuevo.
- `reconcileMonkEditedState` centraliza la reconciliación al editar el origen: mantiene el daño compatible, 0 PG, PG temporales y recursos gastados, y valida el estado final. La edición no sustituye al asistente de nivel.
- Competencia con armas y elegibilidad para Artes marciales son independientes: la ballesta de mano es competente pero no es un arma de Monje. Sutileza también se aplica al dardo, incluso cuando las Artes marciales están inactivas. Se elige el atributo favorable sin selector redundante. Ofensiva irresistible muestra su efecto y valor de daño adicional en el módulo de ataques, sin adjudicar resistencias de objetivos.
- La mejora de Paso del viento que permite transportar una criatura exige gastar el punto. Las tarjetas de Desviar ataques respetan el mínimo de cero y muestran la fórmula original. El editor de origen muestra el dado marcial vigente, sin fórmulas contradictorias.
- El contrato de Recursos no introduce gestión de dados de golpe en la interfaz. Evasión, Autorrestauración, Defensa superior, las salvaciones de muerte y la aplicación táctica de efectos siguen siendo decisiones del jugador. Se mantiene el esquema 6 y el uso de componentes compartidos. Véase `docs/implementation/PASO_138_AUDITORIA_MONJE.md` para alcance, evidencia y pruebas pendientes.


### Paso 177 — Agotamiento transversal

- `exhaustion.ts` centraliza validación de niveles 0–6, penalizadores, marcado incremental y recuperación. `SharedExhaustionPanel` se integra en `SharedPrincipalSheet` para todas las clases, desde el nivel 1. Cada clic suma o resta un nivel en un indicador acumulativo, sin un segundo estado local.
- El Guerrero conserva su registro de condiciones en `combat.conditions.exhaustion`. Las otras clases usan el campo opcional `exhaustion` en su estado persistente; su ausencia equivale a cero. No hay migración de base de datos ni cambio de esquema de snapshot. Se preserva el estado al progresar y editar.
- Descanso largo reduce un nivel; descanso corto no lo reduce salvo Explorador con Incansable (nivel ≥10). Agotamiento 6 muestra muerte y no permite descansar. El jugador puede corregir manualmente el registro; la resolución de muerte y resurrección no se automatiza.
- La ficha muestra el penalizador a d20 (−2 por nivel) y la reducción de velocidad (5 pies por nivel). No modifica las estadísticas base ni aplica globalmente todos los penalizadores a las tiradas. El Guerrero conserva su automatización ya existente; consultar el desglose de tiradas para evitar aplicar un penalizador dos veces.
- La reserva de Velo de la naturaleza del Explorador se mantiene en Recursos, igual a SAB (mínimo 1), con consumo explícito y recuperación en descanso largo. Visibilidad, concentración y reacción defensiva son situacionales y se resuelven en mesa.


### Paso 178 — Cazador preciso y magia de nivel 5

- `rangerMarkedAttackMode` reúne todas las fuentes de ventaja y desventaja en una sola resolución. Desde nivel 17 proporciona ventaja solo cuando el usuario declara que la tirada de ataque se dirige a la criatura de su Marca del cazador. Dos controles locales en Ataques y Hechizos (no persistentes): desmarcar al cambiar de objetivo o perder la Marca. No activan el conjuro, no gastan usos ni modifican otras tiradas. No se simulan objetivos ni concentración.
- Se añade el espacio de conjuro de nivel 5 mediante el mismo contrato incremental y manual de los rombos existentes; el nivel 17 añade uno de nivel 4 y uno de nivel 5, y un uso de Marca. No se restauran los gastos al progresar.
- Sentidos ferales concede visión ciega de 30 pies a nivel 18, mostrada en Rasgos y Principal junto a Percepción pasiva; no aumenta la puntuación de Percepción ni decide cobertura, distancia o visibilidad.


### Paso 179 — Marca del cazador, Presa superior y beneficios épicos

- El Explorador declara que ataca a la criatura marcada desde un interruptor en Ataques o en Hechizos. Ambos reflejan una única fuente de estado, el contexto `SpellAttackEffectsProvider`, que tiene valor de dado por clase (d6 hasta 19, d10 en 20). No hay un botón independiente de daño de Marca; se resuelve en la tirada de daño del impacto y se desglosa su fuerza. El crítico duplica los dados. Desde 17, el mismo interruptor activa Cazador preciso; cualquier desventaja concurrente se cancela con ventaja. Activa solo cuando corresponda al objetivo, no consume automáticamente espacios ni lanzamientos de Enemigo predilecto; concentración sigue a cargo de la mesa.
- Presa superior se declara opcionalmente antes del daño, solo con Marca activa. Al resolver el impacto con armas, se tira el daño correspondiente a una segunda criatura, sin crítico. Se elimina el antiguo botón independiente y se limpia la opción tras el daño o al retirar la Marca. Se etiqueta el resultado como secundario; `primaryAttackDamageTotal` excluye sus PG del total al objetivo principal. Si el primer daño no procede de este módulo, la aplicación de Presa superior queda manual. El límite por turno no se automatiza.
- Elección de nivel 19 usa catálogo épico y dotes alternativas. Recursos de Destino, Pericia en combate y Espíritu nocturno se persisten únicamente con la elección correspondiente. Recuperación de conjuros declara el resultado del d4; el espacio se registra manualmente. Ofensiva irresistible se vincula al ataque de arma de 20 natural; el daño y resistencia de ataques mágicos, invisibilidad, turnos y teletransporte siguen en mesa.


### Paso 180 — Auditoría del Explorador

- El descanso largo permite sustituir exactamente un preparado ordinario, o conservar todos, junto a las elecciones de maestrías, Presa y Tácticas. La operación valida el conjunto y restaura recursos una sola vez. La edición manual continúa como excepción orientativa de mesa.
- Presa superior comparte la declaración de sesión de Marca entre Ataques y Hechizos. `rollSuperiorMarkedDamage` proyecta únicamente un dado del conjuro (sin crítico) a otra criatura. También puede acompañar el daño propio de conjuros por salvación; el dado de Marca del objetivo principal solo corresponde a impactos mediante ataque. El daño del segundo objetivo no se agrega al total principal, y la declaración se limpia al resolver ese daño.
- `SpellLibraryPanel` admite el contador/selección de preparados ordinarios y una ficha adaptada del personaje mediante propiedades opcionales; otras clases mantienen su interfaz. `rangerSpellRuleAtLevel` no muta el catálogo maestro. No se añaden campos de persistencia ni estados de objetivo.

### Paso 181 — Clérigo nivel 1

- `calculateCleric` aplica Orden divina sin crear competencias ficticias: Taumaturgo añade a las dos pruebas de habilidad un bonificador separado (SAB, mínimo +1); Protector amplía entrenamiento de equipo. Se reutilizan perfiles de armas, defensa y tiradas.
- `ClericState` (esquema 11) usa los espacios de conjuro y los módulos comunes de PG, inspiración, salvaciones de muerte y Agotamiento. Descanso largo admite sustituir cualquier preparado de clase y recupera recursos en una transición; descanso corto no cambia los preparados ni recupera espacios.
- `SpellLibraryPanel` admite `ordinaryCantripIds` opcional para contar exclusivamente los trucos propios de una clase. Si no se aporta se conserva el comportamiento anterior. Se reutiliza el catálogo canónico para conjuros de origen y clase, con ajustes de curación por característica.

### Paso 182 — Clérigo niveles 2–3

- `clericProgression` determina los espacios (2/0, 3/0, 4/2), preparados ordinarios (4/5/6) y máximo de Canalizar divinidad (0/2/2). Las tres modalidades de Canalizar comparten un contador; un descanso corto recupera un uso y el largo todos. Los marcadores permiten corregir el contador manualmente.
- `activateClericChannel` consume un uso, sin gastar espacios. Chispa divina calcula una tirada de curación o daño (con mitad por salvación); Expulsar muertos vivientes informa de la CD; Preservar vida limita la autocuración a la mitad de los PG máximos y devuelve el presupuesto para repartir en mesa. No se asignan efectos automáticamente a otras criaturas.
- Los conjuros de dominio se bloquean como siempre preparados y no ocupan elecciones ordinarias. `WizardSpellDetails` admite una configuración opcional de espacio para calcular dados de conjuros escalables y el bonificador de Discípulo de la Vida solo si se usa un espacio y la curación es elegible. No consume automáticamente espacios; el usuario conserva el control del contador de recursos. El catálogo maestro no se duplica.
- El historial de preparados/trucos y dados de golpe permite transiciones de nivel adyacentes; al descender se eliminan campos de recursos inaccesibles. El daño compatible y los usos gastados se conservan. Se mantiene el esquema 11 y la lectura de fichas de nivel 1 anteriores.

### Paso 183 — Clérigo niveles 4–6

- `clericProgression` amplía la tabla hasta 6. Mejora de característica o dote de nivel 4 mediante el motor común; recalcula competencias, modificadores, PG de todos los niveles y conjuros de dote. Se amplían el historial reversible y los campos de espacios sin migración (esquema 11).
- `activateClericChannel` tiene tres acciones: curación, daño de Chispa divina sin elección redundante de tipo, y Expulsar muertos vivientes. Abrasar muertos vivientes se declara en esa última acción desde nivel 5, tira máximo(1, SAB)d8 sin bonificador y sin gasto adicional. Salvación y daño se resuelven en mesa. Preservar vida solo se describe en Rasgos; los PG y el gasto de un uso del contador común se gestionan manualmente.
- `ClericResources` adapta el resultado al componente `WeaponRollCards`. `WizardSpellDetails` admite `rollCards` y una confirmación opcional de curación de terceros, inyectadas por Clérigo, sin alterar la presentación de las otras clases. Sanador bendito se ofrece una sola vez por resultado de curación con espacio, previa confirmación de que el conjuro curó a otro personaje; el motor calcula el importe y el módulo de PG limita la recuperación. No se simulan lanzamientos, turnos ni objetivos ni se descuentan espacios automáticamente.

### Paso 184 — Clérigo niveles 7–9

- `clericProgression` proyecta niveles 7–9, espacios de nivel 4 y 5 y competencia +4 desde 9. Campos condicionales `spellSlotsLevel4Remaining` y `spellSlotsLevel5Remaining`; se conservan gastos al cambiar de nivel, se retiran los campos inaccesibles y el descanso largo los repone. Historial de preparados y trucos por nivel y mejoras de niveles 4 y 8 aplicadas en orden. Esquema 11 compatible.
- `blessedStrike` es una elección obligatoria de nivel 7, no dos rasgos simultáneos. Golpe divino se declara con un interruptor de sesión de `ClericWeaponAttacks` y `rollClericDivineStrike` se integra en `BasicWeaponAttacks.onHitExtras`, suma al total principal, duplica dados en crítico, no funciona con golpe sin armas, no tiene contador ni consumo persistente, y se desactiva después de la tirada de daño correspondiente. El jugador comprueba el límite una vez en cada turno propio y el impacto real. Lanzamiento de conjuros potente se aplica al daño de Llama sagrada conocida de la lista de Clérigo, incluido Iniciado en la Magia de Clérigo; nunca a curaciones, pruebas ni conjuros con espacio.
- Chispa divina aumenta a 2d8 + SAB sin nuevos botones ni gastos. Preservar vida sigue manual y escala a 45 PG. Los 22 conjuros de niveles 4–5 usan fichas canónicas, incluyendo Consagrar como ficha nueva. Discípulo de la Vida y Sanador bendito amplían cálculo a espacios de nivel 4–5 y Curar heridas en masa. Aura de vida y efectos situacionales se resuelven en mesa; no se automatizan turnos, objetivos, gastos de espacios ni condiciones.

### Paso 185 — Clérigo niveles 10–12

- `divineInterventionRemaining` (0/1) nace en nivel 10, independiente de Canalizar divinidad. `activateClericDivineIntervention` comprueba estado, entrenamiento de armadura y lista de conjuros de nivel 1–5; consume solo ese uso. Recuperación exclusiva en largo, corrección manual como otros contadores. El selector usa las fichas y tarjetas compartidas con ajustes de SAB y sin modificadores por gasto de espacio; una selección no cambia preparados. Los efectos y objetivos son manuales.
- `spellSlotsLevel6Remaining` nace en 11; la sexta ranura, el historial 9–11 y la mejora de 12 se validan y retiran según nivel, con conservación de gastos y daño. Se mantiene schemaVersion 11.
- `WizardSpellDetails` admite curación fija opcional sin dados ficticios, mostrando la suma y permitiendo registrar la curación de un lanzamiento con espacio antes de confirmar el beneficio de Sanador bendito. Sanar: 70 + 8 PG en nivel 6; Sanador +8 si curó a otra criatura. Sin modificar el comportamiento de clases sin ese ajuste.

### Paso 186 — Clérigo niveles 13–15

- Sustituye la interfaz de Intervención divina del paso 185: se conserva `divineInterventionRemaining` y su rombo corregible, pero se retiran el selector, el botón de lanzamiento, sus ajustes y la función de activación que dependía de identificar un conjuro. `adjustClericResource` registra únicamente su gasto o corrección; todo lo demás se resuelve en mesa. Recuperación automática solo en descanso largo, sin afectar a Canalizar ni a las ranuras.
- `spellSlotsLevel7Remaining` y `spellSlotsLevel8Remaining` son condicionales a niveles 13 y 15. Se validan, conservan gastos, retiran al bajar y recuperan en descanso largo. Historial 12–14 y esquema 11 compatible.
- Chispa divina escala a 3d8 en 13; `rollClericDivineStrike` usa 2d8 o 4d8 crítico desde 14 sin otro recurso. La variante potente calcula 2 × SAB (mínimo cero) PG temporales y los muestra en Rasgos y Llama sagrada; el beneficiario y registro se gestionan manualmente, sin otro selector.
- Se extienden escalados de curación hasta nivel 8. Regenerar aplica el bono de Discípulo únicamente a su curación inicial; Conjurar celestial tiene curación/daño recurrentes y por ello muestra el bono de Discípulo/Sanador a aplicar solo en el turno del lanzamiento, en lugar de sumarlo incorrectamente a cada tirada.

### Paso 187 — Clérigo niveles 16–18

- El esquema 11 se amplía de forma compatible: el historial de conjuros y trucos conserva los niveles 15–17; la elección de mejora de nivel 16 es obligatoria desde ese nivel. El campo `spellSlotsLevel9Remaining` solo existe desde el 17, se marca, valida, restaura y elimina al descender con las mismas reglas de los demás espacios. Canalizar pasa de tres a cuatro usos y los espacios de nivel 5 de dos a tres al llegar al 18. Un descanso corto recupera un canal, el largo todos los canales y espacios. Intervención divina conserva únicamente su contador independiente.
- `supremeHealing` es un rasgo calculado desde nivel 17, no un estado persistente. El motor de Canalizar divinidad maximiza solo el efecto de curación (3d8 desde 17, 4d8 desde 18); no ejecuta el generador aleatorio en esa rama ni altera el gasto. `ClericSpellLibrary` inyecta `maximizeHealingDice` en la ficha compartida de los conjuros disponibles del personaje; `WizardSpellDetails` aplica `maximizeSpellHealing` a la fórmula de curación ya escalada y añade sus bonificadores una sola vez. La tarjeta compartida indica el máximo sin tirada; el daño y los efectos no curativos mantienen su comportamiento. No aumenta las curaciones fijas, los PG temporales ni el máximo de PG. No impone gastar espacio para Curación suprema. El resto de clases no activa ese ajuste.
- Los dos nuevos conjuros de curación de nivel 9 carecen de dados: Sanar en masa y Palabra de poder: sanar se resuelven en mesa con los bonos de Discípulo de la Vida y Sanador bendito indicados, sin selector de destinatarios, tirada ficticia ni contador nuevo. Los espacios siguen registrándose manualmente.

### Paso 188 — Clérigo niveles 19–20

- El esquema 11 admite elección exclusiva `epicBoon` o `level19Feat` a partir de nivel 19, conservando el historial y las cuatro elecciones anteriores, y los historiales de preparados y trucos 18–19. Los máximos de espacios 6 y 7 aumentan a dos en niveles 19 y 20 respectivamente. Los campos nuevos no existen antes de su desbloqueo.
- `registerClericWish` registra exclusivamente el uso de Intervención divina superior con Deseo y calcula 2d4 descansos largos; no simula un lanzamiento ni gasta un espacio. `divineInterventionCooldown` solo puede existir en nivel 20, entre 1 y 8, con `divineInterventionRemaining=0`. Descanso corto no afecta; largo reduce una unidad, restaurando el uso al llegar a cero y eliminando el campo. La edición mantiene la espera; al bajar de nivel 20 desaparece la espera especial, conservando el uso gastado. La corrección explícita permite ajustar la espera a 0–8 (cero recupera el uso). El rombo permanece a mano para usos ordinarios; durante la espera queda bloqueado y se ajustan los descansos restantes, sin selector de conjuros.
- El beneficio épico aplica la característica +1 mediante el catálogo común, o permite otra dote validada con las elecciones anteriores. Destino tiene una marca persistente y una tirada 2d4 en tarjeta compartida, recuperación al tirar iniciativa y descansar; Pericia en combate lleva marca manual, no simula turno ni objetivo. Recuperación de conjuros tira d4 para un espacio 1–4 y muestra el resultado con la tarjeta común, sin modificar espacios. Espíritu nocturno activa resistencias salvo psíquico y radiante mediante interruptor persistente; no elimina resistencias previas de equipo/especie ni altera inmunidades. Visión verdadera se indica como alcance de 60 pies y Viaje dimensional en Rasgos.
- Ofensiva irresistible: `clericIrresistibleDamage` ofrece el daño fijo adicional solo tras un 20 natural elegido. En armas se vincula al mismo contexto de ataque y se elimina al resolver daño; en fichas de conjuros disponibles con ataque se inyecta `irresistibleOffenseBonus` en la ficha compartida, solo se aplica al siguiente daño de impacto de esa ficha tras el 20, no a curaciones, salvaciones ni daño posterior declarado. El jugador puede desmarcarlo. El importe no se duplica con crítico y las resistencias se resuelven en mesa. No se simulan tiradas de otros personajes ni ataques de terceros. Los demás adaptadores no inyectan ese ajuste.


### Paso 189 — Auditoría de Clérigo

- `clericWeaponAttackMode` reúne las fuentes de desventaja de armadura y arma pesada con el modo circunstancial usando la característica efectiva proyectada por el módulo de armas.
- El adaptador de Clérigo añade a la selección de espacio existente las tiradas escalables de origen que realmente están concedidas. `WizardSpellDetails.slotCasting.extraDicePerRoll` es un ajuste opcional, con el escalado uniforme anterior como alternativa; el impacto de Cuchillo de hielo no escala con espacio, solo su explosión, y los extras de impacto/crítico no se aplican al daño de salvación. No se consumen espacios ni usos gratuitos al tirar.
- Las fichas de magia de origen muestran las referencias de ataque y CD correspondientes sin selector de conjuro adicional. Se preserva el catálogo maestro único y las tarjetas comunes. Sin cambios en esquema de guardado, recursos, inventario ni Agotamiento transversal.


## Paso 190 · Inspiración bárdica

- Contador manual (diamantes) independiente de la Inspiración heroica compartida: al conceder el dado se marca un uso, al gestionar un error se puede recuperar manualmente. El resultado del dado se presenta en las tarjetas comunes y no vuelve a gastar el uso. Es posible tirar el dado aunque ya no queden usos, porque la concesión y la aplicación pueden ocurrir en momentos distintos.
- A nivel 1 se recuperan los usos en descanso largo, no en corto; el máximo es el modificador de Carisma (mínimo 1). El receptor, la distancia, la duración y la oportunidad de añadir el dado a una prueba fallida se resuelven en mesa.
- Golpe verdadero del Bardo se integra en Ataques si se conoce el truco: la característica efectiva sustituye el modificador de arma sin borrar otras bonificaciones, con elección de daño radiante o habitual. Se excluye golpe sin armas, arma no competente y el ataque adicional de Ligera; al tirar daño se desactiva el interruptor, o se desactiva manualmente tras fallar. En este paso solo se implementa su uso por el Bardo de nivel 1. No añade un contador propio.
