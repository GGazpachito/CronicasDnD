# Paso 138 · Auditoría integral del Monje (1–20)

## Base, alcance y criterio de aceptación

Base publicada: `00cfe34e528172059232fe87e643fe4cbd742e62` (paso 137). La entrega contiene archivos completos, sin instalador. Se ha cotejado por hash Git la copia de partida de los seis archivos modificados con el repositorio. Se ha revisado el SRD 5.2.1, pp. 49–52 (clase y Mano Abierta), 8 (d20), 88 (beneficios épicos) y 92 (armadura y escudo). Fuente: https://media.dndbeyond.com/compendium-images/srd/5.2/SRD_CC_v5.2.1.pdf. Atribución del proyecto en NOTICE.md. No se incorpora material de libros comerciales fuera del catálogo autorizado.

La auditoría se limita al alcance monoclase y al catálogo base actual. El criterio arquitectónico es automatizar cálculos pasivos, proporcionar tiradas y recursos, y no adjudicar turnos, impactos, objetivos ni condiciones automáticamente.

## Matriz de progresión comprobada

| Nivel | Competencia | Dado marcial | Concentración | Movimiento adicional (pies) | Rasgo de desbloqueo revisado |
|---:|---:|---:|---:|---:|---|
| 1 | 2 | d6 | 0 | 0 | Artes marciales y defensa sin armadura |
| 2 | 2 | d6 | 2 | 10 | Concentración, técnicas, movimiento, metabolismo |
| 3 | 2 | d6 | 3 | 10 | Desviar ataques, Mano Abierta |
| 4 | 2 | d6 | 4 | 10 | Primera dote y caída lenta |
| 5 | 3 | d8 | 5 | 10 | Ataque adicional, golpe aturdidor |
| 6 | 3 | d8 | 6 | 15 | Golpes potenciados, plenitud corporal |
| 7 | 3 | d8 | 7 | 15 | Evasión |
| 8 | 3 | d8 | 8 | 15 | Segunda dote |
| 9 | 4 | d8 | 9 | 15 | Movimiento acrobático |
| 10 | 4 | d8 | 10 | 20 | Concentración intensificada y autorrestauración |
| 11 | 4 | d10 | 11 | 20 | Paso veloz |
| 12 | 4 | d10 | 12 | 20 | Tercera dote |
| 13 | 5 | d10 | 13 | 20 | Desviar energía |
| 14 | 5 | d10 | 14 | 25 | Superviviente disciplinado |
| 15 | 5 | d10 | 15 | 25 | Concentración perfecta |
| 16 | 5 | d10 | 16 | 25 | Cuarta dote |
| 17 | 6 | d12 | 17 | 25 | Palma vibrante |
| 18 | 6 | d12 | 18 | 30 | Defensa superior |
| 19 | 6 | d12 | 19 | 30 | Beneficio épico o dote |
| 20 | 6 | d12 | 20 | 30 | Cuerpo y mente |

## Hallazgos y resolución

| ID | Hallazgo | Resolución |
|---|---|---|
| M138-01 | El perfil común seleccionaba DES para el dardo aunque FUE fuera superior. | El perfil del Monje aplica Sutileza independientemente de Artes marciales. El catálogo distingue armas competentes de armas de Monje; ballesta de mano competente, no marcial del Monje. |
| M138-02 | Al editar Constitución con 0 PG podía generarse una curación accidental al aumentar el máximo. | Reconciliación pura del estado, reutilizando conservación de daño de las transiciones de nivel, con 0 PG preservados y validación de entrada/salida. |
| M138-03 | Antes de nivel 15, el botón de Metabolismo estaba separado de iniciativa, pese a su disparador. | Casilla en iniciativa desde nivel 2, única transición, estado visible en Recursos y tarjeta de tirada compartida. Concentración perfecta y Metabolismo son excluyentes; Destino mantiene su recarga independiente. |
| M138-04 | La redacción de Paso del viento intensificado podía interpretarse como transporte gratuito. | Se indica expresamente que la mejora requiere gastar concentración. |
| M138-05 | Con modificadores negativos, Desviar ataques podía mostrar una ecuación que no coincidía con el mínimo de cero del motor. | La tarjeta conserva la fórmula original y muestra el ajuste efectivo y el mínimo cuando corresponde. Se aclara que se requiere un impacto de una tirada de ataque. |
| M138-06 | El editor mostraba d6 en niveles altos y repetía dados históricos; Ofensiva irresistible solo se consultaba en Rasgos. | Resumen con dado actual y efecto de la dote visible también en ataques, sin añadir daño a un impacto no confirmado. |

## Elementos revisados sin cambio de contrato

- PG máximos a partir de d8, Constitución vigente y bonos de especie; historial de dados naturales o valores fijos. Dados de golpe gestionados por el jugador, sin selector de gasto en Recursos del Monje. El descanso corto desde la interfaz recupera recursos sin tirar dados de golpe; el largo recupera PG, concentración y usos correspondientes.
- CA alternativa sin armadura y sin escudo, equipo sin entrenamiento, armas sencillas y marciales ligeras. Las restricciones de equipo se expresan mediante avisos conforme al criterio no bloqueante del proyecto; el catálogo de origen actual no representa todas las especies ni trasfondos externos.
- CD de concentración basada en competencia y SAB; agarre/empujón con característica favorable cuando proceda; golpes potenciados permiten cambiar el tipo de daño. Los dados marciales escalan sin alterar el d10 de reducción de Desviar ataques. Plenitud corporal registra usos gastados; Defensa paciente conserva el mayor valor de PG temporales. Palma vibrante separa gasto y detonación. No hay automatización del objetivo ni duración.
- Superviviente disciplinado concede competencia a las seis salvaciones de característica. En ventaja/desventaja se repite un único dado (regla general de p. 8), usando el resultado nuevo. Las salvaciones de muerte continúan con marcadores manuales; el jugador aplica los modificadores que correspondan. No se implementa todavía un gestor general de condiciones, resistencia temporal ni turno.
- Dotes se aplican cronológicamente; nivel 19 exige una elección exclusiva y excluye Recuperación de conjuros. Cuerpo y mente se aplica al final y no altera los valores iniciales. Destino, Espíritu nocturno y Visión verdadera mantienen sus representaciones específicas; Pericia en combate y Viaje dimensional son situacionales. No se adjudica resistencia o inmunidad del objetivo.
- Revisión estática de `SaveLoadPanel`, `character-card.ts` y rutas API de personajes: el cliente valida el snapshot, la galería deriva la subclase del mismo registro y las actualizaciones usan revisión optimista. No se cambia schemaVersion 6 ni Prisma. Las pruebas de JSON no equivalen a probar el servidor o PostgreSQL.

## Evidencia y validación

Se añade `monk-audit-138.test.ts` (10 casos), incluida la tabla completa, 19 ascensos + 19 descensos, validación de guardado JSON en todos los ascensos, subclase en los cuatro umbrales, equipo/Sutileza, conservación de PG al editar y alternativas de iniciativa. En el entorno de ejecución aislado se han superado los 10 casos nuevos y 109 casos históricos de los pasos 129–137 mediante un adaptador de aserciones Node y dependencias simuladas. El motor `monk.ts` y los tests son los archivos reales; los módulos externos no están completamente disponibles. El límite es importante: no se ha ejecutado Vitest real, ESLint, el build ni la integración visual/BD. No se certifica el cierre definitivo hasta la aceptación local.

Comprobar: `pnpm lint`, `pnpm test`, `pnpm build`, `pnpm dev`. En navegador: comprobar iniciativa con/sin metabolismo a nivel 2, 15 y 19; curación en la tarjeta compartida; 0 PG al editar CON; dardo con FUE superior a DES; ballesta de mano; Paso del viento; carga/guardado a nivel 20 y descenso a 19; ausencia de gestor de dados de golpe en Recursos. Verificar que otras clases siguen operativas. Si estas pruebas son correctas, pasar a la sexta clase del SRD tras actualizar el estado de aceptación del TFG.
