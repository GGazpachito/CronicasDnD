# Paso 157 · Bárbaro niveles 12–14

Fecha: 16/12/2026. Base: `d44e7014a22f97d1a7982d28f9e1ac022427d559` (paso 156); CI del commit base 49870091759, satisfactoria. Entrega pendiente de aceptación local.

## Referencia y alcance

SRD 5.2.1 de Wizards of the Coast LLC, licencia CC BY 4.0, pp. 28 y 30, [documento oficial](https://media.dndbeyond.com/compendium-images/srd/5.2/SRD_CC_v5.2.1.pdf). Se han comprobado visualmente la tabla de clase y las reglas de los rasgos. Terminología española coherente con la interfaz existente; los dos nuevos efectos se denominan Golpe tambaleante y Golpe desgarrador (Staggering Blow y Sundering Blow). Se agrupan tres niveles en el desarrollo, no en los ascensos del personaje.

| Nivel | Competencia | Furia | Daño Furia | Maestrías | Novedades |
|---|---:|---:|---:|---:|---|
| 12 | +4 | 5 | +3 | 4 | Tercera mejora o dote |
| 13 | +5 | 5 | +3 | 4 | Golpe brutal mejorado |
| 14 | +5 | 5 | +3 | 4 | Presencia intimidatoria |

## Diseño técnico

- `barbarian.ts`: ampliación de tipo de nivel, tercera mejora acumulativa (`level12Improvement`), cálculo de competencia y CD 8 + FUE + competencia. Validación de elecciones históricas, desbloqueo por nivel de efectos de Golpe brutal y cálculo de su descripción. El daño continúa en 1d10 (2d10 crítico) y Frenesí en 3d6.
- `barbarian-level-two-three.ts`: ascenso individual, elección obligatoria a nivel 12; descenso conserva daño sufrido, recursos gastados, equipo, compañeros, PG temporales y mejoras compatibles. Retira el campo de gasto de Presencia en el descenso 14→13, los dos efectos de nivel 13 en 13→12 y la tercera mejora y quinto uso de Furia en 12→11. Conserva CD de Furia implacable mientras el personaje siga siendo nivel 11 o superior.
- `BarbarianAttackPanel`: deja de suministrar `reactionAttackLabel` al módulo común. El rasgo Represalia sigue en Rasgos y como explicación de ataque; no se añade botón de reacción. Se conserva la API compartida de ataques para evitar cambios innecesarios. Los nuevos efectos se muestran en el desplegable existente desde nivel 13 y su nota aparece asociada al daño tras confirmar impacto. El usuario gestiona el límite por turno y las consecuencias sobre los objetivos.
- `BarbarianResources`: Presencia intimidatoria como acción adicional, alcance 30 pies, salvación SAB con CD calculada. Objetivos elegidos y estado Asustado durante hasta un minuto, con nueva salvación al final del turno del objetivo. No se tiran dados por enemigos ni se simula su posición. Un uso disponible por descanso largo; recuperación explícita sin acción mediante una carga de Furia. No requiere Furia activa. El interruptor y los diamantes de Furia no cambian de comportamiento.
- Se amplían la ventana de nivel, el editor de origen y la descripción de creación; no se introducen nuevos sistemas transversales.

## Persistencia

Esquema 8, sin migración ni dependencia nueva. Campo opcional `intimidatingPresenceUsed?: true`: ausencia equivale a uso disponible. Se rechaza si aparece antes de nivel 14 o si su valor no es `true`. Un descanso corto conserva el gasto; largo lo elimina. Recuperar mediante Furia consume exactamente una carga, sin activar ni desactivar Furia. Los guardados anteriores siguen siendo válidos.

## Validación

- Los 15 hashes Git de archivos existentes modificados coinciden con el árbol publicado del paso 156.
- Tipado estricto de todas las fuentes del motor con TypeScript local: superado.
- 14 casos nuevos; 87 casos del Bárbaro; 1721 casos totales (1707 anteriores +14). Ejecución mediante un ejecutor local compatible con las aserciones de Vitest, con módulos reales del repositorio. No equivale a Vitest original. Las comprobaciones cubren progresión, dote y Constitución retroactiva, recursos, acceso por nivel a efectos, críticos, CD, uso y recuperación de Presencia, descensos, guardado y escalado de Furia implacable.
- Pendientes `pnpm lint`, `pnpm test`, `pnpm build`, `pnpm dev`, prueba visual y persistencia real. No se dispone de las dependencias externas en este entorno; no se ha podido resolver DNS de registry.npmjs.org. No se ha modificado GitHub.

## Comprobación manual

1. Subir de 11 a 12 y elegir dote/mejora. Comprobar cinco usos de Furia, conservación de gastos y estadísticas derivadas.
2. Subir de 12 a 13. Comprobar competencia +5, cuatro efectos y que el daño de Golpe brutal sigue siendo 1d10/2d10 crítico. Probar Ataque temerario y los nuevos efectos; verificar que no hay botón de Represalia, pero sí su rasgo.
3. Subir a 14. Verificar CD según Fuerza y competencia; usar Presencia sin activar Furia, impedir segundo uso directo y recuperar mediante una carga. Comprobar que descanso corto no devuelve el uso y largo sí. Verificar guardado/carga con el uso gastado.
4. Descender de 14 a 11: comprobar retirada gradual de rasgos, conservación de las elecciones y estado compatible. Probar Furia implacable (28 PG a nivel 14) y las tiradas de las otras clases.

Siguiente: paso 158 (15–17): Furia persistente, cuarta mejora o dote, Furia +4/Frenesí 4d6, sexto uso y competencia +6 desde 17, Golpe brutal 2d10 y dos efectos distintos.
