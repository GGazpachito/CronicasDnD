/** Vista de rasgos común: contenido del Mago sin duplicar la interfaz de Rasgos.
 * Los rasgos de Guerrero usan collectCharacterTraits y los del Mago esta proyección.
 */
import {SPECIES_NAMES,BACKGROUNDS} from './guided';
import {ORIGIN_FEATS} from './origin-feats';
import {ORIGIN_FEAT_EXPLANATIONS,SPECIES_TRAIT_EXPLANATIONS} from './rules-explanations';
import {WIZARD_FEATURES,EVOKER_FEATURES} from './wizard';
import {WIZARD_EPIC_BOONS,WIZARD_EPIC_BOON_DESCRIPTIONS} from './wizard-epic-boons';
import type {CharacterTrait,TraitCollection} from './traits';
import {WIZARD_SPELL_CATALOG,type GuidedWizardInput,type WizardLevelOneView} from './wizard-creation';
import {ALTERNATIVE_FEATS,ALTERNATIVE_FEAT_DESCRIPTIONS} from './feats';
export function collectWizardTraits(input:GuidedWizardInput,view:WizardLevelOneView):TraitCollection{
  const traits:CharacterTrait[]=[];
  function add(id:string,title:string,source:string,group:CharacterTrait['group'],summary:string,explanation:string,automation:CharacterTrait['automation']='manual',details:readonly string[]=[]){
    traits.push({id,title,source,group,summary,explanation,automation,details});
  }
  for(const feature of WIZARD_FEATURES.filter(feature=>feature.level<=input.level)){
    add(`wizard:${feature.id}`,feature.title,'Mago','class',feature.description,feature.description,
      feature.id==='spellcasting'?'calculated':'partial',feature.id==='spellcasting'?[`CD de salvación: ${view.spellSaveDC}. Ataque mágico: ${view.spellAttackBonus>=0?'+':''}${view.spellAttackBonus}.`]:
      feature.id==='signature_spells'?(input.signatureSpellIds??[]).map(id=>`Conjuro de firma: ${WIZARD_SPELL_CATALOG.find(s=>s.id===id)?.name??id} · gratuito una vez por descanso corto o largo, a nivel 3.`):[]);
  }
  if(input.level>=2&&input.scholarSkill){
    const names:Record<string,string>={arcana:'Arcanos',history:'Historia',investigation:'Investigación',medicine:'Medicina',nature:'Naturaleza',religion:'Religión'};
    add('wizard:scholar_expertise',`Pericia: ${names[input.scholarSkill]}`,'Mago','class',
      `Doblas la competencia en ${names[input.scholarSkill]}.`,
      'El rasgo Erudito permite elegir una habilidad académica en la que ya seas competente y duplicar el bonificador de competencia para sus pruebas.','calculated',
      [`Bonificador actual: ${view.skillBonuses[input.scholarSkill]>=0?'+':''}${view.skillBonuses[input.scholarSkill]}.`]);
  }
  if(input.level>=3&&input.subclass==='evoker'){
    for(const feature of EVOKER_FEATURES.filter(f=>f.level<=input.level)){
      add(`evoker:${feature.id}`,feature.title,'Evocación','subclass',feature.description,feature.description,
        feature.id==='evocation_savant'?'calculated':'manual',
        feature.id==='evocation_savant'?[`Conjuros gratuitos: ${[...(input.evokerBonusSpellIds??[]),...(input.evokerLevelThreeSpellId?[input.evokerLevelThreeSpellId]:[]),...(input.evokerLevelFourSpellId?[input.evokerLevelFourSpellId]:[]),...(input.evokerLevelFiveSpellId?[input.evokerLevelFiveSpellId]:[]),...(input.evokerLevelSixSpellId?[input.evokerLevelSixSpellId]:[]),...(input.evokerLevelSevenSpellId?[input.evokerLevelSevenSpellId]:[]),...(input.evokerLevelEightSpellId?[input.evokerLevelEightSpellId]:[]),...(input.evokerLevelNineSpellId?[input.evokerLevelNineSpellId]:[])].join(', ')}.`]:feature.level===10?[`Bonificador de daño opcional: ${view.abilityModifiers.intelligence>=0?'+':''}${view.abilityModifiers.intelligence} a una tirada de daño del conjuro de Evocación, no a todas.`]:[]);
    }
  }
  if(input.level>=19&&input.epicBoon){
    const {id,ability}=input.epicBoon;
    add(`wizard:epic_boon:${id}`,WIZARD_EPIC_BOONS[id],'Beneficio épico','feats',
      WIZARD_EPIC_BOON_DESCRIPTIONS[id],WIZARD_EPIC_BOON_DESCRIPTIONS[id],
      id==='truesight'?'calculated':'partial',
      [`Característica aumentada: ${ability}. Puntuación actual: ${view.abilityScores[ability]}.`,
        ...(id==='truesight'?[`Visión verdadera: ${view.truesightFeet} pies.`]:[]),
        ...(id==='spell_recall'?['La tirada de 1d4 se realiza en Hechizos tras elegir el nivel de ranura (1–4); el resultado informa, pero no altera marcas.']:[])]);
  }
  if(input.level>=19&&input.level19Feat){
    const choice=input.level19Feat;
    add('wizard:level19_feat',choice.mode==='feat'?ALTERNATIVE_FEATS[choice.feat!]:'Mejora de característica','Mago · nivel 19','feats',
      choice.mode==='feat'?ALTERNATIVE_FEAT_DESCRIPTIONS[choice.feat!]:choice.mode==='plus_two'?`+2 a ${choice.first}`:`+1 a ${choice.first} y +1 a ${choice.second}`,
      'Elección alternativa al beneficio épico del nivel 19, incluida en el historial y en el cálculo de las estadísticas.',choice.mode==='feat'&&choice.feat==='grappler'?'partial':'calculated');
  }
  for(const level of [4,8,12,16] as const){
    const choice=input[`level${level}Improvement`];
    if(input.level<level||!choice||choice.mode!=='feat'||!choice.feat)continue;
    add(`wizard:feat:${level}:${choice.feat}`,ALTERNATIVE_FEATS[choice.feat],`Mago · nivel ${level}`,'feats',
      ALTERNATIVE_FEAT_DESCRIPTIONS[choice.feat],ALTERNATIVE_FEAT_DESCRIPTIONS[choice.feat],
      choice.feat==='grappler'?'partial':'calculated',choice.feat==='grappler'?[`+1 a ${choice.first}.`]:[]);
  }
  const origin=SPECIES_NAMES[input.species];
  const speciesTraits:Record<string,readonly [string,string,string][]>={
    human:[['resourceful','Ingenioso','Inspiración heroica tras un descanso largo'],['skillful','Hábil','Competencia adicional'],['versatile','Versátil','Dote de origen adicional']],
    dwarf:[['dwarven_toughness','Tenacidad enana','Puntos de golpe adicionales'],['darkvision','Visión en la oscuridad','Ver en la oscuridad'],['dwarven_resilience','Resistencia enana','Protección frente al veneno'],['stonecunning','Conocimiento de la piedra','Sentido especial de la piedra']],
    elf:[['darkvision','Visión en la oscuridad','Ver en la oscuridad'],['fey_ancestry','Ascendencia feérica','Defensa frente al encanto'],['keen_senses','Sentidos agudos','Competencia sensorial'],['trance','Trance','Descanso élfico'],['lineage','Linaje élfico','Capacidades y magia propias del linaje']],
    halfling:[['halfling_brave','Valentía','Defensa contra el miedo'],['halfling_nimbleness','Agilidad de mediano','Movimiento entre criaturas más grandes'],['halfling_luck','Suerte','Repetir un 1 natural en pruebas de d20'],['halfling_naturally_stealthy','Sigilo natural','Esconderse detrás de criaturas grandes']],
  };
  for(const [id,title,summary] of speciesTraits[input.species]??[]){
    const extra=id==='lineage'?`Linaje: ${input.elfLineage??'no definido'}.`:id==='skillful'?`Competencia: ${input.humanSkill??'no definida'}.`:'';
    add(`species:${id}`,title,origin,'species',summary,SPECIES_TRAIT_EXPLANATIONS[id]??summary,
      ['dwarven_toughness','skillful'].includes(id)?'calculated':'manual',extra?[extra]:[]);
  }
  function feat(id:string,from:string){
    const title=ORIGIN_FEATS[id as keyof typeof ORIGIN_FEATS]??id.replaceAll('_',' ');
    add(`feat:${from}:${id}`,title,from,'feats',`Dote de origen: ${title}`,
      ORIGIN_FEAT_EXPLANATIONS[id]??'Consulta al director de juego para aplicar esta dote.',id==='alert'?'calculated':'manual');
  }
  feat(BACKGROUNDS[input.background].feat,`Trasfondo: ${BACKGROUNDS[input.background].name}`);
  if(input.species==='human'&&input.humanFeat)feat(input.humanFeat,'Humano');
  return {traits,pendingAutomation:['Los rasgos activos de especie y dote requieren decisión manual.','La automatización completa de conjuros se implementará en fases posteriores.']};
}
