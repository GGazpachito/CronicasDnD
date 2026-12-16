/** Paso 140. Reglas de nivel 2 del Paladín (SRD 5.2.1, pp. 38, 54, 87–88). */
import {WEAPON_STATS} from './attacks';
import type {SheetAttackProfile} from './basic-weapon-profile';
import {PALADIN_LEVEL_ONE_IDS} from './paladin-spells';
import {calculatePaladin,validatePaladinState,adjustPaladinSlot,type GuidedPaladinInput,type PaladinState} from './paladin';
import type {PaladinFightingStyle} from './paladin-styles';
export {PALADIN_FIGHTING_STYLES,BLESSED_WARRIOR_CANTRIPS,validatePaladinStyle,type PaladinFightingStyle} from './paladin-styles';
export function advancePaladinToLevelTwo(input:GuidedPaladinInput,state:PaladinState,choice:{fightingStyle:PaladinFightingStyle;blessedCantripIds?:readonly string[];preparedIds:readonly string[];hitDieRoll:number}){
 if(input.level!==1)throw new RangeError('Solo se puede subir de nivel 1 a 2');validatePaladinState(input,state);
 const next:GuidedPaladinInput={...input,level:2,fightingStyle:choice.fightingStyle,...(choice.blessedCantripIds!==undefined?{blessedCantripIds:choice.blessedCantripIds}:{}),preparedIds:choice.preparedIds,level1PreparedIds:[...input.preparedIds],levelHitPointRolls:[choice.hitDieRoll]};
 const before=calculatePaladin(input),after=calculatePaladin(next);
 const result:PaladinState={...state,hitPointsCurrent:state.hitPointsCurrent===0?0:Math.max(0,after.maximumHitPoints-(before.maximumHitPoints-state.hitPointsCurrent)),layOnHandsRemaining:state.layOnHandsRemaining+5,freeSmiteUsed:false};
 validatePaladinState(next,result);return {input:next,state:result};
}
export function lowerPaladinToLevelOne(input:GuidedPaladinInput,state:PaladinState){
 if(input.level!==2)throw new RangeError('Solo se puede bajar de nivel 2 a 1');validatePaladinState(input,state);
 const {fightingStyle,blessedCantripIds,levelHitPointRolls,level1PreparedIds,...rest}=input;void fightingStyle;void blessedCantripIds;void levelHitPointRolls;
 const next:GuidedPaladinInput={...rest,level:1,preparedIds:level1PreparedIds!};
 const before=calculatePaladin(input),after=calculatePaladin(next);const {freeSmiteUsed,...oldState}=state;void freeSmiteUsed;
 const result:PaladinState={...oldState,hitPointsCurrent:state.hitPointsCurrent===0?0:Math.max(0,after.maximumHitPoints-(before.maximumHitPoints-state.hitPointsCurrent)),layOnHandsRemaining:Math.max(0,state.layOnHandsRemaining-5)};
 validatePaladinState(next,result);return {input:next,state:result};
}
export function previewPaladinLevelDown(input:GuidedPaladinInput,state:PaladinState){
 const after=lowerPaladinToLevelOne(input,state);const beforeSheet=calculatePaladin(input),afterSheet=calculatePaladin(after.input);
 return {className:'Paladín' as const,fromLevel:2,toLevel:1,lost:[{title:'Estilo de combate',description:'Se retira el estilo de nivel 2 y los trucos que concede, si corresponde.'},{title:'Castigo del Paladín',description:'Se pierde el uso gratuito y la preparación automática. Se recupera la selección ordinaria de nivel 1 previa al ascenso.'}],changes:[{title:'PG máximos',description:`${beforeSheet.maximumHitPoints} → ${afterSheet.maximumHitPoints}`},{title:'PG actuales',description:`${state.hitPointsCurrent} → ${after.state.hitPointsCurrent}`},{title:'Imposición de manos',description:`${state.layOnHandsRemaining}/10 → ${after.state.layOnHandsRemaining}/5`},{title:'CA',description:`${beforeSheet.armorClass} → ${afterSheet.armorClass}`}],preserved:['Origen, equipo, retrato, compañeros, espacios gastados, PG temporales y daño sufrido.']};
}
export function defaultLevelTwoPrepared(input:GuidedPaladinInput):string[]{
 const ids=input.preparedIds.filter(id=>id!=='divine_smite');
 for(const id of PALADIN_LEVEL_ONE_IDS)if(ids.length<3&&id!=='divine_smite'&&!ids.includes(id))ids.push(id);
 return ids;
}
export type PaladinSmitePayment='free'|'slot';
export type PaladinHitSpell='divine_smite'|'searing_smite'|'shining_smite'|'divine_favor';
export function paladinHitSpellSpec(spell:PaladinHitSpell,slotLevel:number,critical:boolean,fiendOrUndead=false){
 if(!Number.isInteger(slotLevel)||slotLevel<1||slotLevel>5)throw new RangeError('Nivel de espacio inválido');
 if(spell==='divine_smite')return {count:(1+slotLevel+(fiendOrUndead?1:0))*(critical?2:1),sides:8,damageType:'Radiante'};
 if(spell==='searing_smite')return {count:slotLevel*(critical?2:1),sides:6,damageType:'Fuego'};
 if(spell==='shining_smite'){if(slotLevel<2)throw new RangeError('Castigo brillante requiere nivel 2');return {count:slotLevel*(critical?2:1),sides:6,damageType:'Radiante'};}
 if(spell==='divine_favor')return {count:critical?2:1,sides:4,damageType:'Radiante'};
 throw new RangeError('Conjuro de impacto desconocido');
}
export function paladinCanUseSmite(profile:SheetAttackProfile){return profile.weaponId==='unarmed'||WEAPON_STATS[profile.weaponId].kind==='melee';}
export function spendPaladinSmite(input:GuidedPaladinInput,state:PaladinState,spell:'divine_smite'|'searing_smite'|'shining_smite',payment:PaladinSmitePayment,slotLevel:1|2|3|4|5=1):PaladinState{
 validatePaladinState(input,state);
 if(spell!=='divine_smite'&&spell!=='searing_smite'&&spell!=='shining_smite')throw new RangeError('Castigo desconocido');
 if(!(spell==='divine_smite'&&input.level>=2)&&!input.preparedIds.includes(spell))throw new RangeError('El castigo no está preparado');
 if(payment==='free'){if(slotLevel!==1||spell!=='divine_smite'||input.level<2||state.freeSmiteUsed!==false)throw new RangeError('Uso gratuito no disponible');return {...state,freeSmiteUsed:true,...(input.level>=15?{smiteProtectionActive:true}:{})};}
 if(payment!=='slot')throw new RangeError('Coste de castigo inválido');if(spell==='shining_smite'&&slotLevel<2)throw new RangeError('Castigo brillante requiere nivel 2');const next=adjustPaladinSlot(input,state,-1,slotLevel);return spell==='divine_smite'&&input.level>=15?{...next,smiteProtectionActive:true}:next;
}
export function setPaladinFreeSmiteUsed(input:GuidedPaladinInput,state:PaladinState,used:boolean):PaladinState{
 validatePaladinState(input,state);if(input.level<2||typeof used!=='boolean')throw new RangeError('Uso gratuito no disponible');return {...state,freeSmiteUsed:used};
}
