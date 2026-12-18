/** API pública del motor, pasos 01 a 06. */
export * from './abilities';
export * from './proficiencies';
export * from './effects';
export * from './modifiers';
export * from './defense';
export * from './resources';
export * from './sheet';

export * from "./guided";

export * from './martial';

export * from "./origin-magic";
export * from "./origin-feats";
export * from './background-equipment';
export * from './inventory';

export * from "./persistence";
export * from './adventure';

export * from "./attacks";

export * from './combat';

export * from './conditions';

export * from "./survival";

export * from "./incoming";

export * from './damage-defenses';

export * from './magic-wards';

export * from './mastery-effects';
export * from './turns';

export * from './progression';

export * from './epic-boons';

// Actualización 47: núcleo de magia reutilizable y clase Mago/Evocación.
export * from './spellcasting-core';
export * from './wizard';

// Actualización 50: inventario de clase y marcadores de ranuras sobre módulos comunes.
export * from './wizard-inventory';
export * from './wizard-slot-marks';
export * from './wizard-traits';

// Actualización 51: progresión transaccional de Mago, niveles 2 y 3.
export * from './wizard-level-up';

// Paso 126: quinto adaptador de clase; solo nivel 1 jugable.
export * from './character-origin';
export * from './monk';
export * from './monk-inventory';
export * from './monk-progression';

// Paso 152: séptima clase, Bárbaro nivel 1.
export * from './barbarian';
export * from './barbarian-inventory';
export * from './barbarian-progression';

// Paso 161: octava clase, Pícaro nivel 1.
export * from './rogue';
export * from './rogue-inventory';
export * from './rogue-progression';

// Paso 171: novena clase, Explorador nivel 1.
export * from './ranger';
export * from './ranger-inventory';
export * from './ranger-progression';
export * from './ranger-spells';
export * from './ranger-styles';
export * from './ranger-languages';
export * from './ranger-level-two';
export * from './ranger-hunter';
export * from './ranger-level-three';
export * from './ranger-level-four-six';

export {advanceRangerSevenNine,lowerRangerSevenNine,previewRangerSevenNineDown,type RangerLevelSevenNineChoice} from './ranger-level-seven-nine';
export * from './ranger-level-ten-twelve';
export * from './exhaustion';
export * from './ranger-level-thirteen-fifteen';

export * from './ranger-level-sixteen-eighteen';

export * from './ranger-level-nineteen-twenty';

export * from './cleric';
export * from './cleric-inventory';
export * from './cleric-spells';

export * from './cleric-progression';
export * from './cleric-level-two-three';

export * from './bard';
export * from './bard-inventory';
export * from './bard-spells';
