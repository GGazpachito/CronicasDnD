/** Todos los beneficios épicos disponibles en SRD 5.2.1, comunes a las clases. */
import {ABILITIES,type Ability,type AbilityScores} from './abilities';
export const EPIC_BOONS={
  combat_prowess:'Beneficio épico: Pericia en combate',
  dimensional_travel:'Beneficio épico: Viaje dimensional',
  fate:'Beneficio épico: Destino',
  irresistible_offense:'Beneficio épico: Ofensiva irresistible',
  spell_recall:'Beneficio épico: Recuperación de conjuros',
  night_spirit:'Beneficio épico: Espíritu nocturno',
  truesight:'Beneficio épico: Visión verdadera',
} as const;
export type EpicBoonId=keyof typeof EPIC_BOONS;
export type EpicBoonChoice=Readonly<{id:EpicBoonId;ability:Ability}>;
export type EpicBoonContext='fighter'|'wizard'|'warlock'|'druid'|'monk'|'paladin'|'barbarian'|'rogue'|'ranger'|'cleric';
export function epicBoonAvailable(id:EpicBoonId,classId:EpicBoonContext):boolean{
  return id!=='spell_recall'||classId==='wizard'||classId==='druid'||classId==='paladin'||classId==='ranger'||classId==='cleric';
}
export function epicBoonAbilities(id:EpicBoonId):readonly Ability[]{
  return id==='spell_recall'?['intelligence','wisdom','charisma']:id==='irresistible_offense'?['strength','dexterity']:ABILITIES;
}
export function applyEpicBoon(scores:AbilityScores,choice:EpicBoonChoice,classId:EpicBoonContext='fighter'):AbilityScores{
  if(!choice||typeof choice!=='object'||Array.isArray(choice)||!Object.hasOwn(EPIC_BOONS,choice.id))
    throw new RangeError('Elige una dote de beneficio épico para nivel 19');
  if(!ABILITIES.includes(choice.ability))throw new RangeError('Característica de beneficio épico inválida');
  if(!epicBoonAvailable(choice.id,classId))throw new RangeError('Esta dote épica requiere el rasgo Lanzamiento de conjuros');
  if(!epicBoonAbilities(choice.id).includes(choice.ability))throw new RangeError(choice.id==='spell_recall'?'Recuperación de conjuros solo aumenta Inteligencia, Sabiduría o Carisma':'Ofensiva irresistible solo aumenta Fuerza o Destreza');
  if(scores[choice.ability]>=30)throw new RangeError('El beneficio épico no puede superar 30');
  return {...scores,[choice.ability]:scores[choice.ability]+1};
}
