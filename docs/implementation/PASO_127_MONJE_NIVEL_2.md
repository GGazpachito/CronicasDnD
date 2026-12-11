# Paso 127 — Monje nivel 2 y simplificación de ataques

Base: `d68223b401f9104a44c523b0692aee48e1db1e80` (paso 126).

Fuente de reglas: SRD 5.2.1, pp. 50–51, CC BY 4.0, https://www.dndbeyond.com/srd. Se conservan las atribuciones del proyecto. Resúmenes y adaptaciones propios.

## Requisitos y decisiones

- Nivel 2: dos puntos de concentración; CD 8 + competencia + SAB; ambos descansos recuperan todos los puntos.
- Ráfaga de golpes: 1 punto, dos golpes sin armas como acción adicional. Defensa paciente: Destrabarse como acción adicional, o 1 punto para Destrabarse y Esquivar. Paso del viento: Correr como acción adicional, o 1 punto para Destrabarse y Correr, duplicando salto durante el turno. Las tres capacidades se documentan en Rasgos y comparten el contador de Recursos; no tienen contadores propios ni paneles duplicados. El golpe sin armas se puede repetir desde el mismo control.
- Movimiento sin armadura: +10 pies sin armadura ni escudo (independiente del arma equipada). Se combina con velocidad de especie y las reglas de armadura ya existentes.
- Metabolismo extraordinario: acción explícita en Recursos al tirar iniciativa, recupera todos los puntos y cura nivel de Monje + dado de Artes marciales. El botón permanece disponible hasta usarlo incluso con concentración completa; el jugador confirma el uso. Una vez por descanso largo. No se gasta un dado de golpe ni se modifica la iniciativa. No hay reloj de combate ni restricciones por secuencia de acciones.
- Ataques: se eliminan los selectores de Artes marciales, característica y dado. Con equipo compatible se usa automáticamente la característica con puntuación mayor (empate: Destreza) y el dado de mayor daño medio. Golpe sin armas siempre visible; si Artes marciales está inactiva, golpe ordinario de 1 + Fuerza. No se bloquea equipo no recomendado. El adaptador de Monje sigue inyectando perfiles en BasicWeaponAttacks y conserva críticos y efectos de conjuros del paso 125. No se añaden controles ni textos reiterativos sobre decisiones de mesa. Se mantiene la indicación de las condiciones reglamentarias imprescindibles.

## Persistencia y transiciones

Se conserva `schemaVersion: 6` y el nivel 1 sin campos obligatorios nuevos. `levelHitPointRolls` registra el resultado natural del d8 por nivel posterior al primero. Nivel 2 exige un dado válido y `focusRemaining` entero de 0 a 2 junto con `uncannyMetabolismUsed` booleano; nivel 1 no admite estos recursos. No se necesita migración SQL. Se conserva la validación del API existente.

El asistente de subida reutiliza LevelUpDialogFrame y LevelUpHitPointsPicker, con promedio 5 o d8 elegido, más CON y mínimo de un PG por nivel, además de especie. La bajada usa LevelDownDialog; retira la entrada de dado y recursos exclusivos, conserva los PG perdidos compatibles, temporales, inspiración, marcadores de muerte y dados gastados hasta el máximo resultante. Se mantienen cero PG si el personaje ya estaba a cero. La progresión no inicia automáticamente un descanso. Un descenso y posterior ascenso vuelve a crear los recursos nuevos, por ser niveles distintos de la ficha; no es un sistema de combate. Las decisiones de nivel se aplican solo al confirmar.

## Pruebas y aceptación

Se actualiza la prueba histórica 126 que esperaba nivel 2 sin implementar y la opción de Artes marciales forzadas. Se añaden 13 pruebas de nivel 2: progresión, PG, movimiento, mejor atributo, límites, descansos, metabolismo, retroceso, validación de instantáneas y rasgos. Comprobaciones de integración pendientes en el repositorio completo: `pnpm lint`, `pnpm test`, `pnpm build`, `pnpm dev`.

Prueba visual: crear nivel 1; subir con promedio y cancelar sin cambios; guardar/recargar nivel 2; cambiar Fuerza/Destreza, armadura, escudo; gastar puntos y recuperar en descanso corto; probar metabolismo, comprobar que no se recupera con descanso corto y sí con largo; bajar de nivel y confirmar retirada de recursos. Revisar las demás hojas por el cambio en el registro común de dados de golpe y tipo de resumen de descenso.

Siguiente: nivel 3, Guerrero de la Mano Abierta y Desviar ataques. No se desbloquean anticipadamente.
