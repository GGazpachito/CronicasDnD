/** SRD 5.2.1, p. 38. Los identificadores son los mismos que Iniciado en la Magia. */
import {SPELL_LISTS} from './origin-magic';
import type {WizardSpellRule} from './wizard-spell-details';
export const CLERIC_CANTRIP_IDS:readonly string[]=SPELL_LISTS.cleric.cantrips;
export const CLERIC_LEVEL_ONE_IDS:readonly string[]=SPELL_LISTS.cleric.level1;
export const CLERIC_FIRST_LEVEL_RULES:readonly WizardSpellRule[]=[
 {id:'guiding_bolt',name:'Rayo guiado',level:1,school:'evocation',castingTime:'Acción',range:'120 pies',components:'V, S',duration:'1 asalto',description:'Ataque de conjuro a distancia contra una criatura. Si impacta, inflige 4d6 de daño radiante y la próxima tirada de ataque contra ella antes del final de tu siguiente turno tiene ventaja. Cada nivel de ranura superior a 1 añade 1d6.',attack:true,rolls:[{label:'Daño radiante',formula:'4d6'}],cantripScales:false},
 {id:'inflict_wounds',name:'Infligir heridas',level:1,school:'necromancy',castingTime:'Acción',range:'Toque',components:'V, S',duration:'Instantánea',description:'La criatura tocada realiza una salvación de Constitución: recibe 2d10 de daño necrótico si falla, la mitad si supera la salvación. Cada nivel de ranura superior a 1 añade 1d10.',attack:false,rolls:[{label:'Daño necrótico',formula:'2d10'}],cantripScales:false},
 {id:'sanctuary',name:'Santuario',level:1,school:'abjuration',castingTime:'Acción adicional',range:'30 pies',components:'V, S, M (fragmento de espejo)',duration:'1 minuto',description:'Quien intente atacar a la criatura protegida o afectarla con un conjuro dañino debe superar una salvación de Sabiduría o elegir otro objetivo o perder ese ataque o conjuro. No protege de efectos de área. Termina si la criatura protegida ataca, causa daño o lanza un conjuro.',attack:false,rolls:[],cantripScales:false},
];

/** Lista de nivel 2 del SRD 5.2.1, p. 38. */
export const CLERIC_LEVEL_TWO_IDS:readonly string[]=[
 'aid','augury','blindness_deafness','calm_emotions','continual_flame','enhance_ability','find_traps','gentle_repose','hold_person','lesser_restoration','locate_object','prayer_of_healing','protection_from_poison','silence','spiritual_weapon','warding_bond','zone_of_truth',
];
export const CLERIC_LIFE_DOMAIN_IDS:readonly string[]=['aid','bless','cure_wounds','lesser_restoration'];
export const CLERIC_SECOND_LEVEL_RULES:readonly WizardSpellRule[]=[
 {id:'calm_emotions',name:'Calmar emociones',level:2,school:'enchantment',castingTime:'Acción',range:'60 pies',components:'V, S',duration:'Concentración, hasta 1 minuto',description:'Cada humanoide de una esfera de 20 pies de radio realiza una salvación de Carisma, que puede fallar voluntariamente. Elige para cada objetivo que falle: otorgarle inmunidad a Hechizado y Asustado (suprime ambas condiciones si ya las tenía) o volverlo indiferente hacia criaturas que elijas y a las que el objetivo era hostil. La indiferencia acaba si recibe daño o presencia daño a sus aliados. Al terminar el conjuro, recupera su actitud anterior y las condiciones suprimidas pueden volver si siguen vigentes.',attack:false,rolls:[],cantripScales:false},
 {id:'spiritual_weapon',name:'Arma espiritual',level:2,school:'evocation',castingTime:'Acción adicional',range:'60 pies',components:'V, S',duration:'Concentración, hasta 1 minuto',description:'Crea una fuerza espectral con aspecto de arma. Realiza un ataque de conjuro cuerpo a cuerpo contra una criatura a 5 pies de ella: 1d8 + característica de lanzamiento de daño de fuerza al impactar. En posteriores turnos, como acción adicional, puedes moverla hasta 20 pies y repetir el ataque. Cada nivel de espacio superior al segundo añade 1d8.',attack:true,rolls:[{label:'Daño de fuerza',formula:'1d8'}],cantripScales:false},
];
export function clericAvailableSpellIds(level:number):readonly string[]{return level>=3?[...CLERIC_LEVEL_ONE_IDS,...CLERIC_LEVEL_TWO_IDS]:CLERIC_LEVEL_ONE_IDS;}
export function clericDomainSpellIds(level:number):readonly string[]{return level>=3?CLERIC_LIFE_DOMAIN_IDS:[];}
export function clericOrdinarySpellIds(level:number):readonly string[]{const domain=clericDomainSpellIds(level);return clericAvailableSpellIds(level).filter(id=>!domain.includes(id));}

/** Efectos de curación que restauran PG en el turno del lanzamiento, no temporales ni aumentos de máximos. */
export const CLERIC_DIRECT_HEALING_IDS:readonly string[]=['cure_wounds','healing_word','prayer_of_healing'];
export function discipleOfLifeBonus(level:number,spellId:string,slotLevel:number,usesSlot:boolean):number {
 return level>=3&&usesSlot&&CLERIC_DIRECT_HEALING_IDS.includes(spellId)&&Number.isInteger(slotLevel)&&slotLevel>=(spellId==='prayer_of_healing'?2:1)&&slotLevel<=2?2+slotLevel:0;
}
/** Dados por espacio superior en los conjuros del clérigo con tiradas directas. */
export const CLERIC_UPCAST_DICE:Readonly<Record<string,number>>={cure_wounds:2,healing_word:2,guiding_bolt:1,inflict_wounds:1,spiritual_weapon:1,prayer_of_healing:1};
