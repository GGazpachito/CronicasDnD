# Paso 137 — Monje niveles 19 y 20

Base: `bec04207e47eb07e64c7730d400bef4a299ef14f` (paso 136). Los 18 archivos de su ZIP anterior coinciden por hash Git con el commit; se comprobó también el test histórico de nivel 1. Fuente normativa: SRD 5.2.1, pp. 50, 52 y 88 (https://media.dndbeyond.com/compendium-images/srd/5.2/SRD_CC_v5.2.1.pdf), CC BY 4.0, atribución existente en NOTICE.md. Se consultaron las reglas de nivel 19–20 y las dotes épicas de pp. 52 y 88.

## Decisiones

- Límite implementado 20. Nivel 19: competencia +6, 19 puntos, d12 marcial; nivel 20: 20 puntos, +4 DES/SAB hasta 25, sin modificar la distribución original. El dado de golpe sigue siendo d8; se registra la elección natural o promedio 5 por nivel.
- Nivel 19 reutiliza catálogo, requisitos y cálculo `applyLevel19Choice`. La dote alternativa usa el mismo procedimiento de concesión de competencias y magia que las mejoras de niveles 4/8/12/16. Se excluye Recuperación de conjuros por exigir Lanzamiento de conjuros; Iniciado en la Magia no concede ese rasgo. La recomendada es Ofensiva irresistible.
- Destino: 2d4 con `WeaponRollCards`, uso único persistido y recuperación en iniciativa o descanso corto/largo. El jugador aplica el total como bonificación o penalización a la prueba correspondiente; no se adjudican éxitos.
- Espíritu nocturno: casilla de penumbra/oscuridad, estado de sesión; las resistencias concedidas no se acumulan ni sustituyen inmunidades. Visión verdadera: 60 pies, visible en Movimiento y origen. Las otras dotes conservan efectos situacionales en Rasgos, incluyendo daño adicional de Ofensiva irresistible calculado a partir de la característica actual. No se automatizan acciones ni resistencias de objetivos.
- Ascensos 18→19→20 y descensos inversos: el asistente y el diálogo común mantienen las elecciones anteriores, PG perdidos (cero permanece cero), temporales, dados gastados compatibles, concentración gastada compatible, usos de Plenitud corporal y Metabolismo extraordinario. Destino mantiene su estado entre 19 y 20 y se elimina al bajar a 18. El aumento de SAB cambia el máximo de Plenitud corporal, no su gasto histórico.
- Persistencia: esquema 6, sin cambio de Prisma. `epicFateUsed` solo se admite para Destino y es obligatorio si se elige; el resto de personajes anteriores conserva su forma de guardado.
- Entrega de archivos completos, sin aplicador. Se actualizan las expectativas históricas del límite, incluido el test del paso 126.

## Evidencia y validación

12 pruebas nuevas: progresión, recalculado, límite 25, dote alternativa, requisitos, recursos de Destino, resistencias/sentidos, descenso reversible, estado y rasgos. Ejecución aislada de 109 casos (12 nuevos y 97 de regresión de pasos 129–136) con adaptador de aserciones Node y dependencias simuladas; superados. No constituye una ejecución real de Vitest. Comprobación sintáctica mediante TypeScript de los archivos TS/TSX entregados. No se dispone aquí de las dependencias completas del proyecto; ESLint, Vitest, build y prueba visual siguen pendientes en el entorno local.

## Aceptación manual

Subir a 19, probar las alternativas de dote y guardar/cargar. Probar Destino, iniciativa y descansos; Espíritu nocturno en ambos estados; Visión verdadera. Subir a 20 y comprobar límites, CA, salvaciones, ataques y CD. Bajar a 19 y 18 sin perder elecciones anteriores. El nivel 20 termina la progresión, no certifica una auditoría integral. Siguiente paso: auditar toda la clase y la interacción de los rasgos antes de comenzar la sexta clase.
