# Paso 177 — Explorador niveles 13–15 y Agotamiento transversal

## Alcance

El usuario confirma el paso 176 y pide mover el Agotamiento fuera de Recursos del Explorador a la arquitectura compartida. Se mantiene la entrega incremental de archivos completos y las transiciones adyacentes. Base: árbol reconstruido de los paquetes 170–176; no se ha contrastado con un commit remoto ni publicado.

Referencia: SRD 5.2.1, clase Ranger/Hunter y glosario Exhaustion (https://media.dndbeyond.com/compendium-images/srd/5.2/SRD_CC_v5.2.1.pdf). Atribución en NOTICE.md.

| Nivel | Competencia | Preparados ordinarios | Espacios 1/2/3/4 | Marca gratuita | Novedad |
|---|---:|---:|---|---:|---|
| 12 | +4 | 10 | 4/3/3/0 | 4 | Base |
| 13 | +5 | 11 | 4/3/3/1 | 5 | Cazador implacable |
| 14 | +5 | 11 | 4/3/3/1 | 5 | Velo de la naturaleza |
| 15 | +5 | 12 | 4/3/3/2 | 5 | Defensa superior del cazador |

- Cazador implacable: el daño no puede romper la concentración de Marca del cazador; no da inmunidad a las demás causas de pérdida ni protege otros conjuros.
- Velo de la naturaleza: acción adicional, Invisible hasta finalizar el siguiente turno propio; usos iguales al modificador de SAB con mínimo 1, descanso largo. Activación y corrección en Recursos, sin condición ni seguimiento automático de turnos.
- Defensa superior: reacción al recibir daño, resistencia al daño desencadenante y otros del mismo tipo hasta fin del turno actual. Rasgo situacional, no añade resistencias permanentes ni simula una reacción o daño recibido.
- Cinco conjuros de nivel 4 del SRD en la biblioteca común, sin duplicar fichas. Contador de espacios, validación por nivel, descansos y reconciliación al avanzar.
- Novedades y confirmación usan el marco compartido de los asistentes de nivel; no se introduce un texto flotante independiente. Historial de preparados y trucos previo a niveles 13, 14 y 15. El descenso conserva gastos compatibles, daño, PG temporales y Agotamiento.

## Agotamiento

Seis puntos interactivos, acumulativos, con marcado y desmarcado libre (cada clic añade o retira un nivel). El panel Principal es común al Guerrero, Mago, Brujo, Druida, Monje, Paladín, Bárbaro, Pícaro y Explorador. Muestra 0–6, −2 por nivel a pruebas de d20 (ataques, salvaciones y pruebas de característica), −5 pies por nivel de velocidad y muerte en nivel 6. Descanso largo reduce un nivel; el corto solo lo reduce al Explorador con Incansable. No se puede descansar a nivel 6; el registro se puede corregir. No se automatizan todas las tiradas ni se ejecuta la muerte; el Guerrero conserva su lógica existente de condiciones.

El registro se guarda en el estado del personaje; el Guerrero usa el registro de condiciones ya persistente. El Explorador conserva sus datos previos. Los guardados sin campo se interpretan como cero, sin alterar los esquemas ni precisar migraciones. Se elimina el contador del panel Recursos del Explorador y se conserva la reserva de Incansable.

## Comprobaciones manuales tras aplicar el ZIP

1. Abrir Principal de cada clase, marcar tres puntos, comprobar −6 a d20 y −15 pies, desmarcar uno, guardar, recargar y verificar el mismo valor.
2. Comprobar que un descanso largo baja un nivel; uno corto no, salvo con Incansable. Marcar los seis y comprobar el aviso y el rechazo de descansos. Corregir el valor manualmente.
3. Abrir un Explorador previo al paso 177; confirmar que sus puntos se mantienen, y que Recursos ya no muestra un segundo contador.
4. Subir de 12 a 13, preparar un conjuro de nivel 4 y gastar su espacio. Subir a 14 y activar Velo; verificar que el descanso corto recupera Agotamiento pero no Velo; el largo recupera ambos según sus reglas.
5. Subir a 15; comprobar el segundo espacio de nivel 4 y Defensa superior. Retroceder de uno en uno, verificando el historial y recursos.
6. Comprobar en el navegador local la disposición a distintos anchos y los ciclos de guardado/carga reales.

Siguiente: niveles 16–18.

## Comprobaciones ejecutadas en esta entrega

- Vitest: 183 archivos, 2063 pruebas superadas (31 nuevas).
- ESLint de la aplicación: código de salida 0.
- Next.js: compilación de producción y comprobación TypeScript satisfactorias.
- Renderizado estático React: siete valores de Agotamiento (0–6), tres pantallas de Novedades (13–15) y cuatro estados de Recursos (12–15), con comprobación de marcado, textos y ausencia de contador duplicado.
- Servidor de producción: HTTP 200 para creación y las nueve rutas de clase.
- Pendiente de comprobación local: aspecto e interacción en navegador real y guardado/carga contra la base de datos configurada del usuario; no se ha ejecutado CI remota.
