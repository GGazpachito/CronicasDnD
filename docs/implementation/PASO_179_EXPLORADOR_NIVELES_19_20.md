# Paso 179 — Explorador niveles 19–20 y Marca del cazador

## Base y alcance

El usuario confirma el paso 178 y pide avanzar, añadir interruptor de Marca del cazador en Ataques con daño automático en el impacto y retirar el botón independiente de volver a tirar ese daño. Se trabaja sobre el árbol reconstruido de los paquetes 170–178, sin contrastar ni modificar un commit remoto. La entrega conserva el formato incremental y las transiciones adyacentes. SRD 5.2.1, pp. 58–61 y dotes épicas, atribución en NOTICE.md.

| Nivel | Competencia | Preparados ordinarios | Espacios 1/2/3/4/5 | Marca gratuita | Novedad |
|---|---:|---:|---|---:|---|
| 18 | +6 | 14 | 4/3/3/3/1 | 6 | Base |
| 19 | +6 | 15 | 4/3/3/3/2 | 6 | Beneficio épico o dote |
| 20 | +6 | 15 | 4/3/3/3/2 | 6 | Matador de enemigos |

- Nivel 19: las siete dotes épicas del catálogo SRD (Viaje dimensional recomendada), o una dote alternativa válida. Recalcula características, PG, Incansable y Velo conservando gastos. Valida requisitos e historial. Los beneficios con recursos mantienen su estado: Destino (2d4, recupera con iniciativa o descanso), Pericia en combate (marca manual hasta inicio del turno), Espíritu nocturno (resistencias situacionales), Recuperación de conjuros (d4 compartiendo los rombos manuales), Visión verdadera (60 pies), Ofensiva irresistible (daño opcional fijo ligado al 20 natural del ataque de arma) y Viaje dimensional (manual). Visibilidad, resistencias enemigas, teletransporte y adjudicación de efectos se resuelven en mesa; la Ofensiva irresistible de ataques mágicos no está automatizada.
- Nivel 20: Matador de enemigos sube el daño de Marca del cazador de d6 a d10; también se aplica el dado nuevo de Presa superior. No aumenta la competencia, los preparados, la reserva de Marca ni espacios.
- Marca del cazador: nuevo interruptor en Ataques, sincronizado con Hechizos. No se tira por separado: cada impacto declarado incluye automáticamente una sola tarjeta con su tipo de daño Fuerza y el total principal lo incluye. Crítico duplica los dados (2d6 o 2d10). La misma declaración proporciona ventaja desde nivel 17, sin otro interruptor de Cazador preciso. Se mantiene la declaración de lanzamiento, concentración y objetivo en manos del jugador. Desactivar al cambiar de objetivo o perder la Marca (los efectos de sesión no se guardan).
- Presa superior del cazador: se elimina el botón de tirada independiente, pero no se elimina el rasgo. La opción de segundo objetivo se puede marcar antes de pulsar Daño, solo con Marca activa, y se desmarca tras resolver ese impacto o al desactivar Marca. Conserva la tirada separada sin crítico para otra criatura, con d6/d10 según nivel; no se suma al total principal. Una vez por turno, el jugador confirma el objetivo visible y alcance. Si el daño original proviene de otro módulo, el efecto se declara en mesa.
- Los asistentes usan tarjetas compartidas y mantienen historial de preparados y trucos. El descenso conserva gastos válidos, Agotamiento, PG temporales y daño sufrido; retira exclusivamente nivel 20 (d10→d6) y nivel 19 (dote y espacio de 5 adicional). Esquema de snapshot 10, sin migración.

## Aceptación manual

1. Abrir Explorador de nivel 1: comprobar Marca desmarcada, tirar Daño; marcarla y tirar nuevamente: arma y Marca deben aparecer como tarjetas juntas, con total correcto. Marcar crítico y verificar 2d6. Desactivar y comprobar ausencia de daño adicional.
2. En nivel 11 o superior, activar Marca y marcar segundo objetivo: pulsar Daño una sola vez; aparece el resultado de Presa superior separado y excluido del total al primer objetivo. Comprobar que se limpia la opción, y que no existe botón independiente de repetir daño.
3. En nivel 17 o superior: declarar Marca y tirar Ataque; comprobar ventaja, desmarcar y comprobar que desaparece. Con desventaja debe cancelarse. En Hechizos, comprobar que el interruptor refleja el mismo estado y que los ataques mágicos aplican el daño del conjuro cuando corresponda.
4. Subir 18→19: revisar las siete opciones épicas y alternativa; comprobar 15 preparados ordinarios y dos espacios de nivel 5. Probar Destino, Espíritu nocturno y Recuperación de conjuros.
5. Subir 19→20 y comprobar d10 y 2d10 en crítico, también el d10 de Presa superior. Bajar a 19 y 18; verificar eliminación de elecciones futuras y conservación de Agotamiento.
6. Ejecutar `pnpm lint`, `pnpm test`, `pnpm build` y comprobar guardado/carga real antes de publicar.

Siguiente: auditoría integral del Explorador/Cazador.

## Verificación realizada

- Motor: 9 archivos de pruebas del Explorador, 121 pruebas aprobadas; suite completa: 185 archivos y 2.084 pruebas aprobadas.
- ESLint, TypeScript y compilación de producción de Next.js correctos.
- Comprobaciones de renderizado de React del asistente de nivel y los controles de Marca, y respuestas HTTP 200 de las rutas verificadas.
- No se ha comprobado interacción en un navegador real (ejecutable Chromium no disponible), ni persistencia en PostgreSQL ni despliegue remoto. Pendiente aplicar la lista de aceptación manual en el entorno del usuario.
