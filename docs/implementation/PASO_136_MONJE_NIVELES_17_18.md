# Paso 136 — Monje niveles 17 y 18

Base: commit `66edea09b0e148d4de9290f4f32a7533dc1fb7fe` (paso 135). Reglas: [SRD 5.2.1, pp. 50 y 52](https://media.dndbeyond.com/compendium-images/srd/5.2/SRD_CC_v5.2.1.pdf), CC BY 4.0; atribución general en NOTICE.md.

## Alcance

- Nivel 17: competencia +6, Artes marciales d12, 17 puntos de concentración, Palma vibrante (Mano Abierta). Iniciar tras impacto sin armas gasta 4 puntos del contador existente; la detonación posterior tira 10d12 de fuerza, salvación CON CD 8 + competencia + SAB (mitad redondeada hacia abajo en éxito). La duración es el nivel de Monje en días, solo una criatura puede estar afectada y el jugador controla objetivo, duración y finalización. No se crea un estado de combate ni se exige que el gasto se haya registrado en la misma sesión de interfaz. La tirada de detonación no vuelve a gastar puntos, ni admite crítico.
- Nivel 18: 18 puntos, movimiento sin armadura +30 pies. Defensa superior, al inicio del turno, consume 3 puntos y otorga resistencia a todos los daños excepto fuerza durante un minuto o hasta Incapacitado. Se documenta en Rasgos, usa el contador común y no modifica las resistencias permanentes.
- El dado d12 escala las tiradas previas de Artes marciales, redirección, Plenitud corporal, Metabolismo extraordinario y Defensa paciente; la reducción de Desviar ataques conserva el d10.

## Diseño e integración

`monk.ts` conserva selección, cálculo y estado separados. `beginMonkQuiveringPalm` valida el nivel, estado y coste atómico; `resolveMonkQuiveringPalm` valida diez dados y devuelve total, mitad y CD sin mutar el estado. `MonkQuiveringPalmControls` reutiliza `WeaponRollCards`. Se habilitan subidas y bajadas adyacentes mediante el asistente y diálogo comunes; conserva las cuatro dotes, daño previo, usos gastados, equipo, perfil y compañeros. Se mantiene el esquema 6, sin nuevas columnas ni migraciones. No se implementa un rastreador de objetivos, rondas o condiciones.

## Validación

Se añaden 12 casos de Vitest y se actualizan las expectativas de nivel máximo de los tests históricos. En el entorno de elaboración se ejecutaron esos 12 casos y 85 casos de regresión (pasos 129–135) con un adaptador Node y dependencias simuladas. Esto no equivale a una ejecución completa de Vitest. Pendiente: `pnpm lint`, `pnpm test`, `pnpm build` y prueba visual del proyecto real. Comprobar especialmente que el gasto inicial es de cuatro puntos y la detonación no gasta otros cuatro, que el d12 escala las técnicas previas y que Defensa superior no figura como resistencia permanente.

Siguiente: niveles 19 y 20, beneficio épico o dote y Cuerpo y mente.
