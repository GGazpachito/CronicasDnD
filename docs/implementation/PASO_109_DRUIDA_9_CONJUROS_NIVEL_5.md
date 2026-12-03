# Paso 109 — Druida nivel 9, conjuros de nivel 5

Fecha: 03/12/2026. Base: paso 108, commit `26550dadfe98d68a19c60d59c1660a1442e199a6`.

## Reglas y alcance

- Competencia +4; 14 preparados ordinarios; tres trucos básicos (cuatro con Orden Primordial Mago de la naturaleza); 14 ranuras: 4/3/3/3/1; d8 o promedio 5, más Constitución. Las bonificaciones se calculan con el motor compartido. Se mantienen las ocho formas conocidas, VD 1, vuelo y tres usos.
- Círculo de la Tierra: Árido Muro de piedra, Polar Cono de frío, Templado Paso arbóreo, Tropical Plaga de insectos. Seis concesiones por terreno sin aumentar el límite de preparados ordinarios.
- Recuperación natural: hasta cinco niveles totales de ranuras gastadas tras descanso corto, una vez por descanso largo; el lanzamiento gratuito se controla por separado.
- Libro maestro: Caparazón antivida, Despertar, Comulgar con la naturaleza, Contagio, Restablecimiento mayor, Curar heridas en masa, Reencarnar y Paso arbóreo. Se reutilizan las otras siete fichas por ID. Los efectos de conjuros se resuelven en mesa; la curación de Curar heridas en masa suma Sabiduría en la tirada del Druida, Contagio muestra 11d8, Reencarnar permite tirar 1d10 sin cambiar especie automáticamente.

## Diseño

Se mantiene la hoja compartida, el asistente de tres pasos y el guardado esquema 5. El vector de ranuras conserva los índices 0–11 del nivel 8; los nuevos índices 12 y 13 representan la tercera ranura de nivel 4 y la primera de nivel 5. El descenso conserva gastos compatibles, daño acumulado, dotes, inventario y los indicadores de recuperación; restaura los repertorios anteriores y finaliza la forma activa si ya no está entre las conocidas. La interfaz muestra el nivel de ranura en los dos módulos de recuperación.

## Validación

Cinco nuevas pruebas Vitest comprueban progresión y reversibilidad, unicidad del catálogo, concesiones de terreno, recuperación y entradas inválidas. Tres pruebas anteriores de filtros de terreno actualizadas. Ejecutar localmente `pnpm lint`, `pnpm test`, `pnpm build` y `pnpm dev` antes del commit. La entrega no incluye dependencias ni modifica el remoto.

## Próximo paso

Nivel 10: Protección de la naturaleza (inmunidad a envenenado y resistencia por terreno), Auxilio de la Tierra pasa a 3d6 de daño/curación y un nuevo truco. Progresión de preparados y ranuras conforme al SRD.

Fuente: System Reference Document 5.2.1, Wizards of the Coast LLC, licencia CC BY 4.0, https://www.dndbeyond.com/srd . Los textos son resúmenes propios de consulta.
