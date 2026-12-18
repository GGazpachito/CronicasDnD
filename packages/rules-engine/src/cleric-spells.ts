/** SRD 5.2.1, p. 38. Los identificadores son los mismos que Iniciado en la Magia. */
import {clericProgression} from './cleric-progression';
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
/** Lista de nivel 3 del SRD 5.2.1, p. 39. */
export const CLERIC_LEVEL_THREE_IDS:readonly string[]=[
 'animate_dead','beacon_of_hope','bestow_curse','clairvoyance','create_food_and_water','daylight','dispel_magic','glyph_of_warding','magic_circle','mass_healing_word','meld_into_stone','protection_from_energy','remove_curse','revivify','sending','speak_with_dead','spirit_guardians','tongues','water_walk',
];
export const CLERIC_LIFE_LEVEL_FIVE_IDS:readonly string[]=['mass_healing_word','revivify'];
export const CLERIC_THIRD_LEVEL_RULES:readonly WizardSpellRule[]=[
 {id:'mass_healing_word',name:'Palabra de curación en masa',level:3,school:'abjuration',castingTime:'Acción adicional',range:'60 pies',components:'V',duration:'Instantánea',description:'Hasta seis criaturas visibles elegidas al alcance recuperan 2d4 + característica de lanzamiento PG cada una. Añade 1d4 por nivel de espacio superior al tercero.',attack:false,rolls:[{label:'Curación',formula:'2d4'}],cantripScales:false},
 {id:'spirit_guardians',name:'Guardianes espirituales',level:3,school:'conjuration',castingTime:'Acción',range:'Personal',components:'V, S, M (pergamino de oración)',duration:'Concentración, hasta 10 minutos',description:'Espíritus en una emanación de 15 pies. Daño radiante si eres bueno o neutral, necrótico si eres maligno. Designa las criaturas no afectadas. Para las demás, velocidad reducida a la mitad dentro del área. Salvación de Sabiduría al entrar la emanación en su espacio, al entrar ellas o al terminar turno dentro, una vez por turno: 3d8, mitad si supera. Añade 1d8 por nivel de espacio superior al tercero.',attack:false,rolls:[{label:'Daño',formula:'3d8'}],cantripScales:false},
];
/** Listas de niveles 4 y 5 del SRD 5.2.1, p. 39. */
export const CLERIC_LEVEL_FOUR_IDS:readonly string[]=['aura_of_life','banishment','control_water','death_ward','divination','freedom_of_movement','guardian_of_faith','locate_creature','stone_shape'];
export const CLERIC_LEVEL_FIVE_IDS:readonly string[]=['commune','contagion','dispel_evil_and_good','flame_strike','geas','greater_restoration','hallow','insect_plague','legend_lore','mass_cure_wounds','planar_binding','raise_dead','scrying'];
export const CLERIC_LIFE_LEVEL_SEVEN_IDS:readonly string[]=['aura_of_life','death_ward'];
export const CLERIC_LIFE_LEVEL_NINE_IDS:readonly string[]=['greater_restoration','mass_cure_wounds'];
export const CLERIC_FIFTH_LEVEL_RULES:readonly WizardSpellRule[]=[
 {id:'hallow',name:'Consagrar',level:5,school:'abjuration',castingTime:'24 horas',range:'Toque',components:'V, S, M (incienso de al menos 1000 po, consumido)',duration:'Hasta disipación',description:'Consagras una zona de hasta 60 pies de radio que no se solape con otra consagrada. Escoge tipos de criaturas (aberraciones, celestiales, elementales, feéricos, infernales o muertos vivientes) que no podrán entrar voluntariamente ni mantener posesión, Hechizado o Asustado que hayan causado dentro del área. Añade un efecto: valor, oscuridad, luz diurna, reposo de los cadáveres, bloqueo de viaje planar o teleportación, miedo, resistencia, silencio, comunicación o vulnerabilidad. Selección de criaturas y efectos en mesa.',attack:false,rolls:[],cantripScales:false},
];
/** SRD 5.2.1, lista de nivel 6. Se reutilizan las fichas del catálogo compartido. */
export const CLERIC_LEVEL_SIX_IDS:readonly string[]=['blade_barrier','create_undead','find_the_path','forbiddance','harm','heal','heroes_feast','planar_ally','sunbeam','true_seeing','word_of_recall'];
export const CLERIC_SIXTH_LEVEL_RULES:readonly WizardSpellRule[]=[
 {id:'blade_barrier',name:'Barrera de cuchillas',level:6,school:'evocation',castingTime:'Acción',range:'90 pies',components:'V, S',duration:'Concentración, hasta 10 minutos',description:'Levantas un muro recto de hasta 100 pies de largo o circular de hasta 60 pies de diámetro, de 20 pies de altura por 5 de grosor. Proporciona cobertura de tres cuartos y terreno difícil. Una criatura en su espacio al aparecer, al entrar o al finalizar el turno realiza salvación de Destreza (una por turno): 6d10 de fuerza, mitad si supera.',attack:false,rolls:[{label:'Daño de fuerza',formula:'6d10'}],cantripScales:false},
 {id:'forbiddance',name:'Prohibición',level:6,school:'abjuration',castingTime:'10 minutos o ritual',range:'Toque',components:'V, S, M (polvo de rubí de al menos 1000 po)',duration:'1 día',ritual:true,description:'Protege hasta 40.000 pies cuadrados de suelo y 30 pies de altura frente a entradas por teletransporte, portales y viaje planar. Elige tipos de criaturas entre aberraciones, celestiales, elementales, feéricos, infernales y muertos vivientes: al entrar por primera vez en un turno o acabarlo dentro reciben 5d10 radiantes o necróticos, a tu elección al lanzar. Una contraseña permite evitar el daño. No se solapa con otra zona de este conjuro. Tras 30 lanzamientos diarios en el mismo sitio dura hasta disipación y el último consume el componente.',attack:false,rolls:[{label:'Daño radiante o necrótico',formula:'5d10'}],cantripScales:false},
 {id:'harm',name:'Dañar',level:6,school:'necromancy',castingTime:'Acción',range:'60 pies',components:'V, S',duration:'Instantánea',description:'Una criatura visible hace una salvación de Constitución. Si falla, sufre 14d6 necróticos y su máximo de PG disminuye en el daño necrótico recibido (sin bajar el máximo de 1). Si supera la salvación, recibe solo la mitad del daño. Registra el cambio del máximo en mesa.',attack:false,rolls:[{label:'Daño necrótico',formula:'14d6'}],cantripScales:false},
 {id:'planar_ally',name:'Aliado planar',level:6,school:'conjuration',castingTime:'10 minutos',range:'60 pies',components:'V, S',duration:'Instantánea',description:'Pides ayuda a una entidad sobrenatural conocida; esta envía un celestial, elemental o infernal, que aparece en un espacio libre. No queda bajo tu control: negocia servicio y precio con la criatura. El director establece su disposición, pago y duración, y la criatura regresa a su plano al concluir o si no se llega a un acuerdo.',attack:false,rolls:[],cantripScales:false},
 {id:'word_of_recall',name:'Palabra de retorno',level:6,school:'conjuration',castingTime:'Acción',range:'5 pies',components:'V',duration:'Instantánea',description:'Te transportas junto a un máximo de cinco criaturas voluntarias próximas a un santuario previamente señalado. Para designarlo debes lanzar el conjuro allí; sin esa preparación no ocurre el transporte. La mesa controla el lugar y los viajeros.',attack:false,rolls:[],cantripScales:false},
];
/** En el SRD 5.2.1 ninguno de los conjuros de Clérigo de niveles 1–5 requiere reacción.
 * Independiente de preparados, dominio y espacios restantes. */
export function clericInterventionSpellIds():readonly string[]{return clericAvailableSpellIds(10);}
export function clericAvailableSpellIds(level:number):readonly string[]{return [...CLERIC_LEVEL_ONE_IDS,...(level>=3?CLERIC_LEVEL_TWO_IDS:[]),...(level>=5?CLERIC_LEVEL_THREE_IDS:[]),...(level>=7?CLERIC_LEVEL_FOUR_IDS:[]),...(level>=9?CLERIC_LEVEL_FIVE_IDS:[]),...(level>=11?CLERIC_LEVEL_SIX_IDS:[])];}
export function clericDomainSpellIds(level:number):readonly string[]{return level>=3?[...CLERIC_LIFE_DOMAIN_IDS,...(level>=5?CLERIC_LIFE_LEVEL_FIVE_IDS:[]),...(level>=7?CLERIC_LIFE_LEVEL_SEVEN_IDS:[]),...(level>=9?CLERIC_LIFE_LEVEL_NINE_IDS:[])]:[];}
export function clericOrdinarySpellIds(level:number):readonly string[]{const domain=clericDomainSpellIds(level);return clericAvailableSpellIds(level).filter(id=>!domain.includes(id));}

/** Efectos de curación que restauran PG en el turno del lanzamiento, no temporales ni aumentos de máximos. */
export const CLERIC_DIRECT_HEALING_IDS:readonly string[]=['cure_wounds','healing_word','prayer_of_healing','mass_healing_word','mass_cure_wounds','heal'];
export function discipleOfLifeBonus(level:number,spellId:string,slotLevel:number,usesSlot:boolean):number {
 const minimum=spellId==='heal'?6:spellId==='mass_cure_wounds'?5:spellId==='mass_healing_word'?3:spellId==='prayer_of_healing'?2:1,maximum=clericProgression(level).slots.filter(n=>n>0).length;
 return level>=3&&usesSlot&&CLERIC_DIRECT_HEALING_IDS.includes(spellId)&&Number.isInteger(slotLevel)&&slotLevel>=minimum&&slotLevel<=maximum?2+slotLevel:0;
}
/** Requiere que el lanzamiento realmente haya curado a otra criatura. No se aplica por una mera tirada. */
export function blessedHealerBonus(level:number,spellId:string,slotLevel:number,usesSlot:boolean,healedOther:boolean):number{
 return level>=6&&healedOther?discipleOfLifeBonus(level,spellId,slotLevel,usesSlot):0;
}
/** Dados por espacio superior en los conjuros del clérigo con tiradas directas. */
export const CLERIC_UPCAST_DICE:Readonly<Record<string,number>>={cure_wounds:2,healing_word:2,guiding_bolt:1,inflict_wounds:1,spiritual_weapon:1,prayer_of_healing:1,mass_healing_word:1,spirit_guardians:1,glyph_of_warding:1,mass_cure_wounds:1,heal:0,flame_strike:1,insect_plague:1};
