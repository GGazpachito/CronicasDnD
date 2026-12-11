# Paso 126 · Monje: nivel 1 y hoja común

## Alcance y fuente

SRD 5.2.1, pp. 49–52 (clase y Guerrero de la Mano Abierta), 93–94 (herramientas). Fuente oficial: https://www.dndbeyond.com/srd. Material adaptado bajo CC BY 4.0 según NOTICE.md. Solo nivel 1 jugable. La tabla de niveles 1–20 es una referencia de desarrollo, no concede niveles futuros. La subclase del SRD se habilitará en nivel 3.

## Decisiones

- Motor puro `monk.ts`, origen reutilizable `character-origin.ts`, inventario `monk-inventory.ts`, tabla `monk-progression.ts`. No se calcula un Guerrero ficticio para obtener el origen.
- D8 de golpe; salvaciones FUE/DES; dos habilidades de la lista del Monje (excepciones de mesa con aviso), herramienta de artesano o instrumento. No entrenamiento en armadura/escudo.
- Paquete A: lanza, cinco dagas, herramienta elegida, equipo de explorador y 11 po. B: 50 po. Se añade el trasfondo sin duplicar fuentes. Catálogo común de herramientas e instrumentos, precios disponibles en cobre.
- CA sin armadura/escudo 10 + DES + SAB; si SAB negativa se conserva la fórmula ordinaria más favorable. Armadura y escudo reales condicionan Artes marciales; avisos y elección explícita para excepciones. El entrenamiento en armas sencillas y marciales ligeras es distinto de la condición de armas de Monje (cuerpo a cuerpo).
- Golpe sin armas como perfil virtual, nunca objeto. D6 de Artes marciales sustituye el dado normal, elección FUE/DES y posibilidad de conservar dado nativo. Golpes, críticos y efectos usan BasicWeaponAttacks y WeaponRollCards. Garrote mágico/Arma mágica solo afectan a armas reales; los modificadores de impacto se componen también con golpes sin armas. Agarre/empujón muestran CD; no adjudican condiciones ni acciones.
- Hoja de siete pestañas y componentes compartidos. Editor de borrador, guardar/cancelar. Sin ranuras del Monje. Magia de origen proyectada por conjuro; fuentes múltiples y uso gratuito manuales. Fichas aún ausentes del catálogo se indican como tales.
- PG temporales absorben daño, dados de golpe gastados en descanso corto, descanso largo restaura PG/dados/inspiración humana. No puntos de concentración hasta nivel 2. Duración de efectos de conjuros manual y de sesión, no persistida.
- Snapshot v6 estricto, clase monk, API y galería existentes. No migración SQL. Protección local existente sin cambios.

## Reconciliación del paso 125

El commit de referencia 7e32a9449fcede873ea017fd17c33fa74d2c74e1 contiene cuatro archivos nuevos del 125 y la corrección del escalado de elementales menores, pero no las conexiones a las hojas ni las anotaciones compartidas del aplicador. No se conoce la causa. El aplicador 126 reproduce esas conexiones sobre la versión publicada y acepta archivos locales exactamente equivalentes al resultado previo o al nuevo. Rechaza divergencias antes de escribir. No toca la corrección de wizard-fourth-level.ts ni los archivos nuevos ya versionados. `--check` no modifica archivos.

## Aceptación

1. Crear Monje, guardar elecciones, editar/cancelar y comprobar las siete pestañas.
2. Verificar CA/PG/competencias, golpe sin armas siempre visible, lanza, armadura/escudo y excepciones de Artes marciales. Probar crítico y magia de origen (Garrote mágico en bastón).
3. Comprar/vender/equipar instrumentos y armas desde Equipo. Probar ambos paquetes, cambio de origen y retrato/compañeros.
4. Descanso corto con d8 y descanso largo. Guardar, recargar, abrir desde galería; comprobar clase y nivel.
5. Confirmar que las cuatro hojas anteriores tienen efectos de conjuros activos y se conservan los guardados anteriores.
6. Ejecutar pnpm lint, pnpm test, pnpm build, pnpm dev. Doce casos de regresión nuevos. No se afirma integración verificada hasta ejecutar esas comprobaciones en el repositorio completo.

Siguiente paso: nivel 2 y recurso de concentración; después Mano Abierta y Desviar ataques (nivel 3). Mantener capacidades situacionales en Rasgos y recursos en Principal.
