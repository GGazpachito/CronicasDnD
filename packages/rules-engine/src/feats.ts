/** Dotes alternativas de la característica Mejora de característica, SRD 5.2.1.
 * Catálogo transversal: no depende de una clase; los requisitos sí.
 * Fuente: https://media.dndbeyond.com/compendium-images/srd/5.2/SRD_CC_v5.2.1.pdf (pp. 87–88).
 */
import {type Ability,type AbilityScores} from './abilities';
import {ORIGIN_FEATS,validateHumanOriginFeat,type HumanFeatDetails} from './origin-feats';
import {FIGHTING_STYLES,type FightingStyleId} from './martial';
import type {SpellListId} from './origin-magic';

export const ALTERNATIVE_FEATS={
  ...ORIGIN_FEATS,
  grappler:'Presa',
  style_archery:'Estilo de combate: Tiro con arco',
  style_defense:'Estilo de combate: Defensa',
  style_great_weapon_fighting:'Estilo de combate: Arma a dos manos',
  style_two_weapon_fighting:'Estilo de combate: Dos armas',
} as const;
export type AlternativeFeatId=keyof typeof ALTERNATIVE_FEATS;
export type FeatImprovement=Readonly<{mode:'feat';feat:AlternativeFeatId;first:Ability;details?:HumanFeatDetails}>;
export type ScoreImprovement=Readonly<{mode:'plus_two'|'two_ones';first:Ability;second?:Ability}>;
/** Forma uniforme para preservar formularios y guardados de las tres clases. */
export type AbilityImprovementChoice=Readonly<{mode:'plus_two'|'two_ones'|'feat';first:Ability;second?:Ability;feat?:AlternativeFeatId;details?:HumanFeatDetails}>;
export type FeatClass='fighter'|'wizard'|'warlock'|'monk'|'barbarian'|'rogue'|'ranger'|'cleric';
export type FeatContext=Readonly<{
  classId:FeatClass|'druid'|'paladin';
  backgroundFeat?:string;
  humanFeat?:string;
  humanMagicList?:SpellListId;
  otherFeats?:readonly (AbilityImprovementChoice|undefined)[];
  fightingStyles?:readonly FightingStyleId[];
}>;
export const ALTERNATIVE_FEAT_DESCRIPTIONS:Readonly<Record<AlternativeFeatId,string>>={
  alert:'Añades competencia a la iniciativa; puedes intercambiarla con un aliado voluntario tras tirar. El intercambio es manual.',
  savage_attacker:'Una vez por turno, al impactar con arma, puedes repetir los dados de daño del arma y elegir uno de los dos resultados.',
  magic_initiate:'Elige lista (Clérigo, Druida o Mago), dos trucos, un conjuro de nivel 1 y característica mágica. El conjuro se puede lanzar gratis una vez por descanso largo.',
  skilled:'Elige tres competencias distintas entre habilidades y herramientas. Se aplican automáticamente a los bonos de habilidad.',
  grappler:'+1 FUE o DES (máx. 20; necesitas FUE o DES 13+). Puedes causar daño y agarrar con un golpe desarmado una vez por turno; ventaja al atacar a tu presa y sin coste adicional al arrastrar objetivos de tu tamaño o inferior.',
  style_archery:'+2 a los ataques con armas a distancia. Requiere el rasgo Estilo de combate.',
  style_defense:'+1 a CA cuando llevas armadura ligera, media o pesada. Requiere el rasgo Estilo de combate.',
  style_great_weapon_fighting:'Trata cada 1 o 2 como 3 en dados de daño de armas cuerpo a cuerpo empuñadas a dos manos (a dos manos o versátil).',
  style_two_weapon_fighting:'Añade el modificador de característica al daño del ataque extra de arma ligera si no lo añadías.',
};
export function selectedAlternativeFeats(choices:readonly (AbilityImprovementChoice|undefined)[]):readonly FeatImprovement[]{
  return choices.filter((choice)=>choice?.mode==='feat'&&choice.feat!==undefined) as FeatImprovement[];
}
export function featFightingStyles(choices:readonly (AbilityImprovementChoice|undefined)[]):readonly FightingStyleId[]{
  return selectedAlternativeFeats(choices).filter(c=>c.feat.startsWith('style_')).map(c=>c.feat.slice(6) as FightingStyleId);
}
export function applyAlternativeFeat(scores:AbilityScores,choice:FeatImprovement,level:number,context:FeatContext):AbilityScores{
  if(level<4||level>20)throw new RangeError('La dote alternativa exige un nivel de mejora válido');
  if(!choice||choice.mode!=='feat'||!Object.hasOwn(ALTERNATIVE_FEATS,choice.feat))throw new RangeError('Dote alternativa desconocida');
  const previous=selectedAlternativeFeats(context.otherFeats??[]);
  const already=[context.backgroundFeat,context.humanFeat,...previous.map(c=>c.feat)].filter(Boolean);
  if(choice.feat==='grappler'){
    if(already.includes('grappler'))throw new RangeError('La dote Presa solo se puede escoger una vez');
    if(scores.strength<13&&scores.dexterity<13)throw new RangeError('Presa exige Fuerza o Destreza 13 antes de elegirla');
    if(!['strength','dexterity'].includes(choice.first))throw new RangeError('Presa solo aumenta Fuerza o Destreza');
    if(scores[choice.first]>=20)throw new RangeError('Presa no puede aumentar esa característica por encima de 20');
    return {...scores,[choice.first]:scores[choice.first]+1};
  }
  if(choice.feat.startsWith('style_')){
    const style=choice.feat.slice(6) as FightingStyleId;
    if((context.classId!=='fighter'&&context.classId!=='paladin'&&context.classId!=='ranger')||!Object.hasOwn(FIGHTING_STYLES,style))throw new RangeError('La dote de estilo de combate requiere el rasgo Estilo de combate');
    if(context.fightingStyles?.includes(style)||previous.some(c=>c.feat===choice.feat))throw new RangeError('Ya posees ese estilo de combate');
    return scores;
  }
  if(choice.feat==='magic_initiate'){
    const selected=validateHumanOriginFeat('magic_initiate',choice.details,level);
    const lists=[...previous.filter(c=>c.feat==='magic_initiate').map(c=>c.details?.magicInitiate?.list)];
    if(context.backgroundFeat==='magic_initiate_wizard'||context.backgroundFeat==='magic_initiate_cleric')lists.push(context.backgroundFeat.slice(15) as SpellListId);
    if(context.humanFeat==='magic_initiate'){
      if(!context.humanMagicList)throw new RangeError('Registra la lista mágica de Iniciado en la Magia humana');
      lists.push(context.humanMagicList);
    }
    if(lists.includes(selected.magicInitiate!.list))throw new RangeError('Iniciado en la Magia solo se repite con otra lista');
    return scores;
  }
  if(choice.feat==='skilled'){
    validateHumanOriginFeat('skilled',choice.details,level);
    return scores;
  }
  if(already.includes(choice.feat))throw new RangeError(`Ya tienes la dote ${ALTERNATIVE_FEATS[choice.feat]}`);
  return scores;
}
