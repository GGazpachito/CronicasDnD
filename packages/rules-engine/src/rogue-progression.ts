import {proficiencyBonus} from './abilities';
/** SRD 5.2.1, pp. 61–63. El cálculo de tabla no habilita niveles pendientes. */
export const ROGUE_IMPLEMENTED_MAX_LEVEL=20;
export const ROGUE_SUBCLASS={id:'thief',name:'Ladrón'} as const;
export function rogueProgression(level:number){
 if(!Number.isInteger(level)||level<1||level>20)throw new RangeError('Nivel de Pícaro inválido');
 return {level,implemented:level<=ROGUE_IMPLEMENTED_MAX_LEVEL,proficiencyBonus:proficiencyBonus(level),sneakAttackDice:Math.ceil(level/2),masteryMaximum:2,expertiseMaximum:level>=6?4:2,cunningAction:level>=2,steadyAim:level>=3,cunningStrike:level>=5,uncannyDodge:level>=5,evasion:level>=7,reliableTalent:level>=7,supremeSneak:level>=9,improvedCunningStrike:level>=11,useMagicDevice:level>=13,deviousStrikes:level>=14,slipperyMind:level>=15,thiefReflexes:level>=17,elusive:level>=18,epicBoonAvailable:level>=19,strokeOfLuck:level>=20,attunementMaximum:level>=13?4 as const:3 as const};
}
