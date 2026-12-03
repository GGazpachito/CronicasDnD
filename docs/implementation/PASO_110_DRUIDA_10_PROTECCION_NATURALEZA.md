# Paso 110 — Druida nivel 10 y Protección de la naturaleza

Base: paso 109, commit `c867a6fc6922e6862acd46eb2c1986415bfedd`. Fecha: 3 de diciembre de 2026.

## Reglas y decisiones

- SRD 5.2.1, Druida/Círculo de la Tierra: cuatro trucos de clase (más uno con Mago de la naturaleza), quince conjuros ordinarios preparados, competencia +4 y ranuras 4/3/3/3/2. Sin cambios en los seis conjuros del terreno, tres usos de Forma salvaje, ocho formas conocidas ni sus límites. No se crean conjuros ni criaturas.
- Protección de la naturaleza: inmunidad a Envenenado y resistencia a fuego (árido), frío (polar), relámpago (templado) o veneno (tropical). La resistencia al daño es distinta de la inmunidad a la condición. Se calcula cada vez que cambia el terreno, no se guarda. Se conserva durante Forma salvaje; el bloque base del Bestiario queda intacto. Se presenta mediante `SharedDefensesPanel` dentro de la hoja común; no modifica automáticamente los PG o adjudica condiciones.
- Auxilio de la Tierra: desde nivel 10 ambas tiradas son de 3d6, daño necrótico y curación. El botón sigue consumiendo una carga de Forma salvaje, sin aplicar resultados a objetivos automáticamente. La función de escalado queda preparada para 4d6 desde nivel 14; dicho nivel aún no se admite.
- Se mantiene Recuperación natural con un límite de cinco niveles de ranuras, los dos usos independientes y sus descansos. La nueva ranura es elegible para recuperación y Resurgimiento salvaje.

## Diseño técnico

`advanceDruidToLevelTen` conserva los repertorios anteriores, los gastos y el daño compatible; `lowerDruidToLevelNine` retira el d8 de nivel 10 y la segunda ranura de nivel 5 y restaura repertorios. El validador histórico usa la cantidad de trucos que correspondía al nivel guardado. Se mantiene esquema 5 con los nuevos campos opcionales, exigidos cuando proceda. El asistente, la confirmación, las pestañas de hoja y el editor usan los componentes comunes ya existentes. No se cambia el repositorio remoto.

## Comprobaciones y aceptación

Se incorporan cinco pruebas de Vitest: progresión/descenso y persistencia, defensas en cuatro terrenos, escalado de Auxilio, recuperación de la segunda ranura y validación de elecciones. Se ha realizado una prueba aislada con dependencias simuladas de los niveles 1–10. La suite completa, lint y build requieren ejecución local; no se han certificado en este entorno.

Prueba manual: subir un Druida 9 a 10, revisar tarjetas de confirmación, gastar la segunda ranura de nivel 5, comprobar la inmunidad y cambiar los cuatro terrenos, usar Auxilio y verificar tres dados por tirada, consultar Forma salvaje activa, guardar/cargar y bajar a 9. Verificar que no se alteran las fichas del Bestiario y que se mantienen heridas y recursos compatibles.

Fuente: System Reference Document 5.2.1, Wizards of the Coast LLC, licencia CC BY 4.0; https://www.dndbeyond.com/srd. Próximo hito: nivel 11 y conjuros de nivel 6; Recuperación natural no puede recuperar ranuras de nivel 6 o superior.
