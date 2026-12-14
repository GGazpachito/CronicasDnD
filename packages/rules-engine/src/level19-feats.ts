/** Elección de dote de nivel 19 compartida: beneficio épico o cualquier otra
 * dote del catálogo SRD modelado para la que se cumplan los requisitos.
 * Conservamos la propiedad `epicBoon` de los guardados anteriores.
 */
import type {AbilityScores} from './abilities';
import {applyEpicBoon,type EpicBoonChoice} from './epic-boons';
import type {FeatContext} from './feats';
import {applyFighterAbilityImprovement,type FighterAbilityImprovement} from './progression';

export type Level19AlternativeFeat=FighterAbilityImprovement;
export type Level19Choice=Readonly<{epicBoon?:EpicBoonChoice;level19Feat?:Level19AlternativeFeat}>;

export function applyLevel19Choice(scores:AbilityScores,choice:Level19Choice,context:FeatContext):AbilityScores{
 if(context.classId==='paladin')throw new RangeError('Nivel 19 del Paladín aún no implementado');
 if(Boolean(choice.epicBoon)===Boolean(choice.level19Feat))
  throw new RangeError('Nivel 19: elige un beneficio épico o una dote alternativa, exclusivamente');
 return choice.epicBoon
  ?applyEpicBoon(scores,choice.epicBoon,context.classId)
  :applyFighterAbilityImprovement(scores,choice.level19Feat!,19,context);
}
