# Paso 161 · Pícaro nivel 1

## Objetivo y base

Iniciar la octava clase de CrónicasDnD. El usuario elige Pícaro y Ladrón después del Bárbaro. Base: paso 160, `e8c09fda258e5051823b1436fd62393ae8846634`, CI 49889768290 completada con éxito. Solo se habilita nivel 1; Ladrón se añadirá en nivel 3. Las subidas se incorporarán en entregas posteriores.

## Referencia reglamentaria

SRD 5.2.1, pp. 20 (idiomas), 61–62 (Pícaro), 64 (subclase), 94–96 (herramientas y equipo), 187 (descanso corto). Fuente oficial: https://media.dndbeyond.com/compendium-images/srd/5.2/SRD_CC_v5.2.1.pdf. Atribución y licencia CC BY 4.0 según el archivo de atribuciones general del proyecto. Los textos de interfaz son resúmenes propios de las reglas.

- D8; 8 + CON al nivel 1, mínimo 1 y ajustes de origen. Competencia +2; salvaciones Destreza e Inteligencia. Cuatro habilidades distintas, lista de Pícaro recomendada. Por coherencia con el editor existente, las excepciones de mesa y coincidencias con origen muestran advertencia y no acumulan competencia. Pericia solo en dos habilidades competentes, aunque se hayan concedido por origen; doble competencia, no doble modificador de característica.
- Competencia con armas sencillas y marciales de Sutileza o Ligera. Armadura ligera; las armas no entrenadas no suman competencia. Armadura o escudo sin entrenamiento aplica penalizaciones del motor compartido. Dos maestrías competentes, incluidas armas a distancia; pueden cambiarse ambas al finalizar descanso largo.
- Ataque furtivo 1d6: requiere impacto con arma a distancia o de Sutileza y ventaja, o modo normal con aliado válido a 5 pies del objetivo. Con desventaja no es elegible. No consume cargas. El modo final de la tirada se transmite por el adaptador común; el jugador confirma impacto y límite por turno. El daño se vincula al arma, característica, tipo de daño y modalidad del último ataque. El crítico manual común duplica los dados del arma y del furtivo, sin modificar el bonificador fijo. El objetivo, sus resistencias y condiciones no se automatizan.
- Jerga de ladrones y un idioma adicional de las tablas; se registran también Común y dos idiomas estándar de origen, sin duplicados. Herramientas de ladrón competentes; prueba con característica seleccionada (DES por defecto), competencia simple y modo de circunstancia. Si también procede una habilidad competente, el jugador indica ventaja. No se concede Pericia de herramientas por el rasgo de nivel 1.
- Paquete A: cuero, 2 dagas, espada corta, arco corto, 20 flechas, carcaj, herramientas y equipo de ladrón, 8 po. B: 100 po. Se añade al catálogo el paquete de ladrón a 16 po y el precio de herramientas a 25 po. Los paquetes se conservan como objeto agrupado, como los anteriores. El equipo de trasfondo se suma con procedencia.

## Arquitectura

`rogue.ts`, `rogue-inventory.ts` y `rogue-progression.ts` implementan la proyección pura y la validación. Se reutilizan las proyecciones de origen, inventario, armadura, magia, competencias y daños, el selector de puntuaciones y los paneles de hoja, retrato, compañeros, rasgos, recursos y guardado. `BasicWeaponAttacks` comunica el modo efectivo sin cambiar los consumidores existentes; `SharedPrincipalSheet` acepta una marca opcional de Pericia. Se mantiene la resolución manual del combate. Las pruebas de habilidad, característica, salvación e iniciativa utilizan la hoja común. El resto de clases no concede nuevas elecciones.

Persistencia: `RogueSnapshot` con `schemaVersion:9`, `classId:rogue`, elecciones y estado de PG, temporales, dados gastados, inspiración y marcas de muerte. El backend valida los datos y la galería abre `/rogue`. No se añade columna ni migración a PostgreSQL. Los guardados 1–8 siguen usando sus validadores originales. El ataque pendiente es temporal y se descarta al cambiar de personaje, equipo o descansar. Las elecciones de maestría se bloquean al editar una hoja confirmada y se cambian en descanso largo. El descanso corto requiere 1 PG inicial y recupera al menos 1 por dado gastado; el largo restaura PG y dados de golpe. Curar PG reales reinicia marcas de muerte.

## Validación

- 15 hashes Git de archivos existentes verificados contra la base publicada.
- 20 pruebas nuevas del Pícaro, 1781 previas: 1801 casos sin fallos mediante ejecutor local compatible con aserciones de Vitest y módulos internos reales. No se simulan las dependencias del motor; sí se reemplaza el ejecutor Vitest. No equivale a ejecutar Vitest original.
- `tsc --noEmit --strict --target es2022 --module commonjs --moduleResolution node --skipLibCheck packages/rules-engine/src/*.ts`: superado.
- Sintaxis TS/TSX de archivos modificados comprobada con TypeScript.
- No se ha ejecutado ESLint original, build Next.js, sesión de navegador ni PostgreSQL; dependencias externas no instaladas y registro npm sin resolución. Pendiente `pnpm lint`, `pnpm test`, `pnpm build`, `pnpm dev` en la instalación del usuario.

## Criterios de aceptación manual

Crear Pícaro y comprobar Pericia, cuatro habilidades y los cinco idiomas; probar ambos paquetes iniciales y compra de herramientas; equipar daga/arco corto; verificar los modos de Ataque furtivo con ventaja, aliado, desventaja y crítico, así como daño de otro ataque; probar las pruebas de herramientas y la sustitución de ambas maestrías tras descanso largo; guardar y cargar; comprobar que las demás clases conservan sus tiradas. No se otorga Ladrón ni se habilita subir de nivel hasta el paso siguiente.

Siguiente: nivel 2 Acción astuta; nivel 3 Ataque furtivo 2d6, Puntería firme, Ladrón (Manos rápidas y Trabajo en las alturas). No se ha modificado el repositorio remoto.
