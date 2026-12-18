# Paso 176 — Explorador niveles 10–12

## Base y alcance

El usuario acepta el paso 175 y pide avanzar. Se reconstruye el árbol a partir del ZIP base y los incrementos 170–175; no se ha consultado ni modificado el repositorio remoto en esta sesión. Se conservan las transiciones adyacentes, el contrato de archivos incrementales del paso 129 y las tarjetas compartidas de Novedades del paso 175.

Referencia reglamentaria: SRD 5.2.1, pp. 58–61 (https://media.dndbeyond.com/compendium-images/srd/5.2/SRD_CC_v5.2.1.pdf), licencia y atribución en NOTICE.md. Se consultó el texto de Incansable y Presa superior del cazador.

| Nivel | Competencia | Preparados ordinarios | Espacios 1/2/3 | Marca gratuita | Novedad |
|---|---:|---:|---|---:|---|
| 9 | +4 | 9 | 4/3/2 | 4 | Base: Pericia adicional |
| 10 | +4 | 9 | 4/3/2 | 4 | Incansable |
| 11 | +4 | 10 | 4/3/3 | 4 | Presa superior del cazador |
| 12 | +4 | 10 | 4/3/3 | 4 | Mejora o dote |

## Motor y persistencia

- Incansable: acción de Magia explícita; tira 1d8 + modificador de SAB (mínimo 1 PG temporal), gasta un uso al completar una tirada válida y conserva el mayor valor de PG temporales sin sumarlos. Nunca cura PG actuales. Número de usos igual al modificador de SAB con mínimo 1. Recuperación completa en descanso largo, no en corto. No se bloquea por armadura: no es lanzar un conjuro.
- Se añade un registro opcional y acotado de Agotamiento (0–6). El descanso corto reduce un nivel desde nivel 10, y el largo reduce uno siempre que esté registrado. La UI lo muestra desde nivel 10 o si se había registrado antes de descender, y permite corregirlo manualmente. Penalizaciones de d20 y velocidad y adjudicación de muerte se resuelven en mesa; el contador no es un motor completo de condiciones. No permite descansar o utilizar Incansable a Agotamiento 6. El descenso conserva el Agotamiento y los PG temporales obtenidos, pero retira el contador de usos de Incansable.
- Presa superior: tirada separada de 1d6 de fuerza contra una segunda criatura visible a 30 pies o menos de la criatura marcada por el personaje que ha recibido daño. No exige impacto con arma, no consume una nueva Marca ni requiere tirada de ataque contra la segunda criatura. No duplica sus dados por el crítico de la primera. El jugador confirma la marca activa, el daño, el segundo objetivo y la frecuencia de una vez por turno; no se automatizan objetivos ni turnos.
- Tercera mejora de característica o dote en nivel 12: acumulación en orden 4, 8 y 12; validación de requisitos, repeticiones, estilos, competencias y fuentes mágicas. Las Pericias históricas de nivel 9 solo se validan contra competencias adquiridas hasta entonces, no contra las de una dote de nivel 12.
- Se añade el historial de preparados y trucos previo a niveles 10, 11 y 12. Al subir aumenta exclusivamente la capacidad nueva, sin recuperar gastos anteriores. Al bajar, se reducen máximos y se restaura el historial; se conserva daño compatible, 0 PG, PG temporales, equipo, compañeros, maestrías y Agotamiento. Los usos de Incansable se reconcilian si cambia SAB.
- Guardado de esquema 10: campos opcionales para niveles previos, `tirelessRemaining` requerido desde nivel 10, prohibido antes; `exhaustion` opcional y limitado a 0–6. No requiere migración ni nuevos paquetes. Los guardados 1–9 permanecen válidos.

## Interfaz

- Asistente de tres fases con `LevelUpDialogFrame`, `level-wizard-milestones` (título y descripción por tarjeta), selector común de PG, conjuros, dotes y trucos; resumen de Incansable y espacios. La misma ventana de descenso compartida permite volver hasta nivel 1.
- Recursos: botón específico de Incansable con tirada visible en las tarjetas comunes, cantidad de usos y corrección manual de un uso; control de Agotamiento separado de Presa, Tácticas defensivas y Marca. En la interfaz, el uso se gasta mediante la acción dedicada; el botón de corrección solo repone un uso sin modificar PG temporales.
- Ataques: botón de daño independiente para la segunda criatura; se presenta en su tarjeta separada y nunca se suma al daño de la primera. No hay un contador artificial por turno.
- Editor de origen: historial de Guerrero druídico actualizado hasta nivel 12, manteniendo las competencias elegibles para Pericias. No se altera el CSS global ni los asistentes de otras clases.

## Verificación realizada

- 17 casos nuevos de nivel 10–12; 93 casos del Explorador y 2.032 en total en los 181 archivos de pruebas. **Vitest 5.1.0 real**, sin fallos, ejecutado con dos workers.
- ESLint 9.39.1 de la app completo: cero errores o avisos. Generación de Prisma Client 7.10.1 y build real de Next.js 16.4.6 (incluye comprobación TypeScript y prerenderizado): correctos. Dependencias disponibles localmente de las mismas versiones directas que el lockfile, sin instalación de nuevos paquetes.
- Servidor de producción en local: HTTP 200 para /ranger?new=1 y /create. Renderizado estático aislado mediante React de los tres nuevos asistentes: todas las novedades tienen título y descripción en la clase compartida; también se comprobó la aparición de Incansable y Agotamiento en Recursos solo desde nivel 10 para un guardado sin registro anterior. Esta prueba no aplica CSS ni comprueba interacciones de navegador.
- No se pudo iniciar Chromium: el lanzador existe, pero falta su ejecutable. Pendiente inspección visual real, interacciones completas y persistencia real en PostgreSQL. No se ha modificado GitHub.

## Aceptación manual

1. Extraer exclusivamente los archivos del ZIP respetando rutas; comprobar cambios locales propios antes de sustituir.
2. Subir 9→10→11→12, cancelar antes de confirmar y comprobar las tarjetas de Novedades. En 12 probar SAB, CON y una dote válida; verificar estadísticas y usos.
3. En 10 gastar Incansable con y sin PG temporales previos, confirmar que no se suman ni curan PG actuales; subir Agotamiento a 2, descansar corto y comprobar que baja a 1 sin recuperar usos; descansar largo para recuperar usos y bajar a 0.
4. En 11 confirmar tres espacios de conjuro de nivel 3, hacer una tirada de Presa superior y revisar su resultado independiente. No debe gastar Marca del cazador ni añadir daño a la primera criatura.
5. Guardar y cargar los niveles 9–12. Bajar 12→11→10→9 y volver a subir; revisar historial, recursos y Agotamiento.
6. Ejecutar `pnpm lint`, `pnpm test`, `pnpm build` y comprobar guardado/carga real en PostgreSQL antes de publicar.

Siguiente: paso 177, niveles 13–15.
