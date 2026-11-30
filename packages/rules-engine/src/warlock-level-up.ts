/** Progresión explícita de Brujo 1→20 (D&D 2024).
 * Las elecciones se validan aquí, no únicamente en los controles React.
 */
import {calculateWarlockOne,makeWarlockCharacterSnapshot,WARLOCK_INVOCATIONS,WARLOCK_INVOCATION_PREREQUISITES,WARLOCK_LEVEL_ONE_INVOCATIONS,warlockDarkOnesOwnLuckMaximum,hasValidWarlockInvocationMultiplicity,preservedWarlockInvocations,resolveWarlockInvocationOptions,type WarlockInvocationOption,type GuidedWarlockInput,type WarlockOneState,type WarlockInvocationId,type WarlockLevelTwoHistory,type WarlockLevelThreeHistory,type WarlockLevelFourHistory,type WarlockLevelFiveHistory,type WarlockLevelSixHistory,type WarlockLevelSevenHistory,type WarlockLevelEightHistory,type WarlockLevelNineHistory,type WarlockLevelTenHistory,type WarlockLevelElevenHistory,type WarlockLevelTwelveHistory,type WarlockLevelThirteenHistory,type WarlockLevelFourteenHistory,type WarlockLevelFifteenHistory,type WarlockLevelSixteenHistory,type WarlockLevelSeventeenHistory,type WarlockLevelEighteenHistory,type WarlockLevelNineteenHistory} from './warlock';
import type {WarlockEpicBoonChoice} from './warlock-epic-boons';
import type {FighterAbilityImprovement} from './progression';
import {TOME_CANTRIP_OPTIONS,TOME_RITUAL_OPTIONS,WARLOCK_SIXTH_LEVEL_IDS,WARLOCK_SEVENTH_LEVEL_IDS,WARLOCK_EIGHTH_LEVEL_IDS,WARLOCK_NINTH_LEVEL_IDS} from './warlock-spells';
import type {LevelDownSummary} from './level-down';

export type WarlockLevelTwoChoices=Readonly<{
 invocations:readonly WarlockInvocationId[];invocationOptions?:readonly WarlockInvocationOption[];
 cantripIds:readonly string[];
 preparedIds:readonly string[];
 level2HitDieRoll:number;
 lessonsFeat?:'alert'|'savage_attacker';
 tomeCantripIds?:readonly string[];
 tomeRitualIds?:readonly string[];
}>;

export function advanceWarlockToLevelTwo(input:GuidedWarlockInput,state:WarlockOneState,choices:WarlockLevelTwoChoices):{
 input:GuidedWarlockInput;state:WarlockOneState;
}{
 if(input.level!==1)throw new RangeError('Solo se puede subir de nivel 1 a nivel 2');
 const previous=makeWarlockCharacterSnapshot(input,state);
 if(!choices.invocations.includes(input.invocations[0])&&choices.invocations.length!==3)throw new RangeError('Elige tres invocaciones');
 if(choices.cantripIds.filter(id=>input.cantripIds.includes(id)).length<1)
  throw new RangeError('Al subir nivel solo puedes sustituir un truco');
 if(choices.preparedIds.filter(id=>input.preparedIds.includes(id)).length<1)
  throw new RangeError('Al subir nivel solo puedes sustituir un conjuro preparado y añadir uno nuevo');
 const blade=choices.invocations.includes('pact_of_blade');
 const tome=choices.invocations.includes('pact_of_tome');
 const chooseTome=(options:readonly {id:string}[],selected:readonly string[]|undefined,existing:readonly string[]|undefined,count:number,forbidden:readonly string[])=>
  selected??existing??options.filter(option=>!forbidden.includes(option.id)).slice(0,count).map(option=>option.id);
 const nextInput:GuidedWarlockInput={
  ...input,level:2,invocations:choices.invocations,invocationOptions:resolveWarlockInvocationOptions(input,choices.invocations,choices.invocationOptions),cantripIds:choices.cantripIds,preparedIds:choices.preparedIds,
  level2HitDieRoll:choices.level2HitDieRoll,
  lessonsFeat:choices.invocations.includes('lessons_of_the_first_ones')?choices.lessonsFeat:undefined,
  pactWeaponId:blade?input.pactWeaponId:undefined,
  tomeCantripIds:tome?chooseTome(TOME_CANTRIP_OPTIONS,choices.tomeCantripIds,input.tomeCantripIds,3,choices.cantripIds):undefined,
  tomeRitualIds:tome?chooseTome(TOME_RITUAL_OPTIONS,choices.tomeRitualIds,input.tomeRitualIds,2,choices.preparedIds):undefined
 };
 const nextSheet=calculateWarlockOne(nextInput,state);
 const oldMaximum=calculateWarlockOne(input,state).maximumHitPoints;
 // Mantener el daño acumulado. La subida de nivel aumenta PG actuales si el personaje estaba sano.
 const damage=oldMaximum-previous.warlockState.hitPointsCurrent;
 const nextState:WarlockOneState={
  ...previous.warlockState,
  hitPointsCurrent:Math.max(0,Math.min(nextSheet.maximumHitPoints,nextSheet.maximumHitPoints-damage)),
  secondPactSlotSpent:false,magicalCunningUsed:false,
  mageArmorActive:choices.invocations.includes('armor_of_shadows')?state.mageArmorActive:false,
  tomePresent:tome&&input.invocations.includes('pact_of_tome')?state.tomePresent:false,
  familiarForm:choices.invocations.includes('pact_of_chain')?state.familiarForm:null,
  familiarName:choices.invocations.includes('pact_of_chain')?state.familiarName:''
 };
 return {input:nextInput,state:makeWarlockCharacterSnapshot(nextInput,nextState).warlockState};
}

export type WarlockLevelThreeChoices=Readonly<{
 subclassId:'fiend';invocations:readonly WarlockInvocationId[];invocationOptions?:readonly WarlockInvocationOption[];
 cantripIds:readonly string[];preparedIds:readonly string[];
 level3HitDieRoll:number;lessonsFeat?:'alert'|'savage_attacker';
 tomeCantripIds?:readonly string[];tomeRitualIds?:readonly string[];
}>;

/** Al nivel 3: Patrón Infernal y sus 4 conjuros gratuitos, sin consumir las 4 elecciones ordinarias. */
export function advanceWarlockToLevelThree(input:GuidedWarlockInput,state:WarlockOneState,choices:WarlockLevelThreeChoices):{
 input:GuidedWarlockInput;state:WarlockOneState;
}{
 if(input.level!==2)throw new RangeError('Solo se puede subir de nivel 2 a nivel 3');
 const previous=makeWarlockCharacterSnapshot(input,state);
 if(!Array.isArray(choices.invocations)||choices.invocations.length!==3||preservedWarlockInvocations(input.invocations,choices.invocations)<2)
  throw new RangeError('Se mantienen tres invocaciones; solo puedes sustituir una');
 if(!Array.isArray(choices.cantripIds)||choices.cantripIds.length!==2||choices.cantripIds.filter(id=>input.cantripIds.includes(id)).length<1)
  throw new RangeError('Conserva al menos uno de los dos trucos originales');
 if(!Array.isArray(choices.preparedIds)||choices.preparedIds.length!==4||choices.preparedIds.filter(id=>input.preparedIds.includes(id)).length<2)
  throw new RangeError('Conserva al menos dos de los tres conjuros preparados y añade uno');
 if(choices.subclassId!=='fiend')throw new RangeError('Patrón Infernal no seleccionado');
 const history:WarlockLevelTwoHistory={
  invocations:[...input.invocations],invocationOptions:input.invocationOptions,cantripIds:[...input.cantripIds],preparedIds:[...input.preparedIds],
  lessonsFeat:input.lessonsFeat,pactWeaponId:input.pactWeaponId,
  tomeCantripIds:input.tomeCantripIds,tomeRitualIds:input.tomeRitualIds,
  mageArmorActive:previous.warlockState.mageArmorActive,tomePresent:previous.warlockState.tomePresent,
  familiarForm:previous.warlockState.familiarForm,familiarName:previous.warlockState.familiarName,
 };
 const tome=choices.invocations.includes('pact_of_tome');
 const blade=choices.invocations.includes('pact_of_blade');
 const chooseTome=(options:readonly {id:string}[],selected:readonly string[]|undefined,existing:readonly string[]|undefined,count:number,forbidden:readonly string[])=>
  selected??existing??options.filter(option=>!forbidden.includes(option.id)).slice(0,count).map(option=>option.id);
 const nextInput:GuidedWarlockInput={
  ...input,level:3,subclassId:choices.subclassId,level3HitDieRoll:choices.level3HitDieRoll,level3History:history,
  invocations:choices.invocations,invocationOptions:resolveWarlockInvocationOptions(input,choices.invocations,choices.invocationOptions),cantripIds:choices.cantripIds,preparedIds:choices.preparedIds,
  lessonsFeat:choices.invocations.includes('lessons_of_the_first_ones')?choices.lessonsFeat:undefined,
  pactWeaponId:blade?input.pactWeaponId:undefined,
  tomeCantripIds:tome?chooseTome(TOME_CANTRIP_OPTIONS,choices.tomeCantripIds,input.tomeCantripIds,3,choices.cantripIds):undefined,
  tomeRitualIds:tome?chooseTome(TOME_RITUAL_OPTIONS,choices.tomeRitualIds,input.tomeRitualIds,2,choices.preparedIds):undefined,
 };
 const nextSheet=calculateWarlockOne(nextInput,state);
 const before=calculateWarlockOne(input,state);
 const damage=before.maximumHitPoints-previous.warlockState.hitPointsCurrent;
 const nextState:WarlockOneState={...previous.warlockState,
  hitPointsCurrent:Math.max(0,Math.min(nextSheet.maximumHitPoints,nextSheet.maximumHitPoints-damage)),
  mageArmorActive:choices.invocations.includes('armor_of_shadows')?state.mageArmorActive:false,
  tomePresent:tome&&input.invocations.includes('pact_of_tome')?state.tomePresent:false,
  familiarForm:choices.invocations.includes('pact_of_chain')?state.familiarForm:null,
  familiarName:choices.invocations.includes('pact_of_chain')?state.familiarName:'',
 };
 return {input:nextInput,state:makeWarlockCharacterSnapshot(nextInput,nextState).warlockState};
}

export type WarlockLevelFourChoices=Readonly<{
 invocations:readonly WarlockInvocationId[];invocationOptions?:readonly WarlockInvocationOption[];cantripIds:readonly string[];preparedIds:readonly string[];
 level4HitDieRoll:number;level4Improvement:FighterAbilityImprovement;
 lessonsFeat?:'alert'|'savage_attacker';tomeCantripIds?:readonly string[];tomeRitualIds?:readonly string[];
}>;

/** Nivel 4: dote Mejora de característica, 3 trucos, 5 preparados y ranuras intactas de nivel 2. */
export function advanceWarlockToLevelFour(input:GuidedWarlockInput,state:WarlockOneState,choices:WarlockLevelFourChoices):{
 input:GuidedWarlockInput;state:WarlockOneState;
}{
 if(input.level!==3)throw new RangeError('Solo se puede subir de nivel 3 a nivel 4');
 const previous=makeWarlockCharacterSnapshot(input,state);
 if(!Array.isArray(choices.invocations)||choices.invocations.length!==3||preservedWarlockInvocations(input.invocations,choices.invocations)<2)
  throw new RangeError('Conserva al menos dos invocaciones; solo puedes sustituir una');
 if(!Array.isArray(choices.cantripIds)||choices.cantripIds.length!==3||choices.cantripIds.filter(id=>input.cantripIds.includes(id)).length<1)
  throw new RangeError('Conserva al menos uno de los dos trucos y añade el tercero');
 if(!Array.isArray(choices.preparedIds)||choices.preparedIds.length!==5||choices.preparedIds.filter(id=>input.preparedIds.includes(id)).length<3)
  throw new RangeError('Conserva al menos tres conjuros preparados y añade el quinto');
 const history:WarlockLevelThreeHistory={
  invocations:[...input.invocations],invocationOptions:input.invocationOptions,cantripIds:[...input.cantripIds],preparedIds:[...input.preparedIds],
  lessonsFeat:input.lessonsFeat,pactWeaponId:input.pactWeaponId,
  tomeCantripIds:input.tomeCantripIds,tomeRitualIds:input.tomeRitualIds,
  mageArmorActive:previous.warlockState.mageArmorActive,tomePresent:previous.warlockState.tomePresent,
  familiarForm:previous.warlockState.familiarForm,familiarName:previous.warlockState.familiarName,
 };
 const tome=choices.invocations.includes('pact_of_tome'),blade=choices.invocations.includes('pact_of_blade');
 const chooseTome=(options:readonly {id:string}[],selected:readonly string[]|undefined,existing:readonly string[]|undefined,count:number,forbidden:readonly string[])=>
  selected??existing??options.filter(option=>!forbidden.includes(option.id)).slice(0,count).map(option=>option.id);
 const nextInput:GuidedWarlockInput={...input,level:4,level4HitDieRoll:choices.level4HitDieRoll,
  level4Improvement:choices.level4Improvement,level4History:history,
  invocations:choices.invocations,invocationOptions:resolveWarlockInvocationOptions(input,choices.invocations,choices.invocationOptions),cantripIds:choices.cantripIds,preparedIds:choices.preparedIds,
  lessonsFeat:choices.invocations.includes('lessons_of_the_first_ones')?choices.lessonsFeat:undefined,
  pactWeaponId:blade?input.pactWeaponId:undefined,
  tomeCantripIds:tome?chooseTome(TOME_CANTRIP_OPTIONS,choices.tomeCantripIds,input.tomeCantripIds,3,choices.cantripIds):undefined,
  tomeRitualIds:tome?chooseTome(TOME_RITUAL_OPTIONS,choices.tomeRitualIds,input.tomeRitualIds,2,choices.preparedIds):undefined,
 };
 const nextSheet=calculateWarlockOne(nextInput,state),before=calculateWarlockOne(input,state);
 const damage=before.maximumHitPoints-previous.warlockState.hitPointsCurrent;
 const nextState:WarlockOneState={...previous.warlockState,
  hitPointsCurrent:Math.max(0,Math.min(nextSheet.maximumHitPoints,nextSheet.maximumHitPoints-damage)),
  mageArmorActive:choices.invocations.includes('armor_of_shadows')?state.mageArmorActive:false,
  tomePresent:tome&&input.invocations.includes('pact_of_tome')?state.tomePresent:false,
  familiarForm:choices.invocations.includes('pact_of_chain')?state.familiarForm:null,
  familiarName:choices.invocations.includes('pact_of_chain')?state.familiarName:'',
 };
 return {input:nextInput,state:makeWarlockCharacterSnapshot(nextInput,nextState).warlockState};
}

export type WarlockLevelFiveChoices=Readonly<{
 invocations:readonly WarlockInvocationId[];invocationOptions?:readonly WarlockInvocationOption[];cantripIds:readonly string[];preparedIds:readonly string[];
 level5HitDieRoll:number;lessonsFeat?:'alert'|'savage_attacker';tomeCantripIds?:readonly string[];tomeRitualIds?:readonly string[];
}>;

/** Nivel 5: +3 competencia, dos invocaciones nuevas, 6 preparados y dos ranuras de nivel 3. */
export function advanceWarlockToLevelFive(input:GuidedWarlockInput,state:WarlockOneState,choices:WarlockLevelFiveChoices):{
 input:GuidedWarlockInput;state:WarlockOneState;
}{
 if(input.level!==4)throw new RangeError('Solo se puede subir de nivel 4 a nivel 5');
 const previous=makeWarlockCharacterSnapshot(input,state);
 if(!Array.isArray(choices.invocations)||choices.invocations.length!==5||!hasValidWarlockInvocationMultiplicity(choices.invocations)||preservedWarlockInvocations(input.invocations,choices.invocations)<2)
  throw new RangeError('Debes elegir cinco invocaciones diferentes y conservar al menos dos de las tres anteriores');
 const selectedInvocations:readonly WarlockInvocationId[]=choices.invocations;
 if(selectedInvocations.some(id=>{
  const requiredPact=WARLOCK_INVOCATION_PREREQUISITES[id];
  return requiredPact!==undefined&&!selectedInvocations.includes(requiredPact);
 }))
  throw new RangeError('Hoja sedienta y Castigo sobrenatural requieren Pacto de la Hoja; Investidura requiere Pacto de la Cadena');
 if(!Array.isArray(choices.cantripIds)||choices.cantripIds.length!==3||choices.cantripIds.filter(id=>input.cantripIds.includes(id)).length<2)
  throw new RangeError('Mantén tres trucos, pudiendo sustituir solamente uno');
 if(!Array.isArray(choices.preparedIds)||choices.preparedIds.length!==6||choices.preparedIds.filter(id=>input.preparedIds.includes(id)).length<4)
  throw new RangeError('Elige seis preparados ordinarios y conserva al menos cuatro de los cinco anteriores');
 const history:WarlockLevelFourHistory={
  invocations:[...input.invocations],invocationOptions:input.invocationOptions,cantripIds:[...input.cantripIds],preparedIds:[...input.preparedIds],
  lessonsFeat:input.lessonsFeat,pactWeaponId:input.pactWeaponId,tomeCantripIds:input.tomeCantripIds,tomeRitualIds:input.tomeRitualIds,
  mageArmorActive:previous.warlockState.mageArmorActive,tomePresent:previous.warlockState.tomePresent,
  familiarForm:previous.warlockState.familiarForm,familiarName:previous.warlockState.familiarName,
 };
 const blade=choices.invocations.includes('pact_of_blade'),tome=choices.invocations.includes('pact_of_tome');
 const chooseTome=(options:readonly {id:string}[],selected:readonly string[]|undefined,existing:readonly string[]|undefined,count:number,forbidden:readonly string[])=>
  selected??existing??options.filter(option=>!forbidden.includes(option.id)).slice(0,count).map(option=>option.id);
 const nextInput:GuidedWarlockInput={...input,level:5,level5HitDieRoll:choices.level5HitDieRoll,level5History:history,
  invocations:choices.invocations,invocationOptions:resolveWarlockInvocationOptions(input,choices.invocations,choices.invocationOptions),cantripIds:choices.cantripIds,preparedIds:choices.preparedIds,
  lessonsFeat:choices.invocations.includes('lessons_of_the_first_ones')?choices.lessonsFeat:undefined,
  pactWeaponId:blade?input.pactWeaponId:undefined,
  tomeCantripIds:tome?chooseTome(TOME_CANTRIP_OPTIONS,choices.tomeCantripIds,input.tomeCantripIds,3,choices.cantripIds):undefined,
  tomeRitualIds:tome?chooseTome(TOME_RITUAL_OPTIONS,choices.tomeRitualIds,input.tomeRitualIds,2,choices.preparedIds):undefined,
 };
 const nextSheet=calculateWarlockOne(nextInput,state),before=calculateWarlockOne(input,state);
 const damage=before.maximumHitPoints-previous.warlockState.hitPointsCurrent;
 const nextState:WarlockOneState={...previous.warlockState,
  hitPointsCurrent:Math.max(0,Math.min(nextSheet.maximumHitPoints,nextSheet.maximumHitPoints-damage)),
  mageArmorActive:choices.invocations.includes('armor_of_shadows')?state.mageArmorActive:false,
  tomePresent:tome&&input.invocations.includes('pact_of_tome')?state.tomePresent:false,
  familiarForm:choices.invocations.includes('pact_of_chain')?state.familiarForm:null,
  familiarName:choices.invocations.includes('pact_of_chain')?state.familiarName:'',
  familiarInvestmentMovement:choices.invocations.includes('investment_of_the_chain_master')?'fly':undefined,
  giftOfDepthsUsed:choices.invocations.includes('gift_of_the_depths')?false:undefined,
 };
 return {input:nextInput,state:makeWarlockCharacterSnapshot(nextInput,nextState).warlockState};
}

export type WarlockLevelSixChoices=Readonly<{
 invocations:readonly WarlockInvocationId[];invocationOptions?:readonly WarlockInvocationOption[];cantripIds:readonly string[];preparedIds:readonly string[];
 level6HitDieRoll:number;lessonsFeat?:'alert'|'savage_attacker';tomeCantripIds?:readonly string[];tomeRitualIds?:readonly string[];
}>;

/** Nivel 6: Suerte del Oscuro, séptimo preparado, mismas invocaciones y ranuras de nivel 3. */
export function advanceWarlockToLevelSix(input:GuidedWarlockInput,state:WarlockOneState,choices:WarlockLevelSixChoices):{
 input:GuidedWarlockInput;state:WarlockOneState;
}{
 if(input.level!==5||input.subclassId!=='fiend')throw new RangeError('Solo se puede subir de Brujo Infernal nivel 5 a nivel 6');
 const previous=makeWarlockCharacterSnapshot(input,state);
 const selectedInvocations:readonly WarlockInvocationId[]=choices.invocations;
 if(!Array.isArray(choices.invocations)||selectedInvocations.length!==5||!hasValidWarlockInvocationMultiplicity(selectedInvocations)||preservedWarlockInvocations(input.invocations,choices.invocations)<4)
  throw new RangeError('Conserva al menos cuatro de las cinco invocaciones; solo puedes sustituir una');
 if(selectedInvocations.some(id=>{const prerequisite=WARLOCK_INVOCATION_PREREQUISITES[id];return prerequisite!==undefined&&!selectedInvocations.includes(prerequisite);}))
  throw new RangeError('Las invocaciones dependientes requieren mantener el Pacto de la Hoja o de la Cadena');
 if(!Array.isArray(choices.cantripIds)||choices.cantripIds.length!==3||new Set(choices.cantripIds).size!==3||choices.cantripIds.filter(id=>input.cantripIds.includes(id)).length<2)
  throw new RangeError('Conserva al menos dos de tus tres trucos');
 if(!Array.isArray(choices.preparedIds)||choices.preparedIds.length!==7||new Set(choices.preparedIds).size!==7||choices.preparedIds.filter(id=>input.preparedIds.includes(id)).length<5)
  throw new RangeError('Elige siete preparados ordinarios y conserva al menos cinco de los seis anteriores');
 const history:WarlockLevelFiveHistory={
  invocations:[...input.invocations],invocationOptions:input.invocationOptions,cantripIds:[...input.cantripIds],preparedIds:[...input.preparedIds],
  lessonsFeat:input.lessonsFeat,pactWeaponId:input.pactWeaponId,tomeCantripIds:input.tomeCantripIds,tomeRitualIds:input.tomeRitualIds,
  mageArmorActive:previous.warlockState.mageArmorActive,tomePresent:previous.warlockState.tomePresent,
  familiarForm:previous.warlockState.familiarForm,familiarName:previous.warlockState.familiarName,
  familiarInvestmentMovement:previous.warlockState.familiarInvestmentMovement,giftOfDepthsUsed:previous.warlockState.giftOfDepthsUsed,
 };
 const blade=selectedInvocations.includes('pact_of_blade'),tome=selectedInvocations.includes('pact_of_tome');
 const chooseTome=(options:readonly {id:string}[],selected:readonly string[]|undefined,existing:readonly string[]|undefined,count:number,forbidden:readonly string[])=>
  selected??existing??options.filter(option=>!forbidden.includes(option.id)).slice(0,count).map(option=>option.id);
 const nextInput:GuidedWarlockInput={...input,level:6,level6HitDieRoll:choices.level6HitDieRoll,level6History:history,
  invocations:selectedInvocations,invocationOptions:resolveWarlockInvocationOptions(input,choices.invocations,choices.invocationOptions),cantripIds:choices.cantripIds,preparedIds:choices.preparedIds,
  lessonsFeat:selectedInvocations.includes('lessons_of_the_first_ones')?choices.lessonsFeat:undefined,
  pactWeaponId:blade?input.pactWeaponId:undefined,
  tomeCantripIds:tome?chooseTome(TOME_CANTRIP_OPTIONS,choices.tomeCantripIds,input.tomeCantripIds,3,choices.cantripIds):undefined,
  tomeRitualIds:tome?chooseTome(TOME_RITUAL_OPTIONS,choices.tomeRitualIds,input.tomeRitualIds,2,choices.preparedIds):undefined,
 };
 const nextSheet=calculateWarlockOne(nextInput,state),before=calculateWarlockOne(input,state);
 const damage=before.maximumHitPoints-previous.warlockState.hitPointsCurrent;
 const nextState:WarlockOneState={...previous.warlockState,
  hitPointsCurrent:Math.max(0,Math.min(nextSheet.maximumHitPoints,nextSheet.maximumHitPoints-damage)),
  mageArmorActive:selectedInvocations.includes('armor_of_shadows')?state.mageArmorActive:false,
  tomePresent:tome&&input.invocations.includes('pact_of_tome')?state.tomePresent:false,
  familiarForm:selectedInvocations.includes('pact_of_chain')?state.familiarForm:null,
  familiarName:selectedInvocations.includes('pact_of_chain')?state.familiarName:'',
  familiarInvestmentMovement:selectedInvocations.includes('investment_of_the_chain_master')?state.familiarInvestmentMovement??'fly':undefined,
  giftOfDepthsUsed:selectedInvocations.includes('gift_of_the_depths')?state.giftOfDepthsUsed??false:undefined,
  darkOnesOwnLuckUsed:0,
 };
 return {input:nextInput,state:makeWarlockCharacterSnapshot(nextInput,nextState).warlockState};
}

export type WarlockLevelSevenChoices=Readonly<{
 invocations:readonly WarlockInvocationId[];invocationOptions?:readonly WarlockInvocationOption[];cantripIds:readonly string[];preparedIds:readonly string[];
 level7HitDieRoll:number;lessonsFeat?:'alert'|'savage_attacker';tomeCantripIds?:readonly string[];tomeRitualIds?:readonly string[];
}>;

/** Nivel 7: sexta invocación, ocho preparados, ranuras de nivel 4 y dos conjuros extra del patrón. */
export function advanceWarlockToLevelSeven(input:GuidedWarlockInput,state:WarlockOneState,choices:WarlockLevelSevenChoices):{
 input:GuidedWarlockInput;state:WarlockOneState;
}{
 if(input.level!==6||input.subclassId!=='fiend')throw new RangeError('Solo se puede subir de Brujo Infernal nivel 6 a nivel 7');
 const previous=makeWarlockCharacterSnapshot(input,state);
 const selectedInvocations:readonly WarlockInvocationId[]=choices.invocations;
 if(!Array.isArray(choices.invocations)||selectedInvocations.length!==6||!hasValidWarlockInvocationMultiplicity(selectedInvocations)||preservedWarlockInvocations(input.invocations,choices.invocations)<4)
  throw new RangeError('Elige seis invocaciones diferentes: conserva al menos cuatro anteriores y añade la sexta');
 if(selectedInvocations.some(id=>{const prerequisite=WARLOCK_INVOCATION_PREREQUISITES[id];return prerequisite!==undefined&&!selectedInvocations.includes(prerequisite);}))
  throw new RangeError('Mantén el Pacto de la Hoja o Cadena que requieran tus invocaciones');
 if(!Array.isArray(choices.cantripIds)||choices.cantripIds.length!==3||new Set(choices.cantripIds).size!==3||choices.cantripIds.filter(id=>input.cantripIds.includes(id)).length<2)
  throw new RangeError('Conserva al menos dos de tus tres trucos anteriores');
 if(!Array.isArray(choices.preparedIds)||choices.preparedIds.length!==8||new Set(choices.preparedIds).size!==8||choices.preparedIds.filter(id=>input.preparedIds.includes(id)).length<6)
  throw new RangeError('Elige ocho conjuros ordinarios y conserva al menos seis de los siete anteriores');
 const history:WarlockLevelSixHistory={
  invocations:[...input.invocations],invocationOptions:input.invocationOptions,cantripIds:[...input.cantripIds],preparedIds:[...input.preparedIds],
  lessonsFeat:input.lessonsFeat,pactWeaponId:input.pactWeaponId,tomeCantripIds:input.tomeCantripIds,tomeRitualIds:input.tomeRitualIds,
  mageArmorActive:previous.warlockState.mageArmorActive,tomePresent:previous.warlockState.tomePresent,
  familiarForm:previous.warlockState.familiarForm,familiarName:previous.warlockState.familiarName,
  familiarInvestmentMovement:previous.warlockState.familiarInvestmentMovement,giftOfDepthsUsed:previous.warlockState.giftOfDepthsUsed,
  darkOnesOwnLuckUsed:previous.warlockState.darkOnesOwnLuckUsed,
 };
 const blade=selectedInvocations.includes('pact_of_blade'),tome=selectedInvocations.includes('pact_of_tome');
 const chooseTome=(options:readonly {id:string}[],selected:readonly string[]|undefined,existing:readonly string[]|undefined,count:number,forbidden:readonly string[])=>
  selected??existing??options.filter(option=>!forbidden.includes(option.id)).slice(0,count).map(option=>option.id);
 const nextInput:GuidedWarlockInput={...input,level:7,level7HitDieRoll:choices.level7HitDieRoll,level7History:history,
  invocations:selectedInvocations,invocationOptions:resolveWarlockInvocationOptions(input,choices.invocations,choices.invocationOptions),cantripIds:choices.cantripIds,preparedIds:choices.preparedIds,
  lessonsFeat:selectedInvocations.includes('lessons_of_the_first_ones')?choices.lessonsFeat:undefined,
  pactWeaponId:blade?input.pactWeaponId:undefined,
  tomeCantripIds:tome?chooseTome(TOME_CANTRIP_OPTIONS,choices.tomeCantripIds,input.tomeCantripIds,3,choices.cantripIds):undefined,
  tomeRitualIds:tome?chooseTome(TOME_RITUAL_OPTIONS,choices.tomeRitualIds,input.tomeRitualIds,2,choices.preparedIds):undefined,
 };
 const nextSheet=calculateWarlockOne(nextInput,state),before=calculateWarlockOne(input,state);
 const damage=before.maximumHitPoints-previous.warlockState.hitPointsCurrent;
 const nextState:WarlockOneState={...previous.warlockState,
  hitPointsCurrent:Math.max(0,Math.min(nextSheet.maximumHitPoints,nextSheet.maximumHitPoints-damage)),
  mageArmorActive:selectedInvocations.includes('armor_of_shadows')?state.mageArmorActive:false,
  tomePresent:tome&&input.invocations.includes('pact_of_tome')?state.tomePresent:false,
  familiarForm:selectedInvocations.includes('pact_of_chain')?state.familiarForm:null,
  familiarName:selectedInvocations.includes('pact_of_chain')?state.familiarName:'',
  familiarInvestmentMovement:selectedInvocations.includes('investment_of_the_chain_master')?state.familiarInvestmentMovement??'fly':undefined,
  giftOfDepthsUsed:selectedInvocations.includes('gift_of_the_depths')?state.giftOfDepthsUsed??false:undefined,
 };
 return {input:nextInput,state:makeWarlockCharacterSnapshot(nextInput,nextState).warlockState};
}

export type WarlockLevelEightChoices=Readonly<{
 invocations:readonly WarlockInvocationId[];invocationOptions?:readonly WarlockInvocationOption[];cantripIds:readonly string[];preparedIds:readonly string[];
 level8HitDieRoll:number;level8Improvement:FighterAbilityImprovement;
 lessonsFeat?:'alert'|'savage_attacker';tomeCantripIds?:readonly string[];tomeRitualIds?:readonly string[];
}>;

/** 7→8: +1 preparación ordinaria, Mejora de característica, 1d8 PG y mismos recursos de Pacto. */
export function advanceWarlockToLevelEight(input:GuidedWarlockInput,state:WarlockOneState,choices:WarlockLevelEightChoices):{
 input:GuidedWarlockInput;state:WarlockOneState;
}{
 if(input.level!==7||input.subclassId!=='fiend')throw new RangeError('Solo se puede subir de Brujo Infernal nivel 7 a nivel 8');
 const previous=makeWarlockCharacterSnapshot(input,state);
 if(!Array.isArray(choices.invocations)||choices.invocations.length!==6||!hasValidWarlockInvocationMultiplicity(choices.invocations)||preservedWarlockInvocations(input.invocations,choices.invocations)<5)
  throw new RangeError('Conserva al menos cinco de las seis invocaciones; solo puedes sustituir una');
 const selectedInvocations:readonly WarlockInvocationId[]=choices.invocations;
 if(selectedInvocations.some((id:WarlockInvocationId)=>{const prerequisite=WARLOCK_INVOCATION_PREREQUISITES[id];return prerequisite!==undefined&&!selectedInvocations.includes(prerequisite);}))
  throw new RangeError('Las invocaciones requieren mantener su Pacto de la Hoja o Cadena');
 if(!Array.isArray(choices.cantripIds)||choices.cantripIds.length!==3||new Set(choices.cantripIds).size!==3||choices.cantripIds.filter(id=>input.cantripIds.includes(id)).length<2)
  throw new RangeError('Conserva al menos dos de tus tres trucos; solo puedes sustituir uno');
 if(!Array.isArray(choices.preparedIds)||choices.preparedIds.length!==9||new Set(choices.preparedIds).size!==9||choices.preparedIds.filter(id=>input.preparedIds.includes(id)).length<7)
  throw new RangeError('Prepara nueve conjuros ordinarios y conserva al menos siete de los ocho anteriores');
 const history:WarlockLevelSevenHistory={
  invocations:[...input.invocations],invocationOptions:input.invocationOptions,cantripIds:[...input.cantripIds],preparedIds:[...input.preparedIds],
  lessonsFeat:input.lessonsFeat,pactWeaponId:input.pactWeaponId,tomeCantripIds:input.tomeCantripIds,tomeRitualIds:input.tomeRitualIds,
  mageArmorActive:previous.warlockState.mageArmorActive,tomePresent:previous.warlockState.tomePresent,
  familiarForm:previous.warlockState.familiarForm,familiarName:previous.warlockState.familiarName,
  familiarInvestmentMovement:previous.warlockState.familiarInvestmentMovement,giftOfDepthsUsed:previous.warlockState.giftOfDepthsUsed,
  darkOnesOwnLuckUsed:previous.warlockState.darkOnesOwnLuckUsed,
 };
 const blade=selectedInvocations.includes('pact_of_blade'),tome=selectedInvocations.includes('pact_of_tome');
 const chooseTome=(options:readonly {id:string}[],selected:readonly string[]|undefined,existing:readonly string[]|undefined,count:number,forbidden:readonly string[])=>
  selected??existing??options.filter(option=>!forbidden.includes(option.id)).slice(0,count).map(option=>option.id);
 const nextInput:GuidedWarlockInput={...input,level:8,level8HitDieRoll:choices.level8HitDieRoll,level8Improvement:choices.level8Improvement,level8History:history,
  invocations:selectedInvocations,invocationOptions:resolveWarlockInvocationOptions(input,choices.invocations,choices.invocationOptions),cantripIds:choices.cantripIds,preparedIds:choices.preparedIds,
  lessonsFeat:selectedInvocations.includes('lessons_of_the_first_ones')?choices.lessonsFeat:undefined,
  pactWeaponId:blade?input.pactWeaponId:undefined,
  tomeCantripIds:tome?chooseTome(TOME_CANTRIP_OPTIONS,choices.tomeCantripIds,input.tomeCantripIds,3,choices.cantripIds):undefined,
  tomeRitualIds:tome?chooseTome(TOME_RITUAL_OPTIONS,choices.tomeRitualIds,input.tomeRitualIds,2,choices.preparedIds):undefined,
 };
 const nextSheet=calculateWarlockOne(nextInput,state),before=calculateWarlockOne(input,state);
 const damage=before.maximumHitPoints-previous.warlockState.hitPointsCurrent;
 const nextState:WarlockOneState={...previous.warlockState,
  hitPointsCurrent:Math.max(0,Math.min(nextSheet.maximumHitPoints,nextSheet.maximumHitPoints-damage)),
  mageArmorActive:selectedInvocations.includes('armor_of_shadows')?state.mageArmorActive:false,
  tomePresent:tome&&input.invocations.includes('pact_of_tome')?state.tomePresent:false,
  familiarForm:selectedInvocations.includes('pact_of_chain')?state.familiarForm:null,
  familiarName:selectedInvocations.includes('pact_of_chain')?state.familiarName:'',
  familiarInvestmentMovement:selectedInvocations.includes('investment_of_the_chain_master')?state.familiarInvestmentMovement??'fly':undefined,
  giftOfDepthsUsed:selectedInvocations.includes('gift_of_the_depths')?state.giftOfDepthsUsed??false:undefined,
 };
 return {input:nextInput,state:makeWarlockCharacterSnapshot(nextInput,nextState).warlockState};
}

export type WarlockLevelNineChoices=Readonly<{
 invocations:readonly WarlockInvocationId[];invocationOptions?:readonly WarlockInvocationOption[];cantripIds:readonly string[];preparedIds:readonly string[];
 level9HitDieRoll:number;lessonsFeat?:'alert'|'savage_attacker';
 tomeCantripIds?:readonly string[];tomeRitualIds?:readonly string[];
}>;

/** 8→9: séptima invocación, +1 preparado, magia nivel 5, Geas y Plaga de insectos, Contactar con el patrón y competencia +4. */
export function advanceWarlockToLevelNine(input:GuidedWarlockInput,state:WarlockOneState,choices:WarlockLevelNineChoices):{
 input:GuidedWarlockInput;state:WarlockOneState;
}{
 if(input.level!==8||input.subclassId!=='fiend')throw new RangeError('Solo se puede subir de Brujo Infernal nivel 8 a nivel 9');
 const previous=makeWarlockCharacterSnapshot(input,state);
 if(!Array.isArray(choices.invocations)||choices.invocations.length!==7||!hasValidWarlockInvocationMultiplicity(choices.invocations)||preservedWarlockInvocations(input.invocations,choices.invocations)<5)
  throw new RangeError('Elige siete invocaciones distintas; conserva al menos cinco de las seis anteriores');
 const selectedInvocations:readonly WarlockInvocationId[]=choices.invocations;
 if(selectedInvocations.some((id:WarlockInvocationId)=>{const prerequisite=WARLOCK_INVOCATION_PREREQUISITES[id];return prerequisite!==undefined&&!selectedInvocations.includes(prerequisite);}))
  throw new RangeError('Las invocaciones elegidas deben conservar el Pacto requerido');
 if(!Array.isArray(choices.cantripIds)||choices.cantripIds.length!==3||new Set(choices.cantripIds).size!==3||choices.cantripIds.filter(id=>input.cantripIds.includes(id)).length<2)
  throw new RangeError('Conserva al menos dos de los tres trucos anteriores');
 if(!Array.isArray(choices.preparedIds)||choices.preparedIds.length!==10||new Set(choices.preparedIds).size!==10||choices.preparedIds.filter(id=>input.preparedIds.includes(id)).length<8)
  throw new RangeError('Prepara diez conjuros ordinarios, conserva al menos ocho anteriores');
 if(choices.preparedIds.includes('contact_other_plane'))throw new RangeError('Contactar con otro plano se concede gratis y no ocupa una elección ordinaria');
 const history:WarlockLevelEightHistory={
  invocations:[...input.invocations],invocationOptions:input.invocationOptions,cantripIds:[...input.cantripIds],preparedIds:[...input.preparedIds],
  lessonsFeat:input.lessonsFeat,pactWeaponId:input.pactWeaponId,tomeCantripIds:input.tomeCantripIds,tomeRitualIds:input.tomeRitualIds,
  mageArmorActive:previous.warlockState.mageArmorActive,tomePresent:previous.warlockState.tomePresent,
  familiarForm:previous.warlockState.familiarForm,familiarName:previous.warlockState.familiarName,
  familiarInvestmentMovement:previous.warlockState.familiarInvestmentMovement,giftOfDepthsUsed:previous.warlockState.giftOfDepthsUsed,
  darkOnesOwnLuckUsed:previous.warlockState.darkOnesOwnLuckUsed,
 };
 const blade=selectedInvocations.includes('pact_of_blade'),tome=selectedInvocations.includes('pact_of_tome');
 const chooseTome=(options:readonly {id:string}[],selected:readonly string[]|undefined,existing:readonly string[]|undefined,count:number,forbidden:readonly string[])=>
  selected??existing??options.filter(option=>!forbidden.includes(option.id)).slice(0,count).map(option=>option.id);
 const nextInput:GuidedWarlockInput={...input,level:9,level9HitDieRoll:choices.level9HitDieRoll,level9History:history,
  invocations:selectedInvocations,invocationOptions:resolveWarlockInvocationOptions(input,choices.invocations,choices.invocationOptions),cantripIds:choices.cantripIds,preparedIds:choices.preparedIds,
  lessonsFeat:selectedInvocations.includes('lessons_of_the_first_ones')?choices.lessonsFeat:undefined,
  pactWeaponId:blade?input.pactWeaponId:undefined,
  tomeCantripIds:tome?chooseTome(TOME_CANTRIP_OPTIONS,choices.tomeCantripIds,input.tomeCantripIds,3,choices.cantripIds):undefined,
  tomeRitualIds:tome?chooseTome(TOME_RITUAL_OPTIONS,choices.tomeRitualIds,input.tomeRitualIds,2,choices.preparedIds):undefined,
 };
 const before=calculateWarlockOne(input,state),nextSheet=calculateWarlockOne(nextInput,state);
 const damage=before.maximumHitPoints-previous.warlockState.hitPointsCurrent;
 const nextState:WarlockOneState={...previous.warlockState,
  hitPointsCurrent:Math.max(0,Math.min(nextSheet.maximumHitPoints,nextSheet.maximumHitPoints-damage)),
  mageArmorActive:selectedInvocations.includes('armor_of_shadows')?state.mageArmorActive:false,
  tomePresent:tome&&input.invocations.includes('pact_of_tome')?state.tomePresent:false,
  familiarForm:selectedInvocations.includes('pact_of_chain')?state.familiarForm:null,
  familiarName:selectedInvocations.includes('pact_of_chain')?state.familiarName:'',
  familiarInvestmentMovement:selectedInvocations.includes('investment_of_the_chain_master')?state.familiarInvestmentMovement??'fly':undefined,
  giftOfDepthsUsed:selectedInvocations.includes('gift_of_the_depths')?state.giftOfDepthsUsed??false:undefined,
  contactPatronUsed:false,
 };
 return {input:nextInput,state:makeWarlockCharacterSnapshot(nextInput,nextState).warlockState};
}

export type WarlockLevelTenChoices=Readonly<{
 invocations:readonly WarlockInvocationId[];invocationOptions?:readonly WarlockInvocationOption[];cantripIds:readonly string[];preparedIds:readonly string[];
 level10HitDieRoll:number;lessonsFeat?:'alert'|'savage_attacker';
 tomeCantripIds?:readonly string[];tomeRitualIds?:readonly string[];
}>;

/** 9→10: cuarto truco y Resistencia infernal; sin nuevos preparados, invocaciones ni ranuras. */
export function advanceWarlockToLevelTen(input:GuidedWarlockInput,state:WarlockOneState,choices:WarlockLevelTenChoices):{
 input:GuidedWarlockInput;state:WarlockOneState;
}{
 if(input.level!==9||input.subclassId!=='fiend')throw new RangeError('Solo se puede subir de Brujo Infernal nivel 9 a nivel 10');
 const previous=makeWarlockCharacterSnapshot(input,state);
 if(!Array.isArray(choices.invocations)||choices.invocations.length!==7||!hasValidWarlockInvocationMultiplicity(choices.invocations)||preservedWarlockInvocations(input.invocations,choices.invocations)<6)
  throw new RangeError('Conserva al menos seis de las siete invocaciones anteriores');
 const selectedInvocations:readonly WarlockInvocationId[]=choices.invocations;
 if(selectedInvocations.some((id:WarlockInvocationId)=>{const prerequisite=WARLOCK_INVOCATION_PREREQUISITES[id];return prerequisite!==undefined&&!selectedInvocations.includes(prerequisite);}))
  throw new RangeError('Las invocaciones deben cumplir sus requisitos de Pacto');
 if(!Array.isArray(choices.cantripIds)||choices.cantripIds.length!==4||new Set(choices.cantripIds).size!==4||choices.cantripIds.filter(id=>input.cantripIds.includes(id)).length<2)
  throw new RangeError('Elige cuatro trucos; conserva al menos dos de los tres anteriores');
 if(!Array.isArray(choices.preparedIds)||choices.preparedIds.length!==10||new Set(choices.preparedIds).size!==10||choices.preparedIds.filter(id=>input.preparedIds.includes(id)).length<9)
  throw new RangeError('Conserva nueve de tus diez conjuros ordinarios; puedes sustituir uno');
 const history:WarlockLevelNineHistory={
  invocations:[...input.invocations],invocationOptions:input.invocationOptions,cantripIds:[...input.cantripIds],preparedIds:[...input.preparedIds],
  lessonsFeat:input.lessonsFeat,pactWeaponId:input.pactWeaponId,tomeCantripIds:input.tomeCantripIds,tomeRitualIds:input.tomeRitualIds,
  mageArmorActive:previous.warlockState.mageArmorActive,tomePresent:previous.warlockState.tomePresent,
  familiarForm:previous.warlockState.familiarForm,familiarName:previous.warlockState.familiarName,
  familiarInvestmentMovement:previous.warlockState.familiarInvestmentMovement,giftOfDepthsUsed:previous.warlockState.giftOfDepthsUsed,
  darkOnesOwnLuckUsed:previous.warlockState.darkOnesOwnLuckUsed,
 };
 const blade=selectedInvocations.includes('pact_of_blade'),tome=selectedInvocations.includes('pact_of_tome');
 const chooseTome=(options:readonly {id:string}[],selected:readonly string[]|undefined,existing:readonly string[]|undefined,count:number,forbidden:readonly string[])=>
  selected??existing??options.filter(option=>!forbidden.includes(option.id)).slice(0,count).map(option=>option.id);
 const nextInput:GuidedWarlockInput={...input,level:10,level10HitDieRoll:choices.level10HitDieRoll,level10History:history,
  invocations:selectedInvocations,invocationOptions:resolveWarlockInvocationOptions(input,choices.invocations,choices.invocationOptions),cantripIds:choices.cantripIds,preparedIds:choices.preparedIds,
  lessonsFeat:selectedInvocations.includes('lessons_of_the_first_ones')?choices.lessonsFeat:undefined,
  pactWeaponId:blade?input.pactWeaponId:undefined,
  tomeCantripIds:tome?chooseTome(TOME_CANTRIP_OPTIONS,choices.tomeCantripIds,input.tomeCantripIds,3,choices.cantripIds):undefined,
  tomeRitualIds:tome?chooseTome(TOME_RITUAL_OPTIONS,choices.tomeRitualIds,input.tomeRitualIds,2,choices.preparedIds):undefined,
 };
 const before=calculateWarlockOne(input,state),nextSheet=calculateWarlockOne(nextInput,state);
 const damage=before.maximumHitPoints-previous.warlockState.hitPointsCurrent;
 const nextState:WarlockOneState={...previous.warlockState,
  hitPointsCurrent:Math.max(0,Math.min(nextSheet.maximumHitPoints,nextSheet.maximumHitPoints-damage)),
  mageArmorActive:selectedInvocations.includes('armor_of_shadows')?state.mageArmorActive:false,
  tomePresent:tome&&input.invocations.includes('pact_of_tome')?state.tomePresent:false,
  familiarForm:selectedInvocations.includes('pact_of_chain')?state.familiarForm:null,
  familiarName:selectedInvocations.includes('pact_of_chain')?state.familiarName:'',
  familiarInvestmentMovement:selectedInvocations.includes('investment_of_the_chain_master')?state.familiarInvestmentMovement??'fly':undefined,
  giftOfDepthsUsed:selectedInvocations.includes('gift_of_the_depths')?state.giftOfDepthsUsed??false:undefined,
  fiendishResilienceType:null,fiendishResiliencePending:false,
 };
 return {input:nextInput,state:makeWarlockCharacterSnapshot(nextInput,nextState).warlockState};
}

export type WarlockLevelElevenChoices=Readonly<{
 invocations:readonly WarlockInvocationId[];invocationOptions?:readonly WarlockInvocationOption[];cantripIds:readonly string[];preparedIds:readonly string[];
 mysticArcanum6Id:typeof WARLOCK_SIXTH_LEVEL_IDS[number];level11HitDieRoll:number;
 lessonsFeat?:'alert'|'savage_attacker';tomeCantripIds?:readonly string[];tomeRitualIds?:readonly string[];
}>;

/** 10→11: tercer hueco de Pacto (nivel 5), undécimo preparado y Arcanum nivel 6. */
export function advanceWarlockToLevelEleven(input:GuidedWarlockInput,state:WarlockOneState,choices:WarlockLevelElevenChoices):{
 input:GuidedWarlockInput;state:WarlockOneState;
}{
 if(input.level!==10||input.subclassId!=='fiend')throw new RangeError('Solo se puede subir de Brujo Infernal nivel 10 a nivel 11');
 const previous=makeWarlockCharacterSnapshot(input,state);
 if(!Array.isArray(choices.invocations)||choices.invocations.length!==7||!hasValidWarlockInvocationMultiplicity(choices.invocations)||preservedWarlockInvocations(input.invocations,choices.invocations)<6)
  throw new RangeError('Conserva al menos seis de tus siete invocaciones de Brujo');
 const selectedInvocations:readonly WarlockInvocationId[]=choices.invocations;
 if(selectedInvocations.some((id:WarlockInvocationId)=>{const prerequisite=WARLOCK_INVOCATION_PREREQUISITES[id];return prerequisite!==undefined&&!selectedInvocations.includes(prerequisite);}))
  throw new RangeError('Una invocación requiere mantener su Pacto de origen');
 if(!Array.isArray(choices.cantripIds)||choices.cantripIds.length!==4||new Set(choices.cantripIds).size!==4||choices.cantripIds.filter(id=>input.cantripIds.includes(id)).length<3)
  throw new RangeError('Conserva al menos tres de tus cuatro trucos anteriores');
 if(!Array.isArray(choices.preparedIds)||choices.preparedIds.length!==11||new Set(choices.preparedIds).size!==11||choices.preparedIds.filter(id=>input.preparedIds.includes(id)).length<9)
  throw new RangeError('Elige once conjuros ordinarios y conserva al menos nueve de los diez anteriores');
 if(!WARLOCK_SIXTH_LEVEL_IDS.includes(choices.mysticArcanum6Id))throw new RangeError('El Arcanum místico requiere un conjuro de nivel 6 de la lista de Brujo');
 const history:WarlockLevelTenHistory={
  invocations:[...input.invocations],invocationOptions:input.invocationOptions,cantripIds:[...input.cantripIds],preparedIds:[...input.preparedIds],
  lessonsFeat:input.lessonsFeat,pactWeaponId:input.pactWeaponId,tomeCantripIds:input.tomeCantripIds,tomeRitualIds:input.tomeRitualIds,
  mageArmorActive:previous.warlockState.mageArmorActive,tomePresent:previous.warlockState.tomePresent,
  familiarForm:previous.warlockState.familiarForm,familiarName:previous.warlockState.familiarName,
  familiarInvestmentMovement:previous.warlockState.familiarInvestmentMovement,giftOfDepthsUsed:previous.warlockState.giftOfDepthsUsed,
  darkOnesOwnLuckUsed:previous.warlockState.darkOnesOwnLuckUsed,
  fiendishResilienceType:previous.warlockState.fiendishResilienceType,fiendishResiliencePending:previous.warlockState.fiendishResiliencePending,
 };
 const blade=selectedInvocations.includes('pact_of_blade'),tome=selectedInvocations.includes('pact_of_tome');
 const chooseTome=(options:readonly {id:string}[],selected:readonly string[]|undefined,existing:readonly string[]|undefined,count:number,forbidden:readonly string[])=>
  selected??existing??options.filter(option=>!forbidden.includes(option.id)).slice(0,count).map(option=>option.id);
 const nextInput:GuidedWarlockInput={...input,level:11,level11HitDieRoll:choices.level11HitDieRoll,level11History:history,mysticArcanum6Id:choices.mysticArcanum6Id,
  invocations:selectedInvocations,invocationOptions:resolveWarlockInvocationOptions(input,choices.invocations,choices.invocationOptions),cantripIds:choices.cantripIds,preparedIds:choices.preparedIds,
  lessonsFeat:selectedInvocations.includes('lessons_of_the_first_ones')?choices.lessonsFeat:undefined,
  pactWeaponId:blade?input.pactWeaponId:undefined,
  tomeCantripIds:tome?chooseTome(TOME_CANTRIP_OPTIONS,choices.tomeCantripIds,input.tomeCantripIds,3,choices.cantripIds):undefined,
  tomeRitualIds:tome?chooseTome(TOME_RITUAL_OPTIONS,choices.tomeRitualIds,input.tomeRitualIds,2,choices.preparedIds):undefined,
 };
 const before=calculateWarlockOne(input,state),nextSheet=calculateWarlockOne(nextInput,state);
 const damage=before.maximumHitPoints-previous.warlockState.hitPointsCurrent;
 const nextState:WarlockOneState={...previous.warlockState,
  hitPointsCurrent:Math.max(0,Math.min(nextSheet.maximumHitPoints,nextSheet.maximumHitPoints-damage)),
  mageArmorActive:selectedInvocations.includes('armor_of_shadows')?state.mageArmorActive:false,
  tomePresent:tome&&input.invocations.includes('pact_of_tome')?state.tomePresent:false,
  familiarForm:selectedInvocations.includes('pact_of_chain')?state.familiarForm:null,
  familiarName:selectedInvocations.includes('pact_of_chain')?state.familiarName:'',
  familiarInvestmentMovement:selectedInvocations.includes('investment_of_the_chain_master')?state.familiarInvestmentMovement??'fly':undefined,
  giftOfDepthsUsed:selectedInvocations.includes('gift_of_the_depths')?state.giftOfDepthsUsed??false:undefined,
  thirdPactSlotSpent:false,mysticArcanum6Used:false,
 };
 return {input:nextInput,state:makeWarlockCharacterSnapshot(nextInput,nextState).warlockState};
}

export type WarlockLevelTwelveChoices=Readonly<{
 invocations:readonly WarlockInvocationId[];invocationOptions?:readonly WarlockInvocationOption[];cantripIds:readonly string[];preparedIds:readonly string[];
 mysticArcanum6Id:typeof WARLOCK_SIXTH_LEVEL_IDS[number];level12Improvement:FighterAbilityImprovement;level12HitDieRoll:number;
 lessonsFeat?:'alert'|'savage_attacker';tomeCantripIds?:readonly string[];tomeRitualIds?:readonly string[];
}>;

/** 11→12: octava invocación, mejora de característica y hoja devoradora opcional. */
export function advanceWarlockToLevelTwelve(input:GuidedWarlockInput,state:WarlockOneState,choices:WarlockLevelTwelveChoices):{
 input:GuidedWarlockInput;state:WarlockOneState;
}{
 if(input.level!==11||input.subclassId!=='fiend')throw new RangeError('Solo puedes subir a nivel 12 desde Brujo Infernal de nivel 11');
 const previous=makeWarlockCharacterSnapshot(input,state);
 if(!Array.isArray(choices.invocations)||choices.invocations.length!==8||!hasValidWarlockInvocationMultiplicity(choices.invocations)||preservedWarlockInvocations(input.invocations,choices.invocations)<6)
  throw new RangeError('Selecciona ocho invocaciones y conserva al menos seis de las siete anteriores');
 const selectedInvocations:readonly WarlockInvocationId[]=choices.invocations;
 if(selectedInvocations.some(id=>{const required=WARLOCK_INVOCATION_PREREQUISITES[id];return required!==undefined&&!selectedInvocations.includes(required);}))
  throw new RangeError('Las invocaciones seleccionadas deben mantener sus requisitos, incluida Hoja sedienta para Hoja devoradora');
 if(!Array.isArray(choices.cantripIds)||choices.cantripIds.length!==4||choices.cantripIds.filter(id=>input.cantripIds.includes(id)).length<3)
  throw new RangeError('Conserva al menos tres de los cuatro trucos actuales');
 if(!Array.isArray(choices.preparedIds)||choices.preparedIds.length!==11||choices.preparedIds.filter(id=>input.preparedIds.includes(id)).length<10)
  throw new RangeError('Conserva al menos diez de los once conjuros preparados');
 if(!(WARLOCK_SIXTH_LEVEL_IDS as readonly string[]).includes(choices.mysticArcanum6Id))throw new RangeError('El Arcanum debe ser de nivel 6 de Brujo');
 const history:WarlockLevelElevenHistory={
  invocations:[...input.invocations],invocationOptions:input.invocationOptions,cantripIds:[...input.cantripIds],preparedIds:[...input.preparedIds],
  mysticArcanum6Id:input.mysticArcanum6Id!,lessonsFeat:input.lessonsFeat,pactWeaponId:input.pactWeaponId,
  tomeCantripIds:input.tomeCantripIds,tomeRitualIds:input.tomeRitualIds,
  mageArmorActive:previous.warlockState.mageArmorActive,tomePresent:previous.warlockState.tomePresent,
  familiarForm:previous.warlockState.familiarForm,familiarName:previous.warlockState.familiarName,
  familiarInvestmentMovement:previous.warlockState.familiarInvestmentMovement,giftOfDepthsUsed:previous.warlockState.giftOfDepthsUsed,
  darkOnesOwnLuckUsed:previous.warlockState.darkOnesOwnLuckUsed,
  fiendishResilienceType:previous.warlockState.fiendishResilienceType,fiendishResiliencePending:previous.warlockState.fiendishResiliencePending,
 };
 const blade=selectedInvocations.includes('pact_of_blade'),tome=selectedInvocations.includes('pact_of_tome');
 const chooseTome=(options:readonly {id:string}[],selected:readonly string[]|undefined,existing:readonly string[]|undefined,count:number,forbidden:readonly string[])=>
  selected??existing??options.filter(option=>!forbidden.includes(option.id)).slice(0,count).map(option=>option.id);
 const nextInput:GuidedWarlockInput={...input,level:12,level12Improvement:choices.level12Improvement,level12HitDieRoll:choices.level12HitDieRoll,level12History:history,
  mysticArcanum6Id:choices.mysticArcanum6Id,invocations:selectedInvocations,invocationOptions:resolveWarlockInvocationOptions(input,choices.invocations,choices.invocationOptions),cantripIds:choices.cantripIds,preparedIds:choices.preparedIds,
  lessonsFeat:selectedInvocations.includes('lessons_of_the_first_ones')?choices.lessonsFeat:undefined,
  pactWeaponId:blade?input.pactWeaponId:undefined,
  tomeCantripIds:tome?chooseTome(TOME_CANTRIP_OPTIONS,choices.tomeCantripIds,input.tomeCantripIds,3,choices.cantripIds):undefined,
  tomeRitualIds:tome?chooseTome(TOME_RITUAL_OPTIONS,choices.tomeRitualIds,input.tomeRitualIds,2,choices.preparedIds):undefined,
 };
 const before=calculateWarlockOne(input,state),after=calculateWarlockOne(nextInput,state);
 const damage=before.maximumHitPoints-previous.warlockState.hitPointsCurrent;
 const nextState:WarlockOneState={...previous.warlockState,
  hitPointsCurrent:Math.max(0,Math.min(after.maximumHitPoints,after.maximumHitPoints-damage)),
  mageArmorActive:selectedInvocations.includes('armor_of_shadows')?state.mageArmorActive:false,
  tomePresent:tome&&input.invocations.includes('pact_of_tome')?state.tomePresent:false,
  familiarForm:selectedInvocations.includes('pact_of_chain')?state.familiarForm:null,
  familiarName:selectedInvocations.includes('pact_of_chain')?state.familiarName:'',
  familiarInvestmentMovement:selectedInvocations.includes('investment_of_the_chain_master')?state.familiarInvestmentMovement??'fly':undefined,
  giftOfDepthsUsed:selectedInvocations.includes('gift_of_the_depths')?state.giftOfDepthsUsed??false:undefined,
 };
 return {input:nextInput,state:makeWarlockCharacterSnapshot(nextInput,nextState).warlockState};
}

export type WarlockLevelThirteenChoices=Readonly<{
 invocations:readonly WarlockInvocationId[];invocationOptions?:readonly WarlockInvocationOption[];cantripIds:readonly string[];preparedIds:readonly string[];
 mysticArcanum6Id:typeof WARLOCK_SIXTH_LEVEL_IDS[number];
 mysticArcanum7Id:typeof WARLOCK_SEVENTH_LEVEL_IDS[number];
 level13HitDieRoll:number;lessonsFeat?:'alert'|'savage_attacker';
 tomeCantripIds?:readonly string[];tomeRitualIds?:readonly string[];
}>;

/** 12→13: Arcanum de nivel 7 independiente, competencia +5 y doce preparados ordinarios. */
export function advanceWarlockToLevelThirteen(input:GuidedWarlockInput,state:WarlockOneState,choices:WarlockLevelThirteenChoices):{
 input:GuidedWarlockInput;state:WarlockOneState;
}{
 if(input.level!==12||input.subclassId!=='fiend')throw new RangeError('Solo puedes subir a nivel 13 desde Brujo Infernal de nivel 12');
 const previous=makeWarlockCharacterSnapshot(input,state);
 if(!Array.isArray(choices.invocations)||choices.invocations.length!==8||!hasValidWarlockInvocationMultiplicity(choices.invocations)||preservedWarlockInvocations(input.invocations,choices.invocations)<7)
  throw new RangeError('Conserva siete de tus ocho invocaciones; solo puedes sustituir una');
 const selectedInvocations:readonly WarlockInvocationId[]=choices.invocations;
 if(selectedInvocations.some(id=>{const required=WARLOCK_INVOCATION_PREREQUISITES[id];return required!==undefined&&!selectedInvocations.includes(required);}))
  throw new RangeError('Las invocaciones deben conservar sus requisitos de Pacto');
 if(!Array.isArray(choices.cantripIds)||choices.cantripIds.length!==4||new Set(choices.cantripIds).size!==4||choices.cantripIds.filter(id=>input.cantripIds.includes(id)).length<3)
  throw new RangeError('Mantén cuatro trucos y conserva al menos tres anteriores');
 if(!Array.isArray(choices.preparedIds)||choices.preparedIds.length!==12||new Set(choices.preparedIds).size!==12||choices.preparedIds.filter(id=>input.preparedIds.includes(id)).length<10)
  throw new RangeError('Prepara doce conjuros ordinarios; conserva al menos diez anteriores');
 if(!(WARLOCK_SIXTH_LEVEL_IDS as readonly string[]).includes(choices.mysticArcanum6Id)||
    !(WARLOCK_SEVENTH_LEVEL_IDS as readonly string[]).includes(choices.mysticArcanum7Id))
  throw new RangeError('Elige un Arcanum válido de nivel 6 y otro de nivel 7');
 const history:WarlockLevelTwelveHistory={
  invocations:[...input.invocations],invocationOptions:input.invocationOptions,cantripIds:[...input.cantripIds],preparedIds:[...input.preparedIds],
  mysticArcanum6Id:input.mysticArcanum6Id!,lessonsFeat:input.lessonsFeat,pactWeaponId:input.pactWeaponId,
  tomeCantripIds:input.tomeCantripIds,tomeRitualIds:input.tomeRitualIds,
  mageArmorActive:previous.warlockState.mageArmorActive,tomePresent:previous.warlockState.tomePresent,
  familiarForm:previous.warlockState.familiarForm,familiarName:previous.warlockState.familiarName,
  familiarInvestmentMovement:previous.warlockState.familiarInvestmentMovement,giftOfDepthsUsed:previous.warlockState.giftOfDepthsUsed,
  darkOnesOwnLuckUsed:previous.warlockState.darkOnesOwnLuckUsed,
  fiendishResilienceType:previous.warlockState.fiendishResilienceType,fiendishResiliencePending:previous.warlockState.fiendishResiliencePending,
 };
 const blade=selectedInvocations.includes('pact_of_blade'),tome=selectedInvocations.includes('pact_of_tome');
 const chooseTome=(options:readonly {id:string}[],selected:readonly string[]|undefined,existing:readonly string[]|undefined,count:number,forbidden:readonly string[])=>
  selected??existing??options.filter(option=>!forbidden.includes(option.id)).slice(0,count).map(option=>option.id);
 const nextInput:GuidedWarlockInput={...input,level:13,level13HitDieRoll:choices.level13HitDieRoll,level13History:history,
  mysticArcanum6Id:choices.mysticArcanum6Id,mysticArcanum7Id:choices.mysticArcanum7Id,
  invocations:selectedInvocations,invocationOptions:resolveWarlockInvocationOptions(input,choices.invocations,choices.invocationOptions),cantripIds:choices.cantripIds,preparedIds:choices.preparedIds,
  lessonsFeat:selectedInvocations.includes('lessons_of_the_first_ones')?choices.lessonsFeat:undefined,
  pactWeaponId:blade?input.pactWeaponId:undefined,
  tomeCantripIds:tome?chooseTome(TOME_CANTRIP_OPTIONS,choices.tomeCantripIds,input.tomeCantripIds,3,choices.cantripIds):undefined,
  tomeRitualIds:tome?chooseTome(TOME_RITUAL_OPTIONS,choices.tomeRitualIds,input.tomeRitualIds,2,choices.preparedIds):undefined,
 };
 const before=calculateWarlockOne(input,state),after=calculateWarlockOne(nextInput,state);
 const damage=before.maximumHitPoints-previous.warlockState.hitPointsCurrent;
 const nextState:WarlockOneState={...previous.warlockState,
  hitPointsCurrent:Math.max(0,Math.min(after.maximumHitPoints,after.maximumHitPoints-damage)),
  mageArmorActive:selectedInvocations.includes('armor_of_shadows')?state.mageArmorActive:false,
  tomePresent:tome&&input.invocations.includes('pact_of_tome')?state.tomePresent:false,
  familiarForm:selectedInvocations.includes('pact_of_chain')?state.familiarForm:null,
  familiarName:selectedInvocations.includes('pact_of_chain')?state.familiarName:'',
  familiarInvestmentMovement:selectedInvocations.includes('investment_of_the_chain_master')?state.familiarInvestmentMovement??'fly':undefined,
  giftOfDepthsUsed:selectedInvocations.includes('gift_of_the_depths')?state.giftOfDepthsUsed??false:undefined,
  mysticArcanum7Used:false,
 };
 return {input:nextInput,state:makeWarlockCharacterSnapshot(nextInput,nextState).warlockState};
}

export type WarlockLevelFourteenChoices=Readonly<{
 invocations:readonly WarlockInvocationId[];invocationOptions?:readonly WarlockInvocationOption[];cantripIds:readonly string[];preparedIds:readonly string[];
 mysticArcanum6Id:typeof WARLOCK_SIXTH_LEVEL_IDS[number];
 mysticArcanum7Id:typeof WARLOCK_SEVENTH_LEVEL_IDS[number];
 level14HitDieRoll:number;lessonsFeat?:'alert'|'savage_attacker';
 tomeCantripIds?:readonly string[];tomeRitualIds?:readonly string[];
}>;

/** 13→14: Arrojar al infierno, sin nuevas invocaciones, preparaciones, trucos o ranuras. */
export function advanceWarlockToLevelFourteen(input:GuidedWarlockInput,state:WarlockOneState,choices:WarlockLevelFourteenChoices):{
 input:GuidedWarlockInput;state:WarlockOneState;
}{
 if(input.level!==13||input.subclassId!=='fiend')throw new RangeError('Solo puedes subir a nivel 14 desde Brujo Infernal de nivel 13');
 const previous=makeWarlockCharacterSnapshot(input,state);
 if(!Array.isArray(choices.invocations)||choices.invocations.length!==8||!hasValidWarlockInvocationMultiplicity(choices.invocations)||preservedWarlockInvocations(input.invocations,choices.invocations)<7)
  throw new RangeError('Conserva siete de tus ocho invocaciones; solo puedes sustituir una');
 const selectedInvocations:readonly WarlockInvocationId[]=choices.invocations;
 if(selectedInvocations.some(id=>{const required=WARLOCK_INVOCATION_PREREQUISITES[id];return required!==undefined&&!selectedInvocations.includes(required);}))
  throw new RangeError('Las invocaciones deben conservar sus requisitos de Pacto');
 if(!Array.isArray(choices.cantripIds)||choices.cantripIds.length!==4||new Set(choices.cantripIds).size!==4||choices.cantripIds.filter(id=>input.cantripIds.includes(id)).length<3)
  throw new RangeError('Mantén cuatro trucos y conserva al menos tres anteriores');
 if(!Array.isArray(choices.preparedIds)||choices.preparedIds.length!==12||new Set(choices.preparedIds).size!==12||choices.preparedIds.filter(id=>input.preparedIds.includes(id)).length<11)
  throw new RangeError('Mantén doce preparados ordinarios; solo puedes sustituir uno');
 if(!(WARLOCK_SIXTH_LEVEL_IDS as readonly string[]).includes(choices.mysticArcanum6Id)||
    !(WARLOCK_SEVENTH_LEVEL_IDS as readonly string[]).includes(choices.mysticArcanum7Id))
  throw new RangeError('Los Arcanum elegidos deben ser válidos');
 if(Number(choices.mysticArcanum6Id!==input.mysticArcanum6Id)+Number(choices.mysticArcanum7Id!==input.mysticArcanum7Id)>1)
  throw new RangeError('En un nivel solo puedes sustituir un conjuro de Arcanum místico');
 const history:WarlockLevelThirteenHistory={
  invocations:[...input.invocations],invocationOptions:input.invocationOptions,cantripIds:[...input.cantripIds],preparedIds:[...input.preparedIds],
  mysticArcanum6Id:input.mysticArcanum6Id!,mysticArcanum7Id:input.mysticArcanum7Id!,
  lessonsFeat:input.lessonsFeat,pactWeaponId:input.pactWeaponId,
  tomeCantripIds:input.tomeCantripIds,tomeRitualIds:input.tomeRitualIds,
  mageArmorActive:previous.warlockState.mageArmorActive,tomePresent:previous.warlockState.tomePresent,
  familiarForm:previous.warlockState.familiarForm,familiarName:previous.warlockState.familiarName,
  familiarInvestmentMovement:previous.warlockState.familiarInvestmentMovement,giftOfDepthsUsed:previous.warlockState.giftOfDepthsUsed,
  darkOnesOwnLuckUsed:previous.warlockState.darkOnesOwnLuckUsed,
  fiendishResilienceType:previous.warlockState.fiendishResilienceType,fiendishResiliencePending:previous.warlockState.fiendishResiliencePending,
 };
 const blade=selectedInvocations.includes('pact_of_blade'),tome=selectedInvocations.includes('pact_of_tome');
 const chooseTome=(options:readonly {id:string}[],selected:readonly string[]|undefined,existing:readonly string[]|undefined,count:number,forbidden:readonly string[])=>
  selected??existing??options.filter(option=>!forbidden.includes(option.id)).slice(0,count).map(option=>option.id);
 const nextInput:GuidedWarlockInput={...input,level:14,level14HitDieRoll:choices.level14HitDieRoll,level14History:history,
  mysticArcanum6Id:choices.mysticArcanum6Id,mysticArcanum7Id:choices.mysticArcanum7Id,
  invocations:selectedInvocations,invocationOptions:resolveWarlockInvocationOptions(input,choices.invocations,choices.invocationOptions),cantripIds:choices.cantripIds,preparedIds:choices.preparedIds,
  lessonsFeat:selectedInvocations.includes('lessons_of_the_first_ones')?choices.lessonsFeat:undefined,
  pactWeaponId:blade?input.pactWeaponId:undefined,
  tomeCantripIds:tome?chooseTome(TOME_CANTRIP_OPTIONS,choices.tomeCantripIds,input.tomeCantripIds,3,choices.cantripIds):undefined,
  tomeRitualIds:tome?chooseTome(TOME_RITUAL_OPTIONS,choices.tomeRitualIds,input.tomeRitualIds,2,choices.preparedIds):undefined,
 };
 const before=calculateWarlockOne(input,state),after=calculateWarlockOne(nextInput,state);
 const damage=before.maximumHitPoints-previous.warlockState.hitPointsCurrent;
 const nextState:WarlockOneState={...previous.warlockState,
  hitPointsCurrent:Math.max(0,Math.min(after.maximumHitPoints,after.maximumHitPoints-damage)),
  mageArmorActive:selectedInvocations.includes('armor_of_shadows')?state.mageArmorActive:false,
  tomePresent:tome&&input.invocations.includes('pact_of_tome')?state.tomePresent:false,
  familiarForm:selectedInvocations.includes('pact_of_chain')?state.familiarForm:null,
  familiarName:selectedInvocations.includes('pact_of_chain')?state.familiarName:'',
  familiarInvestmentMovement:selectedInvocations.includes('investment_of_the_chain_master')?state.familiarInvestmentMovement??'fly':undefined,
  giftOfDepthsUsed:selectedInvocations.includes('gift_of_the_depths')?state.giftOfDepthsUsed??false:undefined,
  hurlThroughHellUsed:false,
 };
 return {input:nextInput,state:makeWarlockCharacterSnapshot(nextInput,nextState).warlockState};
}

export type WarlockLevelFifteenChoices=Readonly<{
 invocations:readonly WarlockInvocationId[];invocationOptions?:readonly WarlockInvocationOption[];cantripIds:readonly string[];preparedIds:readonly string[];
 mysticArcanum6Id:typeof WARLOCK_SIXTH_LEVEL_IDS[number];
 mysticArcanum7Id:typeof WARLOCK_SEVENTH_LEVEL_IDS[number];
 mysticArcanum8Id:typeof WARLOCK_EIGHTH_LEVEL_IDS[number];
 level15HitDieRoll:number;lessonsFeat?:'alert'|'savage_attacker';
 tomeCantripIds?:readonly string[];tomeRitualIds?:readonly string[];
}>;

/** 14→15: novena invocación (Vista de bruja) y tercer Arcanum, sin ranuras nuevas. */
export function advanceWarlockToLevelFifteen(input:GuidedWarlockInput,state:WarlockOneState,choices:WarlockLevelFifteenChoices):{
 input:GuidedWarlockInput;state:WarlockOneState;
}{
 if(input.level!==14||input.subclassId!=='fiend')throw new RangeError('Solo puedes subir a nivel 15 desde Brujo Infernal de nivel 14');
 const previous=makeWarlockCharacterSnapshot(input,state);
 if(!Array.isArray(choices.invocations)||choices.invocations.length!==9||!hasValidWarlockInvocationMultiplicity(choices.invocations)||preservedWarlockInvocations(input.invocations,choices.invocations)<7)
  throw new RangeError('Elige nueve invocaciones; conserva al menos siete de las ocho anteriores');
 const selectedInvocations:readonly WarlockInvocationId[]=choices.invocations;
 if(selectedInvocations.some(id=>{const prerequisite=WARLOCK_INVOCATION_PREREQUISITES[id];return prerequisite!==undefined&&!selectedInvocations.includes(prerequisite);}))
  throw new RangeError('Las invocaciones deben conservar sus prerrequisitos de Pacto');
 if(!Array.isArray(choices.cantripIds)||choices.cantripIds.length!==4||new Set(choices.cantripIds).size!==4||choices.cantripIds.filter(id=>input.cantripIds.includes(id)).length<3)
  throw new RangeError('Mantén cuatro trucos; sustituye como máximo uno');
 if(!Array.isArray(choices.preparedIds)||choices.preparedIds.length!==13||new Set(choices.preparedIds).size!==13||choices.preparedIds.filter(id=>input.preparedIds.includes(id)).length<11)
  throw new RangeError('Elige trece preparados ordinarios; conserva al menos once anteriores');
 if(!(WARLOCK_SIXTH_LEVEL_IDS as readonly string[]).includes(choices.mysticArcanum6Id)||
    !(WARLOCK_SEVENTH_LEVEL_IDS as readonly string[]).includes(choices.mysticArcanum7Id)||
    !(WARLOCK_EIGHTH_LEVEL_IDS as readonly string[]).includes(choices.mysticArcanum8Id))
  throw new RangeError('Los tres Arcanum deben proceder del catálogo de Brujo del SRD');
 if(Number(choices.mysticArcanum6Id!==input.mysticArcanum6Id)+Number(choices.mysticArcanum7Id!==input.mysticArcanum7Id)>1)
  throw new RangeError('En un nivel solo puedes sustituir un Arcanum místico ya conocido');
 const history:WarlockLevelFourteenHistory={
  invocations:[...input.invocations],invocationOptions:input.invocationOptions,cantripIds:[...input.cantripIds],preparedIds:[...input.preparedIds],
  mysticArcanum6Id:input.mysticArcanum6Id!,mysticArcanum7Id:input.mysticArcanum7Id!,
  lessonsFeat:input.lessonsFeat,pactWeaponId:input.pactWeaponId,
  tomeCantripIds:input.tomeCantripIds,tomeRitualIds:input.tomeRitualIds,
  mageArmorActive:previous.warlockState.mageArmorActive,tomePresent:previous.warlockState.tomePresent,
  familiarForm:previous.warlockState.familiarForm,familiarName:previous.warlockState.familiarName,
  familiarInvestmentMovement:previous.warlockState.familiarInvestmentMovement,giftOfDepthsUsed:previous.warlockState.giftOfDepthsUsed,
  darkOnesOwnLuckUsed:previous.warlockState.darkOnesOwnLuckUsed,
  fiendishResilienceType:previous.warlockState.fiendishResilienceType,fiendishResiliencePending:previous.warlockState.fiendishResiliencePending,
 };
 const blade=selectedInvocations.includes('pact_of_blade'),tome=selectedInvocations.includes('pact_of_tome');
 const chooseTome=(options:readonly {id:string}[],selected:readonly string[]|undefined,existing:readonly string[]|undefined,count:number,forbidden:readonly string[])=>
  selected??existing??options.filter(option=>!forbidden.includes(option.id)).slice(0,count).map(option=>option.id);
 const nextInput:GuidedWarlockInput={...input,level:15,level15HitDieRoll:choices.level15HitDieRoll,level15History:history,
  mysticArcanum6Id:choices.mysticArcanum6Id,mysticArcanum7Id:choices.mysticArcanum7Id,mysticArcanum8Id:choices.mysticArcanum8Id,
  invocations:selectedInvocations,invocationOptions:resolveWarlockInvocationOptions(input,choices.invocations,choices.invocationOptions),cantripIds:choices.cantripIds,preparedIds:choices.preparedIds,
  lessonsFeat:selectedInvocations.includes('lessons_of_the_first_ones')?choices.lessonsFeat:undefined,
  pactWeaponId:blade?input.pactWeaponId:undefined,
  tomeCantripIds:tome?chooseTome(TOME_CANTRIP_OPTIONS,choices.tomeCantripIds,input.tomeCantripIds,3,choices.cantripIds):undefined,
  tomeRitualIds:tome?chooseTome(TOME_RITUAL_OPTIONS,choices.tomeRitualIds,input.tomeRitualIds,2,choices.preparedIds):undefined,
 };
 const before=calculateWarlockOne(input,state),after=calculateWarlockOne(nextInput,state);
 const damage=before.maximumHitPoints-previous.warlockState.hitPointsCurrent;
 const nextState:WarlockOneState={...previous.warlockState,
  hitPointsCurrent:Math.max(0,Math.min(after.maximumHitPoints,after.maximumHitPoints-damage)),
  mageArmorActive:selectedInvocations.includes('armor_of_shadows')?state.mageArmorActive:false,
  tomePresent:tome&&input.invocations.includes('pact_of_tome')?state.tomePresent:false,
  familiarForm:selectedInvocations.includes('pact_of_chain')?state.familiarForm:null,
  familiarName:selectedInvocations.includes('pact_of_chain')?state.familiarName:'',
  familiarInvestmentMovement:selectedInvocations.includes('investment_of_the_chain_master')?state.familiarInvestmentMovement??'fly':undefined,
  giftOfDepthsUsed:selectedInvocations.includes('gift_of_the_depths')?state.giftOfDepthsUsed??false:undefined,
  mysticArcanum8Used:false,
 };
 return {input:nextInput,state:makeWarlockCharacterSnapshot(nextInput,nextState).warlockState};
}

export type WarlockLevelSixteenChoices=Readonly<{
 invocations:readonly WarlockInvocationId[];invocationOptions?:readonly WarlockInvocationOption[];cantripIds:readonly string[];preparedIds:readonly string[];
 mysticArcanum6Id:typeof WARLOCK_SIXTH_LEVEL_IDS[number];
 mysticArcanum7Id:typeof WARLOCK_SEVENTH_LEVEL_IDS[number];
 mysticArcanum8Id:typeof WARLOCK_EIGHTH_LEVEL_IDS[number];
 level16HitDieRoll:number;level16Improvement:FighterAbilityImprovement;
 lessonsFeat?:'alert'|'savage_attacker';
 tomeCantripIds?:readonly string[];tomeRitualIds?:readonly string[];
}>;

/** 15→16: Mejora de característica; el catálogo mágico conserva sus cupos, con sustituciones opcionales. */
export function advanceWarlockToLevelSixteen(input:GuidedWarlockInput,state:WarlockOneState,choices:WarlockLevelSixteenChoices):{
 input:GuidedWarlockInput;state:WarlockOneState;
}{
 if(input.level!==15||input.subclassId!=='fiend')throw new RangeError('Solo puedes subir a nivel 16 desde Brujo Infernal de nivel 15');
 const previous=makeWarlockCharacterSnapshot(input,state);
 if(!Array.isArray(choices.invocations)||choices.invocations.length!==9||!hasValidWarlockInvocationMultiplicity(choices.invocations)||preservedWarlockInvocations(input.invocations,choices.invocations)<8)
  throw new RangeError('Mantén nueve invocaciones; sustituye como máximo una de las anteriores');
 const selectedInvocations:readonly WarlockInvocationId[]=choices.invocations;
 if(selectedInvocations.some(id=>{const prerequisite=WARLOCK_INVOCATION_PREREQUISITES[id];return prerequisite!==undefined&&!selectedInvocations.includes(prerequisite);}))
  throw new RangeError('Las invocaciones deben conservar sus prerrequisitos de Pacto');
 if(!Array.isArray(choices.cantripIds)||choices.cantripIds.length!==4||new Set(choices.cantripIds).size!==4||choices.cantripIds.filter(id=>input.cantripIds.includes(id)).length<3)
  throw new RangeError('Conserva cuatro trucos; solo puedes sustituir uno');
 if(!Array.isArray(choices.preparedIds)||choices.preparedIds.length!==13||new Set(choices.preparedIds).size!==13||choices.preparedIds.filter(id=>input.preparedIds.includes(id)).length<12)
  throw new RangeError('Conserva trece preparados ordinarios; solo puedes sustituir uno');
 if(!(WARLOCK_SIXTH_LEVEL_IDS as readonly string[]).includes(choices.mysticArcanum6Id)||
    !(WARLOCK_SEVENTH_LEVEL_IDS as readonly string[]).includes(choices.mysticArcanum7Id)||
    !(WARLOCK_EIGHTH_LEVEL_IDS as readonly string[]).includes(choices.mysticArcanum8Id))
  throw new RangeError('Los Arcanum deben proceder del catálogo SRD del Brujo');
 if(Number(choices.mysticArcanum6Id!==input.mysticArcanum6Id)+Number(choices.mysticArcanum7Id!==input.mysticArcanum7Id)+Number(choices.mysticArcanum8Id!==input.mysticArcanum8Id)>1)
  throw new RangeError('En un nivel solo puedes sustituir un Arcanum místico');
 const history:WarlockLevelFifteenHistory={
  invocations:[...input.invocations],invocationOptions:input.invocationOptions,cantripIds:[...input.cantripIds],preparedIds:[...input.preparedIds],
  mysticArcanum6Id:input.mysticArcanum6Id!,mysticArcanum7Id:input.mysticArcanum7Id!,mysticArcanum8Id:input.mysticArcanum8Id!,
  lessonsFeat:input.lessonsFeat,pactWeaponId:input.pactWeaponId,
  tomeCantripIds:input.tomeCantripIds,tomeRitualIds:input.tomeRitualIds,
  mageArmorActive:previous.warlockState.mageArmorActive,tomePresent:previous.warlockState.tomePresent,
  familiarForm:previous.warlockState.familiarForm,familiarName:previous.warlockState.familiarName,
  familiarInvestmentMovement:previous.warlockState.familiarInvestmentMovement,giftOfDepthsUsed:previous.warlockState.giftOfDepthsUsed,
  darkOnesOwnLuckUsed:previous.warlockState.darkOnesOwnLuckUsed,
  fiendishResilienceType:previous.warlockState.fiendishResilienceType,fiendishResiliencePending:previous.warlockState.fiendishResiliencePending,
 };
 const tome=selectedInvocations.includes('pact_of_tome');
 const chooseTome=(options:readonly {id:string}[],selected:readonly string[]|undefined,existing:readonly string[]|undefined,count:number,forbidden:readonly string[])=>
  selected??existing??options.filter(option=>!forbidden.includes(option.id)).slice(0,count).map(option=>option.id);
 const nextInput:GuidedWarlockInput={...input,level:16,level16HitDieRoll:choices.level16HitDieRoll,level16Improvement:choices.level16Improvement,level16History:history,
  mysticArcanum6Id:choices.mysticArcanum6Id,mysticArcanum7Id:choices.mysticArcanum7Id,mysticArcanum8Id:choices.mysticArcanum8Id,
  invocations:selectedInvocations,invocationOptions:resolveWarlockInvocationOptions(input,choices.invocations,choices.invocationOptions),cantripIds:choices.cantripIds,preparedIds:choices.preparedIds,
  lessonsFeat:selectedInvocations.includes('lessons_of_the_first_ones')?choices.lessonsFeat:undefined,
  pactWeaponId:selectedInvocations.includes('pact_of_blade')?input.pactWeaponId:undefined,
  tomeCantripIds:tome?chooseTome(TOME_CANTRIP_OPTIONS,choices.tomeCantripIds,input.tomeCantripIds,3,choices.cantripIds):undefined,
  tomeRitualIds:tome?chooseTome(TOME_RITUAL_OPTIONS,choices.tomeRitualIds,input.tomeRitualIds,2,choices.preparedIds):undefined,
 };
 const before=calculateWarlockOne(input,state),after=calculateWarlockOne(nextInput,state);
 const damage=before.maximumHitPoints-previous.warlockState.hitPointsCurrent;
 const nextState:WarlockOneState={...previous.warlockState,
  hitPointsCurrent:Math.max(0,Math.min(after.maximumHitPoints,after.maximumHitPoints-damage)),
  mageArmorActive:selectedInvocations.includes('armor_of_shadows')?state.mageArmorActive:false,
  tomePresent:tome&&input.invocations.includes('pact_of_tome')?state.tomePresent:false,
  familiarForm:selectedInvocations.includes('pact_of_chain')?state.familiarForm:null,
  familiarName:selectedInvocations.includes('pact_of_chain')?state.familiarName:'',
  familiarInvestmentMovement:selectedInvocations.includes('investment_of_the_chain_master')?state.familiarInvestmentMovement??'fly':undefined,
  giftOfDepthsUsed:selectedInvocations.includes('gift_of_the_depths')?state.giftOfDepthsUsed??false:undefined,
 };
 return {input:nextInput,state:makeWarlockCharacterSnapshot(nextInput,nextState).warlockState};
}

export type WarlockLevelSeventeenChoices=Readonly<{
 invocations:readonly WarlockInvocationId[];invocationOptions?:readonly WarlockInvocationOption[];cantripIds:readonly string[];preparedIds:readonly string[];
 mysticArcanum6Id:typeof WARLOCK_SIXTH_LEVEL_IDS[number];
 mysticArcanum7Id:typeof WARLOCK_SEVENTH_LEVEL_IDS[number];
 mysticArcanum8Id:typeof WARLOCK_EIGHTH_LEVEL_IDS[number];
 mysticArcanum9Id:typeof WARLOCK_NINTH_LEVEL_IDS[number];
 level17HitDieRoll:number;lessonsFeat?:'alert'|'savage_attacker';
 tomeCantripIds?:readonly string[];tomeRitualIds?:readonly string[];
}>;

/** 16→17: competencia +6, cuarto espacio de Pacto, catorce preparados y Arcanum místico 9. */
export function advanceWarlockToLevelSeventeen(input:GuidedWarlockInput,state:WarlockOneState,choices:WarlockLevelSeventeenChoices):{
 input:GuidedWarlockInput;state:WarlockOneState;
}{
 if(input.level!==16||input.subclassId!=='fiend')throw new RangeError('Solo puedes subir a nivel 17 desde Brujo Infernal de nivel 16');
 const previous=makeWarlockCharacterSnapshot(input,state);
 if(!Array.isArray(choices.invocations)||choices.invocations.length!==9||!hasValidWarlockInvocationMultiplicity(choices.invocations)||preservedWarlockInvocations(input.invocations,choices.invocations)<8)
  throw new RangeError('Mantén nueve invocaciones; sustituye como máximo una');
 const selectedInvocations:readonly WarlockInvocationId[]=choices.invocations;
 if(selectedInvocations.some(id=>{const prerequisite=WARLOCK_INVOCATION_PREREQUISITES[id];return prerequisite!==undefined&&!selectedInvocations.includes(prerequisite);}))
  throw new RangeError('Debes mantener los prerrequisitos de todas las invocaciones elegidas');
 if(!Array.isArray(choices.cantripIds)||choices.cantripIds.length!==4||new Set(choices.cantripIds).size!==4||choices.cantripIds.filter(id=>input.cantripIds.includes(id)).length<3)
  throw new RangeError('Mantén cuatro trucos; sustituye como máximo uno');
 if(!Array.isArray(choices.preparedIds)||choices.preparedIds.length!==14||new Set(choices.preparedIds).size!==14||choices.preparedIds.filter(id=>input.preparedIds.includes(id)).length<12)
  throw new RangeError('Elige catorce preparados ordinarios; conserva al menos doce de los trece anteriores');
 if(!(WARLOCK_SIXTH_LEVEL_IDS as readonly string[]).includes(choices.mysticArcanum6Id)||
    !(WARLOCK_SEVENTH_LEVEL_IDS as readonly string[]).includes(choices.mysticArcanum7Id)||
    !(WARLOCK_EIGHTH_LEVEL_IDS as readonly string[]).includes(choices.mysticArcanum8Id)||
    !(WARLOCK_NINTH_LEVEL_IDS as readonly string[]).includes(choices.mysticArcanum9Id))
  throw new RangeError('Los Arcanum deben proceder de la lista del Brujo SRD');
 if(Number(choices.mysticArcanum6Id!==input.mysticArcanum6Id)+Number(choices.mysticArcanum7Id!==input.mysticArcanum7Id)+Number(choices.mysticArcanum8Id!==input.mysticArcanum8Id)>1)
  throw new RangeError('Solo puedes sustituir un Arcanum anterior al obtener el nuevo de nivel 9');
 const history:WarlockLevelSixteenHistory={
  invocations:[...input.invocations],invocationOptions:input.invocationOptions,cantripIds:[...input.cantripIds],preparedIds:[...input.preparedIds],
  mysticArcanum6Id:input.mysticArcanum6Id!,mysticArcanum7Id:input.mysticArcanum7Id!,mysticArcanum8Id:input.mysticArcanum8Id!,
  lessonsFeat:input.lessonsFeat,pactWeaponId:input.pactWeaponId,tomeCantripIds:input.tomeCantripIds,tomeRitualIds:input.tomeRitualIds,
  mageArmorActive:previous.warlockState.mageArmorActive,tomePresent:previous.warlockState.tomePresent,
  familiarForm:previous.warlockState.familiarForm,familiarName:previous.warlockState.familiarName,
  familiarInvestmentMovement:previous.warlockState.familiarInvestmentMovement,giftOfDepthsUsed:previous.warlockState.giftOfDepthsUsed,
  darkOnesOwnLuckUsed:previous.warlockState.darkOnesOwnLuckUsed,
  fiendishResilienceType:previous.warlockState.fiendishResilienceType,fiendishResiliencePending:previous.warlockState.fiendishResiliencePending,
 };
 const tome=selectedInvocations.includes('pact_of_tome');
 const chooseTome=(options:readonly {id:string}[],selected:readonly string[]|undefined,existing:readonly string[]|undefined,count:number,forbidden:readonly string[])=>
  selected??existing??options.filter(option=>!forbidden.includes(option.id)).slice(0,count).map(option=>option.id);
 const nextInput:GuidedWarlockInput={...input,level:17,level17HitDieRoll:choices.level17HitDieRoll,level17History:history,
  mysticArcanum6Id:choices.mysticArcanum6Id,mysticArcanum7Id:choices.mysticArcanum7Id,mysticArcanum8Id:choices.mysticArcanum8Id,mysticArcanum9Id:choices.mysticArcanum9Id,
  invocations:selectedInvocations,invocationOptions:resolveWarlockInvocationOptions(input,choices.invocations,choices.invocationOptions),cantripIds:choices.cantripIds,preparedIds:choices.preparedIds,
  lessonsFeat:selectedInvocations.includes('lessons_of_the_first_ones')?choices.lessonsFeat:undefined,
  pactWeaponId:selectedInvocations.includes('pact_of_blade')?input.pactWeaponId:undefined,
  tomeCantripIds:tome?chooseTome(TOME_CANTRIP_OPTIONS,choices.tomeCantripIds,input.tomeCantripIds,3,choices.cantripIds):undefined,
  tomeRitualIds:tome?chooseTome(TOME_RITUAL_OPTIONS,choices.tomeRitualIds,input.tomeRitualIds,2,choices.preparedIds):undefined,
 };
 const before=calculateWarlockOne(input,state),after=calculateWarlockOne(nextInput,state);
 const damage=before.maximumHitPoints-previous.warlockState.hitPointsCurrent;
 const nextState:WarlockOneState={...previous.warlockState,
  hitPointsCurrent:Math.max(0,Math.min(after.maximumHitPoints,after.maximumHitPoints-damage)),
  fourthPactSlotSpent:false,mysticArcanum9Used:false,
  mageArmorActive:selectedInvocations.includes('armor_of_shadows')?state.mageArmorActive:false,
  tomePresent:tome&&input.invocations.includes('pact_of_tome')?state.tomePresent:false,
  familiarForm:selectedInvocations.includes('pact_of_chain')?state.familiarForm:null,
  familiarName:selectedInvocations.includes('pact_of_chain')?state.familiarName:'',
  familiarInvestmentMovement:selectedInvocations.includes('investment_of_the_chain_master')?state.familiarInvestmentMovement??'fly':undefined,
  giftOfDepthsUsed:selectedInvocations.includes('gift_of_the_depths')?state.giftOfDepthsUsed??false:undefined,
 };
 return {input:nextInput,state:makeWarlockCharacterSnapshot(nextInput,nextState).warlockState};
}

export type WarlockLevelEighteenChoices=Readonly<{
 invocations:readonly WarlockInvocationId[];invocationOptions?:readonly WarlockInvocationOption[];cantripIds:readonly string[];preparedIds:readonly string[];
 mysticArcanum6Id:typeof WARLOCK_SIXTH_LEVEL_IDS[number];
 mysticArcanum7Id:typeof WARLOCK_SEVENTH_LEVEL_IDS[number];
 mysticArcanum8Id:typeof WARLOCK_EIGHTH_LEVEL_IDS[number];
 mysticArcanum9Id:typeof WARLOCK_NINTH_LEVEL_IDS[number];
 level18HitDieRoll:number;lessonsFeat?:'alert'|'savage_attacker';
 tomeCantripIds?:readonly string[];tomeRitualIds?:readonly string[];
}>;

/** 17→18: décima invocación; no se recuperan recursos ni se ganan conjuros preparados. */
export function advanceWarlockToLevelEighteen(input:GuidedWarlockInput,state:WarlockOneState,choices:WarlockLevelEighteenChoices):{
 input:GuidedWarlockInput;state:WarlockOneState;
}{
 if(input.level!==17||input.subclassId!=='fiend')throw new RangeError('Solo puedes subir a nivel 18 desde Brujo Infernal de nivel 17');
 const previous=makeWarlockCharacterSnapshot(input,state);
 if(!Array.isArray(choices.invocations)||choices.invocations.length!==10||!hasValidWarlockInvocationMultiplicity(choices.invocations)||preservedWarlockInvocations(input.invocations,choices.invocations)<8)
  throw new RangeError('Elige diez invocaciones; añade una y sustituye como máximo una anterior');
 const selectedInvocations:readonly WarlockInvocationId[]=choices.invocations;
 if(selectedInvocations.some(id=>{const prerequisite=WARLOCK_INVOCATION_PREREQUISITES[id];return prerequisite!==undefined&&!selectedInvocations.includes(prerequisite);}))
  throw new RangeError('Debes conservar los prerrequisitos de todas las invocaciones elegidas');
 if(!Array.isArray(choices.cantripIds)||choices.cantripIds.length!==4||new Set(choices.cantripIds).size!==4||choices.cantripIds.filter(id=>input.cantripIds.includes(id)).length<3)
  throw new RangeError('Mantén cuatro trucos; sustituye como máximo uno');
 if(!Array.isArray(choices.preparedIds)||choices.preparedIds.length!==14||new Set(choices.preparedIds).size!==14||choices.preparedIds.filter(id=>input.preparedIds.includes(id)).length<13)
  throw new RangeError('Mantén catorce conjuros preparados; sustituye como máximo uno');
 if(!(WARLOCK_SIXTH_LEVEL_IDS as readonly string[]).includes(choices.mysticArcanum6Id)||
    !(WARLOCK_SEVENTH_LEVEL_IDS as readonly string[]).includes(choices.mysticArcanum7Id)||
    !(WARLOCK_EIGHTH_LEVEL_IDS as readonly string[]).includes(choices.mysticArcanum8Id)||
    !(WARLOCK_NINTH_LEVEL_IDS as readonly string[]).includes(choices.mysticArcanum9Id))
  throw new RangeError('Todos los Arcanum deben proceder de la lista del Brujo SRD');
 if(Number(choices.mysticArcanum6Id!==input.mysticArcanum6Id)+Number(choices.mysticArcanum7Id!==input.mysticArcanum7Id)+Number(choices.mysticArcanum8Id!==input.mysticArcanum8Id)+Number(choices.mysticArcanum9Id!==input.mysticArcanum9Id)>1)
  throw new RangeError('Solo puedes sustituir un Arcanum místico al subir a nivel 18');
 const history:WarlockLevelSeventeenHistory={
  invocations:[...input.invocations],invocationOptions:input.invocationOptions,cantripIds:[...input.cantripIds],preparedIds:[...input.preparedIds],
  mysticArcanum6Id:input.mysticArcanum6Id!,mysticArcanum7Id:input.mysticArcanum7Id!,mysticArcanum8Id:input.mysticArcanum8Id!,mysticArcanum9Id:input.mysticArcanum9Id!,
  lessonsFeat:input.lessonsFeat,pactWeaponId:input.pactWeaponId,tomeCantripIds:input.tomeCantripIds,tomeRitualIds:input.tomeRitualIds,
  mageArmorActive:previous.warlockState.mageArmorActive,tomePresent:previous.warlockState.tomePresent,
  familiarForm:previous.warlockState.familiarForm,familiarName:previous.warlockState.familiarName,
  familiarInvestmentMovement:previous.warlockState.familiarInvestmentMovement,giftOfDepthsUsed:previous.warlockState.giftOfDepthsUsed,
  darkOnesOwnLuckUsed:previous.warlockState.darkOnesOwnLuckUsed,
  fiendishResilienceType:previous.warlockState.fiendishResilienceType,fiendishResiliencePending:previous.warlockState.fiendishResiliencePending,
 };
 const tome=selectedInvocations.includes('pact_of_tome');
 const chooseTome=(options:readonly {id:string}[],selected:readonly string[]|undefined,existing:readonly string[]|undefined,count:number,forbidden:readonly string[])=>
  selected??existing??options.filter(option=>!forbidden.includes(option.id)).slice(0,count).map(option=>option.id);
 const nextInput:GuidedWarlockInput={...input,level:18,level18HitDieRoll:choices.level18HitDieRoll,level18History:history,
  mysticArcanum6Id:choices.mysticArcanum6Id,mysticArcanum7Id:choices.mysticArcanum7Id,mysticArcanum8Id:choices.mysticArcanum8Id,mysticArcanum9Id:choices.mysticArcanum9Id,
  invocations:selectedInvocations,invocationOptions:resolveWarlockInvocationOptions(input,choices.invocations,choices.invocationOptions),cantripIds:choices.cantripIds,preparedIds:choices.preparedIds,
  lessonsFeat:selectedInvocations.includes('lessons_of_the_first_ones')?choices.lessonsFeat:undefined,
  pactWeaponId:selectedInvocations.includes('pact_of_blade')?input.pactWeaponId:undefined,
  tomeCantripIds:tome?chooseTome(TOME_CANTRIP_OPTIONS,choices.tomeCantripIds,input.tomeCantripIds,3,choices.cantripIds):undefined,
  tomeRitualIds:tome?chooseTome(TOME_RITUAL_OPTIONS,choices.tomeRitualIds,input.tomeRitualIds,2,choices.preparedIds):undefined,
 };
 const before=calculateWarlockOne(input,state),after=calculateWarlockOne(nextInput,state);
 const damage=before.maximumHitPoints-previous.warlockState.hitPointsCurrent;
 const nextState:WarlockOneState={...previous.warlockState,
  hitPointsCurrent:Math.max(0,Math.min(after.maximumHitPoints,after.maximumHitPoints-damage)),
  mageArmorActive:selectedInvocations.includes('armor_of_shadows')?state.mageArmorActive:false,
  tomePresent:tome&&input.invocations.includes('pact_of_tome')?state.tomePresent:false,
  familiarForm:selectedInvocations.includes('pact_of_chain')?state.familiarForm:null,
  familiarName:selectedInvocations.includes('pact_of_chain')?state.familiarName:'',
  familiarInvestmentMovement:selectedInvocations.includes('investment_of_the_chain_master')?state.familiarInvestmentMovement??'fly':undefined,
  giftOfDepthsUsed:selectedInvocations.includes('gift_of_the_depths')?state.giftOfDepthsUsed??false:undefined,
 };
 return {input:nextInput,state:makeWarlockCharacterSnapshot(nextInput,nextState).warlockState};
}

export type WarlockLevelNineteenChoices=Readonly<{
 invocations:readonly WarlockInvocationId[];invocationOptions?:readonly WarlockInvocationOption[];cantripIds:readonly string[];preparedIds:readonly string[];
 mysticArcanum6Id:typeof WARLOCK_SIXTH_LEVEL_IDS[number];
 mysticArcanum7Id:typeof WARLOCK_SEVENTH_LEVEL_IDS[number];
 mysticArcanum8Id:typeof WARLOCK_EIGHTH_LEVEL_IDS[number];
 mysticArcanum9Id:typeof WARLOCK_NINTH_LEVEL_IDS[number];
 epicBoon?:WarlockEpicBoonChoice;level19Feat?:GuidedWarlockInput['level19Feat'];level19HitDieRoll:number;
 lessonsFeat?:'alert'|'savage_attacker';tomeCantripIds?:readonly string[];tomeRitualIds?:readonly string[];
}>;

/** 18→19: dote épica y decimoquinto preparado, sin reponer consumos previos. */
export function advanceWarlockToLevelNineteen(input:GuidedWarlockInput,state:WarlockOneState,choices:WarlockLevelNineteenChoices):{
 input:GuidedWarlockInput;state:WarlockOneState;
}{
 if(input.level!==18||input.subclassId!=='fiend')throw new RangeError('Solo puedes subir a nivel 19 desde Brujo Infernal de nivel 18');
 if(Boolean(choices.epicBoon)===Boolean(choices.level19Feat))throw new RangeError('Elige un beneficio épico o una dote alternativa de nivel 19');
 const previous=makeWarlockCharacterSnapshot(input,state);
 if(!Array.isArray(choices.invocations)||choices.invocations.length!==10||!hasValidWarlockInvocationMultiplicity(choices.invocations)||preservedWarlockInvocations(input.invocations,choices.invocations)<9)
  throw new RangeError('Mantén diez invocaciones; sustituye como máximo una anterior');
 const selectedInvocations:readonly WarlockInvocationId[]=choices.invocations;
 if(selectedInvocations.some(id=>{const prerequisite=WARLOCK_INVOCATION_PREREQUISITES[id];return prerequisite!==undefined&&!selectedInvocations.includes(prerequisite);}))
  throw new RangeError('Debes conservar los prerrequisitos de las invocaciones');
 if(!Array.isArray(choices.cantripIds)||choices.cantripIds.length!==4||new Set(choices.cantripIds).size!==4||choices.cantripIds.filter(id=>input.cantripIds.includes(id)).length<3)
  throw new RangeError('Mantén cuatro trucos; sustituye como máximo uno');
 if(!Array.isArray(choices.preparedIds)||choices.preparedIds.length!==15||new Set(choices.preparedIds).size!==15||choices.preparedIds.filter(id=>input.preparedIds.includes(id)).length<13)
  throw new RangeError('Elige quince preparados ordinarios; conserva al menos trece de los catorce anteriores');
 if(!(WARLOCK_SIXTH_LEVEL_IDS as readonly string[]).includes(choices.mysticArcanum6Id)||
    !(WARLOCK_SEVENTH_LEVEL_IDS as readonly string[]).includes(choices.mysticArcanum7Id)||
    !(WARLOCK_EIGHTH_LEVEL_IDS as readonly string[]).includes(choices.mysticArcanum8Id)||
    !(WARLOCK_NINTH_LEVEL_IDS as readonly string[]).includes(choices.mysticArcanum9Id))
  throw new RangeError('Todos los Arcanum deben proceder de la lista del Brujo SRD');
 if(Number(choices.mysticArcanum6Id!==input.mysticArcanum6Id)+Number(choices.mysticArcanum7Id!==input.mysticArcanum7Id)+Number(choices.mysticArcanum8Id!==input.mysticArcanum8Id)+Number(choices.mysticArcanum9Id!==input.mysticArcanum9Id)>1)
  throw new RangeError('Solo puedes sustituir un Arcanum místico en nivel 19');
 const history:WarlockLevelEighteenHistory={
  invocations:[...input.invocations],invocationOptions:input.invocationOptions,cantripIds:[...input.cantripIds],preparedIds:[...input.preparedIds],
  mysticArcanum6Id:input.mysticArcanum6Id!,mysticArcanum7Id:input.mysticArcanum7Id!,mysticArcanum8Id:input.mysticArcanum8Id!,mysticArcanum9Id:input.mysticArcanum9Id!,
  lessonsFeat:input.lessonsFeat,pactWeaponId:input.pactWeaponId,tomeCantripIds:input.tomeCantripIds,tomeRitualIds:input.tomeRitualIds,
  mageArmorActive:previous.warlockState.mageArmorActive,tomePresent:previous.warlockState.tomePresent,
  familiarForm:previous.warlockState.familiarForm,familiarName:previous.warlockState.familiarName,
  familiarInvestmentMovement:previous.warlockState.familiarInvestmentMovement,giftOfDepthsUsed:previous.warlockState.giftOfDepthsUsed,
  darkOnesOwnLuckUsed:previous.warlockState.darkOnesOwnLuckUsed,
  fiendishResilienceType:previous.warlockState.fiendishResilienceType,fiendishResiliencePending:previous.warlockState.fiendishResiliencePending,
 };
 const tome=selectedInvocations.includes('pact_of_tome');
 const chooseTome=(options:readonly {id:string}[],selected:readonly string[]|undefined,existing:readonly string[]|undefined,count:number,forbidden:readonly string[])=>
  selected??existing??options.filter(option=>!forbidden.includes(option.id)).slice(0,count).map(option=>option.id);
 const nextInput:GuidedWarlockInput={...input,level:19,level19HitDieRoll:choices.level19HitDieRoll,level19History:history,epicBoon:choices.epicBoon,level19Feat:choices.level19Feat,
  mysticArcanum6Id:choices.mysticArcanum6Id,mysticArcanum7Id:choices.mysticArcanum7Id,mysticArcanum8Id:choices.mysticArcanum8Id,mysticArcanum9Id:choices.mysticArcanum9Id,
  invocations:selectedInvocations,invocationOptions:resolveWarlockInvocationOptions(input,choices.invocations,choices.invocationOptions),cantripIds:choices.cantripIds,preparedIds:choices.preparedIds,
  lessonsFeat:selectedInvocations.includes('lessons_of_the_first_ones')?choices.lessonsFeat:undefined,
  pactWeaponId:selectedInvocations.includes('pact_of_blade')?input.pactWeaponId:undefined,
  tomeCantripIds:tome?chooseTome(TOME_CANTRIP_OPTIONS,choices.tomeCantripIds,input.tomeCantripIds,3,choices.cantripIds):undefined,
  tomeRitualIds:tome?chooseTome(TOME_RITUAL_OPTIONS,choices.tomeRitualIds,input.tomeRitualIds,2,choices.preparedIds):undefined,
 };
 const before=calculateWarlockOne(input,state),after=calculateWarlockOne(nextInput,state);
 const damage=before.maximumHitPoints-previous.warlockState.hitPointsCurrent;
 const nextState:WarlockOneState={...previous.warlockState,
  hitPointsCurrent:Math.max(0,Math.min(after.maximumHitPoints,after.maximumHitPoints-damage)),
  mageArmorActive:selectedInvocations.includes('armor_of_shadows')?state.mageArmorActive:false,
  tomePresent:tome&&input.invocations.includes('pact_of_tome')?state.tomePresent:false,
  familiarForm:selectedInvocations.includes('pact_of_chain')?state.familiarForm:null,
  familiarName:selectedInvocations.includes('pact_of_chain')?state.familiarName:'',
  familiarInvestmentMovement:selectedInvocations.includes('investment_of_the_chain_master')?state.familiarInvestmentMovement??'fly':undefined,
  giftOfDepthsUsed:selectedInvocations.includes('gift_of_the_depths')?state.giftOfDepthsUsed??false:undefined,
 };
 return {input:nextInput,state:makeWarlockCharacterSnapshot(nextInput,nextState).warlockState};
}

export type WarlockLevelTwentyChoices=Readonly<{
 invocations:readonly WarlockInvocationId[];invocationOptions?:readonly WarlockInvocationOption[];cantripIds:readonly string[];preparedIds:readonly string[];
 mysticArcanum6Id:typeof WARLOCK_SIXTH_LEVEL_IDS[number];
 mysticArcanum7Id:typeof WARLOCK_SEVENTH_LEVEL_IDS[number];
 mysticArcanum8Id:typeof WARLOCK_EIGHTH_LEVEL_IDS[number];
 mysticArcanum9Id:typeof WARLOCK_NINTH_LEVEL_IDS[number];
 level20HitDieRoll:number;lessonsFeat?:'alert'|'savage_attacker';
 tomeCantripIds?:readonly string[];tomeRitualIds?:readonly string[];
}>;

/** 19→20: Maestro sobrenatural mejora Astucia mágica; el resto se mantiene. */
export function advanceWarlockToLevelTwenty(input:GuidedWarlockInput,state:WarlockOneState,choices:WarlockLevelTwentyChoices):{
 input:GuidedWarlockInput;state:WarlockOneState;
}{
 if(input.level!==19||input.subclassId!=='fiend')throw new RangeError('Solo puedes subir a nivel 20 desde Brujo Infernal de nivel 19');
 const previous=makeWarlockCharacterSnapshot(input,state);
 if(!Array.isArray(choices.invocations)||choices.invocations.length!==10||!hasValidWarlockInvocationMultiplicity(choices.invocations)||preservedWarlockInvocations(input.invocations,choices.invocations)<9)
  throw new RangeError('Mantén diez invocaciones; sustituye como máximo una anterior');
 const selectedInvocations:readonly WarlockInvocationId[]=choices.invocations;
 if(selectedInvocations.some(id=>{const prerequisite=WARLOCK_INVOCATION_PREREQUISITES[id];return prerequisite!==undefined&&!selectedInvocations.includes(prerequisite);}))
  throw new RangeError('Debes conservar los prerrequisitos de las invocaciones');
 if(!Array.isArray(choices.cantripIds)||choices.cantripIds.length!==4||new Set(choices.cantripIds).size!==4||choices.cantripIds.filter(id=>input.cantripIds.includes(id)).length<3)
  throw new RangeError('Mantén cuatro trucos; sustituye como máximo uno');
 if(!Array.isArray(choices.preparedIds)||choices.preparedIds.length!==15||new Set(choices.preparedIds).size!==15||choices.preparedIds.filter(id=>input.preparedIds.includes(id)).length<14)
  throw new RangeError('Mantén quince preparados ordinarios; sustituye como máximo uno');
 if(!(WARLOCK_SIXTH_LEVEL_IDS as readonly string[]).includes(choices.mysticArcanum6Id)||
    !(WARLOCK_SEVENTH_LEVEL_IDS as readonly string[]).includes(choices.mysticArcanum7Id)||
    !(WARLOCK_EIGHTH_LEVEL_IDS as readonly string[]).includes(choices.mysticArcanum8Id)||
    !(WARLOCK_NINTH_LEVEL_IDS as readonly string[]).includes(choices.mysticArcanum9Id))
  throw new RangeError('Todos los Arcanum deben proceder de la lista del Brujo SRD');
 if(Number(choices.mysticArcanum6Id!==input.mysticArcanum6Id)+Number(choices.mysticArcanum7Id!==input.mysticArcanum7Id)+Number(choices.mysticArcanum8Id!==input.mysticArcanum8Id)+Number(choices.mysticArcanum9Id!==input.mysticArcanum9Id)>1)
  throw new RangeError('Solo puedes sustituir un Arcanum místico en nivel 20');
 const history:WarlockLevelNineteenHistory={
  invocations:[...input.invocations],invocationOptions:input.invocationOptions,cantripIds:[...input.cantripIds],preparedIds:[...input.preparedIds],
  mysticArcanum6Id:input.mysticArcanum6Id!,mysticArcanum7Id:input.mysticArcanum7Id!,mysticArcanum8Id:input.mysticArcanum8Id!,mysticArcanum9Id:input.mysticArcanum9Id!,
  lessonsFeat:input.lessonsFeat,pactWeaponId:input.pactWeaponId,tomeCantripIds:input.tomeCantripIds,tomeRitualIds:input.tomeRitualIds,
  mageArmorActive:previous.warlockState.mageArmorActive,tomePresent:previous.warlockState.tomePresent,
  familiarForm:previous.warlockState.familiarForm,familiarName:previous.warlockState.familiarName,
  familiarInvestmentMovement:previous.warlockState.familiarInvestmentMovement,giftOfDepthsUsed:previous.warlockState.giftOfDepthsUsed,
  darkOnesOwnLuckUsed:previous.warlockState.darkOnesOwnLuckUsed,
  fiendishResilienceType:previous.warlockState.fiendishResilienceType,fiendishResiliencePending:previous.warlockState.fiendishResiliencePending,
 };
 const tome=selectedInvocations.includes('pact_of_tome');
 const chooseTome=(options:readonly {id:string}[],selected:readonly string[]|undefined,existing:readonly string[]|undefined,count:number,forbidden:readonly string[])=>
  selected??existing??options.filter(option=>!forbidden.includes(option.id)).slice(0,count).map(option=>option.id);
 const nextInput:GuidedWarlockInput={...input,level:20,level20HitDieRoll:choices.level20HitDieRoll,level20History:history,
  mysticArcanum6Id:choices.mysticArcanum6Id,mysticArcanum7Id:choices.mysticArcanum7Id,mysticArcanum8Id:choices.mysticArcanum8Id,mysticArcanum9Id:choices.mysticArcanum9Id,
  invocations:selectedInvocations,invocationOptions:resolveWarlockInvocationOptions(input,choices.invocations,choices.invocationOptions),cantripIds:choices.cantripIds,preparedIds:choices.preparedIds,
  lessonsFeat:selectedInvocations.includes('lessons_of_the_first_ones')?choices.lessonsFeat:undefined,
  pactWeaponId:selectedInvocations.includes('pact_of_blade')?input.pactWeaponId:undefined,
  tomeCantripIds:tome?chooseTome(TOME_CANTRIP_OPTIONS,choices.tomeCantripIds,input.tomeCantripIds,3,choices.cantripIds):undefined,
  tomeRitualIds:tome?chooseTome(TOME_RITUAL_OPTIONS,choices.tomeRitualIds,input.tomeRitualIds,2,choices.preparedIds):undefined,
 };
 const before=calculateWarlockOne(input,state),after=calculateWarlockOne(nextInput,state);
 const damage=before.maximumHitPoints-previous.warlockState.hitPointsCurrent;
 const nextState:WarlockOneState={...previous.warlockState,
  hitPointsCurrent:Math.max(0,Math.min(after.maximumHitPoints,after.maximumHitPoints-damage)),
  mageArmorActive:selectedInvocations.includes('armor_of_shadows')?state.mageArmorActive:false,
  tomePresent:tome&&input.invocations.includes('pact_of_tome')?state.tomePresent:false,
  familiarForm:selectedInvocations.includes('pact_of_chain')?state.familiarForm:null,
  familiarName:selectedInvocations.includes('pact_of_chain')?state.familiarName:'',
  familiarInvestmentMovement:selectedInvocations.includes('investment_of_the_chain_master')?state.familiarInvestmentMovement??'fly':undefined,
  giftOfDepthsUsed:selectedInvocations.includes('gift_of_the_depths')?state.giftOfDepthsUsed??false:undefined,
 };
 return {input:nextInput,state:makeWarlockCharacterSnapshot(nextInput,nextState).warlockState};
}

/** El descenso comparte el mismo LevelDownDialog de Guerrero/Mago.
 * Como la lista histórica del nivel 1 no se guardaba en los snapshots previos,
 * retiene la primera invocación legal y los dos primeros conjuros/trucos.
 * La vista previa lo explica ANTES de confirmar; nunca muta el origen.
 */
export function previewWarlockLevelDown(input:GuidedWarlockInput,state:WarlockOneState){
 if(input.level===20){
  const previous=makeWarlockCharacterSnapshot(input,state),history=input.level20History;
  if(!history)throw new RangeError('No hay historial para regresar al nivel 19');
  const {level20HitDieRoll,level20History,invocations,cantripIds,preparedIds,lessonsFeat,pactWeaponId,tomeCantripIds,tomeRitualIds,mysticArcanum6Id,mysticArcanum7Id,mysticArcanum8Id,mysticArcanum9Id,...rest}=input;
  void level20HitDieRoll;void level20History;void invocations;void cantripIds;void preparedIds;void lessonsFeat;void pactWeaponId;void tomeCantripIds;void tomeRitualIds;void mysticArcanum6Id;void mysticArcanum7Id;void mysticArcanum8Id;void mysticArcanum9Id;
  const nextInput:GuidedWarlockInput={...rest,level:19,invocations:history.invocations,invocationOptions:history.invocationOptions,cantripIds:history.cantripIds,preparedIds:history.preparedIds,
   mysticArcanum6Id:history.mysticArcanum6Id,mysticArcanum7Id:history.mysticArcanum7Id,mysticArcanum8Id:history.mysticArcanum8Id,mysticArcanum9Id:history.mysticArcanum9Id,
   ...(history.lessonsFeat?{lessonsFeat:history.lessonsFeat}:{}),
   ...(history.pactWeaponId?{pactWeaponId:history.pactWeaponId}:{}),
   ...(history.tomeCantripIds?{tomeCantripIds:history.tomeCantripIds}:{}),
   ...(history.tomeRitualIds?{tomeRitualIds:history.tomeRitualIds}:{}),
  };
  const before=calculateWarlockOne(input,state),after=calculateWarlockOne(nextInput,state),oldState=previous.warlockState;
  const nextState:WarlockOneState={...oldState,
   hitPointsCurrent:Math.max(0,Math.min(after.maximumHitPoints,oldState.hitPointsCurrent-(before.maximumHitPoints-after.maximumHitPoints))),
   mageArmorActive:history.mageArmorActive,tomePresent:history.tomePresent,
   familiarForm:history.familiarForm,familiarName:history.familiarName,
   familiarInvestmentMovement:history.familiarInvestmentMovement,giftOfDepthsUsed:history.giftOfDepthsUsed,
   darkOnesOwnLuckUsed:Math.min(oldState.darkOnesOwnLuckUsed??0,warlockDarkOnesOwnLuckMaximum(nextInput)),
  };
  const snapshot=makeWarlockCharacterSnapshot(nextInput,nextState);
  const summary:LevelDownSummary={className:'Brujo',fromLevel:20,toLevel:19,
   lost:[{title:'Maestro sobrenatural',description:'Astucia mágica vuelve a recuperar como máximo dos ranuras de Pacto gastadas, en lugar de todas.'}],
   changes:[{title:'Puntos de golpe',description:`PG máximos: ${before.maximumHitPoints} → ${after.maximumHitPoints}. PG actuales: ${oldState.hitPointsCurrent} → ${snapshot.warlockState.hitPointsCurrent}.`},
    {title:'Elecciones mágicas',description:'Se restauran las diez invocaciones, cuatro trucos, quince preparados y cuatro Arcanum previos al nivel 20.'}],
   preserved:['Beneficio épico de nivel 19 y sus efectos pasivos','Cuatro ranuras de Pacto y todos sus gastos o recuperaciones anteriores','Consumo de Astucia mágica, Arcanum y demás recursos compatibles'],
  };
  return {...summary,snapshot};
 }
 if(input.level===19){
  const previous=makeWarlockCharacterSnapshot(input,state),history=input.level19History;
  if(!history)throw new RangeError('No hay historial para regresar al nivel 18');
  const {level19HitDieRoll,level19History,epicBoon,level19Feat,invocations,cantripIds,preparedIds,lessonsFeat,pactWeaponId,tomeCantripIds,tomeRitualIds,mysticArcanum6Id,mysticArcanum7Id,mysticArcanum8Id,mysticArcanum9Id,...rest}=input;
  void level19HitDieRoll;void level19History;void epicBoon;void level19Feat;void invocations;void cantripIds;void preparedIds;void lessonsFeat;void pactWeaponId;void tomeCantripIds;void tomeRitualIds;void mysticArcanum6Id;void mysticArcanum7Id;void mysticArcanum8Id;void mysticArcanum9Id;
  const nextInput:GuidedWarlockInput={...rest,level:18,invocations:history.invocations,invocationOptions:history.invocationOptions,cantripIds:history.cantripIds,preparedIds:history.preparedIds,
   mysticArcanum6Id:history.mysticArcanum6Id,mysticArcanum7Id:history.mysticArcanum7Id,mysticArcanum8Id:history.mysticArcanum8Id,mysticArcanum9Id:history.mysticArcanum9Id,
   ...(history.lessonsFeat?{lessonsFeat:history.lessonsFeat}:{}),
   ...(history.pactWeaponId?{pactWeaponId:history.pactWeaponId}:{}),
   ...(history.tomeCantripIds?{tomeCantripIds:history.tomeCantripIds}:{}),
   ...(history.tomeRitualIds?{tomeRitualIds:history.tomeRitualIds}:{}),
  };
  const before=calculateWarlockOne(input,state),after=calculateWarlockOne(nextInput,state),oldState=previous.warlockState;
  const nextState:WarlockOneState={...oldState,
   hitPointsCurrent:Math.max(0,Math.min(after.maximumHitPoints,oldState.hitPointsCurrent-(before.maximumHitPoints-after.maximumHitPoints))),
   mageArmorActive:history.mageArmorActive,tomePresent:history.tomePresent,
   familiarForm:history.familiarForm,familiarName:history.familiarName,
   familiarInvestmentMovement:history.familiarInvestmentMovement,giftOfDepthsUsed:history.giftOfDepthsUsed,
   darkOnesOwnLuckUsed:Math.min(oldState.darkOnesOwnLuckUsed??0,warlockDarkOnesOwnLuckMaximum(nextInput)),
  };
  const snapshot=makeWarlockCharacterSnapshot(nextInput,nextState);
  const summary:LevelDownSummary={className:'Brujo',fromLevel:19,toLevel:18,
   lost:[{title:'Beneficio épico',description:'La dote épica y su aumento de +1 a una característica dejan de aplicarse.'},
    {title:'Decimoquinto conjuro preparado',description:'Se recuperan los catorce preparados originales del nivel 18.'}],
   changes:[{title:'Puntos de golpe',description:`PG máximos: ${before.maximumHitPoints} → ${after.maximumHitPoints}. PG actuales: ${oldState.hitPointsCurrent} → ${snapshot.warlockState.hitPointsCurrent}.`},
    {title:'Elecciones mágicas',description:'Se restauran las diez invocaciones, cuatro trucos y los cuatro Arcanum previos al nivel 19.'}],
   preserved:['Cuatro ranuras de Pacto de nivel 5 y sus gastos','Arcanum 6, 7, 8 y 9 y sus usos anteriores','Equipo, identidad, compañeros, inspiración y recursos compatibles'],
  };
  return {...summary,snapshot};
 }
 if(input.level===18){
  const previous=makeWarlockCharacterSnapshot(input,state),history=input.level18History;
  if(!history)throw new RangeError('No hay historial para regresar al nivel 17');
  const {level18HitDieRoll,level18History,invocations,cantripIds,preparedIds,lessonsFeat,pactWeaponId,tomeCantripIds,tomeRitualIds,mysticArcanum6Id,mysticArcanum7Id,mysticArcanum8Id,mysticArcanum9Id,...rest}=input;
  void level18HitDieRoll;void level18History;void invocations;void cantripIds;void preparedIds;void lessonsFeat;void pactWeaponId;void tomeCantripIds;void tomeRitualIds;void mysticArcanum6Id;void mysticArcanum7Id;void mysticArcanum8Id;void mysticArcanum9Id;
  const nextInput:GuidedWarlockInput={...rest,level:17,invocations:history.invocations,invocationOptions:history.invocationOptions,cantripIds:history.cantripIds,preparedIds:history.preparedIds,
   mysticArcanum6Id:history.mysticArcanum6Id,mysticArcanum7Id:history.mysticArcanum7Id,mysticArcanum8Id:history.mysticArcanum8Id,mysticArcanum9Id:history.mysticArcanum9Id,
   ...(history.lessonsFeat?{lessonsFeat:history.lessonsFeat}:{}),
   ...(history.pactWeaponId?{pactWeaponId:history.pactWeaponId}:{}),
   ...(history.tomeCantripIds?{tomeCantripIds:history.tomeCantripIds}:{}),
   ...(history.tomeRitualIds?{tomeRitualIds:history.tomeRitualIds}:{}),
  };
  const before=calculateWarlockOne(input,state),after=calculateWarlockOne(nextInput,state),oldState=previous.warlockState;
  const nextState:WarlockOneState={...oldState,
   hitPointsCurrent:Math.max(0,Math.min(after.maximumHitPoints,oldState.hitPointsCurrent-(before.maximumHitPoints-after.maximumHitPoints))),
   mageArmorActive:history.mageArmorActive,tomePresent:history.tomePresent,
   familiarForm:history.familiarForm,familiarName:history.familiarName,
   familiarInvestmentMovement:history.familiarInvestmentMovement,giftOfDepthsUsed:history.giftOfDepthsUsed,
   darkOnesOwnLuckUsed:Math.min(oldState.darkOnesOwnLuckUsed??0,warlockDarkOnesOwnLuckMaximum(nextInput)),
  };
  const snapshot=makeWarlockCharacterSnapshot(nextInput,nextState);
  const summary:LevelDownSummary={className:'Brujo',fromLevel:18,toLevel:17,
   lost:[{title:'Décima invocación',description:'Vuelves a nueve invocaciones con las elecciones originales del nivel 17.'}],
   changes:[{title:'Puntos de golpe',description:`PG máximos: ${before.maximumHitPoints} → ${after.maximumHitPoints}. PG actuales: ${oldState.hitPointsCurrent} → ${snapshot.warlockState.hitPointsCurrent}.`},
    {title:'Elecciones mágicas',description:'Se restauran la invocación, el truco, el preparado y el Arcanum previos a la subida.'}],
   preserved:['Cuatro ranuras de Pacto de nivel 5 y sus gastos','Arcanum 6, 7, 8 y 9 y sus usos anteriores','Identidad, equipo, compañeros, inspiración y recursos compatibles'],
  };
  return {...summary,snapshot};
 }
 if(input.level===17){
  const previous=makeWarlockCharacterSnapshot(input,state),history=input.level17History;
  if(!history)throw new RangeError('No hay historial para regresar al nivel 16');
  const {level17HitDieRoll,level17History,mysticArcanum9Id,invocations,cantripIds,preparedIds,lessonsFeat,pactWeaponId,tomeCantripIds,tomeRitualIds,mysticArcanum6Id,mysticArcanum7Id,mysticArcanum8Id,...rest}=input;
  void level17HitDieRoll;void level17History;void mysticArcanum9Id;void invocations;void cantripIds;void preparedIds;void lessonsFeat;void pactWeaponId;void tomeCantripIds;void tomeRitualIds;void mysticArcanum6Id;void mysticArcanum7Id;void mysticArcanum8Id;
  const nextInput:GuidedWarlockInput={...rest,level:16,invocations:history.invocations,invocationOptions:history.invocationOptions,cantripIds:history.cantripIds,preparedIds:history.preparedIds,
   mysticArcanum6Id:history.mysticArcanum6Id,mysticArcanum7Id:history.mysticArcanum7Id,mysticArcanum8Id:history.mysticArcanum8Id,
   ...(history.lessonsFeat?{lessonsFeat:history.lessonsFeat}:{}),
   ...(history.pactWeaponId?{pactWeaponId:history.pactWeaponId}:{}),
   ...(history.tomeCantripIds?{tomeCantripIds:history.tomeCantripIds}:{}),
   ...(history.tomeRitualIds?{tomeRitualIds:history.tomeRitualIds}:{}),
  };
  const before=calculateWarlockOne(input,state),after=calculateWarlockOne(nextInput,state),oldState=previous.warlockState;
  const {fourthPactSlotSpent,mysticArcanum9Used,...restState}=oldState;
  void fourthPactSlotSpent;void mysticArcanum9Used;
  const nextState:WarlockOneState={...restState,
   hitPointsCurrent:Math.max(0,Math.min(after.maximumHitPoints,oldState.hitPointsCurrent-(before.maximumHitPoints-after.maximumHitPoints))),
   mageArmorActive:history.mageArmorActive,tomePresent:history.tomePresent,
   familiarForm:history.familiarForm,familiarName:history.familiarName,
   familiarInvestmentMovement:history.familiarInvestmentMovement,giftOfDepthsUsed:history.giftOfDepthsUsed,
   darkOnesOwnLuckUsed:Math.min(oldState.darkOnesOwnLuckUsed??0,warlockDarkOnesOwnLuckMaximum(nextInput)),
  };
  const snapshot=makeWarlockCharacterSnapshot(nextInput,nextState);
  const summary:LevelDownSummary={className:'Brujo',fromLevel:17,toLevel:16,
   lost:[{title:'Arcanum místico de nivel 9',description:'Se retira el conjuro elegido y su uso independiente, disponible una vez por descanso largo.'},
    {title:'Cuarta ranura de Pacto',description:'Regresas a tres ranuras de nivel 5. El gasto de la cuarta ranura se elimina.'},
    {title:'Competencia +6',description:'Vuelves a +5; se recalculan los ataques, las salvaciones, las pruebas y la CD de conjuro.'}],
   changes:[{title:'Puntos de golpe',description:`PG máximos: ${before.maximumHitPoints} → ${after.maximumHitPoints}. PG actuales: ${oldState.hitPointsCurrent} → ${snapshot.warlockState.hitPointsCurrent}.`},
    {title:'Magia conocida',description:'Recuperas los trece preparados anteriores, las nueve invocaciones y los Arcanum de niveles 6, 7 y 8.'}],
   preserved:['Identidad, equipo, compañeros e inspiración','Gastos de las tres ranuras anteriores, Arcanum 6, 7 y 8 y Arrojar al infierno','Mejoras previas, historial y daño compatible'],
  };
  return {...summary,snapshot};
 }
 if(input.level===16){
  const previous=makeWarlockCharacterSnapshot(input,state),history=input.level16History;
  if(!history)throw new RangeError('No hay historial para regresar al nivel 15');
  const {level16HitDieRoll,level16Improvement,level16History,invocations,cantripIds,preparedIds,lessonsFeat,pactWeaponId,tomeCantripIds,tomeRitualIds,mysticArcanum6Id,mysticArcanum7Id,mysticArcanum8Id,...rest}=input;
  void level16HitDieRoll;void level16Improvement;void level16History;void invocations;void cantripIds;void preparedIds;void lessonsFeat;void pactWeaponId;void tomeCantripIds;void tomeRitualIds;void mysticArcanum6Id;void mysticArcanum7Id;void mysticArcanum8Id;
  const nextInput:GuidedWarlockInput={...rest,level:15,invocations:history.invocations,invocationOptions:history.invocationOptions,cantripIds:history.cantripIds,preparedIds:history.preparedIds,
   mysticArcanum6Id:history.mysticArcanum6Id,mysticArcanum7Id:history.mysticArcanum7Id,mysticArcanum8Id:history.mysticArcanum8Id,
   ...(history.lessonsFeat?{lessonsFeat:history.lessonsFeat}:{}),
   ...(history.pactWeaponId?{pactWeaponId:history.pactWeaponId}:{}),
   ...(history.tomeCantripIds?{tomeCantripIds:history.tomeCantripIds}:{}),
   ...(history.tomeRitualIds?{tomeRitualIds:history.tomeRitualIds}:{}),
  };
  const before=calculateWarlockOne(input,state),after=calculateWarlockOne(nextInput,state),oldState=previous.warlockState;
  const nextState:WarlockOneState={...oldState,
   hitPointsCurrent:Math.max(0,Math.min(after.maximumHitPoints,oldState.hitPointsCurrent-(before.maximumHitPoints-after.maximumHitPoints))),
   mageArmorActive:history.mageArmorActive,tomePresent:history.tomePresent,
   familiarForm:history.familiarForm,familiarName:history.familiarName,
   familiarInvestmentMovement:history.familiarInvestmentMovement,giftOfDepthsUsed:history.giftOfDepthsUsed,
   darkOnesOwnLuckUsed:Math.min(oldState.darkOnesOwnLuckUsed??0,warlockDarkOnesOwnLuckMaximum(nextInput)),
  };
  const snapshot=makeWarlockCharacterSnapshot(nextInput,nextState);
  const summary:LevelDownSummary={className:'Brujo',fromLevel:16,toLevel:15,
   lost:[{title:'Mejora de característica de nivel 16',description:'Se revierte la dote y se recalculan características, bonificaciones, CD y puntos de golpe.'}],
   changes:[{title:'Puntos de golpe',description:`PG máximos: ${before.maximumHitPoints} → ${after.maximumHitPoints}. PG actuales: ${oldState.hitPointsCurrent} → ${snapshot.warlockState.hitPointsCurrent}.`},
    {title:'Elecciones del nivel 15',description:'Se restauran exactamente las nueve invocaciones, los cuatro trucos, trece preparados y tres Arcanum anteriores.'}],
   preserved:['Identidad, inventario, compañeros e inspiración','Gastos de las tres ranuras y de los Arcanum 6, 7 y 8','Arrojar al infierno, recursos del patrón e historial previo'],
  };
  return {...summary,snapshot};
 }
 if(input.level===15){
  const previous=makeWarlockCharacterSnapshot(input,state),history=input.level15History;
  if(!history)throw new RangeError('No hay historial para regresar al nivel 14');
  const {level15HitDieRoll,level15History,mysticArcanum8Id,invocations,cantripIds,preparedIds,lessonsFeat,pactWeaponId,tomeCantripIds,tomeRitualIds,mysticArcanum6Id,mysticArcanum7Id,...rest}=input;
  void level15HitDieRoll;void level15History;void mysticArcanum8Id;void invocations;void cantripIds;void preparedIds;void lessonsFeat;void pactWeaponId;void tomeCantripIds;void tomeRitualIds;void mysticArcanum6Id;void mysticArcanum7Id;
  const nextInput:GuidedWarlockInput={...rest,level:14,invocations:history.invocations,invocationOptions:history.invocationOptions,cantripIds:history.cantripIds,preparedIds:history.preparedIds,
   mysticArcanum6Id:history.mysticArcanum6Id,mysticArcanum7Id:history.mysticArcanum7Id,
   ...(history.lessonsFeat?{lessonsFeat:history.lessonsFeat}:{}),
   ...(history.pactWeaponId?{pactWeaponId:history.pactWeaponId}:{}),
   ...(history.tomeCantripIds?{tomeCantripIds:history.tomeCantripIds}:{}),
   ...(history.tomeRitualIds?{tomeRitualIds:history.tomeRitualIds}:{}),
  };
  const before=calculateWarlockOne(input,state),after=calculateWarlockOne(nextInput,state),oldState=previous.warlockState;
  const {mysticArcanum8Used,...restState}=oldState;void mysticArcanum8Used;
  const nextState:WarlockOneState={...restState,
   hitPointsCurrent:Math.max(0,Math.min(after.maximumHitPoints,oldState.hitPointsCurrent-(before.maximumHitPoints-after.maximumHitPoints))),
   mageArmorActive:history.mageArmorActive,tomePresent:history.tomePresent,
   familiarForm:history.familiarForm,familiarName:history.familiarName,
   familiarInvestmentMovement:history.familiarInvestmentMovement,giftOfDepthsUsed:history.giftOfDepthsUsed,
   darkOnesOwnLuckUsed:Math.min(oldState.darkOnesOwnLuckUsed??0,warlockDarkOnesOwnLuckMaximum(nextInput)),
  };
  const snapshot=makeWarlockCharacterSnapshot(nextInput,nextState);
  const summary:LevelDownSummary={className:'Brujo',fromLevel:15,toLevel:14,
   lost:[{title:'Arcanum místico de nivel 8',description:'Se retira el conjuro de nivel 8 y su uso independiente por descanso largo.'},
    {title:'Novena invocación sobrenatural',description:'Se restaura el conjunto de ocho invocaciones del nivel 14; Vista de bruja deja de estar disponible.'}],
   changes:[{title:'Puntos de golpe',description:`PG máximos: ${before.maximumHitPoints} → ${after.maximumHitPoints}. PG actuales: ${oldState.hitPointsCurrent} → ${snapshot.warlockState.hitPointsCurrent}.`},
    {title:'Elecciones mágicas',description:'Restauras doce conjuros preparados, cuatro trucos y las elecciones anteriores de Arcanum de niveles 6 y 7.'}],
   preserved:['Identidad, equipo, compañeros e inspiración','Tres ranuras de Pacto y gastos de los Arcanum 6 y 7','Arrojar al infierno, recursos infernales e historial previo'],
  };
  return {...summary,snapshot};
 }
 if(input.level===14){
  const previous=makeWarlockCharacterSnapshot(input,state),history=input.level14History;
  if(!history)throw new RangeError('No hay historial para regresar al nivel 13');
  const {level14HitDieRoll,level14History,invocations,cantripIds,preparedIds,lessonsFeat,pactWeaponId,tomeCantripIds,tomeRitualIds,mysticArcanum6Id,mysticArcanum7Id,...rest}=input;
  void level14HitDieRoll;void level14History;void invocations;void cantripIds;void preparedIds;void lessonsFeat;void pactWeaponId;void tomeCantripIds;void tomeRitualIds;void mysticArcanum6Id;void mysticArcanum7Id;
  const nextInput:GuidedWarlockInput={...rest,level:13,invocations:history.invocations,invocationOptions:history.invocationOptions,cantripIds:history.cantripIds,preparedIds:history.preparedIds,
   mysticArcanum6Id:history.mysticArcanum6Id,mysticArcanum7Id:history.mysticArcanum7Id,
   ...(history.lessonsFeat?{lessonsFeat:history.lessonsFeat}:{}),
   ...(history.pactWeaponId?{pactWeaponId:history.pactWeaponId}:{}),
   ...(history.tomeCantripIds?{tomeCantripIds:history.tomeCantripIds}:{}),
   ...(history.tomeRitualIds?{tomeRitualIds:history.tomeRitualIds}:{}),
  };
  const before=calculateWarlockOne(input,state),after=calculateWarlockOne(nextInput,state),oldState=previous.warlockState;
  const {hurlThroughHellUsed,...restState}=oldState;void hurlThroughHellUsed;
  const nextState:WarlockOneState={...restState,
   hitPointsCurrent:Math.max(0,Math.min(after.maximumHitPoints,oldState.hitPointsCurrent-(before.maximumHitPoints-after.maximumHitPoints))),
   mageArmorActive:history.mageArmorActive,tomePresent:history.tomePresent,
   familiarForm:history.familiarForm,familiarName:history.familiarName,
   familiarInvestmentMovement:history.familiarInvestmentMovement,giftOfDepthsUsed:history.giftOfDepthsUsed,
   darkOnesOwnLuckUsed:Math.min(oldState.darkOnesOwnLuckUsed??0,warlockDarkOnesOwnLuckMaximum(nextInput)),
  };
  const snapshot=makeWarlockCharacterSnapshot(nextInput,nextState);
  const summary:LevelDownSummary={className:'Brujo',fromLevel:14,toLevel:13,
   lost:[{title:'Arrojar al infierno',description:'Se retira el rasgo de nivel 14 y su recurso por descanso largo o ranura de Pacto.'}],
   changes:[{title:'Puntos de golpe',description:`PG máximos: ${before.maximumHitPoints} → ${after.maximumHitPoints}. PG actuales: ${oldState.hitPointsCurrent} → ${snapshot.warlockState.hitPointsCurrent}.`},
    {title:'Elecciones de conjuros',description:'Se restauran los trucos, preparados, invocaciones y Arcanum de niveles 6 y 7 del nivel 13.'}],
   preserved:['Identidad, equipo, compañeros e inspiración','Tres ranuras de Pacto, Arcanum y restantes recursos con sus gastos','Historial anterior y daño compatible'],
  };
  return {...summary,snapshot};
 }
 if(input.level===13){
  const previous=makeWarlockCharacterSnapshot(input,state),history=input.level13History;
  if(!history)throw new RangeError('No hay historial para regresar al nivel 12');
  const {level13HitDieRoll,level13History,mysticArcanum7Id,invocations,cantripIds,preparedIds,lessonsFeat,pactWeaponId,tomeCantripIds,tomeRitualIds,mysticArcanum6Id,...rest}=input;
  void level13HitDieRoll;void level13History;void mysticArcanum7Id;void invocations;void cantripIds;void preparedIds;void lessonsFeat;void pactWeaponId;void tomeCantripIds;void tomeRitualIds;void mysticArcanum6Id;
  const nextInput:GuidedWarlockInput={...rest,level:12,invocations:history.invocations,invocationOptions:history.invocationOptions,cantripIds:history.cantripIds,preparedIds:history.preparedIds,
   mysticArcanum6Id:history.mysticArcanum6Id,
   ...(history.lessonsFeat?{lessonsFeat:history.lessonsFeat}:{}),
   ...(history.pactWeaponId?{pactWeaponId:history.pactWeaponId}:{}),
   ...(history.tomeCantripIds?{tomeCantripIds:history.tomeCantripIds}:{}),
   ...(history.tomeRitualIds?{tomeRitualIds:history.tomeRitualIds}:{}),
  };
  const before=calculateWarlockOne(input,state),after=calculateWarlockOne(nextInput,state),oldState=previous.warlockState;
  const {mysticArcanum7Used,...restState}=oldState;void mysticArcanum7Used;
  const nextState:WarlockOneState={...restState,
   hitPointsCurrent:Math.max(0,Math.min(after.maximumHitPoints,oldState.hitPointsCurrent-(before.maximumHitPoints-after.maximumHitPoints))),
   mageArmorActive:history.mageArmorActive,tomePresent:history.tomePresent,
   familiarForm:history.familiarForm,familiarName:history.familiarName,
   familiarInvestmentMovement:history.familiarInvestmentMovement,giftOfDepthsUsed:history.giftOfDepthsUsed,
   darkOnesOwnLuckUsed:Math.min(oldState.darkOnesOwnLuckUsed??0,warlockDarkOnesOwnLuckMaximum(nextInput)),
  };
  const snapshot=makeWarlockCharacterSnapshot(nextInput,nextState);
  const summary:LevelDownSummary={className:'Brujo',fromLevel:13,toLevel:12,
   lost:[
    {title:'Arcanum místico de nivel 7',description:'Se retiran el conjuro elegido y su uso independiente por descanso largo.'},
    {title:'Duodécimo preparado',description:'Se restauran las once preparaciones ordinarias originales y los cambios de invocaciones y trucos.'},
    {title:'Competencia +5',description:'La competencia vuelve a +4 y se recalculan salvaciones, ataques, habilidades y CD.'},
   ],changes:[
    {title:'Puntos de golpe',description:`PG máximos: ${before.maximumHitPoints} → ${after.maximumHitPoints}. PG actuales: ${oldState.hitPointsCurrent} → ${snapshot.warlockState.hitPointsCurrent}.`},
    {title:'Arcanum de nivel 6',description:'Recuperas la elección exacta anterior y conservas su estado de uso sin consumir ranuras de Pacto.'},
   ],preserved:['Identidad, inventario, compañeros e inspiración','Gastos de las tres ranuras, Arcanum de nivel 6, Astucia mágica y recursos infernales','Historial anterior, pactos y daño compatible'],
  };
  return {...summary,snapshot};
 }
 if(input.level===12){
  const previous=makeWarlockCharacterSnapshot(input,state),history=input.level12History;
  if(!history)throw new RangeError('No hay historial de elecciones para regresar al nivel 11');
  const {level12HitDieRoll,level12Improvement,level12History,invocations,cantripIds,preparedIds,lessonsFeat,pactWeaponId,tomeCantripIds,tomeRitualIds,mysticArcanum6Id,...rest}=input;
  void level12HitDieRoll;void level12Improvement;void level12History;void invocations;void cantripIds;void preparedIds;void lessonsFeat;void pactWeaponId;void tomeCantripIds;void tomeRitualIds;void mysticArcanum6Id;
  const nextInput:GuidedWarlockInput={...rest,level:11,invocations:history.invocations,invocationOptions:history.invocationOptions,cantripIds:history.cantripIds,preparedIds:history.preparedIds,
   mysticArcanum6Id:history.mysticArcanum6Id,
   ...(history.lessonsFeat?{lessonsFeat:history.lessonsFeat}:{}),
   ...(history.pactWeaponId?{pactWeaponId:history.pactWeaponId}:{}),
   ...(history.tomeCantripIds?{tomeCantripIds:history.tomeCantripIds}:{}),
   ...(history.tomeRitualIds?{tomeRitualIds:history.tomeRitualIds}:{}),
  };
  const before=calculateWarlockOne(input,state),after=calculateWarlockOne(nextInput,state),oldState=previous.warlockState;
  const nextState:WarlockOneState={...oldState,
   hitPointsCurrent:Math.max(0,Math.min(after.maximumHitPoints,oldState.hitPointsCurrent-(before.maximumHitPoints-after.maximumHitPoints))),
   mageArmorActive:history.mageArmorActive,tomePresent:history.tomePresent,
   familiarForm:history.familiarForm,familiarName:history.familiarName,
   familiarInvestmentMovement:history.familiarInvestmentMovement,giftOfDepthsUsed:history.giftOfDepthsUsed,
   darkOnesOwnLuckUsed:Math.min(oldState.darkOnesOwnLuckUsed??0,warlockDarkOnesOwnLuckMaximum(nextInput)),
  };
  const snapshot=makeWarlockCharacterSnapshot(nextInput,nextState);
  const summary:LevelDownSummary={className:'Brujo',fromLevel:12,toLevel:11,
   lost:[
    {title:'Mejora de característica · nivel 12',description:'Se retira el aumento de característica, y se recalculan todas las estadísticas relacionadas.'},
    {title:'Octava invocación y Hoja devoradora',description:'Se restaura el conjunto de siete invocaciones anterior; Hoja devoradora ya no permite tres ataques.'},
   ],changes:[
    {title:'Puntos de golpe',description:`PG máximos: ${before.maximumHitPoints} → ${after.maximumHitPoints}. PG actuales: ${oldState.hitPointsCurrent} → ${snapshot.warlockState.hitPointsCurrent}.`},
    {title:'Conjuros y Arcanum',description:'Vuelven las elecciones exactas de nivel 11, incluido el Arcanum de nivel 6 anterior.'},
   ],preserved:['Identidad, inventario, compañeros e inspiración','Gastos de las tres ranuras, Astucia mágica, Suerte del Oscuro y uso del Arcanum','Historial previo y daño compatible'],
  };
  return {...summary,snapshot};
 }
 if(input.level===11){
  const previous=makeWarlockCharacterSnapshot(input,state);
  const history=input.level11History;
  if(!history)throw new RangeError('No existe historial para regresar al nivel 10');
  const {level11HitDieRoll,level11History,mysticArcanum6Id,invocations,cantripIds,preparedIds,lessonsFeat,pactWeaponId,tomeCantripIds,tomeRitualIds,...rest}=input;
  void level11HitDieRoll;void level11History;void mysticArcanum6Id;void invocations;void cantripIds;void preparedIds;void lessonsFeat;void pactWeaponId;void tomeCantripIds;void tomeRitualIds;
  const nextInput:GuidedWarlockInput={...rest,level:10,
   invocations:history.invocations,invocationOptions:history.invocationOptions,cantripIds:history.cantripIds,preparedIds:history.preparedIds,
   ...(history.lessonsFeat?{lessonsFeat:history.lessonsFeat}:{}),
   ...(history.pactWeaponId?{pactWeaponId:history.pactWeaponId}:{}),
   ...(history.tomeCantripIds?{tomeCantripIds:history.tomeCantripIds}:{}),
   ...(history.tomeRitualIds?{tomeRitualIds:history.tomeRitualIds}:{}),
  };
  const before=calculateWarlockOne(input,state),after=calculateWarlockOne(nextInput,state),oldState=previous.warlockState;
  const {thirdPactSlotSpent,mysticArcanum6Used,...restState}=oldState;
  void thirdPactSlotSpent;void mysticArcanum6Used;
  const nextState:WarlockOneState={...restState,
   hitPointsCurrent:Math.max(0,Math.min(after.maximumHitPoints,oldState.hitPointsCurrent-(before.maximumHitPoints-after.maximumHitPoints))),
   mageArmorActive:history.mageArmorActive,tomePresent:history.tomePresent,
   familiarForm:history.familiarForm,familiarName:history.familiarName,
   familiarInvestmentMovement:history.familiarInvestmentMovement,giftOfDepthsUsed:history.giftOfDepthsUsed,
   darkOnesOwnLuckUsed:history.darkOnesOwnLuckUsed??0,
  };
  const snapshot=makeWarlockCharacterSnapshot(nextInput,nextState);
  const summary:LevelDownSummary={className:'Brujo',fromLevel:11,toLevel:10,
   lost:[
    {title:'Arcanum místico de nivel 6',description:'Se retira el conjuro de Arcanum y su lanzamiento gratuito una vez por descanso largo.'},
    {title:'Tercera ranura de Magia de Pacto',description:'El Brujo vuelve a disponer de dos ranuras de nivel 5; sus gastos originales se mantienen.'},
    {title:'Undécimo conjuro preparado',description:'Se restauran las diez preparaciones anteriores, así como los trucos e invocaciones sustituidos.'},
   ],changes:[
    {title:'Puntos de golpe',description:`PG máximos: ${before.maximumHitPoints} → ${after.maximumHitPoints}. PG actuales: ${oldState.hitPointsCurrent} → ${snapshot.warlockState.hitPointsCurrent}.`},
    {title:'Astucia mágica',description:'Vuelve a recuperar hasta una ranura de Pacto por uso (mitad de las dos ranuras, redondeada hacia arriba).'},
   ],preserved:['Identidad, retrato, equipo, compañeros e inspiración','Gastos de las dos ranuras anteriores, recursos de Patrón Infernal y resistencia elegida','Historial de progresión, selección anterior de hechizos y daño compatible'],
  };
  return {...summary,snapshot};
 }
 if(input.level===10){
  const previous=makeWarlockCharacterSnapshot(input,state);
  const history=input.level10History;
  if(!history)throw new RangeError('No existe historial para regresar al nivel 9');
  const {level10HitDieRoll,level10History,invocations,cantripIds,preparedIds,lessonsFeat,pactWeaponId,tomeCantripIds,tomeRitualIds,...rest}=input;
  void level10HitDieRoll;void level10History;void invocations;void cantripIds;void preparedIds;void lessonsFeat;void pactWeaponId;void tomeCantripIds;void tomeRitualIds;
  const nextInput:GuidedWarlockInput={...rest,level:9,
   invocations:history.invocations,invocationOptions:history.invocationOptions,cantripIds:history.cantripIds,preparedIds:history.preparedIds,
   ...(history.lessonsFeat?{lessonsFeat:history.lessonsFeat}:{}),
   ...(history.pactWeaponId?{pactWeaponId:history.pactWeaponId}:{}),
   ...(history.tomeCantripIds?{tomeCantripIds:history.tomeCantripIds}:{}),
   ...(history.tomeRitualIds?{tomeRitualIds:history.tomeRitualIds}:{}),
  };
  const before=calculateWarlockOne(input,state),after=calculateWarlockOne(nextInput,state),oldState=previous.warlockState;
  const {fiendishResilienceType,fiendishResiliencePending,...restState}=oldState;
  void fiendishResilienceType;void fiendishResiliencePending;
  const nextState:WarlockOneState={...restState,
   hitPointsCurrent:Math.max(0,Math.min(after.maximumHitPoints,oldState.hitPointsCurrent-(before.maximumHitPoints-after.maximumHitPoints))),
   mageArmorActive:history.mageArmorActive,tomePresent:history.tomePresent,
   familiarForm:history.familiarForm,familiarName:history.familiarName,
   familiarInvestmentMovement:history.familiarInvestmentMovement,giftOfDepthsUsed:history.giftOfDepthsUsed,
   darkOnesOwnLuckUsed:history.darkOnesOwnLuckUsed??0,
  };
  const snapshot=makeWarlockCharacterSnapshot(nextInput,nextState);
  const summary:LevelDownSummary={className:'Brujo',fromLevel:10,toLevel:9,
   lost:[
    {title:'Resistencia infernal',description:'Pierdes la resistencia al tipo de daño elegido y la posibilidad de cambiarlo en los descansos.'},
    {title:'Cuarto truco',description:'Se restauran tus tres trucos anteriores, junto a las invocaciones y conjuros ordinarios que tenías en nivel 9.'},
   ],changes:[
    {title:'Puntos de golpe',description:`PG máximos: ${before.maximumHitPoints} → ${after.maximumHitPoints}. PG actuales: ${oldState.hitPointsCurrent} → ${snapshot.warlockState.hitPointsCurrent}.`},
    {title:'Magia de Pacto',description:'Siguen las dos ranuras de nivel 5, siete invocaciones, diez conjuros ordinarios y Contactar con el patrón.'},
   ],preserved:['Identidad, equipo, retrato, compañeros e inspiración','Ranuras gastadas, Astucia mágica, Contactar con el patrón y Suerte del Oscuro','Historial anterior y las elecciones exactas del nivel 9'],
  };
  return {...summary,snapshot};
 }
 if(input.level===9){
  const previous=makeWarlockCharacterSnapshot(input,state);
  const history=input.level9History;
  if(!history)throw new RangeError('No existe historial para regresar al nivel 8');
  const {level9HitDieRoll,level9History,invocations,cantripIds,preparedIds,lessonsFeat,pactWeaponId,tomeCantripIds,tomeRitualIds,...rest}=input;
  void level9HitDieRoll;void level9History;void invocations;void cantripIds;void preparedIds;void lessonsFeat;void pactWeaponId;void tomeCantripIds;void tomeRitualIds;
  const nextInput:GuidedWarlockInput={...rest,level:8,
   invocations:history.invocations,invocationOptions:history.invocationOptions,cantripIds:history.cantripIds,preparedIds:history.preparedIds,
   ...(history.lessonsFeat?{lessonsFeat:history.lessonsFeat}:{}),
   ...(history.pactWeaponId?{pactWeaponId:history.pactWeaponId}:{}),
   ...(history.tomeCantripIds?{tomeCantripIds:history.tomeCantripIds}:{}),
   ...(history.tomeRitualIds?{tomeRitualIds:history.tomeRitualIds}:{}),
  };
  const before=calculateWarlockOne(input,state),after=calculateWarlockOne(nextInput,state),oldState=previous.warlockState;
  const {contactPatronUsed,...restState}=oldState;
  void contactPatronUsed;
  const nextState:WarlockOneState={...restState,
   hitPointsCurrent:Math.max(0,Math.min(after.maximumHitPoints,oldState.hitPointsCurrent-(before.maximumHitPoints-after.maximumHitPoints))),
   mageArmorActive:history.mageArmorActive,tomePresent:history.tomePresent,
   familiarForm:history.familiarForm,familiarName:history.familiarName,
   familiarInvestmentMovement:history.familiarInvestmentMovement,giftOfDepthsUsed:history.giftOfDepthsUsed,
   darkOnesOwnLuckUsed:history.darkOnesOwnLuckUsed??0,
  };
  const snapshot=makeWarlockCharacterSnapshot(nextInput,nextState);
  const summary:LevelDownSummary={className:'Brujo',fromLevel:9,toLevel:8,
   lost:[
    {title:'Contactar con el patrón',description:'Ya no tienes Contactar con otro plano preparado automáticamente ni el uso gratuito por descanso largo.'},
    {title:'Geas y Plaga de insectos',description:'Pierdes los dos conjuros de nivel 5 siempre preparados que te concedía el Patrón Infernal en nivel 9; conservas los ocho anteriores.'},
    {title:'Séptima invocación',description:'Se restauran las seis elecciones anteriores, incluidas las invocaciones sustituidas; pierdes los beneficios desbloqueados en nivel 9.'},
    {title:'Conjuros de nivel 5',description:'Se elimina la décima preparación y se recuperan las nueve elecciones de nivel 8.'},
   ],changes:[
    {title:'Puntos de golpe',description:`PG máximos: ${before.maximumHitPoints} → ${after.maximumHitPoints}. PG actuales: ${oldState.hitPointsCurrent} → ${snapshot.warlockState.hitPointsCurrent}.`},
    {title:'Magia de Pacto y competencia',description:'Las dos ranuras vuelven a nivel 4 y la bonificación por competencia baja de +4 a +3.'},
   ],preserved:['Identidad, inventario, compañeros, inspiración y marcadores de muerte','Gastos de ranuras, Astucia mágica y Suerte del Oscuro','Elecciones, pactos e historial de niveles anteriores'],
  };
  return {...summary,snapshot};
 }
 if(input.level===8){
  const previous=makeWarlockCharacterSnapshot(input,state);
  const history=input.level8History;
  if(!history)throw new RangeError('No existe historial para regresar al nivel 7');
  const {level8HitDieRoll,level8Improvement,level8History,invocations,cantripIds,preparedIds,lessonsFeat,pactWeaponId,tomeCantripIds,tomeRitualIds,...rest}=input;
  void level8HitDieRoll;void level8Improvement;void level8History;void invocations;void cantripIds;void preparedIds;void lessonsFeat;void pactWeaponId;void tomeCantripIds;void tomeRitualIds;
  const nextInput:GuidedWarlockInput={...rest,level:7,
   invocations:history.invocations,invocationOptions:history.invocationOptions,cantripIds:history.cantripIds,preparedIds:history.preparedIds,
   ...(history.lessonsFeat?{lessonsFeat:history.lessonsFeat}:{}),
   ...(history.pactWeaponId?{pactWeaponId:history.pactWeaponId}:{}),
   ...(history.tomeCantripIds?{tomeCantripIds:history.tomeCantripIds}:{}),
   ...(history.tomeRitualIds?{tomeRitualIds:history.tomeRitualIds}:{}),
  };
  const before=calculateWarlockOne(input,state),after=calculateWarlockOne(nextInput,state),oldState=previous.warlockState;
  const nextState:WarlockOneState={...oldState,
   hitPointsCurrent:Math.max(0,Math.min(after.maximumHitPoints,oldState.hitPointsCurrent-(before.maximumHitPoints-after.maximumHitPoints))),
   mageArmorActive:history.mageArmorActive,tomePresent:history.tomePresent,
   familiarForm:history.familiarForm,familiarName:history.familiarName,
   familiarInvestmentMovement:history.familiarInvestmentMovement,giftOfDepthsUsed:history.giftOfDepthsUsed,
   darkOnesOwnLuckUsed:history.darkOnesOwnLuckUsed??0,
  };
  const snapshot=makeWarlockCharacterSnapshot(nextInput,nextState);
  const summary:LevelDownSummary={className:'Brujo',fromLevel:8,toLevel:7,
   lost:[
    {title:'Mejora de característica',description:'Se retira la dote de nivel 8; vuelven a calcularse modificadores, pruebas, salvaciones, ataques, CD y PG.'},
    {title:'Noveno conjuro preparado',description:'Vuelves a tener ocho conjuros ordinarios y se restauran las elecciones anteriores, junto a los trucos e invocaciones sustituidos.'},
   ],changes:[
    {title:'Puntos de golpe',description:`PG máximos: ${before.maximumHitPoints} → ${after.maximumHitPoints}. PG actuales: ${oldState.hitPointsCurrent} → ${snapshot.warlockState.hitPointsCurrent}.`},
    {title:'Magia de Pacto',description:'Conservas dos ranuras de nivel 4 y los ocho conjuros del Patrón Infernal siempre preparados.'},
   ],preserved:['Identidad, equipo, retrato, compañeros e inspiración','Ranuras gastadas, Astucia mágica, marcas de muerte y Suerte del Oscuro','Vínculos de Hoja, Cadena y Tomo e historial de nivel 7→6'],
  };
  return {...summary,snapshot};
 }
 if(input.level===7){
  const previous=makeWarlockCharacterSnapshot(input,state);
  const history=input.level7History;
  if(!history)throw new RangeError('No existe historial para regresar al nivel 6');
  const {level7HitDieRoll,level7History,invocations,cantripIds,preparedIds,lessonsFeat,pactWeaponId,tomeCantripIds,tomeRitualIds,...rest}=input;
  void level7HitDieRoll;void level7History;void invocations;void cantripIds;void preparedIds;void lessonsFeat;void pactWeaponId;void tomeCantripIds;void tomeRitualIds;
  const nextInput:GuidedWarlockInput={...rest,level:6,
   invocations:history.invocations,invocationOptions:history.invocationOptions,cantripIds:history.cantripIds,preparedIds:history.preparedIds,
   ...(history.lessonsFeat?{lessonsFeat:history.lessonsFeat}:{}),
   ...(history.pactWeaponId?{pactWeaponId:history.pactWeaponId}:{}),
   ...(history.tomeCantripIds?{tomeCantripIds:history.tomeCantripIds}:{}),
   ...(history.tomeRitualIds?{tomeRitualIds:history.tomeRitualIds}:{}),
  };
  const before=calculateWarlockOne(input,state),after=calculateWarlockOne(nextInput,state),oldState=previous.warlockState;
  const nextState:WarlockOneState={...oldState,
   hitPointsCurrent:Math.max(0,Math.min(after.maximumHitPoints,oldState.hitPointsCurrent-(before.maximumHitPoints-after.maximumHitPoints))),
   mageArmorActive:history.mageArmorActive,tomePresent:history.tomePresent,
   familiarForm:history.familiarForm,familiarName:history.familiarName,
   familiarInvestmentMovement:history.familiarInvestmentMovement,giftOfDepthsUsed:history.giftOfDepthsUsed,
   darkOnesOwnLuckUsed:history.darkOnesOwnLuckUsed??0,
  };
  const snapshot=makeWarlockCharacterSnapshot(nextInput,nextState);
  const summary:LevelDownSummary={className:'Brujo',fromLevel:7,toLevel:6,
   lost:[
    {title:'Sexta invocación',description:'Se restauran las cinco invocaciones y elecciones de nivel 6; se pierde Susurros de la tumba si se había elegido.'},
    {title:'Conjuros de nivel 4',description:'Ya no puedes preparar los seis conjuros ordinarios de nivel 4. Pierdes Escudo de fuego y Muro de fuego como conjuros gratuitos del patrón.'},
    {title:'Octava preparación',description:'Se recupera exactamente la lista de siete conjuros ordinarios anterior a la subida.'},
   ],changes:[
    {title:'Puntos de golpe',description:`PG máximos: ${before.maximumHitPoints} → ${after.maximumHitPoints}. PG actuales: ${oldState.hitPointsCurrent} → ${snapshot.warlockState.hitPointsCurrent}.`},
    {title:'Magia de Pacto',description:'Sigues teniendo dos ranuras recuperables con descansos, ahora ambas de nivel 3.'},
   ],preserved:['Identidad, equipo, compañeros y selección de Pacto','Gasto de ranuras, inspiración, Astucia mágica y marcas de muerte','Suerte del Oscuro y su uso restaurado según el historial de nivel 6','Historial previo para continuar de 6→5'],
  };
  return {...summary,snapshot};
 }
 if(input.level===6){
  const previous=makeWarlockCharacterSnapshot(input,state);
  const history=input.level6History;
  if(!history)throw new RangeError('No existe historial para regresar al nivel 5');
  const {level6HitDieRoll,level6History,invocations,cantripIds,preparedIds,lessonsFeat,pactWeaponId,tomeCantripIds,tomeRitualIds,...rest}=input;
  void level6HitDieRoll;void level6History;void invocations;void cantripIds;void preparedIds;void lessonsFeat;void pactWeaponId;void tomeCantripIds;void tomeRitualIds;
  const nextInput:GuidedWarlockInput={...rest,level:5,
   invocations:history.invocations,invocationOptions:history.invocationOptions,cantripIds:history.cantripIds,preparedIds:history.preparedIds,
   ...(history.lessonsFeat?{lessonsFeat:history.lessonsFeat}:{}),
   ...(history.pactWeaponId?{pactWeaponId:history.pactWeaponId}:{}),
   ...(history.tomeCantripIds?{tomeCantripIds:history.tomeCantripIds}:{}),
   ...(history.tomeRitualIds?{tomeRitualIds:history.tomeRitualIds}:{}),
  };
  const before=calculateWarlockOne(input,state),after=calculateWarlockOne(nextInput,state);
  const oldState=previous.warlockState;
  const nextState:WarlockOneState={...oldState,
   hitPointsCurrent:Math.max(0,Math.min(after.maximumHitPoints,oldState.hitPointsCurrent-(before.maximumHitPoints-after.maximumHitPoints))),
   mageArmorActive:history.mageArmorActive,tomePresent:history.tomePresent,
   familiarForm:history.familiarForm,familiarName:history.familiarName,
   familiarInvestmentMovement:history.familiarInvestmentMovement,giftOfDepthsUsed:history.giftOfDepthsUsed,
   darkOnesOwnLuckUsed:undefined,
  };
  const snapshot=makeWarlockCharacterSnapshot(nextInput,nextState);
  const summary:LevelDownSummary={className:'Brujo',fromLevel:6,toLevel:5,
   lost:[
    {title:'Suerte del Oscuro',description:'Se retira la bonificación manual 1d10 a pruebas y salvaciones; sus usos pendientes y consumidos dejan de existir.'},
    {title:'Séptimo conjuro preparado',description:'Se recuperan exactamente los seis preparados de nivel 5 y la selección anterior de trucos e invocaciones.'},
   ],changes:[
    {title:'Puntos de golpe',description:'PG máximos: '+before.maximumHitPoints+' → '+after.maximumHitPoints+'. PG actuales: '+oldState.hitPointsCurrent+' → '+snapshot.warlockState.hitPointsCurrent+'.'},
    {title:'Magia de Pacto',description:'Conservas dos ranuras de nivel 3 y seis conjuros gratuitos del Patrón Infernal, con su gasto actual.'},
   ],preserved:['Identidad, equipo, retrato y compañeros','Ranuras gastadas, inspiración, Astucia mágica y marcas de muerte','Invocaciones y vínculos restaurados; historial completo para seguir descendiendo 5→4'],
  };
  return {...summary,snapshot};
 }
 if(input.level===5){
  const previous=makeWarlockCharacterSnapshot(input,state);
  const history=input.level5History;
  if(!history)throw new RangeError('No existe historial para regresar al nivel 4');
  const {level5HitDieRoll,level5History,invocations,cantripIds,preparedIds,lessonsFeat,pactWeaponId,tomeCantripIds,tomeRitualIds,...rest}=input;
  void level5HitDieRoll;void level5History;void invocations;void cantripIds;void preparedIds;void lessonsFeat;void pactWeaponId;void tomeCantripIds;void tomeRitualIds;
  const nextInput:GuidedWarlockInput={...rest,level:4,
   invocations:history.invocations,invocationOptions:history.invocationOptions,cantripIds:history.cantripIds,preparedIds:history.preparedIds,
   ...(history.lessonsFeat?{lessonsFeat:history.lessonsFeat}:{}),
   ...(history.pactWeaponId?{pactWeaponId:history.pactWeaponId}:{}),
   ...(history.tomeCantripIds?{tomeCantripIds:history.tomeCantripIds}:{}),
   ...(history.tomeRitualIds?{tomeRitualIds:history.tomeRitualIds}:{}),
  };
  const before=calculateWarlockOne(input,state),after=calculateWarlockOne(nextInput,state);
  const oldState=previous.warlockState;
  const nextState:WarlockOneState={...oldState,
   hitPointsCurrent:Math.max(0,Math.min(after.maximumHitPoints,oldState.hitPointsCurrent-(before.maximumHitPoints-after.maximumHitPoints))),
   mageArmorActive:history.mageArmorActive,tomePresent:history.tomePresent,
   familiarForm:history.familiarForm,familiarName:history.familiarName,familiarInvestmentMovement:undefined,giftOfDepthsUsed:undefined,
  };
  const snapshot=makeWarlockCharacterSnapshot(nextInput,nextState);
  const summary:LevelDownSummary={className:'Brujo',fromLevel:5,toLevel:4,
   lost:[
    {title:'Dos invocaciones sobrenaturales',description:'Se recuperan exactamente las tres invocaciones de nivel 4 y desaparecen las dos adicionales, así como los beneficios que dependan de ellas.'},
    {title:'Conjuros de nivel 3 y patrón',description:'Las ranuras regresan a nivel 2; se retira el sexto preparado y los conjuros gratuitos Bola de fuego y Nube apestosa.'},
    {title:'Competencia y trucos',description:'La competencia vuelve de +3 a +2. Se restauran los tres trucos conocidos antes de la subida.'},
   ],changes:[
    {title:'Puntos de golpe',description:`PG máximos: ${before.maximumHitPoints} → ${after.maximumHitPoints}. PG actuales: ${oldState.hitPointsCurrent} → ${snapshot.warlockState.hitPointsCurrent}.`},
    {title:'Magia de Pacto',description:'Mantienes dos ranuras, ahora de nivel 2, y vuelves a cinco preparados ordinarios y cuatro conjuros gratuitos del patrón.'},
   ],preserved:['Identidad, retrato, equipo y compañeros manuales','Recursos de Pacto gastados, Astucia mágica, inspiración y marcas de muerte','Historial de elecciones de nivel 3 para poder continuar de 4→3'],
  };
  return {...summary,snapshot};
 }
 if(input.level===4){
  const previous=makeWarlockCharacterSnapshot(input,state);
  const history=input.level4History;
  if(!history)throw new RangeError('No existe historial para regresar al nivel 3');
  const {level4HitDieRoll,level4Improvement,level4History,invocations,cantripIds,preparedIds,lessonsFeat,pactWeaponId,tomeCantripIds,tomeRitualIds,...rest}=input;
  void level4HitDieRoll;void level4Improvement;void level4History;void invocations;void cantripIds;void preparedIds;void lessonsFeat;void pactWeaponId;void tomeCantripIds;void tomeRitualIds;
  const nextInput:GuidedWarlockInput={...rest,level:3,
   invocations:history.invocations,invocationOptions:history.invocationOptions,cantripIds:history.cantripIds,preparedIds:history.preparedIds,
   ...(history.lessonsFeat?{lessonsFeat:history.lessonsFeat}:{}),
   ...(history.pactWeaponId?{pactWeaponId:history.pactWeaponId}:{}),
   ...(history.tomeCantripIds?{tomeCantripIds:history.tomeCantripIds}:{}),
   ...(history.tomeRitualIds?{tomeRitualIds:history.tomeRitualIds}:{}),
  };
  const before=calculateWarlockOne(input,state),after=calculateWarlockOne(nextInput,state);
  const oldState=previous.warlockState;
  const nextState:WarlockOneState={...oldState,
   hitPointsCurrent:Math.max(0,Math.min(after.maximumHitPoints,oldState.hitPointsCurrent-(before.maximumHitPoints-after.maximumHitPoints))),
   mageArmorActive:history.mageArmorActive,tomePresent:history.tomePresent,
   familiarForm:history.familiarForm,familiarName:history.familiarName,
  };
  const snapshot=makeWarlockCharacterSnapshot(nextInput,nextState);
  const summary:LevelDownSummary={className:'Brujo',fromLevel:4,toLevel:3,
   lost:[
    {title:'Mejora de característica',description:'Se elimina la mejora +2 o +1/+1 del nivel 4 y se recalculan todas las estadísticas dependientes.'},
    {title:'Tercer truco y quinto conjuro',description:'Se restauran exactamente los dos trucos y cuatro conjuros ordinarios preparados del nivel 3.'},
    {title:'Sustituciones de invocaciones',description:'Se recuperan las tres invocaciones y los vínculos elegidos antes de subir al nivel 4.'},
   ],changes:[
    {title:'Puntos de golpe',description:`PG máximos: ${before.maximumHitPoints} → ${after.maximumHitPoints}. PG actuales: ${oldState.hitPointsCurrent} → ${snapshot.warlockState.hitPointsCurrent}.`},
    {title:'Magia de Pacto',description:'Mantienes dos ranuras de nivel 2, cuatro conjuros ordinarios y cuatro conjuros del Patrón Infernal.'},
   ],preserved:['Identidad, equipo, retrato, notas y compañeros manuales','Marcas de muerte, inspiración, magia de pacto y Astucia mágica','Patrón Infernal y su historial de nivel 2; las elecciones originales de nivel 3'],
  };
  return {...summary,snapshot};
 }
 if(input.level===3){
  const previous=makeWarlockCharacterSnapshot(input,state);
  const history=input.level3History;
  if(!history)throw new RangeError('No existe un historial para retroceder al nivel 2');
  const {level3HitDieRoll,subclassId,level3History,invocations,cantripIds,preparedIds,lessonsFeat,pactWeaponId,tomeCantripIds,tomeRitualIds,...rest}=input;
  void level3HitDieRoll;void subclassId;void level3History;void invocations;void cantripIds;void preparedIds;void lessonsFeat;void pactWeaponId;void tomeCantripIds;void tomeRitualIds;
  const nextInput:GuidedWarlockInput={...rest,level:2,
   invocations:history.invocations,invocationOptions:history.invocationOptions,cantripIds:history.cantripIds,preparedIds:history.preparedIds,
   ...(history.lessonsFeat?{lessonsFeat:history.lessonsFeat}:{}),
   ...(history.pactWeaponId?{pactWeaponId:history.pactWeaponId}:{}),
   ...(history.tomeCantripIds?{tomeCantripIds:history.tomeCantripIds}:{}),
   ...(history.tomeRitualIds?{tomeRitualIds:history.tomeRitualIds}:{}),
  };
  const before=calculateWarlockOne(input,state),after=calculateWarlockOne(nextInput,state);
  const oldState=previous.warlockState;
  const nextState:WarlockOneState={...oldState,
   hitPointsCurrent:Math.max(0,Math.min(after.maximumHitPoints,oldState.hitPointsCurrent-(before.maximumHitPoints-after.maximumHitPoints))),
   mageArmorActive:history.mageArmorActive,tomePresent:history.tomePresent,
   familiarForm:history.familiarForm,familiarName:history.familiarName,
  };
  const snapshot=makeWarlockCharacterSnapshot(nextInput,nextState);
  const summary:LevelDownSummary={className:'Brujo',fromLevel:3,toLevel:2,
   lost:[
    {title:'Patrón Infernal',description:'Pierdes Bendición del Oscuro y sus cuatro conjuros siempre preparados (Manos ardientes, Orden imperiosa, Rayo abrasador y Sugestión).'},
    {title:'Magia de Pacto',description:'Las dos ranuras pasan de nivel 2 a nivel 1. Los conjuros ordinarios preparados regresan de cuatro a tres.'},
    {title:'Elecciones del nivel 3',description:'Se restauran las invocaciones, trucos, preparados y los vínculos del Tomo/Hoja guardados en el nivel 2.'},
   ],changes:[
    {title:'Puntos de golpe',description:`PG máximos: ${before.maximumHitPoints} → ${after.maximumHitPoints}. PG actuales: ${oldState.hitPointsCurrent} → ${snapshot.warlockState.hitPointsCurrent}.`},
    {title:'Conjuros preparados',description:'Se restauran los tres preparados ordinarios previos y se retiran los cuatro gratuitos del Patrón Infernal.'},
   ],preserved:['Identidad, retrato, equipo y monedas','Compañeros manuales, inspiración y marcas de muerte','Gasto de las dos ranuras y Astucia mágica','Elecciones de nivel 2 anteriores a la subida'],
  };
  return {...summary,snapshot};
 }
 if(input.level!==2)throw new RangeError('Brujo: solo se admite retroceso consecutivo de nivel 4 a 1');
 const previous=makeWarlockCharacterSnapshot(input,state);
 const initialInvocation=input.invocations.find(id=>WARLOCK_LEVEL_ONE_INVOCATIONS.includes(id))??'pact_of_blade';
 const {level2HitDieRoll,lessonsFeat,invocations,invocationOptions,cantripIds,preparedIds,pactWeaponId,tomeCantripIds,tomeRitualIds,...rest}=input;
 void level2HitDieRoll;void lessonsFeat;void invocations;void invocationOptions;
 const nextInput:GuidedWarlockInput={
  ...rest,level:1,invocations:[initialInvocation],
  cantripIds:cantripIds.slice(0,2),preparedIds:preparedIds.slice(0,2),
  ...(initialInvocation==='pact_of_blade'&&pactWeaponId?{pactWeaponId}:{}),
  ...(initialInvocation==='pact_of_tome'?{tomeCantripIds,tomeRitualIds}:{}),
 };
 const before=calculateWarlockOne(input,state),after=calculateWarlockOne(nextInput,state);
 const oldState=previous.warlockState;
 const nextState:WarlockOneState={...oldState,
  hitPointsCurrent:Math.max(0,Math.min(after.maximumHitPoints,oldState.hitPointsCurrent-(before.maximumHitPoints-after.maximumHitPoints))),
  pactSlotSpent:oldState.pactSlotSpent,
  secondPactSlotSpent:undefined,magicalCunningUsed:undefined,
  mageArmorActive:initialInvocation==='armor_of_shadows'?oldState.mageArmorActive:false,
  tomePresent:initialInvocation==='pact_of_tome'?oldState.tomePresent:false,
  familiarForm:initialInvocation==='pact_of_chain'?oldState.familiarForm:null,
  familiarName:initialInvocation==='pact_of_chain'?oldState.familiarName:'',
 };
 const snapshot=makeWarlockCharacterSnapshot(nextInput,nextState);
 const summary:LevelDownSummary={
  className:'Brujo',fromLevel:2,toLevel:1,
  lost:[
   {title:'Invocaciones sobrenaturales',description:`Se conserva «${WARLOCK_INVOCATIONS[initialInvocation].name}»; se retiran las otras dos invocaciones del nivel 2.`},
   {title:'Conjuros y trucos',description:`Se retienen los dos primeros trucos y los dos primeros conjuros preparados de la lista actual. Se pierde el tercer conjuro preparado. No hay historial del orden original del nivel 1.`},
   {title:'Astucia mágica',description:'Se pierde el uso de Astucia mágica, disponible solo desde nivel 2.'},
   {title:'Segunda ranura de Pacto',description:'Solo quedará una ranura de nivel 1; se conservará la marca de gasto de la primera.'},
  ],
  changes:[
   {title:'Puntos de golpe',description:`PG máximos: ${before.maximumHitPoints} → ${after.maximumHitPoints}. PG actuales: ${oldState.hitPointsCurrent} → ${snapshot.warlockState.hitPointsCurrent}, conservando el daño cuando es posible.`},
   {title:'Hechicería de Pacto',description:'Ranuras de nivel 1: 2 → 1; conjuros preparados: 3 → 2; invocaciones: 3 → 1.'},
  ],
  preserved:['Identidad, origen, equipo, monedas y retrato','Compañeros manuales, inspiración y marcas de muerte','Daño acumulado y gasto de la primera ranura, cuando sea compatible'],
 };
 return {...summary,snapshot};
}
