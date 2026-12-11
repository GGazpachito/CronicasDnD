import {describe,it,expect} from 'vitest';
import {DRUID_DEFAULT_CANTRIPS,DRUID_DEFAULT_PREPARED,DRUID_DEFAULT_FORMS,calculateDruid,initialDruidState,advanceDruidToLevelTwo,advanceDruidToLevelThree,advanceDruidToLevelFour,advanceDruidToLevelFive,lowerDruidToLevelOne,lowerDruidToLevelTwo,makeDruidSnapshot,validateDruidSnapshot,druidBestiaryBeasts,druidResourceSlots,druidResurgeWildShapeFromLevel,druidResurgeLevelOneSlotFromWildShape,adjustDruidWildShapeUses,druidPrimalStrikeDice,shortRestDruid,longRestDruid,withoutDruidSanctuary,type GuidedDruidInput} from '../src/druid';
import {druidLearnedSpellIds,druidSpellSelection,editDruidSpellSelection,druidMagicLimits,druidSpellAdvisories} from '../src/druid-repertoire';
import {parseCreatureAttackDamage,rollAttackDamagePart,rollAdditionalAttackDamage,primalStrikeDamage} from '../src/attack-damage';
import {DRUID_SPELL_RULES} from '../src/shared-spell-catalog';

const base:GuidedDruidInput={classId:'druid',level:1,name:'Elaith',background:'acolyte',species:'dwarf',
 assignedAbilities:{strength:8,dexterity:14,constitution:13,intelligence:12,wisdom:15,charisma:10},
 increaseMode:'two_plus_one',plusTwoAbility:'wisdom',plusOneAbility:'intelligence',
 druidSkills:['nature','perception'],primalOrder:'magician',cantripIds:[...DRUID_DEFAULT_CANTRIPS,'guidance'],preparedIds:[...DRUID_DEFAULT_PREPARED]};
function fiveLevels(){
 const two=advanceDruidToLevelTwo(base,initialDruidState(base),{knownForms:DRUID_DEFAULT_FORMS,preparedIds:[],cantripIds:['fire_bolt']});
 const three=advanceDruidToLevelThree(two.input,two.state,{circleLand:'arid',preparedIds:['heal'],cantripIds:[]});
 const four=advanceDruidToLevelFour(three.input,three.state,{improvement:{mode:'plus_two',first:'wisdom'},knownForms:[...DRUID_DEFAULT_FORMS,'ape','black_bear'],cantripIds:[],preparedIds:[]});
 return advanceDruidToLevelFive(four.input,four.state,{preparedIds:[]});
}

describe('Paso 124 · Repertorio libre y trucos visibles',()=>{
 it('proyecta los trucos elegidos en la vista preparada y aprendida sin duplicados',()=>{
  const selection=druidSpellSelection(base,['speak_with_animals','guidance','fire_bolt']);
  for(const id of [...base.cantripIds,'fire_bolt']){
   expect(selection.preparedIds).toContain(id);expect(selection.learnedIds).toContain(id);
  }
  expect(selection.preparedIds.filter(id=>id==='guidance')).toHaveLength(1);
  expect(druidLearnedSpellIds(base)).toEqual(base.preparedIds);
 });
 it('permite aprender, preparar, despreparar y olvidar de manera independiente',()=>{
  const learned=editDruidSpellSelection(base,'heal','learned',true);
  expect(druidLearnedSpellIds(learned)).toContain('heal');expect(learned.preparedIds).not.toContain('heal');
  const ready=editDruidSpellSelection(learned,'heal','prepared',true);
  expect(ready.preparedIds).toContain('heal');expect(calculateDruid(ready).preparedCount).toBe(5);
  const unprepared=editDruidSpellSelection(ready,'heal','prepared',false);
  expect(unprepared.preparedIds).not.toContain('heal');expect(druidLearnedSpellIds(unprepared)).toContain('heal');
  const forgotten=editDruidSpellSelection(ready,'heal','learned',false);
  expect(forgotten.preparedIds).not.toContain('heal');expect(druidLearnedSpellIds(forgotten)).not.toContain('heal');
  const cantrip=editDruidSpellSelection(base,'fire_bolt','learned',true);
  expect(druidSpellSelection(cantrip).preparedIds).toContain('fire_bolt');
  expect(druidSpellSelection(editDruidSpellSelection(cantrip,'fire_bolt','learned',false)).preparedIds).not.toContain('fire_bolt');
 });
 it('admite excepciones persistentes a conjuros concedidos por rasgos',()=>{
  const grants=['speak_with_animals','fire_bolt'];
  const notReady=editDruidSpellSelection(base,'speak_with_animals','prepared',false,grants);
  expect(druidSpellSelection(notReady,grants).learnedIds).toContain('speak_with_animals');
  expect(druidSpellSelection(notReady,grants).preparedIds).not.toContain('speak_with_animals');
  const forgotten=editDruidSpellSelection(notReady,'fire_bolt','learned',false,grants);
  expect(druidSpellSelection(forgotten,grants).learnedIds).not.toContain('fire_bolt');
  expect(druidSpellAdvisories(forgotten,grants).map(a=>a.id)).toContain('druid:magic:grants');
  const loaded=validateDruidSnapshot(JSON.parse(JSON.stringify(makeDruidSnapshot(forgotten,initialDruidState(forgotten)))));
  expect(druidSpellSelection(loaded.input,grants)).toEqual(druidSpellSelection(forgotten,grants));
  const restored=editDruidSpellSelection(loaded.input,'speak_with_animals','prepared',true,grants);
  expect(druidSpellSelection(restored,grants).preparedIds).toContain('speak_with_animals');
 });
 it('acepta cantidades vacías o excedidas, nivel superior y lista ajena con avisos sin conceder ranuras',()=>{
  const free={...base,cantripIds:[],preparedIds:[]};expect(calculateDruid(free)).toMatchObject({cantripCount:0,preparedCount:0,slotCount:2});
  const choices={...base,cantripIds:['fire_bolt'],preparedIds:[...base.preparedIds,'heal','magic_missile']};
  expect(calculateDruid(choices)).toMatchObject({cantripCount:1,preparedCount:6,slotCount:2});
  expect(druidSpellAdvisories(choices).map(a=>a.id)).toEqual(['druid:magic:cantrips','druid:magic:prepared','druid:magic:class','druid:magic:level']);
  expect(druidMagicLimits(20,'magician')).toEqual({cantrips:5,prepared:22,maxSlotLevel:9});
  const loaded=validateDruidSnapshot(JSON.parse(JSON.stringify(makeDruidSnapshot(choices,initialDruidState(choices)))));
  expect(loaded.input).toEqual(choices);
 });
 it('sigue rechazando IDs inventados, duplicados, categorías erróneas y un historial obligatorio ausente',()=>{
  expect(()=>calculateDruid({...base,cantripIds:['unknown_spell']})).toThrow(/conjuros/);
  expect(()=>calculateDruid({...base,preparedIds:['heal','heal']})).toThrow(/conjuros/);
  expect(()=>calculateDruid({...base,preparedIds:['guidance']})).toThrow(/conjuros/);
  expect(()=>calculateDruid({...base,learnedSpellIds:['guidance']})).toThrow(/conjuros/);
  const five=fiveLevels();expect(()=>calculateDruid({...five.input,previousLevel3PreparedIds:undefined})).toThrow(/nivel 3/);
 });
 it('guarda y recupera elecciones flexibles en 1→2→3→2→1, sin truncar el historial',()=>{
  const initial={...base,cantripIds:[],preparedIds:[...base.preparedIds,'heal','magic_missile']};
  const two=advanceDruidToLevelTwo(initial,initialDruidState(initial),{knownForms:DRUID_DEFAULT_FORMS,preparedIds:[],cantripIds:['fire_bolt']});
  const three=advanceDruidToLevelThree(two.input,two.state,{circleLand:'arid',preparedIds:['regenerate'],cantripIds:[]});
  const loaded=validateDruidSnapshot(makeDruidSnapshot(three.input,three.state));
  const down2=lowerDruidToLevelTwo(loaded.input,loaded.druidState);expect(down2.input.preparedIds).toEqual([]);expect(down2.input.cantripIds).toEqual(['fire_bolt']);
  const down1=lowerDruidToLevelOne(down2.input,down2.state);expect(down1.input).toEqual(initial);
 });
});

describe('Paso 124 · Recursos y daño integrado',()=>{
 it('gasta exactamente una ranura del nivel elegido, incluidas las adicionales, sin alterar otras',()=>{
  const five=fiveLevels(),extra=druidResurgeLevelOneSlotFromWildShape(five.input,five.state);
  const empty=adjustDruidWildShapeUses(five.input,extra,-1);
  const spent={...empty,spellSlotsSpent:empty.spellSlotsSpent.map((_,i)=>i===0)};
  const choices=druidResourceSlots(five.input.level,spent).filter(slot=>slot.level===1&&!slot.spent);
  expect(choices.map(slot=>slot.source)).toEqual(['ordinary','ordinary','ordinary','resurgence']);
  const ordinary=druidResurgeWildShapeFromLevel(five.input,spent,1,()=>2);
  expect(ordinary.spellSlotsSpent).toEqual(spent.spellSlotsSpent.map((mark,i)=>i===choices[1]!.index?true:mark));
  expect(ordinary.wildResurgenceSlotSpent).toBe(false);expect(ordinary.wildShape.remaining).toBe(1);
  const additional=druidResurgeWildShapeFromLevel(five.input,spent,1,sides=>sides);
  expect(additional.spellSlotsSpent).toEqual(spent.spellSlotsSpent);expect(additional.wildResurgenceSlotSpent).toBe(true);
  expect(()=>druidResurgeWildShapeFromLevel(five.input,spent,9)).toThrow(/No hay ranuras/);
  expect(()=>druidResurgeWildShapeFromLevel(five.input,spent,1,()=>0)).toThrow(/Selección de ranura/);
 });
 it('analiza todos los ataques de formas salvajes y conserva componentes fijos y tipos de daño',()=>{
  for(const beast of druidBestiaryBeasts())for(const attack of beast.sheet.attacks)expect(parseCreatureAttackDamage(attack.damage).length,attack.damage).toBeGreaterThan(0);
  const parts=parseCreatureAttackDamage('1 perforante + 1d4 veneno');
  expect(parts).toEqual([{type:'perforante',count:0,sides:0,bonus:0,fixed:1},{type:'veneno',count:1,sides:4,bonus:0,fixed:0}]);
  expect(rollAttackDamagePart(parts[0]!,true,()=>4).total).toBe(1);
  expect(rollAttackDamagePart(parts[1]!,true,()=>4).total).toBe(8);
  expect(rollAttackDamagePart(parseCreatureAttackDamage('1d6+2 perforante')[0]!,true,()=>3).total).toBe(8);
 });
 it('Golpe primigenio opcional añade 1d8/2d8, con críticos y sin duplicar modificadores',()=>{
  expect(primalStrikeDamage(druidPrimalStrikeDice(6))).toBeUndefined();
  const seven=primalStrikeDamage(druidPrimalStrikeDice(7));
  expect(rollAdditionalAttackDamage(seven,'',false,()=>8)).toBeUndefined();
  expect(rollAdditionalAttackDamage(seven,'Fuego',false,()=>5)?.total).toBe(5);
  const fifteen=primalStrikeDamage(druidPrimalStrikeDice(15));
  expect(rollAdditionalAttackDamage(fifteen,'Frío',true,()=>4)).toMatchObject({dice:[4,4,4,4],bonus:0,total:16});
  expect(()=>rollAdditionalAttackDamage(fifteen,'Veneno',false,()=>4)).toThrow(/Tipo de daño/);
 });
 it('los descansos operan sobre la sesión completa sin recuperar ranuras ordinarias en el corto',()=>{
  const five=fiveLevels(),extra=druidResurgeLevelOneSlotFromWildShape(five.input,five.state);
  const used={...extra,hitPointsCurrent:five.state.hitPointsCurrent-4,temporaryHitPoints:3,spellSlotsSpent:extra.spellSlotsSpent.map(()=>true),manualDeathMarks:{successes:[true,false,false] as const,failures:[false,false,false] as const}};
  const short=shortRestDruid(five.input,used);expect(short.wildShape.remaining).toBe(2);expect(short.spellSlotsSpent).toEqual(used.spellSlotsSpent);expect(short.hitPointsCurrent).toBe(used.hitPointsCurrent);expect(short.wildResurgenceSlotSpent).toBe(false);
  const long=longRestDruid(five.input,used);expect(long.hitPointsCurrent).toBe(calculateDruid(five.input).maximumHitPoints);expect(long.temporaryHitPoints).toBe(0);expect(long.spellSlotsSpent.every(mark=>!mark)).toBe(true);expect(long.wildShape.remaining).toBe(2);expect(long.wildResurgenceSlotSpent).toBeUndefined();expect(long.manualDeathMarks).toBeUndefined();
  const human={...base,species:'human' as const};expect(longRestDruid(human,initialDruidState(human)).heroicInspiration).toBe(true);
 });
 it('retira el estado de Santuario sin devolver cargas y conserva los demás recursos',()=>{
  const five=fiveLevels();const legacy={...five.state,sanctuary:{roundsRemaining:4,inside:true}};
  expect(withoutDruidSanctuary(legacy)).toEqual(five.state);
  expect(DRUID_SPELL_RULES).toHaveLength(124);
 });
});
