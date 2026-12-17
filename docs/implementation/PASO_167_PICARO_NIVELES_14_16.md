# Paso 167 · Pícaro niveles 14–16

## Objetivo y base

Paso 166 aceptado; `main` en `78a7f9b3d2c887b77c688db5f1ebd2f070935dfc`, CI 50022774034 correcta. Entrega incremental de tres niveles, avance/descenso individual. Fuente: SRD 5.2.1, pp. 62–63, https://media.dndbeyond.com/compendium-images/srd/5.2/SRD_CC_v5.2.1.pdf. Atribución CC BY 4.0: This work includes material from the System Reference Document 5.2.1 (“SRD 5.2.1”) by Wizards of the Coast LLC, available at https://www.dndbeyond.com/srd. The SRD 5.2.1 is licensed under the Creative Commons Attribution 4.0 International License, available at https://creativecommons.org/licenses/by/4.0/legalcode.

## Matriz de progresión

| Nivel | Competencia | Furtivo | Rasgo |
|---|---:|---:|---|
| 14 | +5 | 7d6 | Golpes arteros |
| 15 | +5 | 8d6 | Mente escurridiza |
| 16 | +5 | 8d6 | Quinta mejora o dote |

- Golpes arteros: Aturdimiento momentáneo (2d6, CON, limita el siguiente turno a movimiento o acción o acción adicional; no es la condición Aturdido); Inconsciencia (6d6, CON, hasta 1 minuto, cualquier daño termina el efecto, repite salvación al final de turno); Ceguera (3d6, DES, hasta el final del siguiente turno del objetivo). CD 8 + DES + competencia. Efectos manuales.
- Golpe astuto mejorado conserva hasta dos efectos distintos. El segundo selector ofrece únicamente combinaciones que caben en los dados base; se resta el coste antes de duplicar por crítico. El sacrificio de todos los dados produce 0 de daño furtivo, sin impedir la resolución manual del daño del arma o los efectos. Veneno no exige un kit registrado y el resto de condiciones situacionales se comunican como información.
- Mente escurridiza añade SAB y CAR a `trainedSaves` y recalcula sus bonificadores en el módulo común, sin controles adicionales ni alteración de las pruebas de característica.
- Nivel 16: `level16Improvement`, quinta elección independiente. El asistente conserva el diseño compartido y el historial de mejoras. Se valida en esquema 9; se mantienen las cuatro vinculaciones del Ladrón y las cuatro pericias. No se modifica la base de datos ni se añaden dependencias.

## Reversibilidad

16→15 retira la quinta elección y recalcula estadísticas, 15→14 retira las dos competencias de salvación y un dado furtivo, 14→13 retira los tres nuevos efectos. Conservación de PG perdidos, PG temporales, equipo, recursos compatibles y elecciones anteriores.

## Validación

13 casos añadidos y 90 anteriores de Pícaro (103); 1884 casos totales sin fallos en ejecutor compatible con aserciones de Vitest que utiliza el código interno real. Se comprueban todos los pares ordenados de efectos en niveles 14 y 15, el coste cero restante y críticos, CD y notas, las salvaciones nuevas, las mejoras, persistencia vía validador de API, descansos y descenso. Tipado estricto de todas las fuentes del motor superado. Pendientes Vitest original, ESLint, build Next.js, sesión de navegador y PostgreSQL real. El ZIP contiene exclusivamente archivos completos nuevos o modificados. No se realizan escrituras en GitHub.

## Aceptación local

Ejecutar `pnpm lint`, `pnpm test`, `pnpm build`, `pnpm dev`. Subir individualmente a niveles 14, 15 y 16; probar Inconsciencia + Veneno en 14 (0d6), Inconsciencia + Aturdimiento momentáneo en 15 (0d6), Ceguera + Aturdimiento en crítico, comprobar exclusión por presupuesto y que Veneno funciona sin kit, salvaciones SAB/CAR, mejora de nivel 16, guardar/cargar y descender hasta 13. Confirmar que no se alteran las clases anteriores.
