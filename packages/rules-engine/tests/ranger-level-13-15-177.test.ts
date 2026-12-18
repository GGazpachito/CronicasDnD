import {describe,it,expect} from 'vitest';
import {calculateRanger,defaultRangerInput,initialRangerState,adjustRangerResource,makeRangerSnapshot,validateRangerSnapshot,rangerTraits,longRestRanger,shortRestRanger,reconcileRangerEditedState,type GuidedRangerInput} from '../src/ranger';
import {advanceRangerToLevelTwo} from '../src/ranger-level-two';
import {advanceRangerToLevelThree,shortRestRangerHunter,longRestRangerHunter} from '../src/ranger-level-three';
import {advanceRangerFourSix,defaultRangerNextPrepared} from '../src/ranger-level-four-six';
import {advanceRangerSevenNine} from '../src/ranger-level-seven-nine';
import {advanceRangerTenTwelve,type RangerLevelTenTwelveChoice} from '../src/ranger-level-ten-twelve';
import {rangerProgression} from '../src/ranger-progression';
import {rollSuperiorHunterPreyDamage} from '../src/ranger-hunter';
import {validateStoredSnapshot,storedCharacterClass} from '../../../apps/web/src/lib/characters-api';
import type {FighterAbilityImprovement} from '../src/progression';

const base:GuidedRangerInput={...defaultRangerInput(),name:'Exploradora de prueba'};
function nine(druidic=false,overrides:Partial<GuidedRangerInput>={},four:FighterAbilityImprovement={mode:'plus_two',first:'constitution'},eight:FighterAbilityImprovement={mode:'plus_two',first:'wisdom'}){
 const input={...base,...overrides};
 const a=advanceRangerToLevelTwo(input,initialRangerState(input),{hitDieRoll:6,expertiseSkill:'perception',standardLanguages:['elvish','dwarvish'],extraLanguages:['druidic','sylvan'],fightingStyle:druidic?'druidic_warrior':'archery',...(druidic?{druidicCantripIds:['guidance','shillelagh']}:{}),preparedIds:['cure_wounds','ensnaring_strike','alarm']});
 let b=advanceRangerToLevelThree(a.input,a.state,{hitDieRoll:6,hunterPrey:'colossus_slayer',preparedIds:['cure_wounds','ensnaring_strike','alarm','animal_friendship']});
 for(let level=4;level<=6;level++)b=advanceRangerFourSix(b.input,b.state,{hitDieRoll:6,preparedIds:defaultRangerNextPrepared(b.input),...(level===4?{improvement:four}:{})});
 for(let level=7;level<=9;level++)b=advanceRangerSevenNine(b.input,b.state,{hitDieRoll:6,preparedIds:defaultRangerNextPrepared(b.input),...(level===7?{hunterDefense:'escape_the_horde' as const}:level===8?{improvement:eight}:{additionalExpertise:['nature','survival'] as const})});
 return b;
}
function up(a=nine(),overrides:Partial<RangerLevelTenTwelveChoice>={}){return advanceRangerTenTwelve(a.input,a.state,{hitDieRoll:6,preparedIds:defaultRangerNextPrepared(a.input),...(a.input.level===11?{improvement:{mode:'plus_two',first:'wisdom'} as const}:{}),...overrides});}
const ten=()=>up(),eleven=()=>up(ten()),twelve=()=>up(eleven());


import {advanceRangerThirteenFifteen,lowerRangerThirteenFifteen,previewRangerThirteenFifteenDown,activateRangerNaturesVeil} from '../src/ranger-level-thirteen-fifteen';
import {RANGER_LEVEL_FOUR_IDS} from '../src/ranger-spells';
import {SHARED_CLASS_SPELL_LISTS,SHARED_SPELL_RULES} from '../src/shared-spell-catalog';
function promote(a=twelve(),preparedIds=defaultRangerNextPrepared(a.input)){return advanceRangerThirteenFifteen(a.input,a.state,{hitDieRoll:6,preparedIds});}
const thirteen=()=>promote(),fourteen=()=>promote(thirteen()),fifteen=()=>promote(fourteen());
describe('Explorador 13–15 · paso 177',()=>{
 it('tabla de progresión y límite de implementación',()=>{
  expect(rangerProgression(13)).toMatchObject({prepared:11,slots:[4,3,3,1,0],favoredEnemyMaximum:5,proficiencyBonus:5,relentlessHunter:true,naturesVeil:false,superiorHunterDefense:false});
  expect(rangerProgression(14)).toMatchObject({prepared:11,slots:[4,3,3,1,0],naturesVeil:true,superiorHunterDefense:false});
  expect(rangerProgression(15)).toMatchObject({prepared:12,slots:[4,3,3,2,0],naturesVeil:true,superiorHunterDefense:true,implemented:true});
  expect(rangerProgression(16).implemented).toBe(false);expect(()=>promote(fifteen())).toThrow();
 });
 it('incorpora los cinco conjuros SRD al catálogo y permite prepararlos al 13',()=>{
  expect(RANGER_LEVEL_FOUR_IDS).toEqual(['conjure_woodland_beings','dominate_beast','freedom_of_movement','locate_creature','stoneskin']);
  for(const id of RANGER_LEVEL_FOUR_IDS){expect(SHARED_SPELL_RULES.find(s=>s.id===id)?.level).toBe(4);expect(SHARED_CLASS_SPELL_LISTS.find(c=>c.id==='ranger')!.spellIds).toContain(id);}
  const a=twelve(),b=promote(a,[...a.input.preparedIds,'stoneskin']);expect(b.input.preparedIds).toContain('stoneskin');
 });
 it('conserva gastos, puntos temporales y agotamiento al ganar espacios',()=>{
  const a=twelve(),b=promote({...a,state:{...a.state,spellSlotsRemaining:0,favoredEnemyRemaining:1,exhaustion:3,temporaryHitPoints:7}});
  expect(b.state).toMatchObject({spellSlotsRemaining:0,spellSlotsLevel4Remaining:1,favoredEnemyRemaining:2,exhaustion:3,temporaryHitPoints:7});
  const c=promote({...b,state:adjustRangerResource(b.input,b.state,'spellSlotsLevel4Remaining',-1)});
  const d=promote(c);expect(d.state.spellSlotsLevel4Remaining).toBe(1);
 });
 it('Velo de la naturaleza: uso, corrección y recuperación',()=>{
  const a=thirteen(),b=fourteen(),sheet=calculateRanger(b.input);
  expect(()=>activateRangerNaturesVeil(a.input,a.state)).toThrow();
  expect(b.state.naturesVeilRemaining).toBe(Math.max(1,sheet.abilityModifiers.wisdom));
  const spent=activateRangerNaturesVeil(b.input,b.state);expect(spent.naturesVeilRemaining).toBe(b.state.naturesVeilRemaining!-1);
  expect(shortRestRanger(b.input,spent).naturesVeilRemaining).toBe(spent.naturesVeilRemaining);
  expect(longRestRanger(b.input,spent).state.naturesVeilRemaining).toBe(sheet.naturesVeilMaximum);
  expect(()=>activateRangerNaturesVeil(b.input,{...b.state,naturesVeilRemaining:0})).toThrow();
  expect(()=>activateRangerNaturesVeil(b.input,{...b.state,exhaustion:6})).toThrow();
  expect(()=>activateRangerNaturesVeil(b.input,{...b.state,hitPointsCurrent:0})).toThrow();
 });
 it('valida campos por nivel y guarda nivel 15 a través de la API',()=>{
  const a=twelve(),b=thirteen(),c=fifteen();
  expect(()=>makeRangerSnapshot(a.input,{...a.state,spellSlotsLevel4Remaining:1})).toThrow();
  expect(()=>makeRangerSnapshot(b.input,{...b.state,naturesVeilRemaining:1})).toThrow();
  expect(()=>makeRangerSnapshot(c.input,{...c.state,spellSlotsLevel4Remaining:3})).toThrow();
  const snapshot=makeRangerSnapshot(c.input,{...c.state,exhaustion:4});
  expect(validateRangerSnapshot(JSON.parse(JSON.stringify(snapshot)))).toEqual(snapshot);
  expect(validateStoredSnapshot(snapshot)).toEqual(snapshot);expect(storedCharacterClass(snapshot)).toBe('ranger');
 });
 it('retrocede restaurando preparados y eliminando exclusivamente recursos futuros',()=>{
  const a=twelve(),b=promote(a,[...a.input.preparedIds,'stoneskin']),c=promote(b),d=promote(c);
  const c2=lowerRangerThirteenFifteen(d.input,{...d.state,spellSlotsLevel4Remaining:1,exhaustion:3,temporaryHitPoints:5});
  expect(c2.input).toEqual(c.input);expect(c2.state).toMatchObject({spellSlotsLevel4Remaining:0,exhaustion:3,temporaryHitPoints:5});
  const b2=lowerRangerThirteenFifteen(c2.input,c2.state);expect(b2.input).toEqual(b.input);expect(b2.state.naturesVeilRemaining).toBeUndefined();
  const a2=lowerRangerThirteenFifteen(b2.input,b2.state);expect(a2.input).toEqual(a.input);expect(a2.state.spellSlotsLevel4Remaining).toBeUndefined();expect(a2.state.exhaustion).toBe(3);
  expect(previewRangerThirteenFifteenDown(d.input,d.state).toLevel).toBe(14);
 });
 it('los descansos reducen un único nivel y no reviven agotamiento 6',()=>{
  const a=fifteen(),s={...a.state,exhaustion:2,spellSlotsLevel4Remaining:0,naturesVeilRemaining:0};
  expect(shortRestRanger(a.input,s)).toMatchObject({exhaustion:1,spellSlotsLevel4Remaining:0,naturesVeilRemaining:0});
  expect(longRestRanger(a.input,s).state).toMatchObject({exhaustion:1,spellSlotsLevel4Remaining:2,naturesVeilRemaining:calculateRanger(a.input).naturesVeilMaximum});
  expect(()=>shortRestRanger(a.input,{...s,exhaustion:6})).toThrow();expect(()=>longRestRanger(a.input,{...s,exhaustion:6})).toThrow();
 });
});
