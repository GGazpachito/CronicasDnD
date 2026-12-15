/** Paso 145 · niveles 7 y 8 del Paladín. SRD 5.2.1, pp. 53, 55–56. */
import {ABILITIES} from './abilities';
import {ALTERNATIVE_FEATS} from './feats';
import type {FighterAbilityImprovement} from './progression';
import {calculatePaladin,validatePaladinState,type GuidedPaladinInput,type PaladinState} from './paladin';
import {paladinAvailableSpellIds} from './paladin-second-level-spells';
import {paladinAlwaysPreparedIds,paladinProgression} from './paladin-progression';
type Choice={preparedIds:readonly string[];hitDieRoll:number;blessedCantripIds?:readonly string[]};
export function defaultLevelSevenEightPrepared(input:GuidedPaladinInput):string[]{
 const target=input.level+1,locked=paladinAlwaysPreparedIds(target),ids=input.preparedIds.filter(id=>!locked.includes(id));
 for(const id of paladinAvailableSpellIds(target))if(ids.length<paladinProgression(target).prepared&&!locked.includes(id)&&!ids.includes(id))ids.push(id);
 return ids;
}
function transition(input:GuidedPaladinInput,state:PaladinState,next:GuidedPaladinInput){
 const before=calculatePaladin(input),after=calculatePaladin(next);
 const result:PaladinState={...state,hitPointsCurrent:state.hitPointsCurrent===0?0:Math.max(0,after.maximumHitPoints-(before.maximumHitPoints-state.hitPointsCurrent)),layOnHandsRemaining:Math.max(0,state.layOnHandsRemaining+after.layOnHandsMaximum-before.layOnHandsMaximum),spellSlotsLevelTwoRemaining:Math.max(0,state.spellSlotsLevelTwoRemaining!+after.slotLevelTwoMaximum-before.slotLevelTwoMaximum)};
 validatePaladinState(next,result);return {input:next,state:result};
}
export function advancePaladinToLevelSeven(input:GuidedPaladinInput,state:PaladinState,choice:Choice){
 if(input.level!==6)throw new RangeError('Solo se puede subir de nivel 6 a 7');validatePaladinState(input,state);
 const next:GuidedPaladinInput={...input,level:7,level6PreparedIds:[...input.preparedIds],preparedIds:[...choice.preparedIds],levelHitPointRolls:[...input.levelHitPointRolls!,choice.hitDieRoll],...(input.fightingStyle==='blessed_warrior'?{level6BlessedCantripIds:[...input.blessedCantripIds!],blessedCantripIds:[...(choice.blessedCantripIds??input.blessedCantripIds!)]}:choice.blessedCantripIds!==undefined?{blessedCantripIds:choice.blessedCantripIds}:{})};
 return transition(input,state,next);
}
export function advancePaladinToLevelEight(input:GuidedPaladinInput,state:PaladinState,choice:Choice&{improvement:FighterAbilityImprovement}){
 if(input.level!==7)throw new RangeError('Solo se puede subir de nivel 7 a 8');validatePaladinState(input,state);
 const next:GuidedPaladinInput={...input,level:8,level8Improvement:choice.improvement,level7PreparedIds:[...input.preparedIds],preparedIds:[...choice.preparedIds],levelHitPointRolls:[...input.levelHitPointRolls!,choice.hitDieRoll],...(input.fightingStyle==='blessed_warrior'?{level7BlessedCantripIds:[...input.blessedCantripIds!],blessedCantripIds:[...(choice.blessedCantripIds??input.blessedCantripIds!)]}:choice.blessedCantripIds!==undefined?{blessedCantripIds:choice.blessedCantripIds}:{})};
 return transition(input,state,next);
}
export function lowerPaladinToLevelSix(input:GuidedPaladinInput,state:PaladinState){
 if(input.level!==7)throw new RangeError('Solo se puede bajar de nivel 7 a 6');validatePaladinState(input,state);
 const {level6PreparedIds,level6BlessedCantripIds,...rest}=input;
 return transition(input,state,{...rest,level:6,preparedIds:[...level6PreparedIds!],levelHitPointRolls:input.levelHitPointRolls!.slice(0,5),...(level6BlessedCantripIds?{blessedCantripIds:[...level6BlessedCantripIds]}:{})});
}
export function lowerPaladinToLevelSeven(input:GuidedPaladinInput,state:PaladinState){
 if(input.level!==8)throw new RangeError('Solo se puede bajar de nivel 8 a 7');validatePaladinState(input,state);
 const {level8Improvement,level7PreparedIds,level7BlessedCantripIds,...rest}=input;void level8Improvement;
 return transition(input,state,{...rest,level:7,preparedIds:[...level7PreparedIds!],levelHitPointRolls:input.levelHitPointRolls!.slice(0,6),...(level7BlessedCantripIds?{blessedCantripIds:[...level7BlessedCantripIds]}:{})});
}
export function previewPaladinLevelSevenEightDown(input:GuidedPaladinInput,state:PaladinState){
 const next=input.level===8?lowerPaladinToLevelSeven(input,state):lowerPaladinToLevelSix(input,state),before=calculatePaladin(input,state),after=calculatePaladin(next.input,next.state),choice=input.level8Improvement;
 return {className:'Paladín' as const,fromLevel:input.level,toLevel:next.input.level,lost:[input.level===8?{title:choice?.mode==='feat'?ALTERNATIVE_FEATS[choice.feat!]:'Mejora de característica',description:'Se retira exclusivamente la elección de nivel 8 y sus efectos.'}:{title:'Aura de devoción',description:'Se retira la inmunidad a Hechizado del aura; permanece Aura de protección.'},{title:'Preparados y trucos',description:'Se restauran las elecciones anteriores a la subida.'}],changes:[{title:'PG máximos',description:`${before.maximumHitPoints} → ${after.maximumHitPoints}`},{title:'PG actuales',description:`${state.hitPointsCurrent} → ${next.state.hitPointsCurrent}`},{title:'Imposición de manos',description:`${state.layOnHandsRemaining}/${before.layOnHandsMaximum} → ${next.state.layOnHandsRemaining}/${after.layOnHandsMaximum}`},{title:'Espacios de nivel 2',description:`${state.spellSlotsLevelTwoRemaining}/${before.slotLevelTwoMaximum} → ${next.state.spellSlotsLevelTwoRemaining}/${after.slotLevelTwoMaximum}`},{title:'Aura de protección',description:`+${before.auraProtection.bonus} → +${after.auraProtection.bonus}`},...ABILITIES.filter(a=>before.abilityScores[a]!==after.abilityScores[a]).map(a=>({title:a,description:`${before.abilityScores[a]} → ${after.abilityScores[a]}`}))],preserved:['Origen, equipo, subclase, dote de nivel 4, compañeros, corcel, usos gratuitos, Canalizar divinidad, incapacidad declarada, PG temporales y daño sufrido.']};
}
