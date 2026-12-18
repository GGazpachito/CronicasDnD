/** Paso 179 — niveles finales del Explorador y recursos de beneficios épicos. */
import {calculateRanger,makeRangerSnapshot,reconcileRangerEditedState,validateRangerState,type GuidedRangerInput,type RangerState,type CalculatedRanger} from './ranger';
import {appendLevelHitPointRoll,trimLevelHitPointRolls} from './level-hit-points';
import {previewRangerSixteenEighteenDown} from './ranger-level-sixteen-eighteen';
import {validateRangerStyle} from './ranger-styles';
import {EPIC_BOONS} from './epic-boons';
import {ALTERNATIVE_FEATS} from './feats';
import type {Level19Choice} from './level19-feats';
import {rollDie} from './dice';
export type RangerLevelNineteenTwentyChoice=Level19Choice & Readonly<{hitDieRoll:number;preparedIds:readonly string[];druidicCantripIds?:readonly string[]}>;

export function advanceRangerNineteenTwenty(input:GuidedRangerInput,state:RangerState,choice:RangerLevelNineteenTwentyChoice){
 if(input.level!==18&&input.level!==19)throw new RangeError('Solo ascensos a niveles 19–20');
 const level=(input.level+1) as 19|20;
 if(level===20&&(choice.epicBoon!==undefined||choice.level19Feat!==undefined))throw new RangeError('La elección de dote corresponde al nivel 19');
 const cantrips=choice.druidicCantripIds??input.druidicCantripIds;
 validateRangerStyle(input.fightingStyle,cantrips);
 if(input.druidicCantripIds&&cantrips&&cantrips.filter(id=>!input.druidicCantripIds!.includes(id)).length>1)throw new RangeError('Solo puedes sustituir un truco al subir de nivel');
 const history=level===19?{level18PreparedIds:[...input.preparedIds],level18CantripIds:input.druidicCantripIds,epicBoon:choice.epicBoon,level19Feat:choice.level19Feat}:{level19PreparedIds:[...input.preparedIds],level19CantripIds:input.druidicCantripIds};
 const next:GuidedRangerInput={...input,...history,level,preparedIds:choice.preparedIds,druidicCantripIds:cantrips,levelHitPointRolls:appendLevelHitPointRoll(input.level,input.levelHitPointRolls,10,6,choice.hitDieRoll)};
 return {input:next,state:reconcileRangerEditedState(input,next,state)};
}

export function lowerRangerNineteenTwenty(input:GuidedRangerInput,state:RangerState){
 if(input.level!==19&&input.level!==20)throw new RangeError('Solo retrocesos desde niveles 19–20');
 validateRangerState(input,state);
 const {epicBoon,level19Feat,level18PreparedIds,level18CantripIds,level19PreparedIds,level19CantripIds,...rest}=input;
 const level=(input.level-1) as 18|19;
 const next:GuidedRangerInput={...rest,level,preparedIds:(level===18?level18PreparedIds:level19PreparedIds)!,druidicCantripIds:level===18?level18CantripIds:level19CantripIds,levelHitPointRolls:trimLevelHitPointRolls(input.levelHitPointRolls,level),...(level===19?{epicBoon,level19Feat,level18PreparedIds,level18CantripIds}:{})};
 return {input:next,state:reconcileRangerEditedState(input,next,state)};
}

export function previewRangerNineteenTwentyDown(input:GuidedRangerInput,state:RangerState){
 if(input.level<19)return previewRangerSixteenEighteenDown(input,state);
 const next=lowerRangerNineteenTwenty(input,state),before=calculateRanger(input),after=calculateRanger(next.input);
 const feat=input.epicBoon?EPIC_BOONS[input.epicBoon.id]:input.level19Feat?.mode==='feat'?ALTERNATIVE_FEATS[input.level19Feat.feat!]:'Mejora de característica';
 return {className:'Explorador' as const,fromLevel:input.level,toLevel:next.input.level,
 lost:input.level===20?[{title:'Matador de enemigos',description:'Marca del cazador y Presa superior vuelven a utilizar d6.'}]:[{title:feat,description:'Se retira la elección de nivel 19, sus efectos y un espacio de conjuro de nivel 5.'}],
 changes:[{title:'PG máximos',description:`${before.maximumHitPoints} → ${after.maximumHitPoints}`},{title:'PG actuales',description:`${state.hitPointsCurrent} → ${next.state.hitPointsCurrent}`},{title:'CD de conjuros',description:`${before.spellSaveDC} → ${after.spellSaveDC}`},{title:'Preparados y trucos',description:'Se restaura la selección anterior.'},{title:'Espacios de nivel 5',description:`${state.spellSlotsLevel5Remaining??0}/${before.slotLevel5Maximum} → ${next.state.spellSlotsLevel5Remaining??0}/${after.slotLevel5Maximum}`},{title:'Marca del cazador',description:`1d${before.hunterMarkDie} → 1d${after.hunterMarkDie}`},{title:'Incansable',description:`${state.tirelessRemaining??0}/${before.tirelessMaximum} → ${next.state.tirelessRemaining??0}/${after.tirelessMaximum}`},{title:'Velo de la naturaleza',description:`${state.naturesVeilRemaining??0}/${before.naturesVeilMaximum} → ${next.state.naturesVeilRemaining??0}/${after.naturesVeilMaximum}`}],
 preserved:['Origen, Pericias, idiomas, estilo, rasgos previos, equipo, compañeros y maestrías.','PG temporales, Agotamiento y daño sufrido dentro de los límites; gastos de los recursos compatibles.'],
 snapshot:makeRangerSnapshot(next.input,next.state)};
}
export function rangerEpicFate(input:GuidedRangerInput,state:RangerState,draw:(sides:number)=>number=rollDie){
 validateRangerState(input,state);if(input.epicBoon?.id!=='fate'||state.epicFateUsed)throw new RangeError('Destino no disponible');
 const dice=[draw(4),draw(4)];if(dice.some(d=>!Number.isInteger(d)||d<1||d>4))throw new RangeError('Dado inválido');return {state:{...state,epicFateUsed:true},dice,total:dice.reduce((a,b)=>a+b,0)};
}
export function resetRangerEpicFate(input:GuidedRangerInput,state:RangerState){validateRangerState(input,state);return input.epicBoon?.id==='fate'?{...state,epicFateUsed:false}:state;}
export function setRangerEpicFlag(input:GuidedRangerInput,state:RangerState,key:'epicProwessUsed'|'epicNightDark',active:boolean){
 validateRangerState(input,state);if(typeof active!=='boolean'||input.epicBoon?.id!==(key==='epicProwessUsed'?'combat_prowess':'night_spirit'))throw new RangeError('Beneficio épico no disponible');return {...state,[key]:active};
}
export function rangerSpellRecall(input:GuidedRangerInput,slot:number,draw:(sides:number)=>number=rollDie){
 if(input.epicBoon?.id!=='spell_recall'||!Number.isInteger(slot)||slot<1||slot>4)throw new RangeError('Recuperación de conjuros requiere un espacio de nivel 1–4');calculateRanger(input);
 const die=draw(4);if(!Number.isInteger(die)||die<1||die>4)throw new RangeError('Dado inválido');return {die,slotLevel:slot,keepsSlot:die===slot};
}
export function rangerIrresistibleDamage(sheet:CalculatedRanger,chosen:number){return sheet.epicBoon?.id==='irresistible_offense'&&chosen===20?sheet.abilityScores[sheet.epicBoon.ability]:0;}

export type RangerAttackContext=Readonly<{selectionId:string;ability:import('./abilities').Ability;damageType:string;cleave:boolean;lightExtra:boolean}>;
export function rangerAttackContextMatches(a:RangerAttackContext,b:RangerAttackContext){return a.selectionId===b.selectionId&&a.ability===b.ability&&a.damageType===b.damageType&&a.cleave===b.cleave&&a.lightExtra===b.lightExtra;}
