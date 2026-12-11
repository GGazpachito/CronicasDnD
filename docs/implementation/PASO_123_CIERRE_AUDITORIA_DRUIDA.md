# Paso 123 — Interacciones y cierre técnico del Druida

## Objetivo y base

Agrupar los dos últimos bloques de auditoría acordados, sobre `7c48b5bc20c5d5eab5422f46dd3fff67a062db81` (paso 122). No se inicia otra clase, no se añade contenido externo al SRD 5.2.1, ni se amplían los sistemas transversales de objetos, combate o condiciones.

## Hallazgos y decisiones

| Hallazgo | Corrección y criterio |
|---|---|
| El Druida natural no contaba el escudo mágico ni las bonificaciones de CA/salvaciones de las protecciones existentes. | Reutilizar `hasEquippedShield`, `collectMagicWardBonuses` y `calculateArmorClass`; evitar sumar dos escudos o dos bases de CA. |
| La proyección animal podía combinar el modificador del animal y el propio en una tercera cifra. | Comparar el modificador propio efectivo (con las características pertinentes y sus competencias) y el valor impreso de la bestia. No sumar dos competencias. Esta es la interpretación adoptada para el catálogo actual, que registra competencias animales mediante texto. |
| La CA de la forma no reconocía correctamente el escudo mágico ni su mejora. | Identificar las instancias de armadura y escudo declaradas como llevadas. Aplicar su mejora solo tras confirmación del DJ. No heredar el permiso a otra instancia. Sin accesorios confirmados, no trasladar sus bonificadores naturales. |
| Las defensas del Druida natural omitían las del inventario y origen. | Reutilizar `collectDamageDefenses` para la proyección natural; distinguir inmunidad al daño de inmunidad a condiciones. La inmunidad prevalece sobre la resistencia del mismo tipo. No resolver daño automáticamente. |
| La transformación elegía siempre el mayor valor de PG temporales. | Ofrecer conservar o sustituir, manteniendo el mayor como opción inicial por compatibilidad. No acumular. Terminar la forma conserva PG temporales no agotados. Mostrar duración y condiciones de terminación; sin temporizador. |
| La ficha de Mosca gigante conservaba un requisito de haber visto al animal que no aparece en SRD 5.2.1. | Retirar ese requisito antiguo; conservar forma conocida, límites y confirmación de mesa. |

## Correcciones de fichas de conjuros

Se modifica la definición existente en su módulo de origen, no se crea un catálogo paralelo. Los cambios de fichas comunes también se reflejan en Mago y Brujo.

- `poison_spray`: ataque mágico a distancia, no salvación de Constitución; 1d12 y escalado existente.
- `resistance`: reducción de 1d4 del daño del tipo elegido, máximo una vez por turno; no bonifica salvaciones.
- `spare_the_dying`: alcance de 15/30/60/120 pies según nivel. `spellRangeFeetForCharacter` calcula el valor compartido antes de sumar los 300 pies de Furia elemental mejorada cuando corresponda.
- `produce_flame`: distinguir acción adicional de creación y acción mágica para lanzar la llama; indicar alcance del ataque.
- `shillelagh`: dado de arma por nivel y tipos de daño. Sigue siendo una declaración de mesa, no se reemplaza automáticamente el arma del inventario.
- `animal_messenger`: salvación de Carisma, VD 0, distancia y escalado de duración.
- `moonbeam`: salvaciones en los disparadores correctos, incluida la finalización del turno, y reversión de transformación en fallo; movimiento, dimensiones y escalado.
- `animal_shapes`: distinguir el fin de esta transformación del de Polimorfia y de Forma salvaje. PG temporales de la primera forma, sin renovarlos por cambiar; los restantes se pierden al finalizar el conjuro, no se acaba el conjuro por agotarlos.

Fuente principal: System Reference Document 5.2.1, Wizards of the Coast, CC BY 4.0, pp. 18, 42–43, 108, 151 y entradas alfabéticas de cada truco. https://media.dndbeyond.com/compendium-images/srd/5.2/SRD_CC_v5.2.1.pdf . Consultar NOTICE.md para atribución. No se presupone que los 137 resúmenes completos hayan sido verificados palabra por palabra: se corrigen las discrepancias contrastadas en esta entrega y se preserva el test de cobertura 124/137.

## Persistencia y compatibilidad

Se mantiene schemaVersion 5. `wildShape.equipment` admite dos identificadores opcionales de instancia; si no existen en un guardado antiguo, una armadura o escudo mundanos mantienen su interpretación anterior, y un objeto mágico no recibe permiso implícito. Se revalida el equipo tras editar el inventario y se conserva la declaración cuando permanece la misma forma en las transiciones compatibles. No se modifican las plantillas del Bestiario, ni los diarios de inventario por transformar al personaje. No se introducen migraciones de Prisma ni dependencias.

## Límites deliberados

- La forma natural y la activa siguen siendo vistas diferentes. Los accesorios y armas no se trasladan automáticamente a la forma activa; sus efectos situacionales, el equipo anatómicamente viable y la aplicación de daño se resuelven en mesa. No se amplía la sintonización ni la lógica de objetos de otras clases.
- El tiempo de juego, la pérdida de consciencia, la concentración y otras condiciones no se automatizan. Duración mostrada: mitad del nivel con la regla general de redondeo hacia abajo. El descanso largo termina la forma como simplificación preexistente, incluso si una forma de nivel alto podría durar más.
- No se cambia el modelo compartido de selección de fuentes de conjuros de dotes, ni se automatizan todos los escalados de ranura o efectos persistentes. Las dotes, especies y rasgos de otros módulos se mantienen dentro de su cobertura actual.
- El efecto de Resistencia es una reducción de daño, no resistencia al tipo (mitad de daño). Se muestra la tirada para aplicar manualmente.

## Validación de aceptación

Añadido `druid-audit-123.test.ts`: ocho pruebas sobre PG temporales, duración, competencias, objetos y guardado, defensas naturales, identidad y corrección de conjuros, Furia elemental y cobertura. Ejecutar las pruebas nuevas y todas las anteriores (incluidas las de las otras tres clases), `pnpm lint`, `pnpm test`, `pnpm build` y comprobación con `pnpm dev`.

Comprobación manual: crear Druida 2, equipar armadura y escudo mágicos y capa vinculada; comparar CA/salvaciones naturales y de lobo; declarar equipo llevado, retirarlo y guardar/cargar. Transformar con PG temporales previos, seleccionar ambos comportamientos y salir de forma. Revisar los trucos corregidos y Furia elemental de nivel 15. Comprobar el resto de recursos de nivel 18–20 y las transiciones de nivel, además de Guerrero, Mago y Brujo.

El aplicador comprueba HEAD, hash de cada fichero previo y unicidad de anclas antes de escribir cambios. El entorno de preparación no permite clonar el repositorio completo; la comprobación integral de tipos, Vitest y compilación queda pendiente de ejecución en el equipo de desarrollo. No afirmar que las pruebas están superadas hasta tener sus resultados.

## Criterio de cierre

Esta entrega agrupa el cierre de la auditoría funcional de la clase y las interacciones pendientes. El cierre efectivo se acepta tras superar las validaciones anteriores y corregir cualquier regresión real. Una vez aceptada, elegir la quinta clase SRD; no extender el alcance con sistemas transversales por anticipado. La revisión de los resúmenes de conjuros puede mantenerse como mantenimiento común del catálogo, sin afirmar una auditoría exhaustiva de todas sus redacciones.
