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
describe('Explorador 16–18 · paso 178',()=>{
 it('progresión oficial, y disponibilidad final',()=>{
  expect(rangerProgression(16)).toMatchObject({prepared:12,slots:[4,3,3,2,0],favoredEnemyMaximum:5,proficiencyBonus:5,preciseHunter:false,feralSenses:false,implemented:true});
  expect(rangerProgression(17)).toMatchObject({prepared:14,slots:[4,3,3,3,1],favoredEnemyMaximum:6,proficiencyBonus:6,preciseHunter:true,feralSenses:false,implemented:true});
  expect(rangerProgression(18)).toMatchObject({prepared:14,slots:[4,3,3,3,1],favoredEnemyMaximum:6,proficiencyBonus:6,preciseHunter:true,feralSenses:true,implemented:true});
  expect(rangerProgression(20).implemented).toBe(true);expect(()=>rise(eighteen())).toThrow();expect(()=>rise(fourteen())).toThrow();
 });
 it('cuarta mejora de característica, CON recalcula PG y conserva daño y agotamiento',()=>{
  const a=fifteen(),before=calculateRanger(a.input),b=rise({...a,state:{...a.state,hitPointsCurrent:a.state.hitPointsCurrent-7,temporaryHitPoints:5,exhaustion:3}}),after=calculateRanger(b.input);
  expect(after.abilityScores.constitution).toBe(before.abilityScores.constitution+2);
  expect(after.maximumHitPoints-before.maximumHitPoints).toBe(16+6+before.abilityModifiers.constitution);
  expect(b.state).toMatchObject({hitPointsCurrent:after.maximumHitPoints-7,temporaryHitPoints:5,exhaustion:3});
  expect(rangerTraits(b.input,after).traits.find(t=>t.id==='ranger:level16:feat')).toMatchObject({level:16});
 });
 it('dote válida, el historial impide reusar estilos y Pericia no se retrotrae',()=>{
  const a=fifteen(),b=rise(a,{improvement:{mode:'feat',feat:'style_defense',first:'dexterity'}});
  expect(calculateRanger(b.input).fightingStyles).toContain('defense');
  expect(()=>rise(a,{improvement:{mode:'feat',feat:'style_archery',first:'dexterity'}})).toThrow();
  expect(()=>rise(a,{improvement:{mode:'two_ones',first:'wisdom',second:'wisdom'}})).toThrow();
  expect(()=>rise(a,{improvement:undefined})).toThrow();
  expect(()=>rise(sixteen(),{improvement:{mode:'plus_two',first:'strength'}})).toThrow();
  const c=rise(a,{improvement:{mode:'feat',feat:'skilled',first:'wisdom',details:{skilledProficiencies:['skill:arcana','skill:medicine','tool:flute']}}});
  expect(calculateRanger(c.input).trainedSkills).toContain('arcana');
  expect(()=>calculateRanger({...c.input,additionalExpertise:['arcana','nature']})).toThrow();
 });
 it('3 nuevos conjuros SRD en catálogo único y solo disponibles desde 17',()=>{
  expect(RANGER_LEVEL_FIVE_IDS).toEqual(['commune_with_nature','greater_restoration','tree_stride']);
  for(const id of RANGER_LEVEL_FIVE_IDS){
   expect(SHARED_SPELL_RULES.filter(s=>s.id===id)).toHaveLength(1);
   expect(SHARED_SPELL_RULES.find(s=>s.id===id)?.level).toBe(5);
   expect(SHARED_CLASS_SPELL_LISTS.find(c=>c.id==='ranger')!.spellIds).toContain(id);
   expect(rangerPreparableIds(16)).not.toContain(id);expect(rangerPreparableIds(17)).toContain(id);
  }
  const a=sixteen(),b=rise(a,{preparedIds:[...a.input.preparedIds,'commune_with_nature','tree_stride']});
  expect(b.input.preparedIds).toHaveLength(14);expect(b.state.spellSlotsLevel5Remaining).toBe(1);
  expect(()=>calculateRanger({...a.input,preparedIds:[...a.input.preparedIds,'tree_stride']})).toThrow();
 });
 it('nuevos espacios y Marca preservan gastos al subir; descanso largo restaura nivel 5',()=>{
  const a=sixteen(),b=rise({...a,state:{...a.state,spellSlotsRemaining:0,spellSlotsLevel4Remaining:0,favoredEnemyRemaining:1,tirelessRemaining:1,naturesVeilRemaining:0,exhaustion:3}});
  expect(b.state).toMatchObject({spellSlotsRemaining:0,spellSlotsLevel4Remaining:1,spellSlotsLevel5Remaining:1,favoredEnemyRemaining:2,tirelessRemaining:1,naturesVeilRemaining:0,exhaustion:3});
  const spent=adjustRangerResource(b.input,b.state,'spellSlotsLevel5Remaining',-1);
  expect(spent.spellSlotsLevel5Remaining).toBe(0);
  expect(()=>adjustRangerResource(b.input,spent,'spellSlotsLevel5Remaining',-1)).toThrow();
  expect(()=>adjustRangerResource(b.input,b.state,'spellSlotsLevel5Remaining',1)).toThrow();
  expect(shortRestRanger(b.input,spent)).toMatchObject({spellSlotsLevel5Remaining:0,exhaustion:2});
  expect(longRestRanger(b.input,spent).state).toMatchObject({spellSlotsLevel4Remaining:3,spellSlotsLevel5Remaining:1,favoredEnemyRemaining:6,exhaustion:2});
  expect(rise({...b,state:spent}).state.spellSlotsLevel5Remaining).toBe(0);
 });
 it('Cazador preciso requiere nivel 17 y objetivo marcado; combina todas las fuentes sin duplicar ventaja',()=>{
  const a=calculateRanger(sixteen().input),b=calculateRanger(seventeen().input);
  expect(rangerMarkedAttackMode(a,true,'normal','normal')).toBe('normal');
  expect(rangerMarkedAttackMode(b,false,'normal','normal')).toBe('normal');
  expect(rangerMarkedAttackMode(b,true,'normal','normal')).toBe('advantage');
  expect(rangerMarkedAttackMode(b,true,'disadvantage','normal')).toBe('normal');
  expect(rangerMarkedAttackMode(b,true,'normal','disadvantage')).toBe('normal');
  expect(rangerMarkedAttackMode(b,true,'advantage','disadvantage')).toBe('normal');
  expect(rangerMarkedAttackMode(b,false,'disadvantage','normal')).toBe('disadvantage');
  expect(rangerTraits(seventeen().input,b).traits.find(t=>t.id==='ranger:precise_hunter')).toMatchObject({level:17,automation:'partial'});
 });
 it('Sentidos ferales: visión ciega 30 pies solo desde 18, no aumenta Percepción pasiva',()=>{
  const a=seventeen(),b=rise(a),before=calculateRanger(a.input),after=calculateRanger(b.input);
  expect(before.blindsightFeet).toBe(0);expect(after.blindsightFeet).toBe(30);
  expect(after.skillBonuses.perception).toBe(before.skillBonuses.perception);
  expect(rangerTraits(b.input,after).traits.find(t=>t.id==='ranger:feral_senses')).toMatchObject({level:18});
 });
 it('retroceso 18→15 restaura elecciones, elimina solo recursos futuros y conserva estado transversal',()=>{
  const a=fifteen(),b=rise(a),c=rise(b,{preparedIds:[...b.input.preparedIds,'commune_with_nature','tree_stride']}),d=rise(c);
  const c2=lowerRangerSixteenEighteen(d.input,{...d.state,spellSlotsLevel4Remaining:1,spellSlotsLevel5Remaining:0,exhaustion:2,temporaryHitPoints:8,hitPointsCurrent:d.state.hitPointsCurrent-5});
  expect(c2.input).toEqual(c.input);expect(c2.state.spellSlotsLevel5Remaining).toBe(0);
  const b2=lowerRangerSixteenEighteen(c2.input,c2.state);expect(b2.input).toEqual(b.input);
  expect(b2.state.spellSlotsLevel4Remaining).toBe(0);expect(b2.state.spellSlotsLevel5Remaining).toBeUndefined();
  const a2=lowerRangerSixteenEighteen(b2.input,b2.state);expect(a2.input).toEqual(a.input);expect(a2.state).toMatchObject({exhaustion:2,temporaryHitPoints:8,hitPointsCurrent:calculateRanger(a.input).maximumHitPoints-5});
  expect(previewRangerSixteenEighteenDown(d.input,d.state).toLevel).toBe(17);
  expect(previewRangerSixteenEighteenDown(a2.input,a2.state).toLevel).toBe(14);
 });
 it('guarda niveles anteriores y nuevos en esquema 10/API; rechaza campos prematuros, ausentes o fuera de rango',()=>{
  for(const a of [fifteen(),sixteen(),seventeen(),eighteen()]){
   const s=makeRangerSnapshot(a.input,{...a.state,exhaustion:4});
   expect(validateRangerSnapshot(JSON.parse(JSON.stringify(s)))).toEqual(s);
   expect(validateStoredSnapshot(s)).toEqual(s);expect(storedCharacterClass(s)).toBe('ranger');
  }
  const a=fifteen(),b=sixteen(),c=seventeen();
  expect(()=>makeRangerSnapshot(b.input,{...b.state,spellSlotsLevel5Remaining:0})).toThrow();
  expect(()=>makeRangerSnapshot(c.input,{...c.state,spellSlotsLevel5Remaining:undefined})).toThrow();
  expect(()=>makeRangerSnapshot(c.input,{...c.state,spellSlotsLevel5Remaining:2})).toThrow();
  expect(()=>calculateRanger({...a.input,level16Improvement:{mode:'plus_two',first:'constitution'}})).toThrow();
  expect(()=>calculateRanger({...c.input,level17PreparedIds:[]})).toThrow();
 });
 it('Guerrero druídico permite cambiar solo un truco y conserva historial 16–18',()=>{
  const a=promote(promote(promote(up(up(up(nine(true))))))),b=rise(a,{druidicCantripIds:['guidance','starry_wisp']}),c=rise(b,{druidicCantripIds:['guidance','produce_flame']}),d=rise(c,{druidicCantripIds:['shillelagh','produce_flame']});
  expect(lowerRangerSixteenEighteen(d.input,d.state).input.druidicCantripIds).toEqual(c.input.druidicCantripIds);
  expect(lowerRangerSixteenEighteen(c.input,c.state).input.druidicCantripIds).toEqual(b.input.druidicCantripIds);
  expect(lowerRangerSixteenEighteen(b.input,b.state).input.druidicCantripIds).toEqual(a.input.druidicCantripIds);
  expect(()=>rise(a,{druidicCantripIds:['starry_wisp','produce_flame']})).toThrow();
 });
});
