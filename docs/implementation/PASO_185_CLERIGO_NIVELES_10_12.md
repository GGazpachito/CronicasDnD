# Paso 185 · Clérigo niveles 10–12

Paso 184 aceptado. Referencia: [SRD 5.2.1, pp. 36–39 y sección de conjuros](https://media.dndbeyond.com/compendium-images/srd/5.2/SRD_CC_v5.2.1.pdf), CC BY 4.0, resúmenes propios de reglas.

| Nivel | Competencia | Trucos | Preparados ordinarios | Espacios 1/2/3/4/5/6 | Canalizar | Intervención |
| --- | --- | --- | --- | --- | --- | --- |
| 10 | +4 | 5 | 15 | 4/3/3/3/2/0 | 3 | 1 |
| 11 | +4 | 5 | 16 | 4/3/3/3/2/1 | 3 | 1 |
| 12 | +4 | 5 | 16 | 4/3/3/3/2/1 | 3 | 1 |

Taumaturgo concede un truco adicional. Los diez preparados del Dominio de la Vida se cuentan aparte.

## Novedades

- Nivel 10: Intervención divina, un uso por descanso largo, con rombo corregible en Recursos y selector compacto de los 73 conjuros SRD de Clérigo de nivel 1–5. No requiere preparación ni espacios disponibles, no altera el repertorio, tampoco exige componentes materiales. Lanzamiento como acción de magia al nivel base. Tras activar el rasgo, se muestran los controles de tiradas y reglas de la ficha compartida. SAB de clase, sin bonificadores que exigen gastar un espacio. El estado gastado se guarda; el detalle de la última ejecución es temporal, como otras tiradas de la ficha. Nuevo truco y segundo espacio de nivel 5.
- Nivel 11: primer espacio de nivel 6 y 16 preparados ordinarios. Once conjuros de nivel 6 (Barrera de cuchillas, Crear muerto viviente, Encontrar el camino, Prohibición, Dañar, Sanar, Festín de los héroes, Aliado planar, Rayo solar, Visión verdadera y Palabra de retorno), cinco fichas nuevas y seis reutilizadas. Total de 84 conjuros de nivel 1–6 y siete trucos. Llama sagrada pasa a 3d8; conserva SAB si se eligió Lanzamiento de conjuros potente.
- Sanar: 70 PG sin tirada ni SAB; con espacio de nivel 6, Discípulo de Vida añade 8 PG. Confirmar curación a otra criatura aplica Sanador bendito +8 PG propios. El selector de espacios de otras tiradas con escalado incluye nivel 6; no se añaden bonificadores de curación al aumento de máximos de Festín.
- Nivel 12: tercera mejora de característica o dote, acumulada con niveles 4 y 8, comprobación de requisitos, límites y repetición. Predescenso muestra pérdidas y restaura la selección anterior.
- Continúa el esquema 11, sin migraciones ni nuevas dependencias. Se preserva daño sufrido, agotamiento, recursos gastados y PG temporales. Descanso largo recupera Intervención y los espacios de nivel 6. Descanso corto no los recupera.

## Decisiones y límites

Las ranuras normales, los turnos, los objetivos y el efecto efectivo se gestionan manualmente. Intervención divina es un lanzamiento gratuito específico, no sustituye la gestión de componentes verbales y somáticos, y no consume Canalizar. Los conjuros que no tienen dados o que modifican efectos persistentes se resuelven en mesa. No se automatizan resurrecciones, aliados, cambios de máximo de PG, concentración ni santuario. Los lanzamientos normales siguen los contadores manuales ya usados por las demás clases.

## Prueba local propuesta

1. Cargar ficha de nivel 9 y subir a 10. Comprobar nuevo truco y dos espacios de nivel 5. Elegir un conjuro no preparado desde Intervención divina; gastar el único uso, comprobar que no cambia ranuras ni Canalizar. Segundo uso bloqueado. Probar corrección manual y descanso corto/largo.
2. Probar Intervención con Curar heridas: solo 2d8 + SAB, sin Discípulo de Vida ni Sanador bendito ni elección de espacio superior.
3. Subir a 11, preparar Sanar y Dañar; comprobar 78 PG fijos con espacio 6, confirmación de 8 PG propios, Dañar 14d6 en tarjetas, Llama sagrada 3d8 y ranuras 4/3/3/3/2/1.
4. Subir a 12, elegir mejora o dote y comprobar que se conservan las anteriores. Guardar y cargar. Descender 12→9: retirar mejora, ranura 6 y uso de Intervención respectivamente, restaurar historial.
5. Ejecutar `pnpm lint`, `pnpm test`, `pnpm build` y `node scripts/audit-cleric-render.cjs`.

Siguiente propuesta: niveles 13–15.

## Validación

25 pruebas nuevas; 191 archivos y 2.237 pruebas superadas en la suite completa, incluidas 116 específicas de Clérigo. ESLint, TypeScript (build) y compilación correctos. Renderizado estático React para niveles 1–12, selector, contador agotado, modificaciones de curación con y sin espacio, catálogo y asistente. Las rutas /create, /cleric?new=1, /cleric, /load, /spells, /ranger, /paladin, /druid y /wizard devuelven HTTP 200. No se pudo realizar la prueba visual interactiva porque el ejecutable real de Chromium no está instalado; tampoco se ha comprobado una instancia real de PostgreSQL ni la CI remota. No se modifica GitHub desde esta sesión.
