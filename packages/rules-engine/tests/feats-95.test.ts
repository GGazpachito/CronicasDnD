import {describe,it,expect} from 'vitest';
import {applyFighterAbilityImprovement} from '../src/progression';
import {ALTERNATIVE_FEATS,selectedAlternativeFeats,featFightingStyles} from '../src/feats';
import {EPIC_BOONS,applyEpicBoon,epicBoonAvailable,epicBoonAbilities} from '../src/epic-boons';
import {calculateGuidedFighter,type GuidedFighterInput} from '../src/guided';
import {calculateWeaponAttack} from '../src/attacks';

const scores={strength:15,dexterity:14,constitution:13,intelligence:10,wisdom:12,charisma:8};
const fighter:GuidedFighterInput={name:'Aventurero',level:4,background:'soldier',species:'human',assignedAbilities:scores,
 increaseMode:'two_plus_one',plusTwoAbility:'strength',plusOneAbility:'constitution',fighterSkills:['perception','survival'],humanSkill:'investigation',humanFeat:'alert',humanSize:'medium',
 armor:'chain_mail',shield:false,level4Improvement:{mode:'feat',feat:'grappler',first:'strength'},
 martial:{fightingStyle:'defense',weaponMasteries:['greatsword','flail','javelin','shortsword'],startingPackage:'a'},
 backgroundEquipment:{startingPackage:'a',gamingSet:'dice_set'}};

describe('Actualización 95 · Dotes comunes del SRD 5.2.1',()=>{
 it('cubre las cuatro dotes de origen, dos generales, cuatro estilos y siete beneficios épicos',()=>{
  expect(Object.keys(ALTERNATIVE_FEATS)).toHaveLength(9);
  expect(Object.keys(EPIC_BOONS)).toHaveLength(7);
 });
 it.each(['fighter','wizard','warlock'] as const)('Presa aplica +1 y exige prerrequisito en %s',(classId)=>{
  const context={classId,backgroundFeat:'alert'};
  expect(applyFighterAbilityImprovement(scores,{mode:'feat',feat:'grappler',first:'strength'},4,context).strength).toBe(16);
  expect(()=>applyFighterAbilityImprovement({...scores,strength:12,dexterity:12},{mode:'feat',feat:'grappler',first:'strength'},4,context)).toThrow(/13/);
  expect(()=>applyFighterAbilityImprovement(scores,{mode:'feat',feat:'grappler',first:'charisma'},4,context)).toThrow();
  expect(()=>applyFighterAbilityImprovement(scores,{mode:'feat',feat:'grappler',first:'strength'},8,{...context,otherFeats:[{mode:'feat',feat:'grappler',first:'strength'}]})).toThrow(/una vez/);
 });
 it('estilos solo con rasgo Estilo de combate; nunca se conceden dos iguales',()=>{
  const choice={mode:'feat',feat:'style_archery',first:'strength'} as const;
  expect(()=>applyFighterAbilityImprovement(scores,choice,4,{classId:'wizard'})).toThrow(/requiere/);
  expect(()=>applyFighterAbilityImprovement(scores,choice,4,{classId:'warlock'})).toThrow(/requiere/);
  expect(applyFighterAbilityImprovement(scores,choice,4,{classId:'fighter',fightingStyles:['defense']})).toEqual(scores);
  expect(()=>applyFighterAbilityImprovement(scores,choice,4,{classId:'fighter',fightingStyles:['archery']})).toThrow(/posees/);
  expect(featFightingStyles([choice])).toEqual(['archery']);
 });
 it('no repite dotes de origen únicas y respeta listas distintas de Iniciado en la Magia',()=>{
  expect(()=>applyFighterAbilityImprovement(scores,{mode:'feat',feat:'alert',first:'strength'},4,{classId:'warlock',backgroundFeat:'alert'})).toThrow(/tienes/);
  const feat={mode:'feat',feat:'magic_initiate',first:'intelligence',details:{magicInitiate:{list:'druid',spellcastingAbility:'wisdom',cantrips:['guidance','druidcraft'],level1Spell:'goodberry'}}} as const;
  expect(selectedAlternativeFeats([feat]).map(f=>f.feat)).toEqual(['magic_initiate']);
  expect(applyFighterAbilityImprovement(scores,feat,4,{classId:'wizard',backgroundFeat:'magic_initiate_wizard'})).toEqual(scores);
  expect(()=>applyFighterAbilityImprovement(scores,{...feat,details:{magicInitiate:{...feat.details.magicInitiate,list:'wizard',cantrips:['fire_bolt','light'],level1Spell:'shield'}}},4,{classId:'wizard',backgroundFeat:'magic_initiate_wizard'})).toThrow(/otra lista/);
 });
 it('Competente exige tres elecciones distintas y válidas',()=>{
  expect(()=>applyFighterAbilityImprovement(scores,{mode:'feat',feat:'skilled',first:'strength',details:{skilledProficiencies:['skill:arcana','skill:arcana','skill:stealth']}},4,{classId:'warlock'})).toThrow(/distintas/);
  expect(applyFighterAbilityImprovement(scores,{mode:'feat',feat:'skilled',first:'strength',details:{skilledProficiencies:['skill:arcana','skill:stealth','tool:thieves_tools']}},4,{classId:'warlock'})).toEqual(scores);
 });
 it('los siete beneficios épicos aplican restricciones de clase y de característica',()=>{
  for(const id of Object.keys(EPIC_BOONS) as (keyof typeof EPIC_BOONS)[]){
   const available=epicBoonAvailable(id,'warlock');
   expect(available).toBe(id!=='spell_recall');
   const ability=epicBoonAbilities(id)[0];
   const next=applyEpicBoon(scores,{id,ability},'wizard');
   expect(next[ability]).toBe(scores[ability]+1);
  }
  expect(()=>applyEpicBoon(scores,{id:'spell_recall',ability:'intelligence'},'fighter')).toThrow(/Lanzamiento/);
  expect(()=>applyEpicBoon(scores,{id:'spell_recall',ability:'charisma'},'warlock')).toThrow(/Lanzamiento/);
  expect(()=>applyEpicBoon(scores,{id:'irresistible_offense',ability:'charisma'},'wizard')).toThrow(/Fuerza o Destreza/);
 });
 it('Guerrero registra Presa y los estilos adicionales repercuten en ataques a distancia',()=>{
  const grappler=calculateGuidedFighter(fighter);
  expect(grappler.sheet.abilityScores.strength).toBe(18);
  expect(grappler.sheet.features).toContain('feat_4_grappler');
  const archery={...fighter,level4Improvement:{mode:'feat',feat:'style_archery',first:'strength'} as const};
  const sheet=calculateGuidedFighter(archery).sheet;
  expect(sheet.features).toContain('feat_4_style_archery');
  const attacks=calculateWeaponAttack(sheet,'longbow','defense',archery.martial.weaponMasteries);
  expect(attacks.attackBonus).toBe(sheet.abilityModifiers.dexterity+sheet.proficiencyBonus+2);
 });
 it('dos dotes Competente repetibles mantienen entradas y rasgos diferentes',()=>{
  const repeated:GuidedFighterInput={...fighter,level:6,
   level4Improvement:{mode:'feat',feat:'skilled',first:'strength',details:{skilledProficiencies:['skill:arcana','skill:history','tool:thieves_tools']}},
   level6Improvement:{mode:'feat',feat:'skilled',first:'strength',details:{skilledProficiencies:['skill:medicine','skill:performance','tool:disguise_kit']}}};
  const result=calculateGuidedFighter(repeated);
  expect(result.sheet.features).toContain('feat_4_skilled');
  expect(result.sheet.features).toContain('feat_6_skilled');
  expect(result.sheet.features.length).toBe(new Set(result.sheet.features).size);
  expect(result.sheet.skillBonuses.medicine).toBe(result.sheet.abilityModifiers.wisdom+result.sheet.proficiencyBonus);
 });
});
