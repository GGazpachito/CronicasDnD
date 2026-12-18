import type {WizardSpellRule} from './wizard-spell-details';
/** SRD 5.2.1 p. 60. La Marca siempre preparada no consume una elección. */
export const RANGER_LEVEL_ONE_IDS=['alarm','animal_friendship','cure_wounds','detect_magic','detect_poison_and_disease','ensnaring_strike','entangle','fog_cloud','goodberry','hunters_mark','jump','longstrider','speak_with_animals'] as const;
export const RANGER_ALWAYS_PREPARED_IDS=['hunters_mark'] as const;
export const RANGER_FIRST_LEVEL_RULES:readonly WizardSpellRule[]=[
 {id:'ensnaring_strike',name:'Golpe apresador',level:1,school:'conjuration',castingTime:'Acción adicional tras impactar con un arma',range:'Personal',components:'V',duration:'Concentración, hasta 1 minuto',description:'El objetivo realiza una salvación de Fuerza (ventaja si es Grande o mayor). Si supera la salvación, el conjuro termina; si falla, queda Apresado hasta que termine y recibe 1d6 perforante al inicio de cada uno de sus turnos. El objetivo o una criatura a su alcance puede gastar una acción para una prueba de Fuerza (Atletismo) contra tu CD; un éxito termina el conjuro. +1d6 por nivel de espacio superior al primero.',attack:false,rolls:[{label:'Daño perforante por turno',formula:'1d6'}],cantripScales:false},
 {id:'hunters_mark',name:'Marca del cazador',level:1,school:'divination',castingTime:'Acción adicional',range:'90 pies',components:'V',duration:'Concentración, hasta 1 hora',description:'Marca una criatura visible. Cada impacto contra ella mediante una tirada de ataque inflige 1d6 de fuerza adicional. Ventaja en Percepción o Supervivencia para encontrarla. Si cae a 0 PG antes de que termine el conjuro, puedes trasladar la marca a otra criatura visible dentro del alcance como acción adicional. Ranuras 3–4: concentración hasta 8 horas; 5 o superior: hasta 24 horas.',attack:false,rolls:[{label:'Daño de fuerza adicional',formula:'1d6'}],cantripScales:false},
];

/** SRD 5.2.1 p. 60. Fichas existentes reutilizadas salvo Silencio. */
export const RANGER_LEVEL_TWO_IDS=['aid','animal_messenger','barkskin','darkvision','enhance_ability','find_traps','gust_of_wind','lesser_restoration','locate_animals_or_plants','locate_object','magic_weapon','pass_without_trace','protection_from_poison','silence','spike_growth'] as const;
export const RANGER_SECOND_LEVEL_RULES:readonly WizardSpellRule[]=[{id:'silence',name:'Silencio',level:2,school:'illusion',castingTime:'Acción o ritual',range:'120 pies',components:'V, S',duration:'Concentración, hasta 10 minutos',ritual:true,description:'Esfera de 20 pies de radio: ningún sonido puede originarse en su interior ni atravesarla. Las criaturas y objetos completamente dentro son inmunes al daño de trueno; las criaturas quedan Ensordecidas y no pueden lanzar conjuros con componente verbal. Resuelve posición y concentración en mesa.',attack:false,rolls:[],cantripScales:false}];

/** SRD 5.2.1 p. 60. Todas las fichas ya existen en el catálogo maestro. */
export const RANGER_LEVEL_THREE_IDS=['conjure_animals','daylight','dispel_magic','meld_into_stone','nondetection','plant_growth','protection_from_energy','revivify','speak_with_plants','water_breathing','water_walk','wind_wall'] as const;

export const RANGER_LEVEL_FOUR_IDS=['conjure_woodland_beings','dominate_beast','freedom_of_movement','locate_creature','stoneskin'] as const;

/** SRD 5.2.1: conjuros de nivel 5 del Explorador; fichas ya compartidas. */
export const RANGER_LEVEL_FIVE_IDS=['commune_with_nature','greater_restoration','tree_stride'] as const;

/** Conserva la ficha canónica sin mutarla; aplica Matador de enemigos a las vistas del personaje. */
export function rangerSpellRuleAtLevel(rule:WizardSpellRule,level:number):WizardSpellRule{
 return rule.id==='hunters_mark'&&level===20?{...rule,description:rule.description.replace(/1d6/g,'1d10'),rolls:rule.rolls.map(roll=>({...roll,formula:roll.formula.replace(/1d6/g,'1d10')}))}:rule;
}
