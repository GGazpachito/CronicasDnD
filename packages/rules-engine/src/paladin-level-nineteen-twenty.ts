/** Paso 151. SRD 5.2.1 pp. 53, 55, 57, 88. */
import {calculatePaladin,validatePaladinState,type GuidedPaladinInput,type PaladinState} from './paladin';
import {paladinAvailableSpellIds} from './paladin-second-level-spells';
import {paladinAlwaysPreparedIds,paladinProgression} from './paladin-progression';
type Choice={preparedIds:readonly string[];hitDieRoll:number;blessedCantripIds?:readonly string[]};
export function defaultLevelNineteenTwentyPrepared(input:GuidedPaladinInput):string[]{
 const target=input.level+1,locked=paladinAlwaysPreparedIds(target),ids=input.preparedIds.filter(id=>!locked.includes(id));
 for(const id of paladinAvailableSpellIds(target))if(ids.length<paladinProgression(target).prepared&&!locked.includes(id)&&!ids.includes(id))ids.push(id);
 return ids;
}
import type {Level19Choice} from './level19-feats';
import {EPIC_BOONS} from './epic-boons';
import {ALTERNATIVE_FEATS} from './feats';
function transition(input:GuidedPaladinInput,state:PaladinState,next:GuidedPaladinInput){
 const before=calculatePaladin(input),after=calculatePaladin(next);
 const {holyNimbusUsed,holyNimbusActive,epicFateUsed,epicProwessUsed,epicNightDark,...rest}=state;
 const result:PaladinState={...rest,...(next.level===20?{holyNimbusUsed:holyNimbusUsed??false,holyNimbusActive:holyNimbusActive??false}:{}),...(next.epicBoon?.id==='fate'?{epicFateUsed:epicFateUsed??false}:{}),...(next.epicBoon?.id==='combat_prowess'?{epicProwessUsed:epicProwessUsed??false}:{}),...(next.epicBoon?.id==='night_spirit'?{epicNightDark:epicNightDark??false}:{}),spellSlotsLevelFiveRemaining:Math.max(0,state.spellSlotsLevelFiveRemaining!+after.slotLevelFiveMaximum-before.slotLevelFiveMaximum),hitPointsCurrent:state.hitPointsCurrent===0?0:Math.max(0,after.maximumHitPoints-(before.maximumHitPoints-state.hitPointsCurrent)),layOnHandsRemaining:Math.max(0,state.layOnHandsRemaining+after.layOnHandsMaximum-before.layOnHandsMaximum)};
 validatePaladinState(next,result);return {input:next,state:result};
}
export function advancePaladinToLevelNineteen(input:GuidedPaladinInput,state:PaladinState,choice:Choice&Level19Choice){
 if(input.level!==18)throw new RangeError('Solo se puede subir de nivel 18 a 19');validatePaladinState(input,state);
 return transition(input,state,{...input,level:19,...(choice.epicBoon!==undefined?{epicBoon:choice.epicBoon}:{}),...(choice.level19Feat!==undefined?{level19Feat:choice.level19Feat}:{}),level18PreparedIds:[...input.preparedIds],preparedIds:[...choice.preparedIds],levelHitPointRolls:[...input.levelHitPointRolls!,choice.hitDieRoll],...(input.fightingStyle==='blessed_warrior'?{level18BlessedCantripIds:[...input.blessedCantripIds!],blessedCantripIds:[...(choice.blessedCantripIds??input.blessedCantripIds!)]}:choice.blessedCantripIds!==undefined?{blessedCantripIds:choice.blessedCantripIds}:{})});
}
export function advancePaladinToLevelTwenty(input:GuidedPaladinInput,state:PaladinState,choice:Choice){
 if(input.level!==19)throw new RangeError('Solo se puede subir de nivel 19 a 20');validatePaladinState(input,state);
 return transition(input,state,{...input,level:20,level19PreparedIds:[...input.preparedIds],preparedIds:[...choice.preparedIds],levelHitPointRolls:[...input.levelHitPointRolls!,choice.hitDieRoll],...(input.fightingStyle==='blessed_warrior'?{level19BlessedCantripIds:[...input.blessedCantripIds!],blessedCantripIds:[...(choice.blessedCantripIds??input.blessedCantripIds!)]}:choice.blessedCantripIds!==undefined?{blessedCantripIds:choice.blessedCantripIds}:{})});
}
export function lowerPaladinToLevelEighteen(input:GuidedPaladinInput,state:PaladinState){
 if(input.level!==19)throw new RangeError('Solo se puede bajar de nivel 19 a 18');validatePaladinState(input,state);
 const {epicBoon,level19Feat,level18PreparedIds,level18BlessedCantripIds,...rest}=input;void epicBoon;void level19Feat;
 return transition(input,state,{...rest,level:18,preparedIds:[...level18PreparedIds!],levelHitPointRolls:input.levelHitPointRolls!.slice(0,17),...(level18BlessedCantripIds?{blessedCantripIds:[...level18BlessedCantripIds]}:{})});
}
export function lowerPaladinToLevelNineteen(input:GuidedPaladinInput,state:PaladinState){
 if(input.level!==20)throw new RangeError('Solo se puede bajar de nivel 20 a 19');validatePaladinState(input,state);
 const {level19PreparedIds,level19BlessedCantripIds,...rest}=input;
 return transition(input,state,{...rest,level:19,preparedIds:[...level19PreparedIds!],levelHitPointRolls:input.levelHitPointRolls!.slice(0,18),...(level19BlessedCantripIds?{blessedCantripIds:[...level19BlessedCantripIds]}:{})});
}
export function previewPaladinLevelNineteenTwentyDown(input:GuidedPaladinInput,state:PaladinState){
 const next=input.level===20?lowerPaladinToLevelNineteen(input,state):lowerPaladinToLevelEighteen(input,state),before=calculatePaladin(input,state),after=calculatePaladin(next.input,next.state);
 const choice=input.epicBoon?EPIC_BOONS[input.epicBoon.id]:input.level19Feat?.mode==='feat'?ALTERNATIVE_FEATS[input.level19Feat.feat!]:'Mejora de característica';
 return {className:'Paladín' as const,fromLevel:input.level,toLevel:next.input.level,lost:[input.level===20?{title:'Halo sagrado',description:'Se retira el efecto y su reserva de usos.'}:{title:choice,description:'Se retira la elección de nivel 19 y un espacio de nivel 5.'},{title:'Preparados y trucos',description:'Se restauran las elecciones anteriores a la subida.'}],changes:[{title:'PG máximos',description:`${before.maximumHitPoints} → ${after.maximumHitPoints}`},{title:'PG actuales',description:`${state.hitPointsCurrent} → ${next.state.hitPointsCurrent}`},{title:'Imposición de manos',description:`${state.layOnHandsRemaining}/${before.layOnHandsMaximum} → ${next.state.layOnHandsRemaining}/${after.layOnHandsMaximum}`},{title:'Espacios de nivel 5',description:`${state.spellSlotsLevelFiveRemaining}/${before.slotLevelFiveMaximum} → ${next.state.spellSlotsLevelFiveRemaining}/${after.slotLevelFiveMaximum}`},{title:'CD de conjuros',description:`${before.spellSaveDC} → ${after.spellSaveDC}`}],preserved:['Origen, equipo, subclase, dotes anteriores, compañeros, corcel, usos gratuitos, Canalizar divinidad, PG temporales y daño sufrido.']};
}
