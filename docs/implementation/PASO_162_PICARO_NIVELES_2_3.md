# Paso 162 — Pícaro niveles 2 y 3

## Alcance y referencia

Base: paso 161, commit `a1673ae814ab1f2c11fb2c362ead56d134d6876f`, CI 49895807734 correcta. Referencia: System Reference Document 5.2.1, pp. 62 y 64, Wizards of the Coast LLC, CC BY 4.0, https://www.dndbeyond.com/srd. Las descripciones de la aplicación son resúmenes propios de las reglas. Se conserva la política de apoyo a la mesa sin automatizar combate.

| Nivel | Competencia | Dados de golpe | Furtivo | Rasgos nuevos |
|---|---|---|---|---|
| 1 | +2 | 1d8 | 1d6 | Pericia, Ataque furtivo, Jerga, maestrías |
| 2 | +2 | 2d8 | 1d6 | Acción astuta |
| 3 | +2 | 3d8 | 2d6 | Puntería firme; Ladrón: Manos rápidas, Trabajo en las alturas |

## Decisiones de diseño

- A petición del usuario, Ataque furtivo tiene un único botón de daño en Ataques, con el estado de crítico ya existente. No requiere tirar el ataque previamente, no añade daño automáticamente a las armas, no tiene interruptores de aliado, aplicación ni descarte. Se muestra una tarjeta de resultado independiente; el jugador confirma impacto, arma válida, ventaja o aliado válido sin desventaja, tipo de daño y límite por turno. La tirada no modifica estado ni recursos. Las antiguas funciones de elegibilidad permanecen disponibles como reglas puras para compatibilidad, pero no se utilizan para bloquear el botón.
- Acción astuta y Manos rápidas se describen en Recursos y Rasgos; usan acciones y tiradas ya existentes. No se crean botones redundantes ni contadores de acciones.
- Puntería firme se resuelve con el modo de ventaja existente para el ataque correspondiente. El jugador comprueba que no se ha movido, respeta velocidad 0 durante el resto del turno y restablece el modo después. No existe automatización de turnos.
- Trabajo en las alturas concede velocidad de escalada igual a la velocidad efectiva. Se muestran las distancias opcionales de salto con Destreza (con y sin carrera), sujetas al movimiento disponible.
- El asistente común registra el resultado natural del d8 por nivel (promedio 5 o tirada). Los PG se recalculan con Constitución y bonificaciones por nivel; el descenso conserva daño dentro de los límites, 0 PG, temporales, equipo, idiomas, Pericia y recursos compatibles. Los dados gastados se limitan al nuevo máximo. Ladrón se asigna al nivel 3 y se retira al bajar a 2. Galería y encabezado muestran la subclase. Se mantiene esquema 9, sin migración.

## Validación

- 13 hashes de base coinciden con el árbol publicado.
- Tipado estricto de todas las fuentes del motor, con TypeScript disponible localmente.
- 15 pruebas nuevas, 20 anteriores del Pícaro y 1816 casos totales (0 fallos) mediante ejecutor compatible con las aserciones de Vitest y dependencias internas reales. No equivale a Vitest original.
- Pendientes: `pnpm lint`, `pnpm test`, `pnpm build`, `pnpm dev` y comprobación real del navegador y PostgreSQL; no se dispone de las dependencias externas instaladas ni de resolución DNS del registro npm.

## Aceptación local

1. Crear o cargar un Pícaro de nivel 1. Confirmar que no hay interruptores de Ataque furtivo y que el botón tira 1d6 sin ataque previo; con crítico, 2d6. El daño del arma no incluye automáticamente el furtivo.
2. Subir al nivel 2 eligiendo PG, comprobar Acción astuta; al nivel 3 comprobar Puntería firme, Ladrón, Manos rápidas, escalada y saltos con Destreza.
3. Verificar 2d6 y 4d6 crítico en nivel 3; conservar dos maestrías y Pericias.
4. Guardar y cargar cada nivel y comprobar la galería. Descender 3→2→1 y comprobar retirada de rasgos, dados de golpe y conservación de estado.
5. Revisar las tiradas de las otras clases: la opción de daño independiente es optativa y exclusiva del adaptador de Pícaro.

Próximo paso: niveles 4 y 5, primera mejora o dote, Golpe astuto y Esquiva asombrosa.
