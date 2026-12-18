# Paso 184 · Clérigo niveles 7–9

Paso 183 aceptado. Referencia: [SRD 5.2.1, pp. 36–39](https://media.dndbeyond.com/compendium-images/srd/5.2/SRD_CC_v5.2.1.pdf), CC BY 4.0, resúmenes propios de reglas.

## Alcance

| Nivel | Competencia | Trucos | Preparados ordinarios | Espacios 1/2/3/4/5 | Canalizar |
| --- | --- | --- | --- | --- | --- |
| 7 | +3 | 4 | 11 | 4/3/3/1/0 | 3 |
| 8 | +3 | 4 | 12 | 4/3/3/2/0 | 3 |
| 9 | +4 | 4 | 14 | 4/3/3/3/1 | 3 |

Taumaturgo añade un truco a las cifras de la tabla.

- **Nivel 7:** Golpes benditos concede una de dos opciones. Golpe divino: interruptor compacto en Ataques, añade 1d8 de daño radiante o necrótico al impacto con un arma, 2d8 si crítico; aparece como una tarjeta adicional y se incluye en el total principal. El interruptor se apaga al tirar el daño con arma y no se consume en golpe sin armas. Lanzamiento de conjuros potente: bonificador de Sabiduría al daño de Llama sagrada conocida de la lista de Clérigo, incluido Iniciado en la Magia de Clérigo. Chispa divina escala a 2d8 + SAB y mantiene los botones Curar y Daño. Aura de vida y Protección contra la muerte se preparan automáticamente.
- **Nivel 8:** segunda mejora de característica o dote que se aplica después de la de nivel 4. Comprueba repetición y requisitos del catálogo SRD compartido. Nuevo espacio de nivel 4.
- **Nivel 9:** competencia +4, primer espacio de nivel 5, tercer espacio de nivel 4 y 14 preparados ordinarios. Restablecimiento mayor y Curar heridas en masa siempre preparados. Los diez conjuros de dominio se cuentan aparte.
- **Conjuros:** nueve de nivel 4 y trece de nivel 5, 73 conjuros de niveles 1–5 y 7 trucos SRD en total. Nueva ficha Consagrar, resto reutilizado. Se amplían tiradas escalables a los espacios 4 y 5; Curar heridas en masa usa 5d8 + SAB, más Discípulo de la Vida con espacio (nivel 5: +7 PG por criatura). Sanador bendito ofrece +7 PG propios previa confirmación de haber curado a otra criatura con dicho espacio. El mismo componente de tarjetas de dados muestra los resultados.
- Progresión adyacente y reversible, guardado esquema 11 compatible con personajes del paso 183. Conservación de daño, PG temporales, Agotamiento y gastos compatibles. No se requieren migraciones ni dependencias nuevas.

## Decisiones y límites

Golpe divino no tiene recurso diario ni contador de turnos: el jugador declara el próximo impacto elegible una vez en cada turno propio y elige radiante o necrótico en mesa. Crítico duplica los dados sin modificar la reserva común de Canalizar. No se concede a golpes sin armas ni a ataques de conjuro sin arma. Lanzamiento potente no modifica ataques de arma ni hechizos de nivel 1+. Los recursos de conjuros siguen siendo marcables manualmente, y los efectos sobre otros personajes, áreas y duración se resuelven en mesa. Preservar vida permanece en Rasgos y su presupuesto es 5 × nivel, sin automatización. Se mantienen los criterios flexibles de selección de preparados del paso anterior.

## Prueba local propuesta

1. Cargar una ficha de nivel 6 anterior y subir a 7. Elegir Golpe divino, activar interruptor, tirar daño normal y crítico de arma y comprobar que el interruptor se apaga; verificar que no afecta al golpe sin armas.
2. Bajar a 6 y subir otra vez con Lanzamiento de conjuros potente. Comprobar Llama sagrada y que no afecta al resto de trucos ni conjuros de nivel superior. Comprobar Chispa divina 2d8 y los dos nuevos preparados de dominio.
3. Subir a 8 y elegir mejora o dote independiente de la de nivel 4, verificar los PG, modificadores y espacios. Subir a 9, verificar competencia +4, los diez conjuros de dominio, 14 preparados, ranuras 4/3/3/3/1 y curación en masa.
4. Gastar espacios 4 y 5 y Canalizar, probar descansos y guardado/carga. Descender 9→6 y verificar retirada de la mejora de nivel 8, Golpes benditos, escalado de Chispa y ranuras de nivel 4–5.
5. Ejecutar `pnpm lint`, `pnpm test`, `pnpm build` y `node scripts/audit-cleric-render.cjs`.

## Validación

26 pruebas específicas nuevas. Suite rápida y normal: 190 archivos y 2.212 pruebas aprobadas. ESLint, TypeScript y compilación correctos. Las rutas /create, /cleric?new=1, /cleric, /load, /spells, /ranger, /paladin, /druid y /wizard devuelven HTTP 200. Se conserva el esquema anterior y se amplían las expectativas históricas de tabla y catálogo. Render estático React para niveles 1–9, ambas opciones de Golpes benditos y tarjetas de Chispa divina y Golpe divino; no simula interacción visual del navegador (binario real de Chromium no instalado). Se comprueba el esquema, no la persistencia real PostgreSQL ni la CI remota. No se publica ni modifica GitHub desde este entorno.

Siguiente propuesta: niveles 10–12.
