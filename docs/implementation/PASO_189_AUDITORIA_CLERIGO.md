# Paso 189 · Auditoría integral del Clérigo (1–20) y Dominio de la Vida

**Fecha:** 18/12/2026. **Base:** copia local reconstruida y paso 188 aceptado; referencia local `3720b45` (no se ha contrastado con un commit remoto). Paquete incremental, sin cambios de esquema 11 ni dependencias. Pendiente aceptación en el equipo del usuario.

## 1. Referencia y alcance

[SRD 5.2.1 oficial](https://media.dndbeyond.com/compendium-images/srd/5.2/SRD_CC_v5.2.1.pdf), pp. 36–40 y reglas de equipamiento, dotes y conjuros. Resúmenes propios de reglas (CC BY 4.0). Auditoría de progresión, Orden divina, Dominio de la Vida, magia, equipo, recursos, dotes, módulos compartidos y validación de datos. No convierte la hoja en un simulador de combate ni automatiza decisiones de mesa.

## 2. Matriz de reglas contrastada

| Nivel | PB | Trucos | Preparados ordinarios | Espacios 1–9 | Canalizar | Rasgo o avance relevante |
|---:|:---:|---:|---:|---|---:|---|
| 1 | +2 | 3 | 4 | 2/0/0/0/0/0/0/0/0 | 0 | Conjuros, Orden divina |
| 2 | +2 | 3 | 5 | 3/0/0/0/0/0/0/0/0 | 2 | Chispa divina, Expulsar muertos vivientes |
| 3 | +2 | 3 | 6 | 4/2/0/0/0/0/0/0/0 | 2 | Dominio de la Vida, Discípulo, Preservar vida |
| 4 | +2 | 4 | 7 | 4/3/0/0/0/0/0/0/0 | 2 | Mejora o dote |
| 5 | +3 | 4 | 9 | 4/3/2/0/0/0/0/0/0 | 2 | Abrasar muertos vivientes |
| 6 | +3 | 4 | 10 | 4/3/3/0/0/0/0/0/0 | 3 | Sanador bendito |
| 7 | +3 | 4 | 11 | 4/3/3/1/0/0/0/0/0 | 3 | Golpes benditos, Chispa 2d8 |
| 8 | +3 | 4 | 12 | 4/3/3/2/0/0/0/0/0 | 3 | Mejora o dote |
| 9 | +4 | 4 | 14 | 4/3/3/3/1/0/0/0/0 | 3 | Conjuros de nivel 5 |
| 10 | +4 | 5 | 15 | 4/3/3/3/2/0/0/0/0 | 3 | Intervención divina |
| 11 | +4 | 5 | 16 | 4/3/3/3/2/1/0/0/0 | 3 | Conjuros de nivel 6 |
| 12 | +4 | 5 | 16 | 4/3/3/3/2/1/0/0/0 | 3 | Mejora o dote |
| 13 | +5 | 5 | 17 | 4/3/3/3/2/1/1/0/0 | 3 | Chispa 3d8 |
| 14 | +5 | 5 | 17 | 4/3/3/3/2/1/1/0/0 | 3 | Golpes benditos mejorados |
| 15 | +5 | 5 | 18 | 4/3/3/3/2/1/1/1/0 | 3 | Conjuros de nivel 8 |
| 16 | +5 | 5 | 18 | 4/3/3/3/2/1/1/1/0 | 3 | Mejora o dote |
| 17 | +6 | 5 | 19 | 4/3/3/3/2/1/1/1/1 | 3 | Curación suprema |
| 18 | +6 | 5 | 20 | 4/3/3/3/3/1/1/1/1 | 4 | Chispa 4d8 |
| 19 | +6 | 5 | 21 | 4/3/3/3/3/2/1/1/1 | 4 | Beneficio épico u otra dote |
| 20 | +6 | 5 | 22 | 4/3/3/3/3/2/2/1/1 | 4 | Intervención divina superior |

Taumaturgo añade un truco a todos los niveles. No se hallaron discrepancias en la progresión numérica. El catálogo único contiene los 7 trucos y 102 conjuros de niveles 1–9 (15/17/19/9/13/11/8/5/5); los diez preparados de Dominio desde nivel 9 forman parte de estas listas, no son diez entradas duplicadas. Los tests comprueban presencia, unicidad, nivel, escuelas válidas, etiquetas de ritual y exclusión del recuento ordinario.

## 3. Hallazgos corregidos

| Área | Hallazgo | Corrección |
|---|---|---|
| Ataques | La desventaja por armadura pesada sin entrenamiento se heredaba incluso con Garrote mágico usando SAB/INT/CAR. | Se utiliza la característica efectiva del ataque; Pesada mantiene su requisito independiente de 13 FUE/DES; ventaja y desventaja se anulan. No se concede capacidad de lanzar conjuros con armadura sin entrenamiento. |
| Magia de origen | Los conjuros de daño de nivel 1 ajenos a la lista de Clérigo no escalaban en la ficha al gastar espacios superiores. | Manos ardientes, Orbe cromático, Rayo de enfermedad, Onda atronadora y Cuchillo de hielo usan el selector ya presente de espacio para tirada; la opción gratuita conserva los dados base y la característica del origen. No se añaden preparados a la lista ordinaria ni se descuentan consumos automáticamente. |
| Cuchillo de hielo | Las etiquetas de impacto y explosión escapaban a la clasificación de daño; la explosión no se distingue de un impacto crítico si se marca genéricamente. | El impacto y la explosión utilizan las tarjetas de daño; solo el impacto puede recibir crítico y extras de impacto. Solo la explosión aumenta 1d6 por espacio superior. El impacto sigue en 1d10. |
| Magia de origen | La CD de cabecera es de Sabiduría incluso si el conjuro proviene de una dote con INT/CAR; el desglose estaba al final. | La ficha de cada conjuro de origen explica su referencia de ataque y CD de origen, de clase si coincide y del uso gratuito cuando corresponda. Se conserva la primera fuente aplicable cuando hay varias. |
| Catálogo maestro | Luz conservaba una salvación de la versión antigua; Luz del día omitía que es luz solar. | Se corrigen la elegibilidad del objeto, radios y finalización de Luz; Luz del día indica los radios, el requisito del objeto y la disipación de oscuridad de nivel 3 o inferior. Se corrigen en sus definiciones compartidas, no se crean fichas duplicadas. |
| Intervención superior | El contador mostraba «faltan 1 descansos largos». | Texto singular correcto, sin cambios en recuperación, botones, tirada, selectores o persistencia. |

## 4. Comprobaciones y decisiones conservadas

- Motor: salvaciones SAB/CAR, d8 de PG, entrenamiento, máximo ordinario, Taumaturgo (incluido mínimo +1 para Arcana y Religión), Protector, origen, cuatro mejoras/dotes y beneficio épico o dote normal; no se suma competencia repetida. Se conservan las cantidades orientativas pactadas para excepciones de mesa.
- Canalizar: 2/3/4 usos compartidos, recupera uno en descanso corto y todos en largo; Chispa 1–4d8 + SAB, daño con salvación CON; Abrasar usa SAB mínimo un dado y no gasta otro uso. A partir de 17 solo los dados de curación se maximizan.
- Dominio: Preservar vida 5 × nivel, reparto manual a criaturas maltrechas y hasta mitad de PG, sin segundo contador. Discípulo de la Vida añade 2 + nivel del espacio cuando cura PG en turno de lanzamiento, no en PG temporales, aumentos de máximos ni lanzamiento gratuito. Sanador bendito requiere curar a otra criatura con espacio y confirmación; una vez por lanzamiento, no por destinatario. Conjurar celestial conserva resolución manual de las curaciones posteriores y del bono del turno de lanzamiento.
- Golpes benditos: elección exclusiva; el golpe divino solo en arma (no sin armas), se duplica en crítico, no crea recurso ni turno simulado; lanzamiento potente añade SAB al daño de Llama sagrada. Nivel 14 mejora a 2d8 o 2 × SAB PG temporales en mesa. Intervención divina mantiene rombo manual sin selector; Deseo registra 2d4 descansos largos pendientes, recuperación al cabo de ellos, sin espacio 9.
- Guardados: esquema 11, API de validación JSON, historial de subida/bajada de los 20 niveles, slots gastados, PG temporales, inspiración, Agotamiento compartido. Se mantienen los módulos comunes de ataques, resultados, defensas, biblioteca, equipo y compañeros, sin migración.
- Los conjuros de consulta siguen permitiendo tiradas orientativas; no conceden conjuros ni espacios, y los efectos ajenos se adjudican en mesa. No se incorpora un selector de conjuro a Intervención, un contador de Preservar vida ni otro contador de agotamiento. Efectos que cambian cantidades de objetivos/dardos, valores fijos (p. ej. Vida falsa), duración, concentración, resurrecciones, adjudicación de salvaciones y críticos y varias fuentes del mismo conjuro se resuelven en mesa cuando no hay automatización específica.

## 5. Evidencias y límites

- **33 pruebas nuevas superadas** en `cleric-audit-189.test.ts`: 20 filas de tabla, cinco niveles inválidos, catálogo, dos recorridos 1→20→1 con gasto, agotamiento, historial y validación de API por nivel; ataque y armadura, magia de origen, catálogo de luz, descansos y curación máxima.
- **2.338 pruebas de Vitest superadas en 195 archivos**, ESLint correcto y compilación Next.js 16.4.6 con TypeScript correcto. El primer intento de `pnpm build` generó el cliente Prisma pero el proceso completo se interrumpió por una conexión externa de comprobación de Prisma bloqueada por el entorno; se validó la compilación directamente con `pnpm --filter @dnd/web build`, empleando ese cliente generado, sin repetir la conexión. No se modificó ningún esquema de Prisma.
- Render estático React (`node scripts/audit-cleric-render.cjs`) correcto para los niveles 1–20 y dos Órdenes/Golpes benditos; tarjetas, consulta bloqueada por armadura, Cuchillo de hielo de origen con INT, selector gratuito y espera singular.
- Las nueve rutas /create, /cleric?new=1, /cleric, /load, /spells, /ranger, /paladin, /druid y /wizard devolvieron HTTP 200.
- No se ha ejecutado un navegador interactivo (falta el binario real de Chromium), la persistencia PostgreSQL real ni la CI remota. El render estático no comprueba diseño, clics ni navegación, y las pruebas de API validan las solicitudes sin abrir la base de datos. No se ha modificado GitHub. La aceptación final queda pendiente del usuario.

## 6. Aceptación propuesta

1. Crear las dos Órdenes divinas y subir/bajar por los hitos 3, 7, 10, 14, 17, 19 y 20. Verificar historial, recursos y selección de dotes.
2. En un Taumaturgo con Garrote mágico ya activo y una armadura pesada sin entrenamiento, verificar que ataque con SAB/INT/CAR no sufre la desventaja propia de FUE/DES. Comprobar arma pesada insuficiente y combinación de ventaja/desventaja. No se lanzan conjuros con armadura no entrenada.
3. Elegir Iniciado en la magia de Mago con INT y Cuchillo de hielo; probar el uso gratuito, el espacio 2, el impacto crítico, la explosión con salvación no crítica y la CD del origen. Mantener el gasto manual.
4. Comprobar Chispa, Sanador bendito, ambos Golpes benditos, Curación suprema y tarjetas de resultados. En nivel 20 gastar Intervención normal o registrar Deseo, comprobar la espera y descansar. Guardar y abrir en la instalación con PostgreSQL.
5. Tras validar el paso 189, elegir Bardo o Hechicero para continuar (auditoría exhaustiva de Paladín todavía aplazada).
