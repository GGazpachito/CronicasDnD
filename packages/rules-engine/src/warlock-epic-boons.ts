/** Subconjunto de dotes épicas del SRD 5.2.1 que ya tienen una representación
 * útil para el Brujo monoclase. El catálogo ampliado y las dotes alternativas
 * quedan pendientes de la futura fase de dotes y módulos.
 */
import {type AbilityScores} from './abilities';
import {applyWizardEpicBoon,type WizardEpicBoonChoice} from './wizard-epic-boons';

export const WARLOCK_EPIC_BOONS={
 combat_prowess:'Beneficio épico: Pericia en combate',
 truesight:'Beneficio épico: Visión verdadera',
} as const;
export type WarlockEpicBoonId=keyof typeof WARLOCK_EPIC_BOONS;
export type WarlockEpicBoonChoice=WizardEpicBoonChoice&Readonly<{id:WarlockEpicBoonId}>;
export const WARLOCK_EPIC_BOON_DESCRIPTIONS:Readonly<Record<WarlockEpicBoonId,string>>={
 combat_prowess:'+1 a una característica (máximo 30). Cuando fallas una tirada de ataque puedes convertirla en impacto; no puedes repetirlo hasta el comienzo de tu siguiente turno. El jugador decide cuándo aplicarlo.',
 truesight:'+1 a una característica (máximo 30). Obtienes visión verdadera en un radio de 60 pies; se muestra automáticamente en la hoja.',
};

export function applyWarlockEpicBoon(scores:AbilityScores,choice:WarlockEpicBoonChoice):AbilityScores{
 if(!choice||!Object.hasOwn(WARLOCK_EPIC_BOONS,choice.id))throw new RangeError('Elige una dote épica disponible para Brujo nivel 19');
 return applyWizardEpicBoon(scores,choice);
}
