/** Subconjunto de dotes épicas del SRD 5.2.1 que ya tienen una representación
 * útil para el Brujo monoclase. El catálogo ampliado y las dotes alternativas
 * quedan pendientes de la futura fase de dotes y módulos.
 */
import {type AbilityScores} from './abilities';
import {EPIC_BOONS,applyEpicBoon,type EpicBoonChoice,type EpicBoonId} from './epic-boons';
import {WIZARD_EPIC_BOON_DESCRIPTIONS} from './wizard-epic-boons';

export const WARLOCK_EPIC_BOONS=Object.fromEntries(Object.entries(EPIC_BOONS).filter(([id])=>id!=='spell_recall')) as Readonly<Omit<typeof EPIC_BOONS,'spell_recall'>>;
export type WarlockEpicBoonId=keyof typeof WARLOCK_EPIC_BOONS;
export type WarlockEpicBoonChoice=EpicBoonChoice&Readonly<{id:WarlockEpicBoonId}>;
export const WARLOCK_EPIC_BOON_DESCRIPTIONS:Readonly<Record<WarlockEpicBoonId,string>>=WIZARD_EPIC_BOON_DESCRIPTIONS;

export function applyWarlockEpicBoon(scores:AbilityScores,choice:WarlockEpicBoonChoice):AbilityScores{
 if(!choice||!Object.hasOwn(WARLOCK_EPIC_BOONS,choice.id))throw new RangeError('Elige una dote épica disponible para Brujo nivel 19');
 return applyEpicBoon(scores,choice,'warlock');
}
