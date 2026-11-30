# Paso 97 — Invocaciones en los trucos y reglas orientativas

**Estado:** preparado para validación local. No se realiza commit ni push desde la entrega.

**Normativa:** [SRD 5.2.1 (CC BY 4.0)](https://media.dndbeyond.com/compendium-images/srd/5.2/SRD_CC_v5.2.1.pdf), Brujo: invocaciones y Pacto del Tomo.

## Objetivo y decisión del usuario

CrónicasDnD **no es un videojuego**. Debe ayudar a consultar reglas y sumar bonificadores pasivos, pero las acciones, la adjudicación de efectos y las excepciones acordadas por una mesa pertenecen al jugador y al director. Una regla que pueda incumplirse sin corromper el personaje se representa como **advertencia, no como imposibilidad técnica**.

El cambio se implementa primero en un caso verificable (Pacto del Tomo), con un contrato compartido para extenderlo después a otros flujos. No se afirma que la revisión de todos los validadores históricos esté completada.

## Implementación

1. `warlock-cantrip-effects.ts`: proyección pura de Descarga agonizante, Lanza sobrenatural y Descarga repelente por cada **truco escogido**, incluidas varias instancias. Conservar guardados antiguos sin parámetros sigue aplicándolas a Descarga sobrenatural.
2. `WizardSpellDetails.tsx` y `SpellLibraryPanel.tsx`: el componente compartido acepta ajustes pasivos opcionales por hechizo; una tirada de **daño** del truco suma Carisma, el alcance se presenta actualizado y el empuje aparece como decisión manual. Las tiradas de ataques, las de bonificación y las de otros conjuros no reciben el bono indebidamente.
3. `spell-dice.ts`: operación pura `rollSpellDamage` con datos comprobables y mínimo de daño 0, separada de la tirada de dados sin bonificaciones `rollSpellDice`. No altera el estado del personaje ni consume ranuras.
4. `WarlockAttacks.tsx`: el panel especial de Descarga sobrenatural reutiliza la misma proyección del motor; no mantiene una segunda implementación de la fórmula.
5. `rule-advisories.ts` y `RuleAdvisoryList.tsx`: contrato de advertencias con ID, texto y fuente. En el **Pacto del Tomo** indica que las elecciones, según el SRD, corresponden a la aparición del libro tras un descanso corto o largo; también advierte si algún conjuro ya estaba preparado. **Ninguna de estas dos situaciones bloquea el guardado.** El usuario puede acordar una excepción en mesa.
6. `warlock.ts`: mantiene los controles técnicos (IDs conocidos, tres trucos distintos y dos conjuros de nivel 1 con etiqueta Ritual), pero deja de considerar error técnico la coincidencia con un conjuro ya preparado.

## Qué sigue siendo manual

- El jugador decide si y cuándo lanza un truco, a quién apunta y cuándo tirar daño.
- Descarga repelente no desplaza automáticamente criaturas; la hoja solo recuerda el máximo de 10 pies y el tamaño Grande o inferior.
- Golpe certero (*True Strike*) usa el daño de su arma. Si recibe Descarga agonizante, se indica el bono que corresponde aplicar al daño del arma; este formulario de truco no inventa una tirada de daño independiente.
- Las excepciones de reglas nunca añaden automáticamente contenido comercial ni conjuros externos al catálogo del SRD.

## Riesgos y alcance pendiente

- Parte de los selectores y validadores históricos de creación/progresión todavía impiden elecciones que una mesa podría admitir. El criterio acordado exige una **auditoría progresiva**: distinguir excepciones de reglas de entradas incompletas o corruptas en Guerrero, Mago, Brujo y las clases futuras.
- Las opciones de invocación que no cumplen prerrequisitos, incluidos algunos duplicados, siguen siendo validadas estrictamente en el paso 97; no se ha habilitado un modo general de excepciones en la progresión. Este límite debe comunicarse, no ocultarse.
- Falta completar las listas SRD de las demás clases y la elección de dotes no épicas en nivel 19.

## Pruebas automatizadas y manuales

- `warlock-cantrips-advisories-97.test.ts`: bonus por truco elegido, alcance en función del nivel, empuje informativo, compatibilidad con invocaciones antiguas, límites de la operación de daño, avisos del Tomo, guardado de una excepción y rechazo de contenido inexistente.
- `pnpm lint`, `pnpm test` y `pnpm build` desde la raíz del proyecto.

**Verificación de esta entrega:** `pnpm lint` y `pnpm build` finalizados correctamente; pruebas enfocadas de pasos 96 y 97, **11/11 correctas**. La ejecución de `pnpm test` completo se interrumpió después de que dos casos antiguos de `warlock-level-20-93.test.ts` excediesen su tiempo límite durante una ejecución anormalmente lenta. No se da por superada la batería completa: conviene repetirla en el entorno local antes de integrar.

**Recorrido manual sugerido:**

1. Con un Brujo que conozca Descarga sobrenatural y tenga el Pacto del Tomo con Rayo de escarcha, asigna Descarga agonizante y Lanza sobrenatural a Rayo de escarcha. En **Hechizos → Ver reglas y tiradas**, verifica el alcance de nivel actual y que los dados de daño muestren y sumen el Carisma.
2. Comprueba que el botón especial de Descarga sobrenatural **no** recibe esas mejoras si las invocaciones se asignaron a otro truco; vuelve a seleccionarlas sobre Descarga sobrenatural y comprueba los efectos allí.
3. Asigna Descarga repelente a un truco con ataque y verifica que la ficha explica la condición y el empuje de hasta 10 pies, sin modificar estados automáticamente.
4. En un Brujo con Pacto del Tomo, abre el editor y elige un truco ya conocido por otra vía. Debe aparecer el **aviso del SRD** y permitir confirmar, guardar y volver a cargar el personaje.
5. Comprueba que la regla de elegir conjuros al conjurar el libro tras un descanso se muestra, pero **no obliga a descansar** para editar. Prueba la biblioteca con y sin el Tomo presente.
6. Intenta introducir un identificador de ritual que no existe (prueba automatizada): debe fallar por integridad de catálogo. No es una decisión de mesa válida dentro del contenido instalado.
