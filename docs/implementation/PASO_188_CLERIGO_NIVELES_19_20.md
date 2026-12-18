# Paso 188 · Clérigo niveles 19–20

Paso 187 aceptado. Referencia: [SRD 5.2.1, pp. 36–40 y sección de dotes](https://media.dndbeyond.com/compendium-images/srd/5.2/SRD_CC_v5.2.1.pdf), CC BY 4.0, resúmenes propios de reglas.

| Nivel | Competencia | Trucos | Preparados ordinarios | Espacios 1/2/3/4/5/6/7/8/9 | Canalizar | Intervención |
| --- | --- | --- | --- | --- | --- | --- |
| 19 | +6 | 5 | 21 | 4/3/3/3/3/2/1/1/1 | 4 | 1 |
| 20 | +6 | 5 | 22 | 4/3/3/3/3/2/2/1/1 | 4 | 1 |

Taumaturgo concede un truco adicional. Los diez preparados del Dominio de la Vida no se descuentan de los ordinarios.

## Nivel 19

- Elige uno de los siete beneficios épicos del catálogo SRD común, con Destino como recomendado, o una dote normal para la que cumpla los requisitos. La elección es exclusiva. Beneficios épicos aumentan una característica permitida en +1, hasta 30; las mejoras ordinarias conservan su límite de 20. Se recalculan modificadores, PG de niveles anteriores, pruebas, salvaciones, ataque y CD. Se conservan las cuatro elecciones previas.
- Destino: tira 2d4 con la misma tarjeta de resultado que otras tiradas; marca gastado y vuelve a estar disponible al tirar iniciativa o descansar.
- Pericia en combate: marca manual de uso por turno; el impacto se decide en mesa, sin otorgar un 20 natural.
- Recuperación de conjuros: tira 1d4 para el espacio de nivel 1–4 usado; si coincide, no se gasta. Se marca manualmente el espacio, sin duplicar operaciones.
- Espíritu nocturno: interruptor de penumbra/oscuridad, activa las resistencias correspondientes en el módulo compartido acotado y conserva las restantes. Invisibilidad en mesa.
- Ofensiva irresistible: suma el daño fijo opcional al daño del mismo ataque tras obtener un 20 natural elegido, en armas y fichas de conjuros disponibles que tengan ataque; tarjeta separada y sumada al total, no se duplica en crítico. Selecciona correctamente si la tirada es la de daño del impacto. Si se trata de efectos que se resuelven fuera de las fichas de ataque propias, se aplica manualmente. Ignorar resistencias contundente, perforante y cortante se resuelve en mesa.
- Viaje dimensional y Visión verdadera (60 pies): rasgos de consulta, sin consumos ficticios. El alcance se muestra también en Movimiento e idiomas.
- 21 preparados ordinarios y segundo espacio de nivel 6.

## Nivel 20

- Intervención divina superior permite elegir Deseo al emplear la misma Intervención divina. El uso normal conserva el rombo manual y se recupera con un descanso largo.
- Si se usa Deseo, **Registrar uso con Deseo · 2d4** marca ese mismo uso gastado y calcula la espera en descansos largos con una tarjeta compartida, sin resolver el conjuro, elegir objetivos ni gastar espacio 9. El rombo queda bloqueado durante la espera: cada descanso largo completado resta uno; un descanso corto no altera la espera. Cuando llega a cero se recupera automáticamente el uso.
- Los botones ±1 descanso permiten corregir la espera según la mesa, en el rango 0–8 (cero acaba la espera). El contador se guarda y conserva al editar el personaje. Al bajar de nivel 20 se elimina la espera exclusiva del rasgo y se conserva la marca de uso gastado, recuperable en el próximo descanso largo. Nunca se concede gratuitamente Deseo como un preparado ordinario de Clérigo.
- 22 preparados ordinarios y segundo espacio de nivel 7. Preservar vida alcanza 100 PG a repartir manualmente; se conservan Curación suprema, Chispa divina 4d8 + SAB y cuatro usos de Canalizar divinidad.
- Guardado compatible con esquema 11, sin migración ni nuevas dependencias. Subidas y bajadas adyacentes hasta 20, con historial de preparados, trucos, dados de golpe y elecciones. Se mantiene la presentación de tarjetas de novedades y el resumen del asistente.

## Prueba propuesta

1. Cargar una ficha de nivel 18. Subir al 19, probar Destino y una dote normal alternativa, los nuevos máximos y las validaciones. Probar los demás beneficios con fichas separadas o descendiendo y subiendo de nuevo.
2. Subir al 20: comprobar 22 preparados, espacios y recursos. Usar Intervención divina ordinaria y descansar en largo: recupera el rombo.
3. Registrar el uso con Deseo: verificar los dos d4, espacio 9 intacto y que el rombo no pueda reactivarse mientras queden descansos. Guardar y cargar. Descanso corto sin cambio, largo reduce uno; verificar también los botones de corrección y recuperación al acabar la espera.
4. Descender 20→19→18: verificar pérdida de espera especial, elección épica y espacios extra sin perder las restantes elecciones ni los gastos compatibles.
5. Ejecutar `pnpm lint`, `pnpm test`, `pnpm build` y `node scripts/audit-cleric-render.cjs`.

Próxima propuesta: auditoría integral de Clérigo niveles 1–20, Dominio de la Vida, recursos, dotes, hechizos, guardados y arquitectura compartida.

## Límites deliberados

Los conjuros, destinatarios, turnos, efectos, resistencias de oponentes y circunstancias de Deseo se resuelven en mesa. El único seguimiento nuevo de Intervención divina es su espera real; no hay otro contador independiente ni selector de conjuros. El escenario visual interactivo y la persistencia PostgreSQL real se comprobarán en la instalación del usuario.

## Validación

31 pruebas nuevas, 2.305 pruebas de Vitest original superadas en 194 archivos, incluidas 184 de Clérigo. ESLint, TypeScript y compilación correctos. SSR de niveles 1–20, ambas variantes de Golpes benditos, tarjetas de Destino/Recuperación de conjuros/Deseo, contador sin selector, espera activa, resistencias densas y asistente. Las rutas /create, /cleric?new=1, /cleric, /load, /spells, /ranger, /paladin, /druid y /wizard devuelven HTTP 200. No se pudo hacer una prueba visual interactiva porque falta el ejecutable real de Chromium, ni se ha probado PostgreSQL real o la CI remota. No se ha modificado GitHub desde esta sesión.
