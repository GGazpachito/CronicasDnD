# Paso 107 — Druida nivel 7: Furia elemental

Fecha: 2 de diciembre de 2026. Base: paso 106, commit `7bc7f8e23ca8b9dcb3f6a94cf9f77fddcaf95e7b`.
Estado: paquete incremental preparado; requiere comprobación local completa antes del commit.

## Reglas y decisiones

| Parámetro | Nivel 6 | Nivel 7 |
| --- | --- | --- |
| Competencia | +3 | +3 |
| Trucos básicos | 3 | 3 |
| Preparados ordinarios | 10 | 11 |
| Ranuras 1/2/3/4 | 4/3/3/0 | 4/3/3/1 |
| Formas conocidas / usos | 6 / 3 | 6 / 3 |
| VD y vuelo | 1/2, sin vuelo | 1/2, sin vuelo |
| Conjuros de terreno | 4 | 5 |
| Recuperación natural: suma máxima de niveles | 3 | 4 |

- Furia elemental es una elección de clase en nivel 7: Lanzamiento de conjuros potente (añade Sabiduría al daño de trucos de Druida) o Golpe primigenio (1d8 adicional de frío, fuego, relámpago o trueno, una vez en cada turno propio al impactar con arma o ataque de bestia en Forma salvaje). Los nombres españoles son etiquetas de interfaz; se conservan identificadores estables en inglés.
- Se usa `SpellRollAdjustments` del lanzador común; se añade una etiqueta de característica sin modificar el valor por defecto de Carisma para las invocaciones del Brujo. No se aplica el bono a conjuros de nivel 1+ ni a trucos ajenos meramente consultados. Las fichas sin tirada modelada, como Garrote mágico, no adquieren automáticamente un sistema de resolución de ataques nuevo.
- Golpe primigenio es una tirada independiente, disponible en Principal y para la forma activa en Forma salvaje. No consume recursos ni decide impactos. El jugador controla el límite por turno y el crítico (duplica dados). No se crea un registro de combate ni se aplican daños a objetivos.
- Terrenos: Árido → Marchitar (`blight`), Polar → Tormenta de hielo (`ice_storm`), Templado → Libertad de movimiento (`freedom_of_movement`), Tropical → Polimorfia (`polymorph`). El Libro maestro reutiliza las fichas existentes y no sobrescribe un ID ya registrado. Se incorporan las cuatro fichas pendientes de nivel 4: Conjurar seres del bosque, Dominar bestia, Libertad de movimiento e Insecto gigante. Los resúmenes no ejecutan efectos ni consumen ranuras; Insecto gigante incluye datos de consulta y tiradas base, pero no una ficha dinámica de acompañante.
- Recuperación natural usa la mitad del nivel redondeada hacia arriba. La cuarta ranura es realmente de nivel 4: puede recuperarse sola, no combinarse con otra ranura. Ambos indicadores de uso diario se conservan al subir y bajar y se reinician tras descanso largo. Se mantiene la decisión manual de cuándo descansar.
- Se conserva el esquema 5: campos `elementalFury`, `level7HitDieRoll`, `previousLevel6PreparedIds`, `previousLevel6CantripIds`, `previousLevel6KnownForms`. En el descenso se elimina lo exclusivo del nivel 7, se mantienen heridas y recursos compatibles. Sin migración de base de datos.

## Verificación y límites de la entrega

Se reconstruyó la base a partir de los paquetes incrementales previos y se contrastaron los hashes de los doce archivos existentes modificados con la versión de GitHub. Se incluyó una suite Vitest de cinco casos, y se actualizaron dos pruebas antiguas que comparaban el filtro global del terreno con nivel 5. No se dispone de un checkout completo ni de las dependencias de Next.js/Vitest en este entorno; no se afirma haber superado la suite completa, lint ni build. Se realizaron verificaciones de sintaxis TypeScript/TSX, comprobación del diferencial, pruebas aisladas de las funciones puras y comprobación de integridad del ZIP.

Pruebas locales obligatorias:

```powershell
pnpm lint
pnpm test
pnpm build
pnpm dev
```

1. Crear o cargar Druida 6; elegir cada variante en dos personajes. Confirmar once preparados y la nueva ranura 4.
2. Probar daño de Producir llama y el truco del terreno con Lanzamiento potente. No debe añadirse Sabiduría a Marchitar ni a trucos de consulta ajenos a la clase.
3. Probar Golpe primigenio en Principal y en la ficha de la forma activa: 1d8 normal, 2d8 crítico, cuatro elementos, sin modificar ataque base.
4. Gastar ranura 4 y comprobar Recuperación natural y Resurgimiento salvaje. El primer rasgo puede recuperar ranura 4 sola, no 4+1; su límite diario y el lanzamiento gratuito son independientes.
5. Guardar, recargar y bajar a 6: desaparecen la opción de Furia elemental, la ranura 4 y el quinto conjuro de terreno, con los demás recursos intactos. Probar un personaje de otra clase para verificar las tiradas existentes.

## Próximo paso

Nivel 8: dote o mejora compartida, doce preparados, segunda ranura de nivel 4, ocho formas conocidas, VD 1 y vuelo. Auditar el Bestiario contra el SRD y añadir las bestias faltantes aptas en el nuevo umbral; el selector se conserva como único acceso, con estrellas y avisos orientativos. No hay nuevas bestias por desbloquear en nivel 7.

Fuente normativa: [SRD 5.2.1](https://media.dndbeyond.com/compendium-images/srd/5.2/SRD_CC_v5.2.1.pdf), pp. 41, 43, 45–46 y las fichas de conjuros correspondientes. Material adaptado bajo CC BY 4.0, conservar atribución del repositorio.
