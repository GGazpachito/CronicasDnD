# Paso 95 — Dotes compartidas para Guerrero, Mago, Brujo y clases futuras

**Estado:** paquete preparado para probar localmente. No se ha aplicado ningún commit remoto. **Referencia:** SRD 5.2.1, «Feats», pp. 87–88, [PDF oficial bajo CC BY 4.0](https://media.dndbeyond.com/compendium-images/srd/5.2/SRD_CC_v5.2.1.pdf).

## Problema y decisión

Las dotes alternativas no son una capacidad particular de una clase. Las tres clases del proyecto compartían el reparto `+2` o `+1/+1`, pero cada asistente limitaba el selector a esa dote. El catálogo épico estaba además fragmentado (Guerrero 1, Mago 3, Brujo 2). El diseño anterior suponía replicar esas restricciones al incorporar cada clase del SRD.

**Decisión:** conservar las entradas históricas `level4Improvement`, `level8Improvement`, etc. y ampliar su forma opcional a `{mode:'feat',feat,first,details?}`. La API `applyFighterAbilityImprovement` se conserva por compatibilidad, aunque ahora recibe contexto de clase al resolver dotes alternativas. El catálogo y los requisitos son genéricos, no del Guerrero.

## Catálogo en SRD 5.2.1

| Categoría | Dotes representadas | Condiciones principales |
| --- | --- | --- |
| Origen (4) | Alerta, Iniciado en la Magia, Ataque salvaje, Competente | Generalmente una sola vez; Iniciado en la Magia se repite usando otra lista y Competente es repetible |
| General (2) | Mejora de característica, Presa | Nivel 4+; Presa exige FUE o DES 13+, aumenta FUE o DES +1 (máx. 20) |
| Estilo de combate (4) | Tiro con arco, Defensa, Arma a dos manos, Dos armas | Rasgo «Estilo de combate»; disponible ahora en Guerrero, no en Mago ni Brujo |
| Beneficio épico (7) | Pericia en combate, Viaje dimensional, Destino, Ofensiva irresistible, Recuperación de conjuros, Espíritu nocturno, Visión verdadera | Nivel 19+, +1 puntuación máx. 30; Recuperación exige «Lanzamiento de conjuros» (Mago, no Magia de Pacto) |

**Total: 17 dotes SRD distintas.** No se incluyen dotes exclusivas de libros comerciales ni de otros textos ajenos al SRD.

## Implementación

- `feats.ts` define las nueve alternativas de niveles de Mejora de característica, requisitos, descripciones y el contexto de clase. Una misma selección funciona en Guerrero, Mago y Brujo. No se repiten dotes únicas, estilos ya conocidos ni listas mágicas repetidas. El antiguo formato de Mejora de característica sigue aceptado.
- `epic-boons.ts` contiene los siete beneficios épicos y sus requisitos/atributos. Los adaptadores anteriores de Mago y Brujo son fachadas del catálogo compartido. El Brujo no elige Recuperación de conjuros porque «Magia de Pacto» no es el rasgo «Lanzamiento de conjuros».
- `FeatChoicePicker.tsx` es el selector común de las tres ventanas de subida. Para Iniciado en la Magia se eligen lista, dos trucos, conjuro de nivel 1 y característica mágica; para Competente se eligen tres habilidades/herramientas. Las validaciones de reglas deciden la elegibilidad final.
- Las características, iniciativa de Alerta, competencias de Competente, estilo Defensa en CA y estilos de ataques del Guerrero se aplican pasivamente. Los conjuros otorgados por Iniciado en la Magia se conservan separadamente de los máximos de clase; `FeatSpellsPanel.tsx` los lista en Mago y Brujo.
- Las fichas de rasgos muestran las elecciones persistidas, incluidas las dotes épicas. Las decisiones tácticas («Presa», repetición de daño, teletransporte, invisibilidad, efectos condicionados por iluminación y tiradas opcionales) no se ejecutan automáticamente.
- El editor del Guerrero conserva las dotes seleccionadas al cargar personajes guardados, aunque el formulario legado solo representa numéricamente el reparto `+2 / +1+1`.
- El documento normativo `ARQUITECTURA_PROGRESION_NIVELES.md` exige reutilizar este catálogo y selector en cada clase SRD nueva.

## Comprobación

- Pruebas de requisitos y categorías: `feats-95.test.ts`.
- Integración de las opciones de nivel 4 en Guerrero, Mago y Brujo: `feats-95.test.ts`, `wizard-levels-4-5-52.test.ts`, `warlock-level-4-73.test.ts`.
- Compatibilidad de catálogos épicos e interfaz existente: pruebas de nivel 19, de rasgos y de catálogo SRD corregidas para contar las siete opciones legales.
- Comandos locales: `pnpm install --frozen-lockfile`, `pnpm test`, `pnpm lint`, `pnpm build`.

## Límites y siguiente actualización

1. El nivel 19 permite ya elegir entre los **siete beneficios épicos legales según clase**. La alternativa reglamentaria de elegir una dote *no épica* en esa subida todavía no está modelada.
2. El catálogo no ha cambiado las invocaciones repetibles del Brujo ni los rituales/trucos elegibles del Pacto del Tomo. Son candidatos para el paso 96 y requieren un modelo de selecciones por instancia.
3. La gestión del uso gratuito de los conjuros de Iniciado en la Magia sigue manual. Las herramientas de Competente se registran, pero las tiradas instrumentales no disponen aún de un panel automático universal.
4. Las clases futuras no deben clonar listas de dotes. Deben declarar qué prerrequisitos cumplen, los niveles que otorgan elecciones, cómo presentan sus hechizos concedidos y cómo se restaura esa elección al descender de nivel.

**Validación final:** revisar y confirmar el ZIP en una copia local antes de hacer commit. Ninguna migración de datos es necesaria: el formato previo de Mejora de característica no cambia y los nuevos campos son opcionales.
