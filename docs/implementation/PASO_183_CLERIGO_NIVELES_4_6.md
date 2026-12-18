# Paso 183 · Clérigo niveles 4–6

Paso 182 aceptado por el usuario. Referencia: [SRD 5.2.1](https://media.dndbeyond.com/compendium-images/srd/5.2/SRD_CC_v5.2.1.pdf), CC BY 4.0; resúmenes propios de reglas.

## Cambios solicitados

- Preservar vida deja de tener controles, tirada y autocuración en Recursos. Solo se describe en Rasgos (5 × nivel PG para repartir, sin dejar a ninguna criatura por encima de la mitad de sus PG máximos). Se marca manualmente un uso de Canalizar divinidad al ejecutarlo y se ajustan PG en los controles comunes. No existe un contador separado.
- Chispa divina presenta únicamente Curar y Daño. Se decide en mesa entre necrótico y radiante; el resultado muestra dados, SAB, total y mitad si la criatura supera CON.
- Los resultados de dados de Canalizar divinidad y de los conjuros del Clérigo utilizan `WeaponRollCards`, mismo componente que los ataques de armas. Las comprobaciones, ataques, habilidades y salvaciones comunes mantienen su estilo. Expulsar sin Abrasar no tiene tirada de dados: muestra CD y estado de la acción.

## Progresión

| Nivel | Competencia | Trucos | Preparados ordinarios | Espacios 1/2/3 | Canalizar |
| --- | --- | --- | --- | --- | --- |
| 4 | +2 | 4 | 7 | 4/3/0 | 2 |
| 5 | +3 | 4 | 9 | 4/3/2 | 2 |
| 6 | +3 | 4 | 10 | 4/3/3 | 3 |

Taumaturgo añade un truco a las cifras de la tabla. Nivel 4 habilita el selector compartido de mejora o dote SRD, sin estilos de combate vedados; dotes de competencias, iniciativa y magia se recalculan, otros efectos de mesa se describen. Se añade un truco y se permite sustituir hasta uno anterior. Nivel 5 incorpora Abrasar muertos vivientes: selección opcional junto a Expulsar; una única activación de Canalizar, tira tantos d8 como SAB (mínimo 1), sin bonificador y solo contra quienes fallen; no interrumpe la expulsión. Los 19 conjuros de nivel 3 se habilitan; dos fichas nuevas (Palabra de curación en masa y Guardianes espirituales), restantes reutilizadas del catálogo canónico. Palabra de curación en masa y Revivir siempre preparados por Dominio. Nivel 6 añade Sanador bendito y el tercer uso del contador de Canalizar.

Sanador bendito calcula 2 + nivel del espacio y permite aplicar la curación propia tras que el jugador confirme haber curado realmente a otra criatura con el lanzamiento correspondiente. No se aplica por tirar dados sin lanzar, por autocurarse exclusivamente ni por usar Chispa divina o un lanzamiento gratuito. Solo una confirmación por resultado; varias tiradas de un mismo lanzamiento deben coordinarse en mesa. Discípulo de la Vida se añade al importe por criatura según espacio. Los espacios siguen marcándose manualmente. No se automatizan objetivos, duración, salvaciones ni otras condiciones. El selector de cantrips y preparados conserva las cantidades flexibles del paso anterior; no permite conjuros de nivel superior, ajenos o duplicados.

Las subidas y bajadas son adyacentes y conservan historial de preparados, trucos, dado de golpe, daño compatible y usos gastados. Al descender se retiran los campos y efectos inaccesibles. El esquema 11 conserva compatibilidad con los niveles 1–3 existentes. Sin nuevas dependencias ni migración.

## Validación local

1. Crear Clérigo o cargar un nivel 3 previo; comprobar ausencia de Preservar vida en Recursos y presencia en Rasgos. Marcar/desmarcar Canalizar manualmente.
2. Probar curación y daño de Chispa divina, un único botón de daño, tarjetas de dados y mitad por salvación.
3. Subir a 4 (dote o mejora), 5 (conjuros, +3 competencia, Abrasar activado/desactivado) y 6 (Sanador bendito, 3 usos). Verificar selección de trucos y preparados, ranuras y descansos en cada nivel.
4. En Hechizos, comprobar curación con distintos espacios, confirmar Sanador bendito tras curar a un tercero y probar uso gratuito sin autocuración. Comparar tarjetas con ataques, pruebas y salvaciones.
5. Guardar y abrir el personaje, bajar de 6 a 1 y comprobar limpieza de rasgos, mejora/dote y recursos sin perder el origen.
6. Ejecutar `pnpm lint`, `pnpm test`, `pnpm build` y `node scripts/audit-cleric-render.cjs`.

## Comprobaciones realizadas

25 casos nuevos; una prueba anterior de daño duplicada se unifica y el caso de Preservar vida pasa a exigir resolución manual. Suite rápida y normal: 189 archivos, 2.186 pruebas aprobadas. Render estático React con datos reales de los niveles 1–6, asistentes y las tarjetas de Chispa y Abrasar. ESLint, TypeScript y compilación correctos. Rutas /create, /cleric?new=1, /cleric, /load, /spells, /ranger, /paladin, /druid y /wizard: HTTP 200. Pendiente comprobación visual/interactiva en navegador real (binario Chromium ausente), persistencia PostgreSQL y CI remota. No se modifica GitHub desde este entorno.

Siguiente propuesta: niveles 7–9.
