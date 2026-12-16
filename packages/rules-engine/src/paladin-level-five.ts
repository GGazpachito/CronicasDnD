/** Paso 143: nivel 5 y Corcel fiel. SRD 5.2.1 pp. 53, 55–56, 130–131. */
import {calculatePaladin,validatePaladinState,adjustPaladinSlot,type GuidedPaladinInput,type PaladinState} from './paladin';
import {paladinAlwaysPreparedIds,paladinProgression} from './paladin-progression';
import {paladinAvailableSpellIds} from './paladin-second-level-spells';
import {steedMaximumHP,validatePaladinSteed,type SteedType} from './paladin-steed';
export function defaultLevelFivePrepared(input:GuidedPaladinInput):string[]{
 const locked=paladinAlwaysPreparedIds(5),ids=input.preparedIds.filter(id=>!locked.includes(id));
 for(const id of paladinAvailableSpellIds(5))if(ids.length<paladinProgression(5).prepared&&!locked.includes(id)&&!ids.includes(id))ids.push(id);
 return ids;
}
export function advancePaladinToLevelFive(input:GuidedPaladinInput,state:PaladinState,choice:{preparedIds:readonly string[];hitDieRoll:number;blessedCantripIds?:readonly string[]}){
 if(input.level!==4)throw new RangeError('Solo se puede subir de nivel 4 a 5');validatePaladinState(input,state);
 const next:GuidedPaladinInput={...input,level:5,level4PreparedIds:[...input.preparedIds],preparedIds:[...choice.preparedIds],levelHitPointRolls:[...input.levelHitPointRolls!,choice.hitDieRoll],...(input.fightingStyle==='blessed_warrior'?{level4BlessedCantripIds:[...input.blessedCantripIds!],blessedCantripIds:[...(choice.blessedCantripIds??input.blessedCantripIds!)]}:choice.blessedCantripIds!==undefined?{blessedCantripIds:choice.blessedCantripIds}:{})};
 const before=calculatePaladin(input),after=calculatePaladin(next);
 const result:PaladinState={...state,hitPointsCurrent:state.hitPointsCurrent===0?0:Math.max(0,after.maximumHitPoints-(before.maximumHitPoints-state.hitPointsCurrent)),layOnHandsRemaining:state.layOnHandsRemaining+5,spellSlotsRemaining:state.spellSlotsRemaining+1,spellSlotsLevelTwoRemaining:after.slotLevelTwoMaximum,freeSteedUsed:false};
 validatePaladinState(next,result);return {input:next,state:result};
}
export function lowerPaladinToLevelFour(input:GuidedPaladinInput,state:PaladinState){
 if(input.level!==5)throw new RangeError('Solo se puede bajar de nivel 5 a 4');validatePaladinState(input,state);
 const {level4PreparedIds,level4BlessedCantripIds,...rest}=input;
 const next:GuidedPaladinInput={...rest,level:4,preparedIds:[...level4PreparedIds!],levelHitPointRolls:input.levelHitPointRolls!.slice(0,3),...(level4BlessedCantripIds?{blessedCantripIds:[...level4BlessedCantripIds]}:{})};
 const before=calculatePaladin(input),after=calculatePaladin(next);
 const {spellSlotsLevelTwoRemaining,freeSteedUsed,steed,...old}=state;void spellSlotsLevelTwoRemaining;void freeSteedUsed;void steed;
 const result:PaladinState={...old,hitPointsCurrent:state.hitPointsCurrent===0?0:Math.max(0,after.maximumHitPoints-(before.maximumHitPoints-state.hitPointsCurrent)),layOnHandsRemaining:Math.max(0,state.layOnHandsRemaining-5),spellSlotsRemaining:Math.max(0,state.spellSlotsRemaining-1)};
 validatePaladinState(next,result);return {input:next,state:result};
}
export function previewPaladinLevelFiveDown(input:GuidedPaladinInput,state:PaladinState){
 const next=lowerPaladinToLevelFour(input,state),before=calculatePaladin(input),after=calculatePaladin(next.input);
 return {className:'Paladín' as const,fromLevel:5,toLevel:4,lost:[{title:'Ataque adicional y Corcel fiel',description:'Se retiran el segundo ataque, Encontrar corcel, su uso gratuito y la montura invocada.'},{title:'Conjuros de nivel 2',description:'Se retiran los espacios de nivel 2, Ayuda y Zona de verdad; se restauran preparados y trucos históricos.'}],changes:[{title:'PG máximos',description:`${before.maximumHitPoints} → ${after.maximumHitPoints}`},{title:'PG actuales',description:`${state.hitPointsCurrent} → ${next.state.hitPointsCurrent}`},{title:'Competencia',description:' +3 → +2'},{title:'Imposición de manos',description:`${state.layOnHandsRemaining}/25 → ${next.state.layOnHandsRemaining}/20`},{title:'Espacios de nivel 1',description:`${state.spellSlotsRemaining}/4 → ${next.state.spellSlotsRemaining}/3`}],preserved:['Origen, equipo, subclase, dote de nivel 4, compañeros manuales, Canalizar divinidad, Castigo gratuito, PG temporales y daño sufrido.']};
}
export function summonPaladinSteed(input:GuidedPaladinInput,state:PaladinState,type:SteedType,appearance:string,payment:'free'|'slot',slotLevel:2|3|4|5=2):PaladinState{
 validatePaladinState(input,state);if(input.level<5)throw new RangeError('Corcel fiel requiere nivel 5');
 if(slotLevel!==2&&slotLevel!==3&&slotLevel!==4&&slotLevel!==5||payment==='free'&&slotLevel!==2)throw new RangeError('Nivel de invocación inválido');
 const steed=validatePaladinSteed({type,appearance,hitPoints:steedMaximumHP(slotLevel),bonusUsed:false,...(slotLevel!==2?{spellLevel:slotLevel}:{})});
 let next:PaladinState;
 if(payment==='free'){if(state.freeSteedUsed!==false)throw new RangeError('Uso gratuito gastado');next={...state,freeSteedUsed:true};}
 else if(payment==='slot')next=adjustPaladinSlot(input,state,-1,slotLevel);
 else throw new RangeError('Coste de invocación inválido');
 return validatePaladinState(input,{...next,steed});
}
export function dismissPaladinSteed(input:GuidedPaladinInput,state:PaladinState):PaladinState{
 validatePaladinState(input,state);if(input.level<5)throw new RangeError('Corcel fiel no disponible');const {steed,...rest}=state;void steed;return rest;
}
export function adjustPaladinSteedHealth(input:GuidedPaladinInput,state:PaladinState,delta:number):PaladinState{
 validatePaladinState(input,state);if(!state.steed||!Number.isSafeInteger(delta))throw new RangeError('Ajuste de PG de corcel inválido');
 const hitPoints=Math.max(0,Math.min(steedMaximumHP(state.steed.spellLevel),state.steed.hitPoints+delta));return hitPoints===0?dismissPaladinSteed(input,state):{...state,steed:{...state.steed,hitPoints}};
}
export function setPaladinSteedBonusUsed(input:GuidedPaladinInput,state:PaladinState,used:boolean):PaladinState{
 validatePaladinState(input,state);if(!state.steed||typeof used!=='boolean')throw new RangeError('No hay corcel activo');return {...state,steed:{...state.steed,bonusUsed:used}};
}
export function setPaladinFreeSteedUsed(input:GuidedPaladinInput,state:PaladinState,used:boolean):PaladinState{
 validatePaladinState(input,state);if(input.level<5||typeof used!=='boolean')throw new RangeError('Uso gratuito de corcel no disponible');return {...state,freeSteedUsed:used};
}
