/** Beneficios épicos del Mago de nivel 19 del SRD 5.2.1.
 * Reutiliza Pericia en combate del Guerrero y añade Recuperación de conjuros
 * y Visión verdadera. Los beneficios no incluidos en el SRD quedan fuera.
 */
import {type AbilityScores} from './abilities';
import {EPIC_BOONS,applyEpicBoon,type EpicBoonId,type EpicBoonChoice} from './epic-boons';

export const WIZARD_EPIC_BOONS=EPIC_BOONS;
export type WizardEpicBoonId=EpicBoonId;
export type WizardEpicBoonChoice=EpicBoonChoice;
export const WIZARD_EPIC_BOON_DESCRIPTIONS:Readonly<Record<WizardEpicBoonId,string>>={
 combat_prowess:'+1 a una característica (máximo 30). Cuando fallas una tirada de ataque puedes convertir ese fallo en impacto; vuelve a estar disponible al comenzar tu turno siguiente. La decisión de usarlo es manual.',
 dimensional_travel:'+1 a una característica (máximo 30). Tras la acción Atacar o Magia puedes teletransportarte hasta 30 pies a un lugar desocupado visible. Uso voluntario.',
 fate:'+1 a una característica (máximo 30). Cuando una criatura a 60 pies supera o falla una prueba D20, puedes añadir o restar 2d4; recarga al tirar iniciativa o descansar.',
 irresistible_offense:'+1 a Fuerza o Destreza (máximo 30). Tu daño contundente, perforante o cortante ignora resistencias. Con 20 natural puedes sumar daño igual a la puntuación mejorada.',
 spell_recall:'+1 a Inteligencia, Sabiduría o Carisma (máximo 30). Cada vez que lanzas un conjuro usando una ranura de nivel 1–4, tiras 1d4; si coincide con el nivel de ranura, esta no se gasta. La aplicación ofrece esa tirada, pero deja al jugador marcar la ranura.',
 night_spirit:'+1 a una característica (máximo 30). En penumbra u oscuridad, resistencia a todos los daños salvo psíquico y radiante; puedes hacerte invisible como acción adicional (se rompe al actuar o reaccionar).',
 truesight:'+1 a una característica (máximo 30). Obtienes Visión verdadera hasta una distancia de 60 pies; se refleja como sentido pasivo en la hoja.',
};

export function applyWizardEpicBoon(scores:AbilityScores,choice:WizardEpicBoonChoice):AbilityScores{
 return applyEpicBoon(scores,choice,'wizard');
}

/** Resultado verificable de la tirada opcional de Recuperación de conjuros.
 * No gasta ni recupera ranuras: la elección activa queda en manos del jugador.
 */
export function wizardSpellRecallResult(slotLevel:number,die:number):Readonly<{slotLevel:number;die:number;keepsSlot:boolean}>{
 if(!Number.isInteger(slotLevel)||slotLevel<1||slotLevel>4)throw new RangeError('Recuperación de conjuros solo permite ranuras de nivel 1–4');
 if(!Number.isInteger(die)||die<1||die>4)throw new RangeError('El resultado debe proceder de un d4');
 return {slotLevel,die,keepsSlot:slotLevel===die};
}
