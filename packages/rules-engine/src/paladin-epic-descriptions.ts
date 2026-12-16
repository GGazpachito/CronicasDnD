import type {EpicBoonId} from './epic-boons';
/** SRD 5.2.1 p. 88 (CC BY 4.0); efectos de mesa diferenciados de cálculos pasivos. */
export const PALADIN_EPIC_DESCRIPTIONS:Readonly<Record<EpicBoonId,string>>={
 combat_prowess:'Puedes transformar un ataque fallido en impacto; recuperas el uso al empezar tu turno.',
 dimensional_travel:'Tras la acción Atacar o Magia, puedes teletransportarte hasta 30 pies a un espacio desocupado visible.',
 fate:'Tras una prueba de d20 superada o fallida por ti u otra criatura a 60 pies, puedes añadir o restar 2d4. Recuperas el uso al tirar iniciativa o descansar.',
 irresistible_offense:'Tu daño contundente, perforante o cortante ignora resistencia. Si obtienes un 20 natural en ataque, puedes añadir daño igual a la puntuación aumentada por esta dote, del tipo del ataque.',
 spell_recall:'Al lanzar con un espacio de nivel 1–4, tira 1d4. Si coincide con el nivel del espacio, este no se gasta.',
 night_spirit:'En penumbra u oscuridad tienes resistencia a todo daño salvo psíquico y radiante. Puedes volverte invisible como acción adicional; termina al realizar una acción, acción adicional o reacción.',
 truesight:'Visión verdadera a 60 pies.',
};
