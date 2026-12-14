/** Paso 142. Dote de nivel 4 y progresión reversible, SRD 5.2.1 pp. 53, 55, 87–88. */
import {ABILITIES} from './abilities';
import {ALTERNATIVE_FEATS} from './feats';
import type {FighterAbilityImprovement} from './progression';
import {calculatePaladin,validatePaladinState,type GuidedPaladinInput,type PaladinState} from './paladin';
import {paladinAlwaysPreparedIds,paladinProgression} from './paladin-progression';
import {PALADIN_LEVEL_ONE_IDS} from './paladin-spells';
export function defaultLevelFourPrepared(input:GuidedPaladinInput):string[]{
 const locked=paladinAlwaysPreparedIds(4),ids=input.preparedIds.filter(id=>!locked.includes(id));
 for(const id of PALADIN_LEVEL_ONE_IDS)if(ids.length<paladinProgression(4).prepared&&!locked.includes(id)&&!ids.includes(id))ids.push(id);
 return ids;
}
export function advancePaladinToLevelFour(input:GuidedPaladinInput,state:PaladinState,choice:{improvement:FighterAbilityImprovement;preparedIds:readonly string[];hitDieRoll:number;blessedCantripIds?:readonly string[]}){
 if(input.level!==3)throw new RangeError('Solo se puede subir de nivel 3 a 4');
 validatePaladinState(input,state);
 const next:GuidedPaladinInput={...input,level:4,level4Improvement:choice.improvement,level3PreparedIds:[...input.preparedIds],preparedIds:[...choice.preparedIds],levelHitPointRolls:[...input.levelHitPointRolls!,choice.hitDieRoll],...(input.fightingStyle==='blessed_warrior'?{level3BlessedCantripIds:[...input.blessedCantripIds!],blessedCantripIds:[...(choice.blessedCantripIds??input.blessedCantripIds!)]}:choice.blessedCantripIds!==undefined?{blessedCantripIds:choice.blessedCantripIds}:{})};
 const before=calculatePaladin(input),after=calculatePaladin(next);
 const result:PaladinState={...state,hitPointsCurrent:state.hitPointsCurrent===0?0:Math.max(0,after.maximumHitPoints-(before.maximumHitPoints-state.hitPointsCurrent)),layOnHandsRemaining:state.layOnHandsRemaining+(after.layOnHandsMaximum-before.layOnHandsMaximum)};
 validatePaladinState(next,result);return {input:next,state:result};
}
export function lowerPaladinToLevelThree(input:GuidedPaladinInput,state:PaladinState){
 if(input.level!==4)throw new RangeError('Solo se puede bajar de nivel 4 a 3');
 validatePaladinState(input,state);
 const {level4Improvement,level3PreparedIds,level3BlessedCantripIds,...rest}=input;void level4Improvement;
 const next:GuidedPaladinInput={...rest,level:3,preparedIds:[...level3PreparedIds!],levelHitPointRolls:input.levelHitPointRolls!.slice(0,2),...(level3BlessedCantripIds?{blessedCantripIds:[...level3BlessedCantripIds]}:{})};
 const before=calculatePaladin(input),after=calculatePaladin(next);
 const result:PaladinState={...state,hitPointsCurrent:state.hitPointsCurrent===0?0:Math.max(0,after.maximumHitPoints-(before.maximumHitPoints-state.hitPointsCurrent)),layOnHandsRemaining:Math.max(0,state.layOnHandsRemaining-(before.layOnHandsMaximum-after.layOnHandsMaximum))};
 validatePaladinState(next,result);return {input:next,state:result};
}
export function previewPaladinLevelFourDown(input:GuidedPaladinInput,state:PaladinState){
 const next=lowerPaladinToLevelThree(input,state),before=calculatePaladin(input),after=calculatePaladin(next.input),choice=input.level4Improvement!;
 return {className:'Paladín' as const,fromLevel:4,toLevel:3,lost:[{title:choice.mode==='feat'?ALTERNATIVE_FEATS[choice.feat!]:'Mejora de característica',description:'Se retira la elección de nivel 4 y sus efectos.'},{title:'Preparados y trucos',description:'Se restauran las elecciones anteriores a la subida.'}],changes:[{title:'PG máximos',description:`${before.maximumHitPoints} → ${after.maximumHitPoints}`},{title:'PG actuales',description:`${state.hitPointsCurrent} → ${next.state.hitPointsCurrent}`},{title:'Imposición de manos',description:`${state.layOnHandsRemaining}/20 → ${next.state.layOnHandsRemaining}/15`},{title:'CA',description:`${before.armorClass} → ${after.armorClass}`},{title:'CD de conjuros',description:`${before.spellSaveDC} → ${after.spellSaveDC}`},...ABILITIES.filter(a=>before.abilityScores[a]!==after.abilityScores[a]).map(a=>({title:a,description:`${before.abilityScores[a]} → ${after.abilityScores[a]}`}))],preserved:['Origen, equipo, subclase, estilo de nivel 2, espacios gastados, Canalizar divinidad, Castigo divino gratuito, PG temporales, perfil y compañeros.']};
}
