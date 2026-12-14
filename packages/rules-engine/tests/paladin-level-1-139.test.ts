import {describe,it,expect} from 'vitest';
import {calculatePaladin,defaultPaladinInput,initialPaladinState,makePaladinSnapshot,validatePaladinSnapshot,paladinAttackProfiles,adjustPaladinHealth,spendPaladinLayOnHands,adjustPaladinLayOnHands,adjustPaladinSlot,shortRestPaladin,longRestPaladin,reconcilePaladinEditedState,type GuidedPaladinInput} from '../src/paladin';
import {paladinStartingInventory} from '../src/paladin-inventory';
import {paladinProgression,PALADIN_SUBCLASS} from '../src/paladin-progression';
import {PALADIN_LEVEL_ONE_IDS,PALADIN_FIRST_LEVEL_RULES} from '../src/paladin-spells';
import {getCharacterCardDetails} from '../src/character-card';
const base:GuidedPaladinInput={...defaultPaladinInput(),name:'Paladín de prueba'};
describe('Paso 139 · Paladín nivel 1',()=>{
 it('calcula PG, CA, competencia y magia desde el nivel 1',()=>{
  const s=calculatePaladin(base);
  expect(s).toMatchObject({maximumHitPoints:12,armorClass:18,proficiencyBonus:2,spellSaveDC:12,spellAttackBonus:4,layOnHandsMaximum:5,slotMaximum:2,preparedMaximum:2});
  expect(s.savingThrowBonuses.wisdom).toBe(3);expect(s.savingThrowBonuses.charisma).toBe(4);expect(s.savingThrowBonuses.strength).toBe(3);expect(s.initiative).toBe(2);
 });
 it('equipo y dinero iniciales no se mezclan',()=>{
  const a=paladinStartingInventory(base);expect(a.classGold).toBe(9);expect(a.items.find(i=>i.id==='javelin')?.quantity).toBe(6);expect(a.items.find(i=>i.id==='longsword')?.quantity).toBe(1);
  const b={...base,equipmentChoice:'gold' as const,backgroundEquipment:{startingPackage:'b' as const,gamingSet:'dice_set' as const}};
  expect(paladinStartingInventory(b)).toMatchObject({classGold:150,totalGold:200,items:[]});expect(calculatePaladin(b).armorClass).toBe(10);
 });
 it('la armadura pesada no resta Destreza negativa',()=>{const s=calculatePaladin({...base,assignedAbilities:{...base.assignedAbilities,dexterity:8,intelligence:10}});expect(s.armorClass).toBe(18);});
 it('ataque de espada larga y golpe sin armas aplican competencia',()=>{const p=paladinAttackProfiles(calculatePaladin(base));expect(p.find(w=>w.weaponId==='longsword')).toMatchObject({trained:true,attackBonus:5,damageBonus:3,damageDice:{count:1,sides:8}});expect(p.find(w=>w.weaponId==='unarmed')).toMatchObject({attackBonus:5,fixedDamage:1,damageBonus:3});});
 it('valida dos maestrías distintas y conocidas',()=>{expect(()=>calculatePaladin({...base,weaponMasteries:['longsword','longsword']})).toThrow();expect(()=>calculatePaladin({...base,weaponMasteries:[]})).toThrow();});
 it('los preparados son flexibles en cantidad pero no de nivel ajeno',()=>{expect(calculatePaladin({...base,preparedIds:[]}).advisories.some(a=>a.id==='paladin:prepared')).toBe(true);expect(()=>calculatePaladin({...base,preparedIds:['fireball']})).toThrow();expect(()=>calculatePaladin({...base,preparedIds:['heroism','heroism']})).toThrow();});
 it('Imposición de manos cura al propio Paladín y descuenta puntos',()=>{const state=adjustPaladinHealth(base,initialPaladinState(base),-4);expect(spendPaladinLayOnHands(base,state,3,'self')).toMatchObject({hitPointsCurrent:11,layOnHandsRemaining:2});expect(()=>spendPaladinLayOnHands(base,state,5,'self')).toThrow();});
 it('curación ajena y Envenenado no cambian los PG propios',()=>{const state=initialPaladinState(base);expect(spendPaladinLayOnHands(base,state,4,'other')).toMatchObject({hitPointsCurrent:12,layOnHandsRemaining:1});expect(spendPaladinLayOnHands(base,state,5,'poison')).toMatchObject({hitPointsCurrent:12,layOnHandsRemaining:0});expect(()=>spendPaladinLayOnHands(base,state,4,'poison')).toThrow();expect(()=>adjustPaladinLayOnHands(base,state,1)).toThrow();});
 it('descanso corto conserva recursos; largo los repone',()=>{const state=adjustPaladinSlot(base,spendPaladinLayOnHands(base,initialPaladinState(base),3,'other'),-1);expect(shortRestPaladin(base,state)).toEqual(state);expect(longRestPaladin(base,state)).toEqual(initialPaladinState(base));expect(()=>adjustPaladinSlot(base,initialPaladinState(base),1)).toThrow();});
 it('PG temporales absorben daño antes de PG ordinarios',()=>{const state=adjustPaladinHealth(base,initialPaladinState(base),3,true);expect(adjustPaladinHealth(base,state,-5)).toMatchObject({temporaryHitPoints:0,hitPointsCurrent:10});});
 it('editar Constitución no resucita ni recupera recursos',()=>{const initial=adjustPaladinHealth(base,initialPaladinState(base),-12);const state=spendPaladinLayOnHands(base,initial,2,'other');const after={...base,assignedAbilities:{...base.assignedAbilities,constitution:15,strength:13}};expect(reconcilePaladinEditedState(base,after,state)).toMatchObject({hitPointsCurrent:0,layOnHandsRemaining:3});});
 it('valida el esquema 7 y conserva recursos y galería',()=>{const state=adjustPaladinSlot(base,initialPaladinState(base),-1);const snap=makePaladinSnapshot(base,state);expect(validatePaladinSnapshot(JSON.parse(JSON.stringify(snap)))).toEqual(snap);expect(getCharacterCardDetails(snap)).toMatchObject({species:'Humano',subclass:null});expect(()=>validatePaladinSnapshot({...snap,paladinState:{...state,layOnHandsRemaining:6}})).toThrow();expect(()=>validatePaladinSnapshot({...snap,input:{...snap.input,level:2}})).toThrow();});
 it('tabla de referencia y subclase sin desbloquear niveles futuros',()=>{expect(paladinProgression(1)).toMatchObject({implemented:true,prepared:2,slots:[2,0,0,0,0],channelDivinity:0});expect(paladinProgression(2)).toMatchObject({implemented:true,prepared:3,layOnHandsMaximum:10});expect(paladinProgression(3)).toMatchObject({implemented:false,subclass:PALADIN_SUBCLASS.id,channelDivinity:2});expect(paladinProgression(20)).toMatchObject({implemented:false,prepared:15,slots:[4,3,3,3,2],proficiencyBonus:6,layOnHandsMaximum:100});});
 it('las fichas base cubren los trece conjuros iniciales sin repetir identificadores',()=>{expect(PALADIN_LEVEL_ONE_IDS.length).toBe(13);expect(PALADIN_FIRST_LEVEL_RULES.map(s=>s.id)).toEqual([...PALADIN_LEVEL_ONE_IDS]);expect(new Set(PALADIN_FIRST_LEVEL_RULES.map(s=>s.id)).size).toBe(13);});
});
