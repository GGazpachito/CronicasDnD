# Paso 155 — Bárbaro niveles 6, 7 y 8

## Alcance y fuentes

Base: paso 154, commit `35a9dcac9b5c3aa0a3a92d8bd2903e036e7e20da` (aceptado por el usuario; CI 49789533452 completada con éxito). El usuario solicita agrupar tres niveles por entrega; los ascensos y descensos de personajes continúan siendo de uno en uno. Referencia normativa: [SRD 5.2.1, pp. 5 y 28–30](https://media.dndbeyond.com/compendium-images/srd/5.2/SRD_CC_v5.2.1.pdf), CC BY 4.0, atribución en NOTICE.md. Se mantiene la herramienta como apoyo al jugador, sin simulación de posiciones ni turnos.

## Progresión

| Nivel | Competencia | Dado de golpe | Usos de Furia | Daño de Furia | Maestrías | Rasgos |
|---|---:|---|---:|---:|---:|---|
| 6 | +3 | 6d12 | 4 | +2 | 3 | Furia inconsciente |
| 7 | +3 | 7d12 | 4 | +2 | 3 | Instinto salvaje, Abalanzamiento instintivo |
| 8 | +3 | 8d12 | 4 | +2 | 3 | Segunda mejora de característica o dote |

Frenesí continúa en 2d6 (4d6 en crítico cuando corresponde). Ataque adicional y Movimiento rápido permanecen disponibles.

## Motor de reglas y hoja

- `barbarian.ts`: Furia inconsciente muestra las inmunidades a Hechizado y Asustado exclusivamente durante Furia activa desde nivel 6. Al entrar en Furia, las condiciones existentes de esos tipos terminan por regla; el jugador debe retirarlas porque aún no existe un gestor transversal de condiciones. No se añade selector de incapacidad ni se cambia el contrato de activación y consumo independiente de cargas. Se conserva el cuarto uso y la recuperación de uno en descanso corto y de todos en largo.
- Instinto salvaje añade ventaja a iniciativa desde nivel 7, no a todas las pruebas de Destreza. El motor calcula fuentes separadas, evitando que una ventaja y una desventaja simultáneas vuelvan a generar ventaja por una circunstancia adicional. `SharedPrincipalSheet` acepta una propiedad opcional de fuentes de iniciativa, manteniendo el comportamiento previo de las otras clases y el control global de circunstancias. El resultado previo se invalida si cambian las fuentes.
- Abalanzamiento instintivo muestra la mitad de la velocidad efectiva al entrar en Furia, redondeada hacia abajo (p. 5): por ejemplo, 20 pies con velocidad 40, 22 con velocidad 45. Es movimiento de la misma acción adicional de entrada en Furia, no un aumento permanente de velocidad ni una segunda acción. No se adjudica automáticamente.
- Nivel 8: elección `level8Improvement`, posterior a `level4Improvement`. Reutiliza el catálogo común, el selector de dotes y los prerrequisitos, incluida la prohibición de repetir dotes no repetibles y listas de Iniciado en la Magia iguales. Competente y listas mágicas distintas se acumulan; las fuentes se identifican con el nivel correspondiente. Recalcula PG retroactivos, CA, ataques, habilidades y salvaciones. Estilos de combate no disponibles.
- `barbarian-level-two-three.ts` amplía el despachador existente a 1–8 para evitar duplicar la lógica de progresión. `BarbarianLevelUpWizard` presenta cada nivel individual y pide la elección de mejora en nivel 8; `BarbarianOriginEditor` muestra las dos elecciones y la capacidad correcta de Furia. `BarbarianResources` incorpora notas compactas y conserva los controles manuales.

## Persistencia y reversibilidad

Se conserva `schemaVersion: 8`; las hojas de niveles 1–5 no requieren nuevos campos. `level8Improvement` es obligatorio desde nivel 8 y se rechaza en niveles inferiores. Descenso 8→7 retira exclusivamente esa elección; 7→6 retira los rasgos de nivel 7; 6→5 retira Furia inconsciente y reduce el máximo de Furia en uno. El mismo contrato conserva daño sufrido, PG a cero, temporales, equipo, compañeros, maestrías y gastos dentro del nuevo máximo. No se modifica la base de datos ni se añaden dependencias.

## Validación

- Los hashes de los 13 archivos de base modificados coinciden con el árbol del commit publicado.
- Comprobación estricta de tipos de todas las fuentes del motor con TypeScript: superada.
- 14 casos nuevos y 1675 de regresión: 1689 superados, 0 fallos, en el ejecutor local compatible con aserciones de Vitest (dependencias internas reales, no mocks de reglas). Los 55 casos del Bárbaro se ejecutaron también por separado.
- La suite original de Vitest, lint, build de Next.js, revisión visual y guardado/carga en PostgreSQL quedan pendientes de la validación del usuario. La ejecución local disponible no incluye las dependencias externas instaladas.

Validación manual sugerida: ascender 5→6→7→8, comprobar inmunidades y usos con Furia activa/inactiva, ventaja de iniciativa sin Furia y cancelación ante desventaja, Abalanzamiento sin modificar velocidad, dos mejoras acumuladas y restricciones, guardado/carga y descenso 8→5. Ejecutar `pnpm lint`, `pnpm test`, `pnpm build`, `pnpm dev`.

## Continuidad

Paso 156: niveles 9–11 (Golpe brutal, Represalia, cuarta maestría, Furia implacable). Pendiente de aceptación local del paso 155. No se ha modificado GitHub.
