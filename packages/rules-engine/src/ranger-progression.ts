/** Tabla SRD 5.2.1 p. 58; niveles 1–20 jugables. */
import {proficiencyBonus} from './abilities';
export const RANGER_IMPLEMENTED_MAX_LEVEL=20 as const;
export const RANGER_SUBCLASS={id:'hunter',name:'Cazador',levels:[3,7,11,15]} as const;
const prepared=[2,3,4,5,6,6,7,7,9,9,10,10,11,11,12,12,14,14,15,15] as const;
const slots=[[2,0,0,0,0],[2,0,0,0,0],[3,0,0,0,0],[3,0,0,0,0],[4,2,0,0,0],[4,2,0,0,0],[4,3,0,0,0],[4,3,0,0,0],[4,3,2,0,0],[4,3,2,0,0],[4,3,3,0,0],[4,3,3,0,0],[4,3,3,1,0],[4,3,3,1,0],[4,3,3,2,0],[4,3,3,2,0],[4,3,3,3,1],[4,3,3,3,1],[4,3,3,3,2],[4,3,3,3,2]] as const;
export function rangerProgression(level:number){return {level,proficiencyBonus:proficiencyBonus(level),prepared:prepared[level-1]!,slots:slots[level-1]!,favoredEnemyMaximum:2+Math.floor((level-1)/4),weaponMasteries:2,attacksPerAction:level>=5?2:1,roving:level>=6,defensiveTactics:level>=7,tireless:level>=10,superiorHunterPrey:level>=11,relentlessHunter:level>=13,naturesVeil:level>=14,superiorHunterDefense:level>=15,preciseHunter:level>=17,feralSenses:level>=18,hunterMarkDie:level>=20?10 as const:6 as const,expertiseMaximum:level>=9?3:level>=2?1:0,subclass:level>=3?RANGER_SUBCLASS.id:undefined,implemented:level<=RANGER_IMPLEMENTED_MAX_LEVEL};}
