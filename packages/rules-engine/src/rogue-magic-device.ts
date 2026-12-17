/** SRD 5.2.1, p. 64. Ayudas de Uso de objetos mágicos; sin consumir objetos. */
import type {CalculatedRogue} from './rogue';
import {rollDie} from './dice';
import {rollD20,d20WithMinimumDie,type D20Mode} from './d20';
function requireDevice(sheet:CalculatedRogue){if(!sheet.useMagicDevice)throw new RangeError('Uso de objetos mágicos requiere Ladrón de nivel 13');}
export function rollRogueMagicCharge(sheet:CalculatedRogue,draw?:()=>number){requireDevice(sheet);const die=rollDie(6,draw);return {die,conserved:die===6};}
export function rogueScrollPlan(sheet:CalculatedRogue,level:number){
 requireDevice(sheet);if(!Number.isInteger(level)||level<0||level>9)throw new RangeError('Nivel de pergamino inválido');
 return {level,ability:'intelligence' as const,requiresCheck:level>=2,dc:level>=2?10+level:undefined,arcanaBonus:sheet.skillBonuses.arcana};
}
export function rollRogueScrollCheck(sheet:CalculatedRogue,level:number,mode:D20Mode='normal',draw?:()=>number){
 const plan=rogueScrollPlan(sheet,level);if(!plan.requiresCheck||plan.dc===undefined)throw new RangeError('Este pergamino no requiere prueba');
 const roll=rollD20(plan.arcanaBonus,sheet.skillModes.arcana,mode,draw);
 const floor=sheet.reliableTalent&&sheet.trainedSkills.has('arcana')?d20WithMinimumDie(roll,10):{effectiveDie:roll.chosen,total:roll.total,applied:false};
 return {roll,...floor,dc:plan.dc,success:floor.total>=plan.dc};
}
