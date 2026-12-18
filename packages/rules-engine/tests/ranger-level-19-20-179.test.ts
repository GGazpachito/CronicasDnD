import {describe,it,expect} from 'vitest';
import {calculateRanger,rangerPreparableIds,defaultRangerInput,initialRangerState,adjustRangerResource,makeRangerSnapshot,validateRangerSnapshot,rangerTraits,longRestRanger,shortRestRanger,reconcileRangerEditedState,type GuidedRangerInput} from '../src/ranger';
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


import {advanceRangerThirteenFifteen} from '../src/ranger-level-thirteen-fifteen';
import {RANGER_LEVEL_FIVE_IDS} from '../src/ranger-spells';
import {SHARED_CLASS_SPELL_LISTS,SHARED_SPELL_RULES} from '../src/shared-spell-catalog';
function promote(a=twelve(),preparedIds=defaultRangerNextPrepared(a.input)){return advanceRangerThirteenFifteen(a.input,a.state,{hitDieRoll:6,preparedIds});}
const thirteen=()=>promote(),fourteen=()=>promote(thirteen()),fifteen=()=>promote(fourteen());
import {advanceRangerSixteenEighteen,lowerRangerSixteenEighteen,previewRangerSixteenEighteenDown,rangerMarkedAttackMode,type RangerLevelSixteenEighteenChoice} from '../src/ranger-level-sixteen-eighteen';
function rise(a=fifteen(),overrides:Partial<RangerLevelSixteenEighteenChoice>={}){
 return advanceRangerSixteenEighteen(a.input,a.state,{hitDieRoll:6,preparedIds:defaultRangerNextPrepared(a.input),...(a.input.level===15?{improvement:{mode:'plus_two',first:'constitution'} as const}:{}),...overrides});
}
const sixteen=()=>rise(),seventeen=()=>rise(sixteen()),eighteen=()=>rise(seventeen());
import {advanceRangerNineteenTwenty,lowerRangerNineteenTwenty,previewRangerNineteenTwentyDown,rangerEpicFate,resetRangerEpicFate,setRangerEpicFlag,rangerSpellRecall,rangerIrresistibleDamage,rangerAttackContextMatches,type RangerLevelNineteenTwentyChoice} from '../src/ranger-level-nineteen-twenty';
import {EPIC_BOONS,type EpicBoonId,epicBoonAbilities} from '../src/epic-boons';
import {setSpellAttackEffect,spellHitDamage,rollSpellHitDamage} from '../src/spell-attack-effects';
import {primaryAttackDamageTotal} from '../src/attack-damage';
function finish(a=eighteen(),overrides:Partial<RangerLevelNineteenTwentyChoice>={}){
 return advanceRangerNineteenTwenty(a.input,a.state,{hitDieRoll:6,preparedIds:defaultRangerNextPrepared(a.input),...(a.input.level===18?{epicBoon:{id:'dimensional_travel',ability:'wisdom'} as const}:{}),...overrides});
}
const nineteen=()=>finish(),twenty=()=>finish(nineteen());
describe('Explorador 19–20 · paso 179',()=>{
 it('progresión oficial completa y dado de Marca',()=>{
  expect(rangerProgression(19)).toMatchObject({prepared:15,slots:[4,3,3,3,2],proficiencyBonus:6,favoredEnemyMaximum:6,hunterMarkDie:6,implemented:true});
  expect(rangerProgression(20)).toMatchObject({prepared:15,slots:[4,3,3,3,2],proficiencyBonus:6,favoredEnemyMaximum:6,hunterMarkDie:10,implemented:true});
  expect(()=>finish(twenty())).toThrow();expect(()=>finish(seventeen())).toThrow();
  expect(rangerTraits(twenty().input,calculateRanger(twenty().input)).traits.find(t=>t.id==='ranger:foe_slayer')).toMatchObject({level:20});
 });
 it('acepta los siete beneficios épicos, incrementa una característica y conserva los demás',()=>{
  const a=eighteen(),before=calculateRanger(a.input);
  for(const id of Object.keys(EPIC_BOONS) as EpicBoonId[]){
   const ability=epicBoonAbilities(id)[0]!,b=finish(a,{epicBoon:{id,ability}}),after=calculateRanger(b.input);
   expect(after.abilityScores[ability]).toBe(before.abilityScores[ability]+1);
   expect(after.epicBoon).toEqual({id,ability});
   expect(rangerTraits(b.input,after).traits.find(t=>t.id==='ranger:epic_boon')).toMatchObject({level:19});
   expect(validateStoredSnapshot(makeRangerSnapshot(b.input,b.state))).toEqual(makeRangerSnapshot(b.input,b.state));
  }
 });
 it('otra mejora o dote exclusiva; valida límite y requisitos',()=>{
  const a=eighteen(),b=finish(a,{epicBoon:undefined,level19Feat:{mode:'plus_two',first:'strength'}});
  expect(calculateRanger(b.input).abilityScores.strength).toBe(calculateRanger(a.input).abilityScores.strength+2);
  expect(()=>finish(a,{epicBoon:undefined})).toThrow();
  expect(()=>finish(a,{level19Feat:{mode:'plus_two',first:'strength'}})).toThrow();
  expect(()=>finish(a,{epicBoon:{id:'spell_recall',ability:'strength'}})).toThrow();
  expect(()=>finish(a,{epicBoon:{id:'irresistible_offense',ability:'wisdom'}})).toThrow();
  expect(()=>finish(a,{epicBoon:undefined,level19Feat:{mode:'feat',feat:'style_archery',first:'strength'}})).toThrow();
  expect(()=>finish(nineteen(),{epicBoon:{id:'fate',ability:'wisdom'}})).toThrow();
 });
 it('nuevo espacio conserva gastos y agotamiento; nivel 20 no restaura',()=>{
  const a=eighteen(),b=finish({...a,state:{...a.state,spellSlotsLevel5Remaining:0,spellSlotsLevel4Remaining:1,favoredEnemyRemaining:2,exhaustion:3,temporaryHitPoints:6}});
  expect(b.state).toMatchObject({spellSlotsLevel5Remaining:1,spellSlotsLevel4Remaining:1,favoredEnemyRemaining:2,exhaustion:3,temporaryHitPoints:6});
  const c=finish({...b,state:adjustRangerResource(b.input,b.state,'spellSlotsLevel5Remaining',-1)});
  expect(c.state.spellSlotsLevel5Remaining).toBe(0);
  expect(longRestRanger(c.input,c.state).state).toMatchObject({spellSlotsLevel5Remaining:2,exhaustion:2});
 });
 it('Marca apagada, activada y crítica: un dado por impacto, d6 hasta 19 y d10 en 20, también golpes sin armas y ataques mágicos',()=>{
  for(const stage of [nine(),nineteen(),twenty()]){
   const sheet=calculateRanger(stage.input),sides=sheet.hunterMarkDie;
   expect(spellHitDamage({},'weapon')).toEqual([]);
   const active=setSpellAttackEffect({},'hunters_mark',true,{hunterMarkDie:sides});
   expect(setSpellAttackEffect(active,'hunters_mark',true)).toEqual(active);
   for(const kind of ['weapon','spell'] as const){
    const base=rollSpellHitDamage(active,kind,false,'Cortante',n=>{expect(n).toBe(sides);return n;});
    expect(base).toHaveLength(1);expect(base[0]).toMatchObject({id:'hunters_mark',type:'Fuerza',dice:[sides],total:sides});
    const critical=rollSpellHitDamage(active,kind,true,'Cortante',n=>n);
    expect(critical[0]).toMatchObject({dice:[sides,sides],total:2*sides});
   }
   expect(spellHitDamage(setSpellAttackEffect(active,'hunters_mark',false),'weapon')).toEqual([]);
  }
  expect(rollSpellHitDamage({hunters_mark:{}},'weapon',false,'Cortante',()=>6)[0].total).toBe(6);
  expect(()=>spellHitDamage({hunters_mark:{hunterMarkDie:8 as 6}},'weapon')).toThrow();
 });
 it('Presa superior usa dado del conjuro, no crítico y no suma al primer objetivo',()=>{
  const a=calculateRanger(nineteen().input),b=calculateRanger(twenty().input);
  expect(rollSuperiorHunterPreyDamage(a,sides=>sides)).toMatchObject({dice:[6],total:6});
  expect(rollSuperiorHunterPreyDamage(b,sides=>sides)).toMatchObject({dice:[10],total:10});
  expect(primaryAttackDamageTotal([{total:12},{total:20},{total:10,secondaryTarget:true}])).toBe(32);
  const mark=setSpellAttackEffect({},'hunters_mark',true,{hunterMarkDie:10,superiorPrey:true});
  expect(setSpellAttackEffect(mark,'hunters_mark',false)).toEqual({});
 });
 it('ventaja solo para el marcado, incluidas desventajas simultáneas',()=>{
  const a=calculateRanger(twenty().input);
  expect(rangerMarkedAttackMode(a,true,'normal','normal')).toBe('advantage');
  expect(rangerMarkedAttackMode(a,false,'normal','normal')).toBe('normal');
  expect(rangerMarkedAttackMode(a,true,'disadvantage','advantage')).toBe('normal');
 });
 it('Destino, Pericia en combate y Espíritu nocturno: estado acotado y descansos',()=>{
  const a=finish(eighteen(),{epicBoon:{id:'fate',ability:'wisdom'}});
  const r=rangerEpicFate(a.input,a.state,()=>4);expect(r).toMatchObject({dice:[4,4],total:8,state:{epicFateUsed:true}});
  expect(()=>rangerEpicFate(a.input,r.state)).toThrow();expect(resetRangerEpicFate(a.input,r.state).epicFateUsed).toBe(false);
  expect(shortRestRanger(a.input,r.state).epicFateUsed).toBe(false);expect(longRestRanger(a.input,r.state).state.epicFateUsed).toBe(false);
  const b=finish(eighteen(),{epicBoon:{id:'combat_prowess',ability:'dexterity'}});
  const used=setRangerEpicFlag(b.input,b.state,'epicProwessUsed',true);expect(used.epicProwessUsed).toBe(true);
  expect(shortRestRanger(b.input,used).epicProwessUsed).toBe(false);expect(()=>setRangerEpicFlag(b.input,b.state,'epicNightDark',true)).toThrow();
  const c=finish(eighteen(),{epicBoon:{id:'night_spirit',ability:'wisdom'}});
  const dark=setRangerEpicFlag(c.input,c.state,'epicNightDark',true);
  expect(calculateRanger(c.input,dark).damageResistances).toContain('Fuerza');expect(calculateRanger(c.input,dark).damageResistances).not.toContain('Radiante');
  expect(calculateRanger(c.input,c.state).epicNightActive).toBe(false);
 });
 it('Recuperación, Visión verdadera y Ofensiva irresistible',()=>{
  const a=finish(eighteen(),{epicBoon:{id:'spell_recall',ability:'wisdom'}});
  expect(rangerSpellRecall(a.input,4,()=>4)).toMatchObject({keepsSlot:true});
  expect(rangerSpellRecall(a.input,4,()=>3)).toMatchObject({keepsSlot:false});
  expect(()=>rangerSpellRecall(a.input,5,()=>4)).toThrow();
  const b=finish(eighteen(),{epicBoon:{id:'truesight',ability:'wisdom'}});
  expect(calculateRanger(b.input)).toMatchObject({truesightFeet:60,blindsightFeet:30});
  const c=finish(eighteen(),{epicBoon:{id:'irresistible_offense',ability:'dexterity'}}),sheet=calculateRanger(c.input);
  expect(rangerIrresistibleDamage(sheet,20)).toBe(sheet.abilityScores.dexterity);expect(rangerIrresistibleDamage(sheet,19)).toBe(0);
  const hit={selectionId:'a',ability:'dexterity' as const,damageType:'Cortante',cleave:false,lightExtra:false};
  expect(rangerAttackContextMatches(hit,{...hit})).toBe(true);expect(rangerAttackContextMatches(hit,{...hit,selectionId:'b'})).toBe(false);
 });
 it('guardado compatible, estado épico solo si corresponde, descenso reversible',()=>{
  const a=eighteen(),b=finish(a,{epicBoon:{id:'fate',ability:'wisdom'}}),c=finish({...b,state:{...b.state,epicFateUsed:true}});
  for(const stage of [a,b,c]){const snap=makeRangerSnapshot(stage.input,stage.state);expect(validateRangerSnapshot(JSON.parse(JSON.stringify(snap)))).toEqual(snap);expect(storedCharacterClass(validateStoredSnapshot(snap))).toBe('ranger');}
  expect(()=>makeRangerSnapshot(a.input,{...a.state,epicFateUsed:false})).toThrow();
  expect(()=>makeRangerSnapshot(b.input,{...b.state,epicFateUsed:undefined})).toThrow();
  expect(()=>makeRangerSnapshot(b.input,{...b.state,epicNightDark:false})).toThrow();
  const b2=lowerRangerNineteenTwenty(c.input,{...c.state,exhaustion:3,temporaryHitPoints:5,spellSlotsLevel5Remaining:1});expect(b2.input).toEqual(b.input);expect(b2.state.epicFateUsed).toBe(true);
  const a2=lowerRangerNineteenTwenty(b2.input,b2.state);expect(a2.input).toEqual(a.input);expect(a2.state.epicFateUsed).toBeUndefined();expect(a2.state).toMatchObject({spellSlotsLevel5Remaining:0,exhaustion:3,temporaryHitPoints:5});
  expect(previewRangerNineteenTwentyDown(c.input,c.state).toLevel).toBe(19);expect(previewRangerNineteenTwentyDown(a.input,a.state).toLevel).toBe(17);
 });
 it('Guerrero druídico: historial de trucos conserva los niveles 19–20',()=>{
  const a=rise(rise(rise(promote(promote(promote(up(up(up(nine(true)))))))))),b=finish(a,{druidicCantripIds:['guidance','starry_wisp']}),c=finish(b,{druidicCantripIds:['guidance','produce_flame']});
  expect(lowerRangerNineteenTwenty(c.input,c.state).input.druidicCantripIds).toEqual(b.input.druidicCantripIds);
  expect(lowerRangerNineteenTwenty(b.input,b.state).input.druidicCantripIds).toEqual(a.input.druidicCantripIds);
 });
});
