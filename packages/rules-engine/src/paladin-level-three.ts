/** Paso 141. Juramento de Devoción y Canalizar divinidad, SRD 5.2.1 pp. 54–56. */
import {calculatePaladin,paladinAttackProfiles,validatePaladinState,type CalculatedPaladin,type GuidedPaladinInput,type PaladinState} from './paladin';
import {PALADIN_SUBCLASS,paladinAlwaysPreparedIds} from './paladin-progression';
import {PALADIN_LEVEL_ONE_IDS} from './paladin-spells';
import {WEAPON_STATS,ownedWeaponChoices} from './attacks';
import type {SheetAttackProfile} from './basic-weapon-profile';

export function defaultLevelThreePrepared(input:GuidedPaladinInput):string[]{
 const locked=paladinAlwaysPreparedIds(3);
 const ids=input.preparedIds.filter(id=>!locked.includes(id));
 for(const id of PALADIN_LEVEL_ONE_IDS)if(ids.length<4&&!locked.includes(id)&&!ids.includes(id))ids.push(id);
 return ids;
}
export function advancePaladinToLevelThree(input:GuidedPaladinInput,state:PaladinState,choice:{preparedIds:readonly string[];hitDieRoll:number;blessedCantripIds?:readonly string[]}){
 if(input.level!==2)throw new RangeError('Solo se puede subir de nivel 2 a 3');
 validatePaladinState(input,state);
 const next:GuidedPaladinInput={...input,level:3,subclass:PALADIN_SUBCLASS.id,preparedIds:[...choice.preparedIds],level2PreparedIds:[...input.preparedIds],levelHitPointRolls:[...input.levelHitPointRolls!,choice.hitDieRoll],...(input.fightingStyle==='blessed_warrior'?{level2BlessedCantripIds:[...input.blessedCantripIds!],blessedCantripIds:[...(choice.blessedCantripIds??input.blessedCantripIds!)]}:choice.blessedCantripIds!==undefined?{blessedCantripIds:choice.blessedCantripIds}:{})};
 const before=calculatePaladin(input),after=calculatePaladin(next);
 const result:PaladinState={...state,hitPointsCurrent:state.hitPointsCurrent===0?0:Math.max(0,after.maximumHitPoints-(before.maximumHitPoints-state.hitPointsCurrent)),layOnHandsRemaining:state.layOnHandsRemaining+5,spellSlotsRemaining:state.spellSlotsRemaining+1,channelDivinityRemaining:after.channelDivinityMaximum};
 validatePaladinState(next,result);return {input:next,state:result};
}
export function lowerPaladinToLevelTwo(input:GuidedPaladinInput,state:PaladinState){
 if(input.level!==3)throw new RangeError('Solo se puede bajar de nivel 3 a 2');
 validatePaladinState(input,state);
 const {subclass,level2PreparedIds,level2BlessedCantripIds,...rest}=input;void subclass;
 const next:GuidedPaladinInput={...rest,level:2,preparedIds:[...level2PreparedIds!],levelHitPointRolls:input.levelHitPointRolls!.slice(0,1),...(level2BlessedCantripIds?{blessedCantripIds:[...level2BlessedCantripIds]}:{})};
 const before=calculatePaladin(input),after=calculatePaladin(next);
 const {channelDivinityRemaining,...oldState}=state;void channelDivinityRemaining;
 const result:PaladinState={...oldState,hitPointsCurrent:state.hitPointsCurrent===0?0:Math.max(0,after.maximumHitPoints-(before.maximumHitPoints-state.hitPointsCurrent)),layOnHandsRemaining:Math.max(0,state.layOnHandsRemaining-5),spellSlotsRemaining:Math.max(0,state.spellSlotsRemaining-1)};
 validatePaladinState(next,result);return {input:next,state:result};
}
export function previewPaladinLevelThreeDown(input:GuidedPaladinInput,state:PaladinState){
 const after=lowerPaladinToLevelTwo(input,state),beforeSheet=calculatePaladin(input),afterSheet=calculatePaladin(after.input);
 return {className:'Paladín' as const,fromLevel:3,toLevel:2,lost:[{title:'Juramento de Devoción',description:'Se retiran Arma sagrada y los conjuros del juramento. Se restaura la selección ordinaria de nivel 2.'},{title:'Canalizar divinidad',description:'Se retira la reserva compartida y Sentido divino.'},{title:'Trucos de Guerrero bendecido',description:'Si se sustituyó un truco al subir, se restaura la selección histórica.'}],changes:[{title:'PG máximos',description:`${beforeSheet.maximumHitPoints} → ${afterSheet.maximumHitPoints}`},{title:'PG actuales',description:`${state.hitPointsCurrent} → ${after.state.hitPointsCurrent}`},{title:'Imposición de manos',description:`${state.layOnHandsRemaining}/15 → ${after.state.layOnHandsRemaining}/10`},{title:'Espacios de nivel 1',description:`${state.spellSlotsRemaining}/3 → ${after.state.spellSlotsRemaining}/2`}],preserved:['Origen, equipo, retrato, compañeros, estilo, uso gratuito de Castigo divino, PG temporales y daño sufrido. Se conservan los gastos dentro de la capacidad compatible.']};
}
export function adjustPaladinChannelDivinity(input:GuidedPaladinInput,state:PaladinState,delta:-1|1):PaladinState{
 validatePaladinState(input,state);
 if(input.level<3||state.channelDivinityRemaining===undefined)throw new RangeError('Canalizar divinidad no disponible');
 if(delta!==-1&&delta!==1)throw new RangeError('Ajuste inválido');
 const remaining=state.channelDivinityRemaining+delta;
 if(remaining<0||remaining>calculatePaladin(input).channelDivinityMaximum)throw new RangeError('No puedes ajustar más usos de Canalizar divinidad');
 return {...state,channelDivinityRemaining:remaining};
}
export function spendPaladinDivineSense(input:GuidedPaladinInput,state:PaladinState):PaladinState{return adjustPaladinChannelDivinity(input,state,-1);}
export function sacredWeaponOptions(sheet:CalculatedPaladin):readonly SheetAttackProfile[]{
 if(sheet.level<3||sheet.subclass!==PALADIN_SUBCLASS.id)return [];
 return paladinAttackProfiles(sheet).filter(p=>p.weaponId!=='unarmed'&&WEAPON_STATS[p.weaponId].kind==='melee');
}
export function activatePaladinSacredWeapon(input:GuidedPaladinInput,state:PaladinState,selectionId:string){
 if(!sacredWeaponOptions(calculatePaladin(input)).some(p=>p.selectionId===selectionId))throw new RangeError('Arma sagrada requiere un arma cuerpo a cuerpo equipada');
 return {state:adjustPaladinChannelDivinity(input,state,-1),selectionId};
}
/** Armas normales se agrupan por tipo; las mágicas se distinguen por instancia. */
export function isSacredWeaponCarried(sheet:CalculatedPaladin,selectionId:string):boolean{
 if(sheet.level<3)return false;
 if(selectionId.startsWith('magic:'))return (sheet.inventory.magicItems??[]).some(item=>item.itemId==='weapon_enhancement'&&`magic:${item.instanceId}`===selectionId);
 return ownedWeaponChoices(sheet.inventory).some(w=>w.selectionId===selectionId);
}
export function sacredWeaponAttackProfiles(sheet:CalculatedPaladin,selectionId:string|null):readonly SheetAttackProfile[]{
 const eligible=selectionId!==null&&sacredWeaponOptions(sheet).some(p=>p.selectionId===selectionId);
 const bonus=Math.max(1,sheet.abilityModifiers.charisma);
 return paladinAttackProfiles(sheet).map(p=>eligible&&p.selectionId===selectionId?{...p,attackBonus:p.attackBonus+bonus,notes:[...p.notes,`Arma sagrada: +${bonus} al ataque, no al daño.`]}:p);
}
