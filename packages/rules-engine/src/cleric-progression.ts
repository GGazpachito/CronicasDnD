/** SRD 5.2.1, tabla de rasgos de Clérigo. */
export const CLERIC_IMPLEMENTED_MAX_LEVEL=20;
export const CLERIC_SUBCLASS={id:'life',name:'Dominio de la Vida'} as const;
export type ClericLevel=1|2|3|4|5|6|7|8|9|10|11|12|13|14|15|16|17|18|19|20;
export const CLERIC_BLESSED_STRIKES={
 divine_strike:{name:'Golpe divino',description:'Una vez en cada uno de tus turnos, al impactar con un arma, añade 1d8 de daño radiante o necrótico.'},
 potent_spellcasting:{name:'Lanzamiento de conjuros potente',description:'Añade el modificador de Sabiduría al daño de tus trucos de Clérigo.'},
} as const;
export type ClericBlessedStrike=keyof typeof CLERIC_BLESSED_STRIKES;
const TABLE=[
 [3,4,2,0,0,0,0,0,0,0,0,0],[3,5,3,0,0,0,0,0,0,0,0,2],[3,6,4,2,0,0,0,0,0,0,0,2],
 [4,7,4,3,0,0,0,0,0,0,0,2],[4,9,4,3,2,0,0,0,0,0,0,2],[4,10,4,3,3,0,0,0,0,0,0,3],
 [4,11,4,3,3,1,0,0,0,0,0,3],[4,12,4,3,3,2,0,0,0,0,0,3],[4,14,4,3,3,3,1,0,0,0,0,3],
 [5,15,4,3,3,3,2,0,0,0,0,3],[5,16,4,3,3,3,2,1,0,0,0,3],[5,16,4,3,3,3,2,1,0,0,0,3],
 [5,17,4,3,3,3,2,1,1,0,0,3],[5,17,4,3,3,3,2,1,1,0,0,3],[5,18,4,3,3,3,2,1,1,1,0,3],
 [5,18,4,3,3,3,2,1,1,1,0,3],[5,19,4,3,3,3,2,1,1,1,1,3],[5,20,4,3,3,3,3,1,1,1,1,4],
 [5,21,4,3,3,3,3,2,1,1,1,4],[5,22,4,3,3,3,3,2,2,1,1,4],
] as const;
export function clericProgression(level:number){
 if(!Number.isInteger(level)||level<1||level>CLERIC_IMPLEMENTED_MAX_LEVEL)throw new RangeError('Clérigo: solo están implementados los niveles 1–20');
 const [cantrips,prepared,one,two,three,four,five,six,seven,eight,nine,channelDivinity]=TABLE[level-1];
 return {level:level as ClericLevel,proficiencyBonus:level>=17?6:level>=13?5:level>=9?4:level>=5?3:2,cantrips,prepared,slots:[one,two,three,four,five,six,seven,eight,nine] as const,channelDivinity,domain:level>=3,divineSparkDice:level>=18?4:level>=13?3:level>=7?2:level>=2?1:0,searUndead:level>=5,blessedHealer:level>=6,blessedStrikes:level>=7,divineIntervention:level>=10,improvedBlessedStrikes:level>=14,supremeHealing:level>=17,greaterDivineIntervention:level>=20};
}
