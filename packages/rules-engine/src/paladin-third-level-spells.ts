import type {WizardSpellRule} from './wizard-spell-details';
/** SRD 5.2.1, p. 56. Faro de esperanza es exclusivo de la concesión del juramento. */
export const PALADIN_LEVEL_THREE_IDS=['create_food_and_water','daylight','dispel_magic','magic_circle','remove_curse','revivify'] as const;
const rule=(id:string,name:string,school:string,description:string,castingTime:string,range:string,components:string,duration:string):WizardSpellRule=>({id,name,level:3,school,description,castingTime,range,components,duration,attack:false,rolls:[],cantripScales:false});
export const PALADIN_THIRD_LEVEL_RULES:readonly WizardSpellRule[]=[
 rule('create_food_and_water','Crear comida y agua','conjuration','Creas 45 libras de alimento y 30 galones de agua potable; la comida se estropea tras 24 horas.','Acción','30 pies','V, S','Instantáneo'),
 rule('daylight','Luz del día','evocation','Luz solar brillante en esfera de 60 pies, tenue otros 60; disipa oscuridad de conjuros de nivel 3 o inferior que se solapen.','Acción','60 pies','V, S','1 hora'),
 rule('dispel_magic','Disipar magia','abjuration','Termina conjuros de nivel 3 o inferior sobre un objetivo. Para cada conjuro superior, prueba de característica mágica CD 10 + nivel del conjuro; un espacio igual o superior lo termina automáticamente.','Acción','120 pies','V, S','Instantáneo'),
 rule('magic_circle','Círculo mágico','abjuration','Cilindro de 10 pies de radio y 20 de altura; restringe a los tipos de criatura elegidos y protege contra sus ataques, miedo, hechizo y posesión. Puede invertirse para contenerlos.','1 minuto','10 pies','V, S, M (100 po consumidos)','1 hora'),
 rule('remove_curse','Quitar maldición','abjuration','Termina las maldiciones de la criatura u objeto tocado; en objetos mágicos malditos rompe la sintonización sin eliminar la maldición del objeto.','Acción','Toque','V, S','Instantáneo'),
 rule('revivify','Revivir','necromancy','Devuelve a la vida con 1 PG a una criatura muerta hace no más de un minuto; no restaura partes perdidas ni revierte muerte por vejez.','Acción','Toque','V, S, M (diamantes de 300 po consumidos)','Instantáneo'),
 rule('beacon_of_hope','Faro de esperanza','abjuration','Las criaturas elegidas obtienen ventaja en salvaciones de Sabiduría y de muerte, y recuperan el máximo posible de PG de cualquier curación.','Acción','30 pies','V, S','Concentración, hasta 1 minuto'),
];
