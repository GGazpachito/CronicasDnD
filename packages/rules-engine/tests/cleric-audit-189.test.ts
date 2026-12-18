import {describe,it,expect} from 'vitest';
import {calculateCleric,defaultClericInput,initialClericState,makeClericSnapshot,validateClericState,clericTraits,clericAttackProfiles,clericWeaponAttackMode,activateClericChannel,shortRestCleric,longRestCleric,registerClericWish,clericPotentCantripBonus,type GuidedClericInput,type ClericState} from '../src/cleric';
import {clericProgression} from '../src/cleric-progression';
import {advanceClericLevel,lowerClericLevel,defaultClericNextCantrips,defaultClericNextPrepared} from '../src/cleric-level-two-three';
import {CLERIC_CANTRIP_IDS,CLERIC_LEVEL_ONE_IDS,CLERIC_LEVEL_TWO_IDS,CLERIC_LEVEL_THREE_IDS,CLERIC_LEVEL_FOUR_IDS,CLERIC_LEVEL_FIVE_IDS,CLERIC_LEVEL_SIX_IDS,CLERIC_LEVEL_SEVEN_IDS,CLERIC_LEVEL_EIGHT_IDS,CLERIC_LEVEL_NINE_IDS,clericAvailableSpellIds,clericOrdinarySpellIds,clericDomainSpellIds,CLERIC_ORIGIN_UPCAST_DICE,CLERIC_ORIGIN_UPCAST_PER_ROLL,discipleOfLifeBonus,blessedHealerBonus} from '../src/cleric-spells';
import {SHARED_CLASS_SPELL_LISTS,SHARED_SPELL_RULES,sharedSpellRule} from '../src/shared-spell-catalog';
import {spellFormulaForSlot,maximizeSpellHealing} from '../src/spell-dice';
import {readSnapshot,storedCharacterClass,validateStoredSnapshot} from '../../../apps/web/src/lib/characters-api';
import {getCharacterCardDetails} from '../src/character-card';

// Datos independientes: tabla de Clérigo del SRD 5.2.1, pp. 36–39.
const table=[
 [1,2,3,4,0,'200000000'],[2,2,3,5,2,'300000000'],[3,2,3,6,2,'420000000'],[4,2,4,7,2,'430000000'],
 [5,3,4,9,2,'432000000'],[6,3,4,10,3,'433000000'],[7,3,4,11,3,'433100000'],[8,3,4,12,3,'433200000'],
 [9,4,4,14,3,'433310000'],[10,4,5,15,3,'433320000'],[11,4,5,16,3,'433321000'],[12,4,5,16,3,'433321000'],
 [13,5,5,17,3,'433321100'],[14,5,5,17,3,'433321100'],[15,5,5,18,3,'433321110'],[16,5,5,18,3,'433321110'],
 [17,6,5,19,3,'433321111'],[18,6,5,20,4,'433331111'],[19,6,5,21,4,'433332111'],[20,6,5,22,4,'433332211'],
] as const;
const slotKeys=['spellSlotsRemaining','spellSlotsLevel2Remaining','spellSlotsLevel3Remaining','spellSlotsLevel4Remaining','spellSlotsLevel5Remaining','spellSlotsLevel6Remaining','spellSlotsLevel7Remaining','spellSlotsLevel8Remaining','spellSlotsLevel9Remaining'] as const;
const base:GuidedClericInput={...defaultClericInput(),name:'Clériga de auditoría'};
type Stage={input:GuidedClericInput;state:ClericState};
function up({input,state}:Stage,variant='divine_strike'):Stage{
 return advanceClericLevel(input,state,{hitDieRoll:5,cantripIds:defaultClericNextCantrips(input),preparedIds:defaultClericNextPrepared(input),...(input.level===3?{improvement:{mode:'plus_two',first:'wisdom'}}:input.level===7?{improvement:{mode:'two_ones',first:'wisdom',second:'constitution'}}:input.level===11||input.level===15?{improvement:{mode:'plus_two',first:'constitution'}}:{}),...(input.level===6?{blessedStrike:variant==='divine_strike'?'divine_strike':'potent_spellcasting'} as const:{}),...(input.level===18?{epicBoon:{id:'fate',ability:'constitution'}}:{})});
}
function to(level:number,input=base,variant='divine_strike'){let r={input,state:initialClericState(input)};while(r.input.level<level)r=up(r,variant);return r;}
describe('Paso 189 · auditoría integral Clérigo',()=>{
 it.each(table)('nivel %i: competencia, trucos, preparados, canal y espacios',(level,pb,cantrips,prepared,channel,slots)=>{
  expect(clericProgression(level)).toMatchObject({proficiencyBonus:pb,cantrips,prepared,channelDivinity:channel,slots:[...slots].map(Number),domain:level>=3,divineSparkDice:level>=18?4:level>=13?3:level>=7?2:level>=2?1:0,searUndead:level>=5,blessedHealer:level>=6,blessedStrikes:level>=7,divineIntervention:level>=10,improvedBlessedStrikes:level>=14,supremeHealing:level>=17,greaterDivineIntervention:level===20});
 });
 it.each([0,21,2.1,NaN,Infinity])('rechaza nivel inválido %s',level=>expect(()=>clericProgression(level)).toThrow());
 it('109 fichas únicas, nivel, escuelas y rituales; los 10 preparados de dominio no ocupan cupo',()=>{
  const lists=[CLERIC_CANTRIP_IDS,CLERIC_LEVEL_ONE_IDS,CLERIC_LEVEL_TWO_IDS,CLERIC_LEVEL_THREE_IDS,CLERIC_LEVEL_FOUR_IDS,CLERIC_LEVEL_FIVE_IDS,CLERIC_LEVEL_SIX_IDS,CLERIC_LEVEL_SEVEN_IDS,CLERIC_LEVEL_EIGHT_IDS,CLERIC_LEVEL_NINE_IDS];
  expect(lists.map(ids=>ids.length)).toEqual([7,15,17,19,9,13,11,8,5,5]);expect(new Set(lists.flat()).size).toBe(109);
  expect(SHARED_CLASS_SPELL_LISTS.find(x=>x.id==='cleric')?.spellIds).toEqual(lists.flat());
  for(const [level,ids] of lists.entries())for(const id of ids){const rule=sharedSpellRule(id)!;expect(rule.level).toBe(level);expect(rule.school).toMatch(/^(abjuration|conjuration|divination|enchantment|evocation|illusion|necromancy|transmutation)$/);expect(rule.description.length).toBeGreaterThan(0);expect(SHARED_SPELL_RULES.filter(r=>r.id===id)).toHaveLength(1);}
  expect(lists.flat().filter(id=>sharedSpellRule(id)?.ritual)).toEqual(['detect_magic','detect_poison_and_disease','purify_food_and_drink','augury','gentle_repose','silence','meld_into_stone','water_walk','divination','commune','forbiddance']);
  expect(clericDomainSpellIds(20)).toEqual(['aid','bless','cure_wounds','lesser_restoration','mass_healing_word','revivify','aura_of_life','death_ward','greater_restoration','mass_cure_wounds']);
  for(let n=1;n<=20;n++){const highest=clericProgression(n).slots.filter(Boolean).length;expect(clericAvailableSpellIds(n)).toEqual(lists.slice(1,highest+1).flat());expect(clericOrdinarySpellIds(n)).toEqual(clericAvailableSpellIds(n).filter(id=>!clericDomainSpellIds(n).includes(id)));}
 });
 it.each([['protector','divine_strike'],['thaumaturge','potent_spellcasting']] as const)('1→20→1 · %s / %s: historial, gastos, agotamiento, API',async(divineOrder,variant)=>{
  const input={...base,divineOrder,cantripIds:divineOrder==='thaumaturge'?[...base.cantripIds,'resistance']:base.cantripIds};
  let r:Stage={input,state:{...initialClericState(input),hitPointsCurrent:8,temporaryHitPoints:4,spellSlotsRemaining:0,heroicInspiration:false,exhaustion:3}};
  const history=[];
  for(let n=1;n<=20;n++){
   const sheet=calculateCleric(r.input,r.state),p=clericProgression(n),snap=makeClericSnapshot(r.input,r.state),json=JSON.parse(JSON.stringify(snap));
   expect(sheet.maximumHitPoints-r.state.hitPointsCurrent).toBe(2);expect(sheet.hitDice).toEqual({total:n,die:8});expect(sheet.trainedSaves).toEqual(new Set(['wisdom','charisma']));
   expect(r.input.cantripIds.length).toBe(p.cantrips+(divineOrder==='thaumaturge'?1:0));expect(r.input.preparedIds.length).toBe(p.prepared);
   expect(r.state).toMatchObject({temporaryHitPoints:4,heroicInspiration:false,exhaustion:3});
   for(const [i,key] of slotKeys.entries())expect(r.state[key]).toBe(p.slots[i]?(i===0?p.slots[0]-2:p.slots[i]):undefined);
   expect(clericTraits(r.input,sheet).traits.every(t=>t.level===undefined||t.level<=n)).toBe(true);
   expect(validateStoredSnapshot(json)).toEqual(snap);expect(storedCharacterClass(snap)).toBe('cleric');expect(getCharacterCardDetails(snap).subclass).toBe(n>=3?'Dominio de la Vida':null);
   expect(await readSnapshot(new Request('http://localhost/api/characters',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({snapshot:json})}))).toEqual(snap);
   if(n>=7)expect(clericPotentCantripBonus(r.input,sheet,'sacred_flame')).toBe(variant==='potent_spellcasting'?sheet.abilityModifiers.wisdom:0);
   history.push(snap);if(n<20)r=up(r,variant);
  }
  for(let n=20;n>1;n--){r=lowerClericLevel(r.input,r.state);expect(makeClericSnapshot(r.input,r.state)).toEqual(history[n-2]);}
 });
 it('armadura sin entrenamiento: desventaja solo FUE/DES; arma pesada conserva su requisito',()=>{
  const sheet=calculateCleric({...base,divineOrder:'thaumaturge',inventoryActions:[{type:'add',itemId:'chain_mail',quantity:1},{type:'equip_armor',armor:'chain_mail'}]});
  expect(sheet.spellcastingBlocked).toBe(true);
  expect(clericAttackProfiles(sheet).find(p=>p.weaponId==='mace')?.attackMode).toBe('disadvantage');
  for(const a of ['wisdom','intelligence','charisma'] as const)expect(clericWeaponAttackMode(sheet,'quarterstaff',a)).toBe('normal');
  expect(clericWeaponAttackMode(sheet,'quarterstaff','strength','advantage')).toBe('normal');
  expect(clericWeaponAttackMode(sheet,'quarterstaff','wisdom','advantage')).toBe('advantage');
  expect(clericWeaponAttackMode(sheet,'greatsword','wisdom')).toBe('disadvantage');
  expect(clericWeaponAttackMode(sheet,'greatsword','wisdom','advantage')).toBe('normal');
  expect(clericWeaponAttackMode(sheet,'unarmed','strength')).toBe('disadvantage');
 });
 it('escalado de conjuros de origen: nivel base gratuito, ranuras superiores y explosión independiente',()=>{
  for(const [id,baseDice,upcast] of [['burning_hands','3d6','6d6'],['chromatic_orb','3d8','6d8'],['ray_of_sickness','2d8','5d8'],['thunderwave','2d8','5d8']]){
   const rule=sharedSpellRule(id)!;expect(rule.rolls[0].formula).toBe(baseDice);expect(spellFormulaForSlot(baseDice,1,0,CLERIC_ORIGIN_UPCAST_DICE[id])).toBe(baseDice);expect(spellFormulaForSlot(baseDice,1,4,CLERIC_ORIGIN_UPCAST_DICE[id])).toBe(upcast);expect(clericAvailableSpellIds(20)).not.toContain(id);
  }
  const ice=sharedSpellRule('ice_knife')!;expect(ice.rolls.map((r,i)=>spellFormulaForSlot(r.formula,1,4,CLERIC_ORIGIN_UPCAST_PER_ROLL.ice_knife[i]))).toEqual(['1d10','5d6']);
 });
 it('Luz y Luz del día: ficha única con restricciones de objetivo y naturaleza solar de 2024',()=>{
  expect(sharedSpellRule('light')?.description).toContain('nadie más vista ni lleve');expect(sharedSpellRule('daylight')?.description).toContain('luz solar');expect(sharedSpellRule('daylight')?.description).toContain('nivel 3 o inferior');
 });
 it('Canalizar, espacios, Agotamiento y espera de Deseo recuperan independientemente',()=>{
  const r=to(20),spent={...r.state,hitPointsCurrent:2,temporaryHitPoints:3,channelDivinityRemaining:1,spellSlotsRemaining:0,spellSlotsLevel9Remaining:0,exhaustion:3};
  const wish=registerClericWish(r.input,spent,()=>1);expect(wish.total).toBe(2);
  const a=shortRestCleric(r.input,wish.state);expect(a).toMatchObject({channelDivinityRemaining:2,divineInterventionCooldown:2,divineInterventionRemaining:0,exhaustion:3,spellSlotsRemaining:0});
  const b=longRestCleric(r.input,a);expect(b.state).toMatchObject({channelDivinityRemaining:4,divineInterventionCooldown:1,divineInterventionRemaining:0,exhaustion:2,spellSlotsRemaining:4,spellSlotsLevel9Remaining:1,temporaryHitPoints:0});
  const c=longRestCleric(b.input,b.state);expect(c.state.divineInterventionCooldown).toBeUndefined();expect(c.state).toMatchObject({divineInterventionRemaining:1,exhaustion:1});expect(validateClericState(c.input,c.state)).toEqual(c.state);
 });
 it('Curación suprema conserva el daño aleatorio; +2+espacio solo en curación con espacio',()=>{
  const r=to(17);expect(activateClericChannel(r.input,r.state,'heal',false,()=>{throw Error('no debe lanzar')}).dice).toEqual([8,8,8]);expect(activateClericChannel(r.input,r.state,'damage',false,()=>2).dice).toEqual([2,2,2]);
  expect(discipleOfLifeBonus(17,'cure_wounds',4,true)).toBe(6);expect(discipleOfLifeBonus(17,'cure_wounds',0,false)).toBe(0);expect(discipleOfLifeBonus(17,'aid',4,true)).toBe(0);expect(blessedHealerBonus(17,'cure_wounds',4,true,false)).toBe(0);
  expect(maximizeSpellHealing('8d8').total+5+6).toBe(75);
 });
});
