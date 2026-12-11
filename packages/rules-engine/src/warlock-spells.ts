/** Lista de conjuros del Brujo: SRD 5.2.1 (CC BY 4.0).
 * Las fichas compartidas se obtienen del catálogo del Mago.
 */
import {WIZARD_SPELL_RULES,wizardSpellRule,type WizardSpellRule} from './wizard-spell-details';
import {SPELL_LISTS} from './origin-magic';

export const WARLOCK_CANTRIP_IDS=[
 'chill_touch','eldritch_blast','mage_hand','minor_illusion',
 'poison_spray','prestidigitation','true_strike'
] as const;
export const WARLOCK_FIRST_LEVEL_IDS=[
 'bane','charm_person','comprehend_languages',
 'detect_magic','expeditious_retreat','hellish_rebuke','hex','illusory_script',
 'protection_from_evil_and_good','speak_with_animals','tashas_hideous_laughter',
 'unseen_servant'
] as const;
/** Nivel 3 de personaje: acceso a los conjuros de nivel 2 de Magia de Pacto. */
export const WARLOCK_SECOND_LEVEL_IDS=[
 'darkness','enthrall','hold_person','invisibility',
 'mind_spike','mirror_image','misty_step','ray_of_enfeeblement','spider_climb','suggestion'
] as const;
/** Conjuros siempre preparados del Patrón Infernal al llegar a nivel de Brujo 3. */
export const WARLOCK_FIEND_LEVEL_THREE_IDS=['burning_hands','command','scorching_ray','suggestion'] as const;
/** Nivel de Brujo 5: conjuros de nivel 3 según la lista SRD. */
export const WARLOCK_THIRD_LEVEL_IDS=[
 'counterspell','dispel_magic','fear','fly','gaseous_form',
 'hypnotic_pattern','magic_circle','major_image','remove_curse','tongues','vampiric_touch'
] as const;
export const WARLOCK_FIEND_LEVEL_FIVE_IDS=['fireball','stinking_cloud'] as const;
/** Nivel de Brujo 7: todos los conjuros ya tienen ficha compartida con Mago. */
export const WARLOCK_FOURTH_LEVEL_IDS=[
 'banishment','blight','charm_monster','dimension_door','hallucinatory_terrain'
] as const;
/** Nivel de Brujo 9: catálogo de nivel 5 del SRD. */
export const WARLOCK_FIFTH_LEVEL_IDS=[
 'contact_other_plane','dream','hold_monster','mislead',
 'planar_binding','scrying','teleportation_circle'
] as const;
/** Arcanum místico en Brujo nivel 11. */
export const WARLOCK_SIXTH_LEVEL_IDS=[
 'circle_of_death','create_undead','eyebite','true_seeing'
] as const;
/** Arcanum místico del nivel 13: se reutilizan las cuatro fichas ya existentes del Mago. */
export const WARLOCK_SEVENTH_LEVEL_IDS=['etherealness','finger_of_death','forcecage','plane_shift'] as const;
/** Arcanum místico nivel 15: cinco conjuros de nivel 8 del SRD 5.2.1. */
export const WARLOCK_EIGHTH_LEVEL_IDS=['befuddlement','demiplane','dominate_monster','glibness','power_word_stun'] as const;
/** Arcanum místico de nivel 9 para Brujo de nivel 17: siete conjuros del SRD 5.2.1. */
export const WARLOCK_NINTH_LEVEL_IDS=['astral_projection','foresight','gate','imprisonment','power_word_kill','true_polymorph','weird'] as const;
export const WARLOCK_FIEND_LEVEL_SEVEN_IDS=['fire_shield','wall_of_fire'] as const;
/** Nivel 9: última pareja de conjuros del Patrón Infernal en SRD 5.2.1. */
export const WARLOCK_FIEND_LEVEL_NINE_IDS=['geas','insect_plague'] as const;
export const WARLOCK_FIEND_THROUGH_LEVEL_FIVE_IDS=[...WARLOCK_FIEND_LEVEL_THREE_IDS,...WARLOCK_FIEND_LEVEL_FIVE_IDS] as const;
export const WARLOCK_FIEND_THROUGH_LEVEL_SEVEN_IDS=[...WARLOCK_FIEND_THROUGH_LEVEL_FIVE_IDS,...WARLOCK_FIEND_LEVEL_SEVEN_IDS] as const;
export const WARLOCK_FIEND_ALWAYS_PREPARED_IDS=[...WARLOCK_FIEND_THROUGH_LEVEL_SEVEN_IDS,...WARLOCK_FIEND_LEVEL_NINE_IDS] as const;

/** Metadatos de conjuros exclusivos o ajenos al listado del Mago; resúmenes originales. */
export const WARLOCK_UNIQUE_SPELL_RULES:readonly WizardSpellRule[]=[
 {id:'insect_plague',name:'Plaga de insectos',level:5,school:'conjuration',description:'Una nube de langostas llena una esfera de radio 20 pies, creando terreno difícil y oscurecimiento ligero durante la concentración. Las criaturas en el área realizan una salvación de Constitución al aparecer, entrar por primera vez en un turno o terminar su turno allí (como máximo una vez por turno); sufren 4d10 de daño perforante si fallan o la mitad si tienen éxito. La zona y los efectos se resuelven en mesa.',castingTime:'Acción',range:'300 pies',components:'V, S, M (una langosta)',duration:'Concentración, hasta 10 minutos',attack:false,rolls:[{label:'Daño perforante de la plaga',formula:'4d10'}],cantripScales:false},
 {id:'glibness',name:'Elocuencia',level:8,school:'enchantment',description:'Durante una hora, cuando hagas una prueba de Carisma puedes sustituir el resultado del d20 por 15. La magia que detecta mentiras indica que dices la verdad, independientemente de tus palabras. El jugador decide cuándo aplicar la sustitución.',castingTime:'Acción',range:'Personal',components:'V',duration:'1 hora',attack:false,rolls:[],cantripScales:false},
 {id:'command',name:'Orden imperiosa',level:1,school:'enchantment',description:'Das una orden breve a una criatura que veas y que pueda comprenderte. Si falla su salvación de Sabiduría, intenta cumplirla en su siguiente turno; no puede seguir órdenes directamente dañinas. El jugador y el director resuelven su interpretación.',castingTime:'Action',range:'60 feet',components:'V',duration:'Instantaneous',attack:false,rolls:[],cantripScales:false},
 {id:'enthrall',name:'Cautivar',level:2,school:'enchantment',description:'Intentas captar la atención de las criaturas que elijas dentro del alcance. Cada objetivo realiza una salvación de Sabiduría; los que fallen sufren desventaja en ciertas pruebas de Percepción para observar a otros mientras dure la concentración. El efecto se resuelve durante la partida.',castingTime:'Action',range:'60 feet',components:'V, S',duration:'Concentration, up to 1 minute',attack:false,rolls:[],cantripScales:false},
 {id:'eldritch_blast',name:'Descarga sobrenatural',level:0,school:'evocation',description:'Un rayo de fuerza contra una criatura dentro del alcance. Realiza un ataque de conjuro a distancia; al impactar causa 1d10 de fuerza. A niveles de personaje 5, 11 y 17 obtienes dos, tres y cuatro rayos independientes; cada uno tiene su propia tirada de ataque.',castingTime:'Action',range:'120 feet',components:'V, S',duration:'Instantaneous',attack:true,rolls:[{label:'Daño de un rayo',formula:'1d10',scales:false}],cantripScales:false},
 {id:'bane',name:'Perdición',level:1,school:'enchantment',description:'Hasta tres criaturas dentro del alcance realizan salvación de Carisma. Mientras mantengas la concentración, las que fallen restan 1d4 a sus ataques y salvaciones. Selecciona objetivos y resuelve los efectos con el DM.',castingTime:'Action',range:'30 feet',components:'V, S, M',duration:'Concentration, up to 1 minute',attack:false,rolls:[{label:'Penalización',formula:'1d4'}],cantripScales:false},
 {id:'hellish_rebuke',name:'Reprensión infernal',level:1,school:'evocation',description:'Reacción al recibir daño de una criatura que veas a distancia. El objetivo realiza salvación de Destreza; recibe 2d10 de fuego si falla, o la mitad si supera. Aumenta 1d10 por nivel adicional de ranura.',castingTime:'Reaction',range:'60 feet',components:'V, S',duration:'Instantaneous',attack:false,rolls:[{label:'Daño de fuego',formula:'2d10'}],cantripScales:false},
 {id:'hex',name:'Maleficio',level:1,school:'enchantment',description:'Marca a una criatura que puedas ver. Mientras dure tu concentración, cada vez que la golpees con un ataque sufre 1d6 adicional de daño necrótico. También eliges una característica para que tenga desventaja en sus pruebas; tú decides cuándo se aplica.',castingTime:'Bonus Action',range:'90 feet',components:'V, S, M',duration:'Concentration, up to 1 hour',attack:false,rolls:[{label:'Daño necrótico por impacto',formula:'1d6'}],cantripScales:false},
 {id:'speak_with_animals',name:'Hablar con los animales',level:1,school:'divination',ritual:true,description:'Durante diez minutos puedes comprender y comunicarte verbalmente con bestias. Sus conocimientos y disposición dependen del animal; la conversación es narrativa.',castingTime:'Action or Ritual',range:'Self',components:'V, S',duration:'10 minutes',attack:false,rolls:[],cantripScales:false},
];

const uniques=new Map(WARLOCK_UNIQUE_SPELL_RULES.map(spell=>[spell.id,spell]));
/** Conjuros de otras listas SRD que solo estaban representados por su ID.
 * Sus consecuencias narrativas permanecen manuales; no son nuevos conjuros de Brujo.
 */
export const TOME_EXTRA_SPELL_RULES:readonly WizardSpellRule[]=[
 {id:'guidance',name:'Guía',level:0,school:'divination',description:'Mientras mantienes la concentración, una criatura puede sumar 1d4 a una prueba de una habilidad elegida. El uso se decide durante la partida.',castingTime:'Acción',range:'Toque',components:'V, S',duration:'Concentración, hasta 1 minuto',attack:false,rolls:[{label:'Bonificación a la prueba',formula:'1d4'}],cantripScales:false},
 {id:'resistance',name:'Resistencia',level:0,school:'abjuration',description:'Toca una criatura voluntaria y elige ácido, contundente, frío, fuego, relámpago, necrótico, perforante, veneno, radiante, cortante o trueno. Mientras mantienes la concentración, reduce en 1d4 el daño recibido de ese tipo, como máximo una vez por turno. No concede resistencia general ni modifica salvaciones.',castingTime:'Acción',range:'Toque',components:'V, S',duration:'Concentración, hasta 1 minuto',attack:false,rolls:[{label:'Reducción de daño',formula:'1d4'}],cantripScales:false},
 {id:'sacred_flame',name:'Llama sagrada',level:0,school:'evocation',description:'Una criatura visible realiza una salvación de Destreza o recibe daño radiante; la cobertura no le concede beneficio a esa salvación.',castingTime:'Acción',range:'60 pies',components:'V, S',duration:'Instantáneo',attack:false,rolls:[{label:'Daño radiante',formula:'1d8'}],cantripScales:true},
 {id:'spare_the_dying',name:'Perdonar la vida',level:0,school:'necromancy',description:'Estabiliza una criatura con 0 PG que todavía no haya fallecido, dentro del alcance; no recupera PG. Alcance: 15 pies, 30 a nivel 5, 60 a nivel 11 y 120 a nivel 17.',castingTime:'Acción',range:'15 pies',components:'V, S',duration:'Instantáneo',attack:false,rolls:[],cantripScales:false},
 {id:'thaumaturgy',name:'Taumaturgia',level:0,school:'transmutation',description:'Manifiestas efectos sensoriales sobrenaturales menores, como alterar tu voz o producir señales; sus usos narrativos se deciden en mesa.',castingTime:'Acción',range:'30 pies',components:'V',duration:'Hasta 1 minuto',attack:false,rolls:[],cantripScales:false},
 {id:'druidcraft',name:'Druidismo',level:0,school:'transmutation',description:'Provocas un fenómeno natural menor, anticipas el tiempo o alteras pequeñas plantas y objetos de manera inocua.',castingTime:'Acción',range:'30 pies',components:'V, S',duration:'Instantáneo',attack:false,rolls:[],cantripScales:false},
 {id:'produce_flame',name:'Producir llama',level:0,school:'conjuration',description:'Creas una llama sin calor que ilumina 20 pies y otros 20 de luz tenue. Durante 10 minutos puedes usar una acción mágica para lanzarla contra una criatura u objeto a 60 pies, con ataque mágico a distancia; el daño es 1d8 de fuego, escalable a 2d8/3d8/4d8. Volver a lanzar el conjuro termina el anterior.',castingTime:'Acción adicional',range:'Personal',components:'V, S',duration:'10 minutos',attack:true,rolls:[{label:'Daño de fuego',formula:'1d8'}],cantripScales:true},
 {id:'shillelagh',name:'Garrote mágico',level:0,school:'transmutation',description:'Encantas un garrote o bastón que sostienes: puedes usar tu característica de lanzamiento en lugar de Fuerza para sus ataques cuerpo a cuerpo y daño. El dado pasa a 1d8, 1d10 a nivel 5, 1d12 a nivel 11 y 2d6 a nivel 17; eliges daño de fuerza o normal del arma. Termina al soltarla o volver a lanzar el truco. Declara el efecto en la hoja para proyectarlo sobre el arma elegida sin alterar el inventario.',castingTime:'Acción adicional',range:'Personal',components:'V, S, M',duration:'1 minuto',attack:false,rolls:[],cantripScales:false},
 {id:'starry_wisp',name:'Fulgor estelar',level:0,school:'evocation',description:'Realizas un ataque mágico a distancia con una chispa de luz; al impactar inflige daño radiante y dificulta que el objetivo se beneficie de la invisibilidad.',castingTime:'Acción',range:'60 pies',components:'V, S',duration:'Instantáneo',attack:true,rolls:[{label:'Daño radiante',formula:'1d8'}],cantripScales:true},
 {id:'detect_poison_and_disease',name:'Detectar venenos y enfermedades',level:1,school:'divination',ritual:true,description:'Mientras mantienes concentración percibes venenos, criaturas venenosas y enfermedades en las proximidades, con límites de obstáculos.',castingTime:'Acción o ritual',range:'Personal',components:'V, S, M',duration:'Concentración, hasta 10 minutos',attack:false,rolls:[],cantripScales:false},
 {id:'purify_food_and_drink',name:'Purificar comida y bebida',level:1,school:'transmutation',ritual:true,description:'Purificas alimentos y bebidas no mágicos en una esfera de 5 pies, eliminando venenos y putrefacción.',castingTime:'Acción o ritual',range:'10 pies',components:'V, S',duration:'Instantáneo',attack:false,rolls:[],cantripScales:false},
];
const tomeExtras=new Map(TOME_EXTRA_SPELL_RULES.map(spell=>[spell.id,spell]));
export function warlockSpellRule(id:string):WizardSpellRule|undefined{
 return uniques.get(id)??wizardSpellRule(id)??tomeExtras.get(id);
}
function required(id:string):WizardSpellRule{
 const spell=warlockSpellRule(id);
 if(!spell)throw new Error('Conjuro del Brujo sin ficha: '+id);
 return spell;
}
export const WARLOCK_LEVEL_ONE_CANTRIPS:readonly WizardSpellRule[]=WARLOCK_CANTRIP_IDS.map(required);
export const WARLOCK_LEVEL_ONE_SPELLS:readonly WizardSpellRule[]=WARLOCK_FIRST_LEVEL_IDS.map(required);
export const WARLOCK_LEVEL_TWO_SPELLS:readonly WizardSpellRule[]=WARLOCK_SECOND_LEVEL_IDS.map(required);
export const WARLOCK_FIEND_LEVEL_THREE_SPELLS:readonly WizardSpellRule[]=WARLOCK_FIEND_LEVEL_THREE_IDS.map(required);
export const WARLOCK_LEVEL_THREE_SPELLS:readonly WizardSpellRule[]=WARLOCK_THIRD_LEVEL_IDS.map(required);
export const WARLOCK_FIEND_LEVEL_FIVE_SPELLS:readonly WizardSpellRule[]=WARLOCK_FIEND_LEVEL_FIVE_IDS.map(required);
export const WARLOCK_LEVEL_FOUR_SPELLS:readonly WizardSpellRule[]=WARLOCK_FOURTH_LEVEL_IDS.map(required);
export const WARLOCK_LEVEL_FIVE_SPELLS:readonly WizardSpellRule[]=WARLOCK_FIFTH_LEVEL_IDS.map(required);
export const WARLOCK_LEVEL_SIX_SPELLS:readonly WizardSpellRule[]=WARLOCK_SIXTH_LEVEL_IDS.map(required);
export const WARLOCK_LEVEL_SEVEN_SPELLS:readonly WizardSpellRule[]=WARLOCK_SEVENTH_LEVEL_IDS.map(required);
export const WARLOCK_LEVEL_EIGHT_SPELLS:readonly WizardSpellRule[]=WARLOCK_EIGHTH_LEVEL_IDS.map(required);
export const WARLOCK_LEVEL_NINE_SPELLS:readonly WizardSpellRule[]=WARLOCK_NINTH_LEVEL_IDS.map(required);
export const WARLOCK_FIEND_LEVEL_SEVEN_SPELLS:readonly WizardSpellRule[]=WARLOCK_FIEND_LEVEL_SEVEN_IDS.map(required);
export const WARLOCK_FIEND_LEVEL_NINE_SPELLS:readonly WizardSpellRule[]=WARLOCK_FIEND_LEVEL_NINE_IDS.map(required);
export const WARLOCK_SPELLS_THROUGH_LEVEL_TWO:readonly WizardSpellRule[]=[...WARLOCK_LEVEL_ONE_SPELLS,...WARLOCK_LEVEL_TWO_SPELLS];
export const WARLOCK_SPELLS_THROUGH_LEVEL_THREE:readonly WizardSpellRule[]=[...WARLOCK_SPELLS_THROUGH_LEVEL_TWO,...WARLOCK_LEVEL_THREE_SPELLS];
export const WARLOCK_SPELLS_THROUGH_LEVEL_FOUR:readonly WizardSpellRule[]=[...WARLOCK_SPELLS_THROUGH_LEVEL_THREE,...WARLOCK_LEVEL_FOUR_SPELLS];
export const WARLOCK_SPELLS_THROUGH_LEVEL_FIVE:readonly WizardSpellRule[]=[...WARLOCK_SPELLS_THROUGH_LEVEL_FOUR,...WARLOCK_LEVEL_FIVE_SPELLS];

/** Unión de los catálogos SRD modelados (Clérigo, Druida, Mago y Brujo),
 * sin duplicados y sin incluir conjuros ajenos al SRD 5.2.1.
 * Las futuras clases incorporarán sus listas aquí sin alterar los guardados.
 */
const availableTomeCantrips=new Set<string>([
 ...SPELL_LISTS.cleric.cantrips,...SPELL_LISTS.druid.cantrips,...SPELL_LISTS.wizard.cantrips,...WARLOCK_CANTRIP_IDS,
]);
export const TOME_CANTRIP_OPTIONS:readonly WizardSpellRule[]=[...availableTomeCantrips].map(required).sort((a,b)=>a.name.localeCompare(b.name,'es'));
const ritualIds=new Set<string>([
 ...WIZARD_SPELL_RULES.filter(spell=>spell.level===1&&spell.ritual).map(spell=>spell.id),
 ...WARLOCK_UNIQUE_SPELL_RULES.filter(spell=>spell.level===1&&spell.ritual).map(spell=>spell.id),
 ...TOME_EXTRA_SPELL_RULES.filter(spell=>spell.level===1&&spell.ritual).map(spell=>spell.id),
]);
export const TOME_RITUAL_OPTIONS:readonly WizardSpellRule[]=[...ritualIds].map(required).sort((a,b)=>a.name.localeCompare(b.name,'es'));

/** Cada referencia compartida debe ser la misma instancia que usa el Mago. */
export function warlockSpellIsShared(id:string):boolean{return wizardSpellRule(id)!==undefined;}
