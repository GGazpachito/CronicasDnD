# Paso 159 — Bárbaro niveles 18 a 20 y corrección de Furia persistente

Base: `0d69729f958577ea8b93f8cd250078ce18968af1`, paso 158. CI previa 49884449717 satisfactoria. El usuario acepta el paso 158 salvo la incidencia del interruptor de recuperación en iniciativa.

## Referencia y alcance

SRD 5.2.1 oficial, páginas 28, 30 y 88 (tabla, rasgos y beneficios épicos): https://media.dndbeyond.com/compendium-images/srd/5.2/SRD_CC_v5.2.1.pdf .

| Nivel | Competencia | Furia | Daño Furia | Maestrías | Rasgo nuevo |
|---|---:|---:|---:|---:|---|
| 18 | +6 | 6 | +4 | 4 | Poder indomable |
| 19 | +6 | 6 | +4 | 4 | Beneficio épico o dote alternativa |
| 20 | +6 | 6 | +4 | 4 | Campeón primigenio |

## Corrección de Furia persistente

En el paso 158 el control quedaba deshabilitado y se mostraba desmarcado si la reserva de Furia estaba llena, incluso cuando el beneficio estaba disponible. La comprobación de disponibilidad compartida por el motor y la vista depende ahora del nivel y de si el beneficio ya se gastó. El jugador puede marcar el interruptor incluso con todas las cargas. La iniciativa consume la selección de sesión, pero solo gasta el beneficio si se recuperan usos efectivamente gastados; no activa Furia. Si ya fue gastado, el interruptor permanece bloqueado con mensaje explicativo hasta descanso largo. El descanso corto recupera una carga, no la disponibilidad de Furia persistente. El guardado conserva el gasto, no la selección previa a la tirada.

## Implementación

- Poder indomable: el motor expone el mínimo opcional igual a la puntuación de Fuerza. `SharedPrincipalSheet` conserva la tirada original y permite sustituir el total inferior en pruebas de Fuerza, habilidades asociadas a Fuerza (incluido Conocimiento primigenio) y salvaciones de Fuerza. No modifica ataques ni iniciativa ni los resultados de otras características. Las demás clases no reciben el mínimo.
- Nivel 19: elección exclusiva de beneficio épico o dote alternativa, respetando prerrequisitos, incrementos y dotes previas. Usa `applyLevel19Choice`, `EPIC_BOONS`, `EPIC_BOON_EXPLANATIONS` y `FeatChoicePicker` ya compartidos. Se excluye Recuperación de conjuros por falta de Lanzamiento de conjuros de clase. El beneficio recomendado es Ofensiva irresistible.
- Ofensiva irresistible: `BasicWeaponAttacks` comunica el d20 elegido en la tirada; `BarbarianAttackPanel` prepara el daño opcional de la puntuación aumentada al obtener un 20 natural. La elección se vincula al ataque de esa arma, se puede desmarcar y se limpia al resolver ese daño o tirar otro ataque. El daño fijo no se duplica. La aplicación de ignorar resistencia al objetivo es manual. Destino: 2d4, una vez hasta iniciativa o descanso corto/largo; el jugador aplica el resultado a la prueba elegida. Pericia en combate: marca manual de uso y recuperación al iniciar turno; el jugador adjudica el impacto. Espíritu nocturno: interruptor de penumbra/oscuridad e integración de resistencias, invisibilidad manual. Visión verdadera: 60 pies visibles en la ficha. Viaje dimensional: movimiento declarado en mesa.
- Nivel 20: +4 a Fuerza y Constitución, hasta 25, después de la elección de nivel 19. Se recalculan modificadores, PG de todos los niveles, CA sin armadura, habilidades, salvaciones, ataques y CD. Furia implacable escala a 40 PG si se supera la salvación. No se modifican los máximos de Furia ni maestrías de nivel 17.
- Progresión reversible: 20→19 elimina los aumentos, 19→18 elimina la elección épica o dote y su estado, 18→17 elimina Poder indomable. El daño previo, recursos compatibles y equipo se conservan; los PG a cero siguen a cero. No se añaden nuevos sistemas de combate. Esquema 8, sin migración ni dependencias nuevas. Los guardados anteriores no requieren campos nuevos.

## Comprobaciones

Los 19 archivos existentes que cambian coinciden por hash con el árbol del paso 158. Comprobación estricta de tipos de todas las fuentes del motor, transpilación sintáctica de 19 archivos TS/TSX, 18 casos nuevos y 1735 anteriores (1753 sin fallos) con ejecutor compatible con aserciones de Vitest y código interno real. Se comprueba la disponibilidad de recuperación con reserva llena y vacía, el no consumo cuando no falta ninguna carga, la recuperación tras descanso largo, las seis opciones épicas válidas, la elección alternativa, el recálculo de PG y el descenso 20→1. Las pruebas antiguas actualizan exclusivamente las expectativas de niveles implementados. No se ha ejecutado Vitest original, ESLint, build Next.js, navegador ni PostgreSQL real; no hay dependencias web instaladas y sigue fallando la resolución del registro npm. La corrección del interruptor se ha revisado por código y probado en el motor, no reproducido en navegador.

Validación local: `pnpm lint`, `pnpm test`, `pnpm build`, `pnpm dev`. Revisar interruptor de Furia persistente con reserva llena y gastada, recuperación y descanso largo, Poder indomable con y sin Furia, elección épica, 20 natural y daño, Campeón primigenio, guardado/carga y descenso. Comprobar tiradas de las demás clases tras cambios compartidos.

No se ha modificado GitHub. Próxima propuesta: auditoría integral del Bárbaro antes de comenzar otra clase.
