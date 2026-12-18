import {describe,it,expect} from 'vitest';
import {calculateRanger,defaultRangerInput,initialRangerState,makeRangerSnapshot,validateRangerSnapshot,rangerTraits,rangerPreparableIds,rangerRestPreparedIds,longRestRanger,shortRestRanger,rangerAttackProfiles,reconcileRangerEditedState,type GuidedRangerInput,type RangerState} from '../src/ranger';
import {rangerProgression} from '../src/ranger-progression';
import {advanceRangerToLevelTwo,defaultRangerLevelTwoPrepared} from '../src/ranger-level-two';
import {advanceRangerToLevelThree,defaultRangerLevelThreePrepared,longRestRangerHunter,shortRestRangerHunter} from '../src/ranger-level-three';
import {advanceRangerFourSix,defaultRangerNextPrepared} from '../src/ranger-level-four-six';
import {advanceRangerSevenNine} from '../src/ranger-level-seven-nine';
import {advanceRangerTenTwelve} from '../src/ranger-level-ten-twelve';
import {advanceRangerThirteenFifteen} from '../src/ranger-level-thirteen-fifteen';
import {advanceRangerSixteenEighteen,rangerMarkedAttackMode} from '../src/ranger-level-sixteen-eighteen';
import {advanceRangerNineteenTwenty,previewRangerNineteenTwentyDown} from '../src/ranger-level-nineteen-twenty';
import {RANGER_LEVEL_ONE_IDS,RANGER_LEVEL_TWO_IDS,RANGER_LEVEL_THREE_IDS,RANGER_LEVEL_FOUR_IDS,RANGER_LEVEL_FIVE_IDS,rangerSpellRuleAtLevel} from '../src/ranger-spells';
import {SHARED_CLASS_SPELL_LISTS,SHARED_SPELL_RULES,sharedSpellRule} from '../src/shared-spell-catalog';
import {rollSpellHitDamage,rollSuperiorMarkedDamage,setSpellAttackEffect} from '../src/spell-attack-effects';
import {primaryAttackDamageTotal} from '../src/attack-damage';
import {rollSuperiorHunterPreyDamage} from '../src/ranger-hunter';
import {readSnapshot,storedCharacterClass,validateStoredSnapshot} from '../../../apps/web/src/lib/characters-api';
import {getCharacterCardDetails} from '../src/character-card';
import type {FighterAbilityImprovement} from '../src/progression';

// Datos independientes de la función de progresión: SRD 5.2.1, p. 58.
// nivel, competencia, usos gratuitos, preparados, espacios 1–5
const table=[
 [1,2,2,2,2,0,0,0,0],[2,2,2,3,2,0,0,0,0],[3,2,2,4,3,0,0,0,0],[4,2,2,5,3,0,0,0,0],
 [5,3,3,6,4,2,0,0,0],[6,3,3,6,4,2,0,0,0],[7,3,3,7,4,3,0,0,0],[8,3,3,7,4,3,0,0,0],
 [9,4,4,9,4,3,2,0,0],[10,4,4,9,4,3,2,0,0],[11,4,4,10,4,3,3,0,0],[12,4,4,10,4,3,3,0,0],
 [13,5,5,11,4,3,3,1,0],[14,5,5,11,4,3,3,1,0],[15,5,5,12,4,3,3,2,0],[16,5,5,12,4,3,3,2,0],
 [17,6,6,14,4,3,3,3,1],[18,6,6,14,4,3,3,3,1],[19,6,6,15,4,3,3,3,2],[20,6,6,15,4,3,3,3,2],
];
const base:GuidedRangerInput={...defaultRangerInput(),name:'Auditoría del Explorador'};
type Stage={input:GuidedRangerInput;state:RangerState};
const start=():Stage=>({input:base,state:initialRangerState(base)});
const improve=(first:'wisdom'|'constitution'|'dexterity'):FighterAbilityImprovement=>({mode:'plus_two',first});
function ascend({input,state}:Stage,druidic=false):Stage{
 const level=input.level+1,choice={hitDieRoll:6,preparedIds:defaultRangerNextPrepared(input)};
 if(level===2)return advanceRangerToLevelTwo(input,state,{...choice,preparedIds:defaultRangerLevelTwoPrepared(input),standardLanguages:['elvish','dwarvish'],extraLanguages:['druidic','sylvan'],expertiseSkill:'perception',fightingStyle:druidic?'druidic_warrior':'archery',...(druidic?{druidicCantripIds:['guidance','shillelagh']}:{})});
 if(level===3)return advanceRangerToLevelThree(input,state,{...choice,preparedIds:defaultRangerLevelThreePrepared(input),hunterPrey:'colossus_slayer'});
 if(level<=6)return advanceRangerFourSix(input,state,{...choice,...(level===4?{improvement:improve('constitution')}:{})});
 if(level<=9)return advanceRangerSevenNine(input,state,{...choice,...(level===7?{hunterDefense:'escape_the_horde' as const}:level===8?{improvement:improve('wisdom')}:level===9?{additionalExpertise:['nature','survival'] as const}:{})});
 if(level<=12)return advanceRangerTenTwelve(input,state,{...choice,...(level===12?{improvement:improve('wisdom')}:{})});
 if(level<=15)return advanceRangerThirteenFifteen(input,state,choice);
 if(level<=18)return advanceRangerSixteenEighteen(input,state,{...choice,...(level===16?{improvement:improve('constitution')}:{})});
 return advanceRangerNineteenTwenty(input,state,{...choice,...(level===19?{epicBoon:{id:'dimensional_travel',ability:'wisdom'} as const}:{})});
}
function through(level:number,druidic=false){let a=start();while(a.input.level<level)a=ascend(a,druidic);return a;}
const slotKeys=['spellSlotsRemaining','spellSlotsLevel2Remaining','spellSlotsLevel3Remaining','spellSlotsLevel4Remaining','spellSlotsLevel5Remaining'] as const;
describe('Auditoría SRD Explorador 1–20',()=>{
 it.each(table)('nivel %i: competencia, preparados, Marca, espacios y desbloqueos',(level,pb,mark,prepared,...slots)=>{
  const p=rangerProgression(level);
  expect(p).toMatchObject({proficiencyBonus:pb,favoredEnemyMaximum:mark,prepared,slots,implemented:true,weaponMasteries:2,attacksPerAction:level>=5?2:1,roving:level>=6,defensiveTactics:level>=7,expertiseMaximum:level>=9?3:level>=2?1:0,tireless:level>=10,superiorHunterPrey:level>=11,relentlessHunter:level>=13,naturesVeil:level>=14,superiorHunterDefense:level>=15,preciseHunter:level>=17,feralSenses:level>=18,hunterMarkDie:level===20?10:6,subclass:level>=3?'hunter':undefined});
 });
 it.each([0,21,1.5,NaN,Infinity])('rechaza nivel inválido %s',level=>expect(()=>rangerProgression(level)).toThrow());
 it('48 conjuros SRD, identificadores únicos y fichas de nivel correcto',()=>{
  const lists=[RANGER_LEVEL_ONE_IDS,RANGER_LEVEL_TWO_IDS,RANGER_LEVEL_THREE_IDS,RANGER_LEVEL_FOUR_IDS,RANGER_LEVEL_FIVE_IDS],all=lists.flat();
  expect(all).toHaveLength(48);expect(new Set(all).size).toBe(48);expect(SHARED_CLASS_SPELL_LISTS.find(x=>x.id==='ranger')?.spellIds).toEqual(all);
  for(const [index,list] of lists.entries())for(const id of list){expect(sharedSpellRule(id)?.level).toBe(index+1);expect(SHARED_SPELL_RULES.filter(r=>r.id===id)).toHaveLength(1);}
  for(let level=1;level<=20;level++){const max=rangerProgression(level).slots.filter(slot=>slot>0).length;expect(rangerPreparableIds(level)).toEqual(lists.slice(0,max).flat().filter(id=>id!=='hunters_mark'));}
 });
 it.each([false,true])('recorrido 1→20→1, guardado JSON y restauración en cada nivel (druídico=%s)',druidic=>{
  let stage:Stage={input:base,state:{...initialRangerState(base),hitPointsCurrent:8,temporaryHitPoints:5,heroicInspiration:false,spellSlotsRemaining:0,favoredEnemyRemaining:1,exhaustion:3}};
  const history=[];
  for(let level=1;level<=20;level++){
   const sheet=calculateRanger(stage.input),p=rangerProgression(level),snapshot=makeRangerSnapshot(stage.input,stage.state);
   expect(sheet.hitDice).toEqual({total:level,die:10});expect(sheet.expertiseSkills.size).toBe(p.expertiseMaximum);
   expect(sheet.alwaysPreparedIds).toEqual(['hunters_mark']);expect(stage.input.preparedIds).toHaveLength(p.prepared);
   expect(sheet.maximumHitPoints-stage.state.hitPointsCurrent).toBe(4);
   expect(stage.state).toMatchObject({temporaryHitPoints:5,heroicInspiration:false,exhaustion:3});
   expect(stage.state.favoredEnemyRemaining).toBe(p.favoredEnemyMaximum-1);
   for(let i=0;i<5;i++)expect(stage.state[slotKeys[i]!]).toBe(p.slots[i]?(i===0?p.slots[0]-2:p.slots[i]):undefined);
   const traits=rangerTraits(stage.input,sheet).traits;expect(traits.every(t=>t.level===undefined||t.level<=level)).toBe(true);
   expect(traits.filter(t=>t.group==='subclass').length).toBe([3,3,7,11,15].filter(n=>n<=level).length);
   expect(validateStoredSnapshot(JSON.parse(JSON.stringify(snapshot)))).toEqual(snapshot);expect(storedCharacterClass(snapshot)).toBe('ranger');
   expect(getCharacterCardDetails(snapshot).subclass).toBe(level>=3?'Cazador':null);
   history.push(snapshot);
   if(level<20)stage=ascend(stage,druidic);
  }
  for(let level=20;level>1;level--){const result=previewRangerNineteenTwentyDown(stage.input,stage.state);expect(result.toLevel).toBe(level-1);expect(result.snapshot).toEqual(history[level-2]);stage={input:result.snapshot.input,state:result.snapshot.rangerState};}
  expect(makeRangerSnapshot(stage.input,stage.state)).toEqual(history[0]);
 });
 it('Matador de enemigos ajusta la ficha de consulta sin mutar el conjuro maestro',()=>{
  const canonical=sharedSpellRule('hunters_mark')!;
  expect(rangerSpellRuleAtLevel(canonical,19)).toBe(canonical);
  expect(rangerSpellRuleAtLevel(canonical,20).description).toContain('1d10');
  expect(rangerSpellRuleAtLevel(canonical,20).rolls[0].formula).toBe('1d10');
  expect(canonical.description).toContain('1d6');expect(canonical.rolls[0].formula).toBe('1d6');
 });
 it('un descanso largo cambia un preparado, maestrías, presa y defensa en una sola operación',()=>{
  const a=through(11),prior=[...a.input.preparedIds],next=rangerRestPreparedIds(a.input,prior[0],'wind_wall');
  const spent={...a.state,spellSlotsRemaining:0,spellSlotsLevel2Remaining:0,spellSlotsLevel3Remaining:0,favoredEnemyRemaining:0,tirelessRemaining:0,hitPointsCurrent:2,exhaustion:3,temporaryHitPoints:4};
  const b=longRestRangerHunter(a.input,spent,['dagger','scimitar'],'horde_breaker','multiattack_defense',next);
  expect(b.input).toMatchObject({preparedIds:next,weaponMasteries:['dagger','scimitar'],hunterPrey:'horde_breaker',hunterDefense:'multiattack_defense'});
  expect(b.state).toMatchObject({spellSlotsRemaining:4,spellSlotsLevel2Remaining:3,spellSlotsLevel3Remaining:3,favoredEnemyRemaining:4,hitPointsCurrent:calculateRanger(a.input).maximumHitPoints,exhaustion:2,temporaryHitPoints:0});
  expect(a.input.preparedIds).toEqual(prior);
  const c=shortRestRangerHunter(a.input,spent,'horde_breaker','multiattack_defense');
  expect(c.input.preparedIds).toEqual(prior);expect(c.state).toMatchObject({hitPointsCurrent:2,spellSlotsRemaining:0,spellSlotsLevel3Remaining:0,tirelessRemaining:0,exhaustion:2,temporaryHitPoints:4});
 });
 it('descanso no permite añadir, eliminar, duplicar o sustituir más de un conjuro ni cambiar Marca',()=>{
  const a=through(5),ids=a.input.preparedIds;
  for(const invalid of [[...ids,'spike_growth'],ids.slice(1),[...ids.slice(2),'spike_growth','silence'],[...ids.slice(1),ids[1]!],[...ids.slice(1),'hunters_mark'],[...ids.slice(1),'wind_wall']])expect(()=>longRestRanger(a.input,a.state,undefined,invalid)).toThrow();
  for(const id of ['hunters_mark','wind_wall',ids[1]!])expect(()=>rangerRestPreparedIds(a.input,ids[0],id)).toThrow();
  expect(()=>rangerRestPreparedIds(a.input,'hunters_mark','spike_growth')).toThrow();
  // Política previa: edición manual con cantidades no reglamentarias sigue siendo válida con aviso.
  const tableException={...a.input,preparedIds:['cure_wounds']};expect(calculateRanger(tableException).advisories.some(x=>x.id==='ranger:prepared')).toBe(true);
 });
 it('historial de Guerrero druídico a nivel 3 se registra aunque no hubiera cambio, y restaura el nivel 2',()=>{
  const two=through(2,true),three=ascend(two,true);
  expect(three.input.level2CantripIds).toEqual(two.input.druidicCantripIds);
  const edited={...three.input,druidicCantripIds:['guidance','starry_wisp']};
  const state=reconcileRangerEditedState(three.input,edited,three.state);
  expect(previewRangerNineteenTwentyDown(edited,state).snapshot.input.druidicCantripIds).toEqual(two.input.druidicCantripIds);
  // Los guardados antiguos sin el historial opcional siguen siendo legibles.
  const legacy={...three.input,level2CantripIds:undefined};
  expect(validateRangerSnapshot(makeRangerSnapshot(legacy,three.state)).input.druidicCantripIds).toEqual(two.input.druidicCantripIds);
 });
 it.each([6,10] as const)('Presa superior con d%i: mismo daño de marca por objetivo distinto y consumo separado',sides=>{
  const active=setSpellAttackEffect({},'hunters_mark',true,{hunterMarkDie:sides,superiorPrey:true});
  const secondary=rollSuperiorMarkedDamage(active,n=>n)!;
  expect(secondary).toMatchObject({dice:[sides],total:sides,critical:false,secondaryTarget:true});
  for(const kind of ['weapon','spell'] as const){
   const parts=rollSpellHitDamage(active,kind,true,'Cortante',n=>n);
   expect(parts).toHaveLength(1);expect(parts[0].total).toBe(sides*2);
   expect(primaryAttackDamageTotal([{total:5},...parts,secondary])).toBe(5+sides*2);
  }
  // Daño por salvación: el conjuro base no añade un dado de Marca por impacto.
  expect(primaryAttackDamageTotal([{total:5},secondary])).toBe(5);
  expect(rollSuperiorMarkedDamage({hunters_mark:{hunterMarkDie:sides,superiorPrey:false}})).toBeUndefined();
  expect(rollSuperiorMarkedDamage(setSpellAttackEffect(active,'hunters_mark',false))).toBeUndefined();
  const sheet=calculateRanger(through(sides===6?11:20).input);
  expect(rollSuperiorHunterPreyDamage(sheet,n=>n)).toEqual(secondary);
 });
 it('Marca, ventaja y armadura pesada: sin ventaja antes de 17, cancelación después',()=>{
  for(const level of [16,17,20]){const a=through(level),heavy={...a.input,inventoryActions:[{type:'add' as const,itemId:'chain_mail' as const,quantity:1},{type:'equip_armor' as const,armor:'chain_mail' as const}]};
   const sheet=calculateRanger(heavy);expect(sheet.spellcastingBlocked).toBe(true);expect(sheet.speedFeet).toBe(20);
   const profile=rangerAttackProfiles(sheet).find(p=>p.weaponId==='longbow')!;
   expect(rangerMarkedAttackMode(sheet,true,profile.attackMode!,'normal')).toBe(level<17?'disadvantage':'normal');
   expect(rangerMarkedAttackMode(sheet,false,profile.attackMode!,'normal')).toBe('disadvantage');
  }
 });
 it('API acepta guardado del nivel 20 y rechaza recursos fuera de rango o estado futuro',async()=>{
  const a=through(20),saved=makeRangerSnapshot(a.input,{...a.state,exhaustion:3,favoredEnemyRemaining:0});
  const request=(snapshot:unknown)=>new Request('http://localhost/api/characters',{method:'POST',body:JSON.stringify({snapshot})});
  expect(await readSnapshot(request(saved))).toEqual(saved);
  await expect(readSnapshot(request({...saved,rangerState:{...saved.rangerState,exhaustion:7}}))).rejects.toThrow();
  await expect(readSnapshot(request({...saved,rangerState:{...saved.rangerState,spellSlotsLevel5Remaining:3}}))).rejects.toThrow();
  await expect(readSnapshot(request({...saved,rangerState:{...saved.rangerState,epicFateUsed:false}}))).rejects.toThrow();
 });
 it('incapacidad a 0 PG y agotamiento 6 impiden los descansos; 0 PG se conserva al bajar',()=>{
  const a=through(20);
  for(const state of [{...a.state,hitPointsCurrent:0},{...a.state,exhaustion:6}]){expect(()=>longRestRanger(a.input,state)).toThrow();expect(()=>shortRestRanger(a.input,state)).toThrow();}
  const zero={...a.state,hitPointsCurrent:0,exhaustion:4,manualDeathMarks:{successes:[true,false,false] as const,failures:[true,false,false] as const}};
  expect(previewRangerNineteenTwentyDown(a.input,zero).snapshot.rangerState).toMatchObject({hitPointsCurrent:0,exhaustion:4,manualDeathMarks:zero.manualDeathMarks});
 });
});
