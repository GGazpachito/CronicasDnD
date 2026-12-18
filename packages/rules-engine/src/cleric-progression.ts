/** SRD 5.2.1, tabla de rasgos de Clérigo. */
export const CLERIC_IMPLEMENTED_MAX_LEVEL=6;
export const CLERIC_SUBCLASS={id:'life',name:'Dominio de la Vida'} as const;
export type ClericLevel=1|2|3|4|5|6;
const TABLE=[
 [3,4,2,0,0,0],[3,5,3,0,0,2],[3,6,4,2,0,2],
 [4,7,4,3,0,2],[4,9,4,3,2,2],[4,10,4,3,3,3],
] as const;
export function clericProgression(level:number){
 if(!Number.isInteger(level)||level<1||level>CLERIC_IMPLEMENTED_MAX_LEVEL)throw new RangeError('Clérigo: solo están implementados los niveles 1–6');
 const [cantrips,prepared,one,two,three,channelDivinity]=TABLE[level-1];
 return {level:level as ClericLevel,proficiencyBonus:level>=5?3:2,cantrips,prepared,slots:[one,two,three] as const,channelDivinity,domain:level>=3,divineSparkDice:level>=2?1:0,searUndead:level>=5,blessedHealer:level>=6};
}
