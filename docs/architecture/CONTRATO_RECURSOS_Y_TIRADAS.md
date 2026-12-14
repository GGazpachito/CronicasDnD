# Contrato de recursos y tiradas (paso 129)

Este documento complementa `ESTRUCTURA_HOJA_COMUN.md`, `ARQUITECTURA_MODULAR_SRD.md` y `ARQUITECTURA_PROGRESION_NIVELES.md`. En caso de contradicción sobre los siguientes puntos, prevalece la decisión más reciente de este paso.

## Recursos de clase

- El apartado Recursos contiene únicamente los recursos y controles de tiradas propios de la clase. No se crean contadores ni paneles individuales para rasgos que no los necesitan.
- Los dados de golpe totales se muestran únicamente como dato informativo. No se muestran dados restantes, selector de gasto ni tirada de curación por descanso corto en Recursos del Monje. Su gestión durante la partida corresponde al jugador, utilizando el ajuste de PG existente para registrar la curación.
- Los dados naturales seleccionados al subir de nivel son un concepto diferente: permanecen registrados para calcular el máximo de PG y sus modificaciones retroactivas. No se eliminan del contrato de progresión.
- Los botones de descanso siguen siendo globales a la hoja. En el Monje, el corto restaura concentración sin curar PG; el largo restaura PG, concentración, uso de Metabolismo extraordinario y demás estados previamente contemplados. No se modifican las hojas de otras clases en este paso; la misma política de Recursos deberá aplicarse en sus siguientes revisiones.
- Se conserva `spentHitDice` en el esquema 6 y el argumento opcional `rolls` de `shortRestMonk` para compatibilidad con los guardados y pruebas existentes. No se utiliza ese contador para presentar disponibilidad ni se ofrece su gestión desde la interfaz del Monje. No requiere migración ni eliminación de datos.

## Resultados de tiradas

- Las tiradas de reducción y redirección de Desviar ataques se presentan mediante `WeaponRollCards`, con dados individuales, modificador, fórmula y total destacados. La redirección muestra CD de DES y tipo de daño original.
- La presentación no debe implementar de nuevo las fórmulas: utiliza los resultados del motor. El gasto de concentración y la validación permanecen en la acción `redirectMonkAttack`.
- Un rasgo con valor fijo, como Caída lenta, se presenta en Rasgos con su valor calculado, sin botón para tirar ni recurso inventado.
- Se conserva la simplificación del paso 127: los perfiles de ataque eligen automáticamente las alternativas favorables cuando corresponden, sin selectores redundantes; los textos muestran solamente las reglas necesarias.

## Entrega de actualizaciones

Desde el paso 129, el formato de entrega es un ZIP incremental con archivos fuente completos, en sus rutas relativas al repositorio, para copia manual. No incluye aplicadores, comandos de sustitución ni operaciones automáticas de Git. Se revisan los archivos locales antes de reemplazarlos para no perder ediciones propias. El commit y la validación siguen siendo explícitos.
