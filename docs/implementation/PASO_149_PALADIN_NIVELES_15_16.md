# Paso 149 · Paladín niveles 15 y 16

## Alcance y base

Base: paso 148, commit `72ab360bd2c5232cdb58787903773eaf7f82d2a2` en `main`. La CI de esa base terminó correctamente (ejecución 49766732426). Entrega incremental de archivos completos; no se modificó el repositorio remoto. El jugador asciende y desciende un nivel por operación. Se conservan los ajustes de los pasos 143, 147 y 148.

## Reglas y progresión

Fuente normativa: SRD 5.2.1 (CC BY 4.0), pp. 15 (cobertura), 53 (tabla del Paladín), 54–55 (rasgos de clase), 57 (Castigo de protección), 87–88 (dotes). PDF oficial: https://media.dndbeyond.com/compendium-images/srd/5.2/SRD_CC_v5.2.1.pdf. Atribución en `NOTICE.md` del proyecto. Resúmenes propios de consulta.

| Nivel | Competencia | Imposición de manos | Preparados ordinarios | Siempre preparados | Espacios 1/2/3/4 | Canalizar divinidad |
|---|---:|---:|---:|---:|---|---:|
| 14 | +5 | 70 | 11 | 10 | 4/3/3/1 | 3 |
| 15 | +5 | 75 | 12 | 10 | 4/3/3/2 | 3 |
| 16 | +5 | 80 | 12 | 10 | 4/3/3/2 | 3 |

## Castigo de protección

El Juramento de Devoción concede cobertura media a partir de nivel 15 al lanzar Castigo divino: afecta al Paladín y a aliados dentro de Aura de protección hasta el comienzo del siguiente turno propio. El motor `spendPaladinSmite` activa `smiteProtectionActive` al confirmar el gasto del lanzamiento gratuito o de un espacio para Castigo divino. Otros castigos o ajustes contables manuales de ranuras/usos no activan el rasgo. La activación repetida no acumula cobertura ni consume otro recurso.

`calculatePaladin(input, state)` proyecta la protección: disponible a partir de 15, pendiente si el efecto está vigente, activa solo con Aura de protección activa. Suma +2 a la CA propia y salvación de Destreza, no a las demás salvaciones, CD de conjuros, habilidades ni ataques. El panel del aura muestra el estado y el botón «Inicio de mi turno · terminar protección». La protección se suspende con Incapacitado o 0 PG (suposición previa de inconsciencia). Termina explícitamente al comienzo del turno siguiente, con cualquier descanso y al descender a nivel 14; la bandera se conserva entre niveles 15 y 16, en edición y guardado. No se modelan otros grados de cobertura, ataques que la ignoren ni las posiciones/turnos de aliados; se adjudican en mesa y no se acumulan distintos grados. Se aplica el bono a la proyección de hoja mientras el efecto y aura están activos; si una tirada concreta ignora cobertura, el jugador debe resolver esa excepción en mesa. El control de finalización manual evita introducir una simulación de combate.

## Nivel 16 y reversibilidad

Se añade `level16Improvement` al historial de elecciones. Se aplica después de las mejoras de 4, 8 y 12 con el catálogo y las validaciones compartidas: límites de puntuación, prerrequisitos, dotes no repetibles, estilos distintos y listas distintas de Iniciado en la Magia. El asistente usa un valor inicial legal para la mejora cuando sea posible. Se recalculan valores dependientes de características, incluidos PG retroactivos por Constitución y el aura de Carisma. El historial `level14PreparedIds`, `level15PreparedIds` y sus equivalentes de Guerrero bendecido conserva cada elección de ascenso. El descenso 16→15 elimina exclusivamente la cuarta mejora y restaura la selección anterior; 15→14 retira Castigo de protección y el aumento de capacidad de espacios de nivel 4. La reserva de espacios aumenta o disminuye conservando gastos dentro de límites. El corcel de nivel 4 se conserva en ambos descensos. El esquema 7 se mantiene; el nuevo campo booleano se requiere solo para niveles 15–16. No hay migración ni dependencia nueva.

## Toque restaurador compacto

En `PaladinResources.tsx` se cambia el bloque siempre visible por un `details/summary` nativo, plegado inicialmente, accesible con teclado y con casillas de selección múltiple en su interior. El resumen conserva el número de condiciones y su coste al plegarse. La selección no consume PG; el gasto combinado y las condiciones seleccionadas aparecen fuera del desplegable. La curación mantiene las flechas de ajuste y puede desactivarse para eliminar únicamente condiciones. El desplegable se cierra al aplicar correctamente la operación, y permite limpiar la selección sin gastar. Envenenado se incluye en el menú a partir de 14 para evitar un botón duplicado; en 1–13 se conserva el botón original. La eliminación de estados sigue siendo manual. Se mantiene `spendPaladinRestoringTouch` como única lógica del gasto combinado y sus validaciones.

## Verificación y límites

- Hashes Git del código/documentación base que se sustituye, contrastados con el árbol del paso 148 publicado.
- 21 archivos TS/TSX del ZIP transpilados sin diagnósticos sintácticos de error.
- 13 pruebas nuevas del paso 149 y 36 de regresión de los pasos 146–148 superadas en ejecución aislada (49 en total). El ejecutor utiliza los módulos reales disponibles de Paladín y dotes; Vitest, origen, inventario, armas, competencias, catálogo compartido y otras dependencias ausentes se simulan. No se ha ejecutado la suite real ni un análisis integral de tipos.
- La descarga directa de GitHub falla por DNS; el entorno carece de pnpm y del repositorio completo. Pendientes: `pnpm lint`, `pnpm test`, `pnpm build`, `pnpm dev`, prueba visual del desplegable y guardado/carga real con PostgreSQL.
- Prueba manual: ascender 14→15→16, elegir una cuarta dote, comprobar 75/80 PG de Imposición de manos y espacios 4/3/3/2. Activar Castigo divino gratuito y de espacio, comprobar +2 CA y salvación DES, suspender aura, finalizar al inicio del turno y verificar descansos. Plegar y desplegar Toque restaurador, seleccionar varias condiciones, añadir o quitar curación, comprobar gasto total y límites. Guardar/cargar y descender 16→15→14, preservando el corcel, los gastos y elecciones anteriores.

## Próximo paso

150: niveles 17–18, competencia +6, conjuros y espacios de nivel 5, escalado de castigos y corcel, y Expansión del aura a 30 pies. Después, niveles 19–20 y auditoría integral del Paladín.
