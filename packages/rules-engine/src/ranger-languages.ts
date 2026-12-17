/** SRD 5.2.1, creación de personaje y Explorador hábil. Identificadores compatibles con Pícaro. */
export const RANGER_STANDARD_LANGUAGES={common_sign:'Lengua de signos común',draconic:'Dracónico',dwarvish:'Enano',elvish:'Élfico',giant:'Gigante',gnomish:'Gnómico',goblin:'Goblin',halfling:'Mediano',orc:'Orco'} as const;
export const RANGER_EXTRA_LANGUAGES={...RANGER_STANDARD_LANGUAGES,abyssal:'Abisal',celestial:'Celestial',deep_speech:'Habla profunda',druidic:'Druídico',infernal:'Infernal',primordial:'Primordial',sylvan:'Silvano',thieves_cant:'Jerga de ladrones',undercommon:'Infracomún'} as const;
export type RangerStandardLanguage=keyof typeof RANGER_STANDARD_LANGUAGES;
export type RangerExtraLanguage=keyof typeof RANGER_EXTRA_LANGUAGES;
export function validateRangerLanguages(standard:unknown,extra:unknown,level:number){
 const pair=(value:unknown,table:object)=>Array.isArray(value)&&value.length===2&&new Set(value).size===2&&value.every(id=>typeof id==='string'&&Object.hasOwn(table,id));
 // Los guardados del paso 171 no registraban idiomas: no se inventan elecciones.
 if(standard!==undefined&&!pair(standard,RANGER_STANDARD_LANGUAGES))throw new RangeError('Elige dos idiomas estándar distintos');
 if(level>=2){if(!pair(standard,RANGER_STANDARD_LANGUAGES)||!pair(extra,RANGER_EXTRA_LANGUAGES)||(extra as string[]).some(id=>(standard as string[]).includes(id)))throw new RangeError('Elige dos idiomas adicionales distintos de los de origen');}
 else if(extra!==undefined)throw new RangeError('Idiomas de Explorador hábil no disponibles');
}
