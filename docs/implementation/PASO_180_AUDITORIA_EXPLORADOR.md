# Paso 180 — Auditoría integral del Explorador y Cazador (1–20)

**Fecha:** 18/12/2026. **Base:** copia reconstruida de main y paquetes 170–179; paso 179 aceptado por el usuario. Referencia local de comparación: `cbc00cb` (commit local de la reconstrucción, no un commit remoto verificado). No se modifica GitHub. Entrega incremental, sin migración ni dependencias nuevas; pendiente de aceptación en el equipo del usuario.

## 1. Referencias y alcance

[SRD 5.2.1 oficial](https://media.dndbeyond.com/compendium-images/srd/5.2/SRD_CC_v5.2.1.pdf), pp. 57–61 (Explorador y Cazador) y pp. 87–89 (dotes y estilos). Código: módulos `ranger*` del motor, página `/ranger`, asistentes de nivel, equipo, recursos, Rasgos, biblioteca de conjuros, tiradas comunes, Agotamiento y validación de guardados/API. El objetivo es una hoja de personaje, no un simulador de criaturas, turnos ni condiciones. Se mantiene la flexibilidad de mesa de la cantidad de preparados y las competencias, que genera avisos.

## 2. Matriz de reglas contrastada

| Nivel | Competencia | Lanzamientos gratuitos de Marca | Preparados ordinarios | Espacios 1/2/3/4/5 | Novedad |
|---:|:---:|---:|---:|:---:|---|
| 1 | +2 | 2 | 2 | 2/0/0/0/0 | Magia, Enemigo predilecto, dos maestrías |
| 2 | +2 | 2 | 3 | 2/0/0/0/0 | Explorador hábil, estilo o Guerrero druídico |
| 3 | +2 | 2 | 4 | 3/0/0/0/0 | Cazador: Conocimiento y Presa |
| 4 | +2 | 2 | 5 | 3/0/0/0/0 | Mejora o dote |
| 5 | +3 | 3 | 6 | 4/2/0/0/0 | Ataque adicional |
| 6 | +3 | 3 | 6 | 4/2/0/0/0 | Errante |
| 7 | +3 | 3 | 7 | 4/3/0/0/0 | Tácticas defensivas |
| 8 | +3 | 3 | 7 | 4/3/0/0/0 | Mejora o dote |
| 9 | +4 | 4 | 9 | 4/3/2/0/0 | Dos pericias adicionales |
| 10 | +4 | 4 | 9 | 4/3/2/0/0 | Incansable |
| 11 | +4 | 4 | 10 | 4/3/3/0/0 | Presa superior |
| 12 | +4 | 4 | 10 | 4/3/3/0/0 | Mejora o dote |
| 13 | +5 | 5 | 11 | 4/3/3/1/0 | Cazador implacable |
| 14 | +5 | 5 | 11 | 4/3/3/1/0 | Velo de la naturaleza |
| 15 | +5 | 5 | 12 | 4/3/3/2/0 | Defensa superior |
| 16 | +5 | 5 | 12 | 4/3/3/2/0 | Mejora o dote |
| 17 | +6 | 6 | 14 | 4/3/3/3/1 | Cazador preciso |
| 18 | +6 | 6 | 14 | 4/3/3/3/1 | Sentidos ferales |
| 19 | +6 | 6 | 15 | 4/3/3/3/2 | Beneficio épico u otra dote |
| 20 | +6 | 6 | 15 | 4/3/3/3/2 | Matador de enemigos (d10 de Marca) |

No fue necesario corregir la progresión numérica. Las 48 fichas de conjuro del SRD (13/15/12/5/3), incluido el conjuro de Marca, están en las listas de nivel correspondientes y tienen identificadores únicos en el catálogo maestro.

## 3. Hallazgos corregidos

| Área | Hallazgo | Corrección |
|---|---|---|
| Progresión visual | La cabecera de la hoja seguía indicando 1–15. | Muestra 1–20. |
| Descanso largo | El motor permitía proporcionar cualquier lista válida y no había un selector específico de preparado desde Recursos. | Selección opcional de un preparado ordinario a sustituir por otro disponible; no afecta a Marca, trucos ni conjuros concedidos. El motor conserva cantidad y permite como máximo una sustitución. Maestrías, Presa, Tácticas y recuperación se aplican en una única transición. La corrección manual de preparados en la biblioteca sigue siendo flexible. |
| Presa superior | Únicamente vinculada a daño de arma; otras fuentes quedaban manuales. | Interruptor compartido en Ataques y Hechizos. Un daño de conjuro propio puede resolver el segundo objetivo en el mismo clic, también cuando el daño no procede de una tirada de ataque. El dado de Marca del primer objetivo se añade solo a un impacto por ataque; el segundo no recibe crítico. El jugador confirma requisitos y una vez por turno. |
| Preparados | La biblioteca mezclaba el total de conjuros disponibles (incluidos los concedidos) con la referencia ordinaria; dos casillas distintas hacían exactamente lo mismo. La selección reiniciaba filtros. | Contador de preparados ordinarios independiente; una sola casilla por elección, con distintivo para los concedidos y etiqueta de consulta. Si un conjuro de origen coincide con uno de clase, se puede registrar igualmente como preparado ordinario y retirar esa elección sin perder el concedido. Mantiene filtros y pestaña al seleccionar. |
| Matador de enemigos | La ficha del conjuro se adaptaba a d10 en la lista preparada, pero no en todas las vistas de consulta/edición. | `rangerSpellRuleAtLevel` adapta la ficha sin alterar el catálogo global, también en la vista del personaje del catálogo, editor y asistente al 20. |
| Historial de Guerrero druídico | El ascenso 2→3 no registraba la selección anterior si no cambiaba ningún truco; una edición posterior podía propagarse retroactivamente al descender. | Se registra la selección anterior siempre que el estilo corresponda. Los guardados antiguos sin historial opcional siguen siendo legibles; no se inventan elecciones. |
| Ataques | Una Ofensiva irresistible pendiente podía mantenerse tras resolver daño de un arma distinta. El cambio de característica de Garrote mágico no tenía en cuenta que la penalización de armadura sin entrenamiento se limita a FUE/DES. | Se invalida la declaración de Ofensiva al resolver el daño, incluso si no coincide el contexto del ataque. Se aplica el criterio de característica efectiva para Garrote mágico; lanzar conjuros llevando armadura sin entrenamiento sigue bloqueado. |
| Arquitectura de Recursos | Duplicación de beneficios épicos sin controles propios. | Recursos conserva Destino, Pericia en combate, Recuperación de conjuros y Espíritu nocturno. Viaje dimensional aparece en Rasgos; Visión verdadera en Rasgos y Principal; Ofensiva irresistible en Rasgos con valor calculado y en Ataques cuando corresponda. |

## 4. Revisión por subsistemas

- **Creación, origen, equipo:** d10, salvaciones FUE/DES, armas sencillas y marciales, armaduras ligeras y medias, escudos, paquete A y B. Dos maestrías desde nivel 1; experiencia de nivel 2 y 9 requiere competencias en el momento oportuno. Se preservan las excepciones orientativas ya acordadas, sin sumar competencias repetidas.
- **Ataques:** competencia, Sutileza, arma pesada, escudo, mejoras permanentes y estilos; Matador de colosos usa d8 del tipo del arma y duplica en crítico, no se añade a golpe sin armas; Rompehordas es otro ataque declarado en mesa. Marca usa un único estado, d6 hasta 19/d10 en 20, se duplica en crítico y no se gasta espacio ni uso sin acción manual. Cazador preciso aporta ventaja desde el 17 solo al objetivo declarado; las fuentes de desventaja se cancelan según regla.
- **Movimiento y defensas:** Errante +10 pies sin armadura pesada, escalada/natación iguales a velocidad; Sentidos ferales (30 pies) y Visión verdadera (si dote) mostrados como sentidos, sin modificar erróneamente Percepción. Tácticas defensivas y Defensa superior son situacionales, no resistencia permanente. Espíritu nocturno usa el módulo de defensas compartido.
- **Recursos y Agotamiento:** Incansable desde 10, PG temporales no acumulativos y usos SAB mín. 1; reduce un Agotamiento al descanso corto. Velo desde 14 con usos SAB mín. 1; invisibilidad se adjudica externamente. Descanso largo restaura recursos de clase, reduce un Agotamiento y no duplica el efecto de Incansable. No se agrega otro contador de Agotamiento ni de dados de golpe. Los dados de golpe se gestionan manualmente.
- **Progresión y persistencia:** se conservan PG temporales, daño compatible, 0 PG, Agotamiento y recursos gastados; se retira cada rasgo por umbral y se restaura historial. Esquema 10, JSON validado, sin migración Prisma. No se modifica la persistencia de otras clases. Se conserva el límite de recuperación de PG al descender (un personaje consciente no cae a 0 únicamente por editar o bajar de nivel).

## 5. Evidencias y límites

- Vitest real: **37 pruebas nuevas** en `ranger-audit-180.test.ts`; 20 casos de tabla, cinco casos inválidos, comprobación del catálogo, dos recorridos completos (Arquería o Guerrero druídico) con 19 subidas, 19 bajadas y comparación de snapshot JSON por nivel, descansos, dado y daño secundario, armadura/ventaja, lectura de solicitud API y casos límite.
- Suite real completa: **186 archivos, 2.121 pruebas aprobadas** (121 pruebas anteriores del Explorador + 37 nuevas = 158 de clase).
- ESLint correcto. Prisma generate correcto. Next.js 16.4.6 build correcto, comprobación de TypeScript incluida. Las nueve rutas consultadas (creación, dos accesos al Explorador, catálogo y cinco clases anteriores) devolvieron HTTP 200.
- `node scripts/audit-ranger-render.cjs`: render estático con React de ocho niveles (1/3/7/10/11/17/19/20), ausencia de los botones independientes y presencia de controles según nivel, biblioteca de otra clase sin el nuevo módulo y preparado coincidente con conjuro de origen. Se transpila TypeScript/TSX de forma local; solo se omite la carga de CSS. No simula clics, diseño, navegación, persistencia real ni resultados aleatorios del navegador.
- No se ejecutó Chromium interactivo porque falta el binario en `/usr/lib/chromium/chromium`. No se dispone de PostgreSQL verificado; se probó la validación del payload de API, no la operación sobre la base de datos. No se ha comprobado CI ni commit remoto del usuario.
- La selección del objetivo, duración y concentración, gasto de recursos, adjudicación de resistencias, efectos de Agotamiento sobre las tiradas y límite una vez por turno siguen manuales. La Marca es una declaración de sesión, no un nuevo campo persistente. El catálogo común conserva tiradas orientativas de consulta. Si un conjuro tiene varias fuentes, se utiliza la característica de clase cuando está preparado como tal; otras fuentes se muestran desglosadas, sin selector de origen por lanzamiento. Ofensiva irresistible en ataques mágicos sigue manual. Presa superior se automatiza cuando existe tirada de daño propia en Ataques/Hechizos; daños resueltos fuera de esos módulos requieren resolución en mesa.

## 6. Aceptación propuesta

1. Crear personaje nivel 1 y comprobar equipo, PG, Marca activa/inactiva, impacto y crítico. Cambiar origen con Iniciado en la magia y verificar que no falsea el contador ordinario.
2. En niveles 2–3 con Guerrero druídico, cambiar trucos al subir y comprobar su restauración al bajar; conservar los datos de guardados antiguos.
3. En Hechizos, preparar/retirar un conjuro desde el catálogo sin perder filtros. Comprobar que Marca permanece disponible. En Recursos seleccionar un preparado a sustituir; el descanso corto no aplica la sustitución; el largo sí. Probar también el cambio de maestrías, Presa y Tácticas.
4. En niveles 10–15, gastar Incansable/Velo, ajustar Agotamiento común, descansar y comprobar recuperación correspondiente; no debe haber contador duplicado. Activar Presa superior y resolver daño del arma o conjuro: tarjeta/resultado separado, sin crítico, incluso un conjuro con salvación. El control se limpia.
5. En niveles 17–20, probar ventaja con Marca declarada y cancelación ante desventaja, d10/2d10 de nivel 20 y su ficha de consulta, elección de dote y limpieza al bajar. Verificar que Ofensiva irresistible no se transfiere entre armas.
6. Guardar y abrir personajes de niveles 1, 11, 19 y 20 en PostgreSQL; comprobar recursos gastados, equipo, Agotamiento y compañeros. Ejecutar `pnpm lint`, `pnpm test`, `pnpm build` y opcionalmente `node scripts/audit-ranger-render.cjs`.
7. Revisar la interfaz y la CI tras aplicar/publicar. Cierre del Explorador condicionado a la aceptación del usuario; próxima clase pendiente de elección entre Bardo, Clérigo y Hechicero.

