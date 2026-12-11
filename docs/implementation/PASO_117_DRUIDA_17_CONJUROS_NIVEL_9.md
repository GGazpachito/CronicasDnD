# Paso 117 · Druida nivel 17 y conjuros de nivel 9

Fecha: 10/12/2026. Base: paso 116, rama main. Estado: propuesta incremental, pendiente de aceptación local.

## Reglas y alcance

Fuente: SRD 5.2.1 (CC BY 4.0), tabla del Druida, p. 41; capítulo de conjuros y Recuperación natural. https://media.dndbeyond.com/compendium-images/srd/5.2/SRD_CC_v5.2.1.pdf

- Competencia +6; 19 preparados ordinarios; 4 trucos (5 con Mago de la naturaleza); 19 ranuras, distribuidas 4/3/3/3/2/1/1/1/1.
- Forma salvaje: cuatro usos, ocho formas conocidas, VD máximo 1 y vuelo permitido. No hay nuevas bestias elegibles por nivel.
- Recuperación natural: nueve niveles combinados de ranuras gastadas, ninguna ranura de nivel 6 o superior. Resurgimiento salvaje admite cualquier ranura disponible.
- Trucos que escalan por nivel: cuatro veces los dados base, mediante el componente común; se mantienen los ajustes de Furia elemental.
- Libro maestro: Tormenta de venganza y Resurrección verdadera. Se reutilizan Presciencia y Cambio de forma por ID. Los efectos sobre objetivos, turnos y resurrección no se adjudican automáticamente. Cambio de forma no aumenta el VD permitido en Forma salvaje.

## Diseño y persistencia

Se conserva el esquema 5. El nuevo nivel registra el d8 y los tres repertorios anteriores. La ranura nueva se añade al final del vector, evitando reasignar los índices existentes. Se añade una carga disponible para conservar las gastadas; al bajar se retira una disponible, con mínimo cero. Se conservan las heridas compatibles, dotes, inventario, Santuario y los demás indicadores de uso. La interfaz mantiene el asistente compartido, muestra el nuevo límite de preparados y el resumen incluye la ranura de nivel 9. Tanto Principal como Hechizos comparten la misma proyección de ranuras. Las listas de clase filtran el catálogo maestro.

## Criterios de aceptación

- Crear y progresar un Druida hasta 17, comprobar las nuevas cantidades y la competencia.
- Elegir cualquiera de los cuatro conjuros de nivel 9, guardar/cargar, gastar la ranura y descender a 16.
- Comprobar la carga adicional y los descansos; Recuperación natural debe aceptar 5+4 y rechazar la ranura de nivel 9; Resurgimiento puede consumir esta última.
- Confirmar que los trucos escalables muestran cuatro dados base y que no se modifica la ficha original del Libro maestro.
- Ejecutar `pnpm lint`, `pnpm test`, `pnpm build` y probar la interfaz con `pnpm dev` antes del commit.

## Siguiente hito

Nivel 18: Conjuros de bestia, veinte preparados ordinarios y tercera ranura de nivel 5. Se deberá revisar la inserción de esa ranura en el vector persistido para conservar los gastos de los niveles superiores.
