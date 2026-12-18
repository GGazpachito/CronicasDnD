/** SRD 5.2.1, tabla de rasgos de Clérigo. Solo niveles 1–3 habilitados. */
export const CLERIC_IMPLEMENTED_MAX_LEVEL=3;
export const CLERIC_SUBCLASS={id:'life',name:'Dominio de la Vida'} as const;
export type ClericLevel=1|2|3;
export function clericProgression(level:number){
 if(!Number.isInteger(level)||level<1||level>CLERIC_IMPLEMENTED_MAX_LEVEL)throw new RangeError('Clérigo: solo están implementados los niveles 1–3');
 return {level:level as ClericLevel,cantrips:3,prepared:level+3,slots:[level+1,level>=3?2:0] as const,channelDivinity:level>=2?2:0,domain:level>=3,divineSparkDice:level>=2?1:0};
}
