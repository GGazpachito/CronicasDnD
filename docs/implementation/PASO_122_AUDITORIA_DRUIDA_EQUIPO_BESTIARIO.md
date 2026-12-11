# Paso 122 — Auditoría del Druida: Bestiario, equipo y Conjuros de bestia

**Base:** `fddddad827b10613307a8ba630e974459bdf727a` (pasos 121 y 121.1). **Alcance:** segunda entrega de auditoría; no implica el cierre de la clase.

## Referencias y criterio reglamentario

Fuente primaria: Wizards of the Coast, [SRD 5.2.1](https://media.dndbeyond.com/compendium-images/srd/5.2/SRD_CC_v5.2.1.pdf), licencia CC BY 4.0, ver NOTICE del repositorio. Páginas impresas 43–46 (Forma salvaje, Conjuros de bestia, lista de clase y terrenos), 109–171 (definiciones de conjuros), 222 (Figurilla de poder maravilloso), 344–364 (animales). Se usan identificadores estables y resúmenes propios de reglas; no se añade contenido de manuales comerciales.

## 1. Bestiario

Se contrastaron los bloques individuales de tipo Bestia con VD 0–1 del capítulo de animales. El catálogo anterior incluía 64 entradas distintas para estas formas, además del alias `poisonous_snake`. Se conserva el alias para compatibilidad, fuera del selector del Druida. `fish` representa Piraña; no se crea una entrada redundante.

| VD | Animales del capítulo | Nueva forma externa al capítulo | Total |
|---|---:|---:|---:|
| 0 | 24 | 1 | 25 |
| 1/8 | 9 | 0 | 9 |
| 1/4 | 15 | 0 | 15 |
| 1/2 | 8 | 0 | 8 |
| 1 | 8 | 0 | 8 |
| Total | 64 | 1 | 65 |

- `giant_fly`: bloque individual de la Mosca gigante en el SRD, p. 222, no una copia de la figurilla. Bestia Grande, VD 0, CA 11, PG 19, velocidad 30 pies y vuelo 60 pies, FUE 14/DES 13/CON 13/INT 2/SAB 10/CAR 3, visión en oscuridad 60 pies, percepción pasiva 10, sin ataques definidos. No concede poderes del objeto ni automatiza su invocación. En Forma salvaje exige haberla visto y, conforme a SRD, disponer del vuelo (nivel 8). También encaja en el criterio del conjuro Encontrar familiar para cualquier otra Bestia VD 0; el director decide la disponibilidad narrativa.
- Se completan gato, cangrejo, lagarto, rata, araña, rana, cuervo, pulpo y rana gigante. No se alteran identificadores, PG ni estadísticas nucleares de los bloques ya existentes. Águila gigante y búho gigante son Celestiales; buitre gigante y serpiente voladora son Monstruosidades. Se mantienen fuera de las formas salvajes. Enjambres no se tratan como una única bestia para Forma salvaje.
- Recuentos de formas que no producen avisos de VD o vuelo: 39 en nivel 2, 46 en nivel 4 y 65 a partir de nivel 8. Son opciones potenciales, no formas conocidas automáticamente. Las reglas de conocimiento previo y las excepciones acordadas con DJ permanecen declarativas; no se introducen nuevos bloqueos reglamentarios.

## 2. Armadura y escudo en Forma salvaje

Se amplía el estado anidado con `wildShape.equipment?: {armorId,armor,shield}`. Las disposiciones posibles son `merged`, `dropped`, `worn`. Si no existe este campo en un guardado, se proyecta la forma sin beneficios de armadura ni escudo (criterio conservador). El esquema sigue siendo 5.

El jugador declara los objetos equipados que se mantienen llevados únicamente si la mesa confirma que la anatomía y tamaño los hacen utilizables. El estado no cambia el tamaño de objetos, no compra, no equipa, no descarta ni vende inventario. La declaración de armadura se vincula a su ID: otra armadura no hereda el permiso. Si no está equipado el objeto no hay bonificación. El jugador debe registrar manualmente lo que queda en el suelo y recogerlo en mesa. Se elimina la declaración al volver a forma natural, cambiar de forma, completar un descanso largo o descender perdiendo la forma activa. Las transiciones compatibles preservan el estado.

La proyección en `druid-active-form.ts` usa `calculateArmorClass` con las características físicas de la bestia y la armadura declarada. Por defecto muestra la fórmula base más favorable entre el bloque y la armadura llevada, nunca las suma; suma escudo +2 solo si se confirma llevado y cobertura del Santuario si corresponde. El entrenamiento con escudo está concedido por la clase. Las armaduras medianas exigen Guardián; la clase no concede entrenamiento con pesadas. Se avisan desventaja en Sigilo, requisito de Fuerza de armadura pesada y falta de entrenamiento; no se aplica automáticamente desventaja, modificación de movimiento ni prohibición de lanzar en las tiradas. No se introduce adjudicación de acciones de combate.

Ejemplo verificable con lobo y equipo inicial de cuero/escudo: CA base 12; cuero aprobado 13; solo escudo aprobado 14; ambos aprobados 15 (sin Santuario). Principal sigue siendo la ficha natural y señala dónde consultar la forma efectiva. La ficha de criatura original nunca se altera.

## 3. Conjuros de bestia

124 referencias de clase + 13 IDs exclusivos de los cuatro terrenos = 137 referencias únicas. Se contrastó la marca de material especial del SRD (coste o consumo). Hay 17 conjuros de clase que tienen coste indicado, y se incluye Encontrar familiar como caso adicional de la función general (su lanzamiento ordinario exige material, pero Compañero salvaje lo exime). La tabla de `DRUID_RESTRICTED_MATERIALS` aporta importe mínimo en po, consumo y descripción breve, sin crear otra ficha de conjuro. La lista SRD conocida prevalece sobre resúmenes antiguos. Para un conjuro externo con componentes incompletos se mantiene aviso de revisión; no se añaden bloqueos de uso.

| ID | Coste mínimo po | Consumido |
|---|---:|---|
| protection_from_evil_and_good | 25 | Sí |
| augury | 25 | No |
| continual_flame | 50 | Sí |
| revivify | 300 | Sí |
| divination | 25 | Sí |
| stoneskin | 100 | Sí |
| awaken | 1000 | Sí |
| greater_restoration | 100 | Sí |
| planar_binding | 1000 | Sí |
| reincarnate | 1000 | Sí |
| scrying | 1000 | No |
| find_the_path | 100 | No |
| heroes_feast | 1000 | Sí |
| plane_shift | 250 | No |
| symbol | 1000 | Sí |
| shapechange | 1500 | No |
| true_resurrection | 25000 | Sí |
| find_familiar | 10 | Sí |

La regla permite lanzar conjuros a nivel 18 durante la transformación si no precisan materiales con coste indicado o consumidos; no significa que se ignoren otras limitaciones de lanzamiento. No se deduce que todo el texto de cada conjuro haya sido auditado individualmente.

## 4. Validación y aceptación

Se entrega un aplicador incremental que verifica el commit base y los hashes Git blob de los nueve archivos existentes antes de escribir ninguno. Se incluyen dos archivos nuevos: este registro y `packages/rules-engine/tests/druid-audit-122.test.ts`. Se comprobaron 32 anclajes principales y las 18 transiciones de Forma salvaje contra los archivos consultados en GitHub. Se verificaron los hashes exactos de los originales de `druid-active-form.ts` y `druid-beast-spells.ts`, se ejecutaron sus transformaciones y se transpiló el resultado y el archivo de pruebas. Un banco aislado con dependencias simuladas comprobó los 18 casos de coste, clasificación externa y 10 escenarios de CA (incluidas cobertura y armadura distinta). No son resultados de Vitest del repositorio completo. La conexión del entorno no permite clonar el repositorio completo; la comprobación estática/aislada no sustituye los tests integrados. Los ocho tests nuevos cubren distribución y elegibilidad del catálogo, rasgos corregidos, metadatos de coste, clasificación de 137 referencias, CA derivada, persistencia, transiciones y datos inválidos.

1. Desde raíz, `node .\aplicar-paso-122.mjs --check` y luego `node .\aplicar-paso-122.mjs` solo si la comprobación pasa.
2. Ejecutar `pnpm lint`, `pnpm test`, `pnpm build`, `pnpm dev`.
3. Transformarse en lobo con equipo inicial y comprobar CA 12/13/14/15 según las declaraciones; inspeccionar la plantilla de lobo en Bestiario y el inventario natural, que deben permanecer sin cambios. Guardar y abrir el personaje, volver a forma natural y cambiar de animal.
4. Buscar la Mosca gigante; verificar el aviso de vuelo en nivel 7 y su ausencia en nivel 8. No se aprende ni transforma al consultarla.
5. En nivel 18 transformado, comprobar avisos de coste y consumo en Revivificar, Adivinación, Escudriñar y Cambiar de forma, y permiso en conjuros ordinarios como Curar heridas. Comprobar la excepción de Compañero salvaje en su módulo.
6. Revisar guardados previos, subida/bajada de nivel y restantes clases. No integrar hasta superar lint, tests y build.

Pendiente: contraste exhaustivo del texto de los 137 conjuros, revisión de efectos de armas y objetos mágicos llevados/fusionados, combinaciones situacionales de competencias/rasgos y validación visual y de integración. El paso 122 no declara cerrado el Druida.
