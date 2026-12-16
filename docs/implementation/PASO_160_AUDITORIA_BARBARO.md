# Paso 160 · Auditoría integral del Bárbaro y Senda del Berserker (1–20)

## Base y alcance

Base publicada: `6626103bcc9dcfbd0740370234fbce03f5231d0c` (paso 159); CI 49887761306 completada con éxito. Se verifican seis archivos existentes modificados por hash Git contra el árbol publicado. Entrega incremental de archivos completos. Referencia normativa: SRD 5.2.1, pp. 17 (salvaciones de muerte), 28–30 (Bárbaro y Berserker), 88 (beneficios épicos) y 90 (maestrías). Fuente: https://media.dndbeyond.com/compendium-images/srd/5.2/SRD_CC_v5.2.1.pdf. Atribución en NOTICE.md. Se han consultado visualmente esas páginas. Alcance monoclase y catálogo existente, no material ajeno al SRD.

## Tabla de progresión

| Nivel | Competencia | Usos de Furia | Daño Furia | Maestrías | Rasgo de desbloqueo |
|---:|---:|---:|---:|---:|---|
| 1 | 2 | 2 | 2 | 2 | Furia, defensa sin armadura, maestrías |
| 2 | 2 | 2 | 2 | 2 | Sentido del peligro, Ataque temerario |
| 3 | 2 | 3 | 2 | 2 | Conocimiento primigenio, Frenesí |
| 4 | 2 | 3 | 2 | 3 | Mejora o dote |
| 5 | 3 | 3 | 2 | 3 | Ataque adicional, Movimiento rápido |
| 6 | 3 | 4 | 2 | 3 | Furia inconsciente |
| 7 | 3 | 4 | 2 | 3 | Instinto salvaje, Abalanzamiento instintivo |
| 8 | 3 | 4 | 2 | 3 | Mejora o dote |
| 9 | 4 | 4 | 3 | 3 | Golpe brutal |
| 10 | 4 | 4 | 3 | 4 | Represalia |
| 11 | 4 | 4 | 3 | 4 | Furia implacable |
| 12 | 4 | 5 | 3 | 4 | Mejora o dote |
| 13 | 5 | 5 | 3 | 4 | Golpe brutal mejorado |
| 14 | 5 | 5 | 3 | 4 | Presencia intimidatoria |
| 15 | 5 | 5 | 3 | 4 | Furia persistente |
| 16 | 5 | 5 | 4 | 4 | Mejora o dote |
| 17 | 6 | 6 | 4 | 4 | Golpe brutal mejorado |
| 18 | 6 | 6 | 4 | 4 | Poder indomable |
| 19 | 6 | 6 | 4 | 4 | Beneficio épico o dote |
| 20 | 6 | 6 | 4 | 4 | Campeón primigenio |

Los 20 valores coinciden con la matriz independiente de pruebas. Dados de golpe d12 en toda la progresión.

## Hallazgos y resolución

| ID | Hallazgo | Resolución |
|---|---|---|
| B160-01 | La curación ordinaria y la curación de descanso corto conservaban marcas de salvaciones de muerte. | Reinicio de ambos contadores cuando los PG reales aumentan. No ocurre al recibir PG temporales, ajustar cero o intentar una curación que no aumenta PG. Furia implacable exitosa y descanso largo ya limpiaban las marcas. Estabilización sin curación manual. |
| B160-02 | El daño pendiente de Golpe brutal y Ofensiva irresistible solo identificaba el arma; no distinguía las modalidades ni el tipo de daño. Golpe brutal se excluía de Tajo. | La identidad de la última tirada incluye selección de arma, característica utilizada, tipo de daño, Tajo y ataque adicional Ligera. El daño se añade únicamente a la modalidad declarada. Tajo puede ser el ataque elegido para Golpe brutal si cumple sus requisitos. El jugador confirma impactos y límites por turno; nuevas tiradas reemplazan la declaración pendiente. |
| B160-03 | Frenesí se excluía de Tajo incondicionalmente, incluso si fuera el primer impacto elegible con Fuerza. | Se respeta la confirmación manual del primer impacto válido, independientemente de la modalidad. No se concede automáticamente un segundo Frenesí. |

El callback compartido de BasicWeaponAttacks incorpora datos de modalidad para el Bárbaro; los demás consumidores conservan sus firmas compatibles. Se aclara que Tajo requiere la tirada de ataque adicional y su daño. No se modifica la resolución de ataques de las demás clases.

## Elementos revisados sin cambio de contrato

- Origen: equipo inicial A (hacha a dos manos, cuatro hachas de mano, paquete de explorador, 15 po), B (75 po), d12, salvaciones FUE/CON, entrenamiento en armaduras ligeras y medias, escudos, armas sencillas y marciales; las excepciones de habilidad se mantienen como avisos, conforme a la flexibilidad del proyecto.
- Furia: activación independiente de gasto manual; ventajas en pruebas y salvaciones de Fuerza; daño fijo con Fuerza, resistencias físicas, bloqueo del lanzamiento de conjuros, recuperación corta/larga, fin a 0 PG o armadura pesada. La duración, concentración previa y condiciones se adjudican en mesa; no se añade gestor de estados. Defensa sin armadura utiliza la mejor fórmula disponible y admite escudo.
- Sentido del peligro: ventaja de salvación DES, no pruebas; interruptor propio. Ataque temerario: ventaja de ataques FUE, resolución manual de turnos. Conocimiento primigenio: habilidad adicional y sustitución opcional por FUE, conserva competencia y fuentes de desventaja. Frenesí: 2d6, 3d6 desde 9, 4d6 desde 16; dados duplicados en crítico.
- Ataque adicional, Movimiento rápido, Furia inconsciente, Instinto salvaje, Abalanzamiento instintivo: desbloqueos y estadísticas derivados. Inmunidades de Furia no persisten al desactivarla; remoción de condiciones, alcance y desplazamiento manuales.
- Golpe brutal: elegibilidad por Ataque temerario y FUE, sin desventaja, renuncia a ventaja, no exige Furia; dos efectos iniciales, dos añadidos en 13, 2d10 y hasta dos distintos desde 17. Los objetivos y efectos se resuelven manualmente. Represalia conserva solo la referencia al ataque común, sin botón propio.
- Furia implacable: intento opcional al alcanzar 0 PG, CD 10 y +5 por intento, ambos descansos la reinician; éxito deja PG en el doble del nivel (limitado al máximo) y reanuda Furia. Muerte instantánea manual. Presencia intimidatoria: CD 8 + FUE + competencia, un uso largo o recuperación gastando Furia. Furia persistente: opción junto a iniciativa disponible incluso con reserva llena; no se consume si no recupera usos, descanso largo recupera el beneficio.
- Dotes: elecciones en 4, 8, 12, 16, 19, validación acumulativa y recálculo de PG/CA. Poder indomable: mínimo opcional en pruebas/salvaciones de Fuerza, incluidas habilidades que usan Fuerza; no ataques. Campeón primigenio: +4 FUE/CON hasta 25, aplicado después de la elección épica.
- Beneficios épicos: Destino 2d4 y recuperación por iniciativa/descansos; Pericia en combate marca manual por turno; Viaje dimensional manual; Espíritu nocturno resistencias por penumbra/oscuridad e invisibilidad manual; Visión verdadera 60 pies; Ofensiva irresistible daño fijo por 20 natural y excepción manual a resistencia. Recuperación de conjuros no elegible para Bárbaro sin Lanzamiento de conjuros.
- Guardado 8 y progresión reversible: persistencia y carga validada por el mismo motor, sin migración de base de datos. Se conserva daño sufrido, PG temporales, gasto de recursos compatible, diario de inventario y equipo al descender. No hay cuentas, multiclase ni combate táctico nuevos.

## Validación

28 casos nuevos, incluyendo una prueba independiente por nivel, reinicio de marcas, identidad de ataque, interacciones de recursos y descenso completo con equipo y recursos gastados. 147 casos del Bárbaro, 1781 casos totales (1753 anteriores + 28 nuevos), sin fallos, mediante ejecutor local compatible con aserciones de Vitest y dependencias internas reales. Comprobación estricta de tipos de todas las fuentes del motor con TypeScript superada. El ejecutor no es Vitest original; no se ha ejecutado la suite oficial, ESLint ni build de Next.js por falta de dependencias y acceso al registro. Pendientes navegador y PostgreSQL real, especialmente el interruptor de Furia persistente, el flujo de ataque/daño normal y Tajo y los ataques compartidos de otras clases. No se ha modificado GitHub. El cierre de la clase queda condicionado a aceptación local.

## Prueba local

1. `pnpm lint`, `pnpm test`, `pnpm build`, `pnpm dev`.
2. Crear Bárbaro, subir a 20, comprobar tabla, elecciones y descensos; guardar/cargar con recursos gastados.
3. Marcar salvaciones de muerte; recibir PG temporales (conservar marcas); recuperar PG reales (reiniciar marcas).
4. Declarar Golpe brutal en ataque normal; seleccionar Tajo sin nueva tirada y comprobar que no se transfiere el daño pendiente; declarar y tirar Tajo válido con Golpe brutal y confirmar impacto. Comprobar Ofensiva irresistible con 20 natural y misma modalidad. Confirmar que no se duplica Frenesí.
5. Probar Furia persistente con reserva llena/vacía, gasto y descanso largo. Comprobar ataques, conjuros de origen y tiradas de las otras clases sin regresión visual.

Siguiente propuesta: Pícaro y Arquetipo de Ladrón, a confirmar tras aceptación local. La auditoría exhaustiva aplazada del Paladín y los sistemas transversales siguen pendientes.
