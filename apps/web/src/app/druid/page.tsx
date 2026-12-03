'use client';

import {useMemo,useRef,useState} from 'react';
import Link from 'next/link';
import {useRouter} from 'next/navigation';
import CharacterTabs,{type SheetTab} from '../../components/CharacterTabs';
import CharacterHeader from '../../components/CharacterHeader';
import CharacterCreationDialog from '../../components/CharacterCreationDialog';
import SharedPrincipalSheet from '../../components/SharedPrincipalSheet';
import SharedHealthControls from '../../components/SharedHealthControls';
import SharedDeathSavePanel from '../../components/SharedDeathSavePanel';
import SharedInspirationPanel from '../../components/SharedInspirationPanel';
import SpellSlotDiamonds from '../../components/SpellSlotDiamonds';
import SpellLibraryPanel from '../../components/SpellLibraryPanel';
import SharedSpellsLayout from '../../components/SharedSpellsLayout';
import TraitsPanel from '../../components/TraitsPanel';
import SharedCompanionsPanel from '../../components/SharedCompanionsPanel';
import CharacterProfilePanel from '../../components/CharacterProfilePanel';
import SheetPlaceholder from '../../components/SheetPlaceholder';
import EquipmentPanel from '../../components/EquipmentPanel';
import SaveLoadPanel from '../../components/SaveLoadPanel';
import DruidWildShapePanel from '../../components/DruidWildShapePanel';
import DruidLevelUpWizard from '../../components/DruidLevelUpWizard';
import AbilityScoreMethodPicker from '../../components/AbilityScoreMethodPicker';
import SharedSpellChoicePicker from '../../components/SharedSpellChoicePicker';
import BasicWeaponAttacks from '../../components/BasicWeaponAttacks';
import DruidPrimalStrikePanel from '../../components/DruidPrimalStrikePanel';
import DruidCircleLandPanel from '../../components/DruidCircleLandPanel';
import FeatSpellsPanel from '../../components/FeatSpellsPanel';
import LevelDownDialog from '../../components/LevelDownDialog';
import useCharacterRouteMode from '../../components/useCharacterRouteMode';
import {type Ability,type AbilityScores} from '../../../../../packages/rules-engine/src/abilities';
import {type AbilityGenerationMethod} from '../../../../../packages/rules-engine/src/ability-generation';
import {SKILL_NAMES,type Skill} from '../../../../../packages/rules-engine/src/proficiencies';
import {BACKGROUNDS,SPECIES_NAMES,type BackgroundId,type SpeciesId} from '../../../../../packages/rules-engine/src/guided';
import {BACKGROUND_PACKAGES,GAMING_SETS,type BackgroundEquipmentChoice} from '../../../../../packages/rules-engine/src/background-equipment';
import {DRUID_EQUIPMENT_OPTIONS,type DruidEquipmentChoice} from '../../../../../packages/rules-engine/src/druid-inventory';
import {nextMagicInstanceId,type InventoryAction} from '../../../../../packages/rules-engine/src/inventory';
import {EMPTY_CHARACTER_PROFILE} from '../../../../../packages/rules-engine/src/character-profile';
import {SHARED_CLASS_SPELL_LISTS,SHARED_SPELL_RULES,DRUID_SPELL_IDS,DRUID_SPELL_RULES} from '../../../../../packages/rules-engine/src/shared-spell-catalog';
import {circleLandSpellIds,type DruidLand,CIRCLE_LAND_SPELLS} from '../../../../../packages/rules-engine/src/druid-circle-land';
import {ALTERNATIVE_FEATS,ALTERNATIVE_FEAT_DESCRIPTIONS} from '../../../../../packages/rules-engine/src/feats';
import {TOOL_NAMES,type ToolId} from '../../../../../packages/rules-engine/src/origin-feats';
import type {D20Mode} from '../../../../../packages/rules-engine/src/d20';
import type {TraitCollection,CharacterTrait} from '../../../../../packages/rules-engine/src/traits';
import type {LevelDownSummary} from '../../../../../packages/rules-engine/src/level-down';
import {
 DRUID_DEFAULT_CANTRIPS,DRUID_DEFAULT_PREPARED,DRUID_SKILL_OPTIONS,
 calculateDruid,initialDruidState,makeDruidSnapshot,validateDruidSnapshot,
 activateDruidWildShape,dismissDruidWildShape,adjustDruidWildShapeUses,shortRestDruid,longRestDruid,lowerDruidToLevelOne,lowerDruidToLevelTwo,lowerDruidToLevelThree,lowerDruidToLevelFour,lowerDruidToLevelFive,lowerDruidToLevelSix,lowerDruidToLevelSeven,druidCantripDamageBonus,druidResurgeWildShapeFromSlot,druidResurgeLevelOneSlotFromWildShape,druidNaturalRecoveryFreeCast,druidNaturalRecoveryRestoreSlots,
 type GuidedDruidInput,type DruidState,
} from '../../../../../packages/rules-engine/src/druid';

const ABILITY_LABELS:Record<Ability,string>={strength:'Fuerza',dexterity:'Destreza',constitution:'Constitución',intelligence:'Inteligencia',wisdom:'Sabiduría',charisma:'Carisma'};
const defaultInput:GuidedDruidInput={classId:'druid',level:1,name:'',background:'acolyte',species:'dwarf',
 assignedAbilities:{strength:8,dexterity:14,constitution:13,intelligence:12,wisdom:15,charisma:10},
 increaseMode:'two_plus_one',plusTwoAbility:'wisdom',plusOneAbility:'intelligence',
 druidSkills:['nature','perception'],primalOrder:'magician',
 cantripIds:[...DRUID_DEFAULT_CANTRIPS,'guidance'],preparedIds:[...DRUID_DEFAULT_PREPARED],profile:EMPTY_CHARACTER_PROFILE,companions:[],
 equipmentChoice:'equipment',backgroundEquipment:{startingPackage:'a'},inventoryActions:[]};
const options=<T extends string>(items:readonly T[],label:(item:T)=>string)=>items.map(item=><option key={item} value={item}>{label(item)}</option>);

export default function DruidPage(){
 const router=useRouter(),routeMode=useCharacterRouteMode();
 const [input,setInput]=useState<GuidedDruidInput>(defaultInput);
 const [state,setState]=useState<DruidState>(()=>initialDruidState({...defaultInput,name:'Borrador'}));
 const [confirmed,setConfirmed]=useState(false),[editing,setEditing]=useState(false);
 const [tab,setTab]=useState<SheetTab>('principal'),[mode,setMode]=useState<D20Mode>('normal');
 const [levelUpOpen,setLevelUpOpen]=useState(false),[levelDownOpen,setLevelDownOpen]=useState(false),[notice,setNotice]=useState('');
 const backup=useRef<{input:GuidedDruidInput;state:DruidState}|null>(null);
 const editorVisible=editing||(!confirmed&&routeMode==='creation');
 const calculation=useMemo(()=>{try{return {sheet:calculateDruid(input),error:''};}catch(e){return {sheet:null,error:e instanceof Error?e.message:'Revisa las elecciones del Druida'};}},[input]);
 const sheet=calculation.sheet;
 const spellAdjustments=useMemo(()=>Object.fromEntries(SHARED_SPELL_RULES.filter(rule=>rule.level===0).flatMap(rule=>{
  const bonus=druidCantripDamageBonus(input,rule.id,sheet?.abilityModifiers.wisdom??0);
  return bonus===0?[]:[[rule.id,{damageBonus:bonus,damageBonusLabel:'Sabiduría',notes:['Furia elemental: Lanzamiento de conjuros potente.']}]];
 })),[input,sheet]);
 const background=BACKGROUNDS[input.background];
 const abilityPreview=Object.entries(input.assignedAbilities).map(([id,base])=>{
  const ability=id as Ability;
  const increase=input.increaseMode==='three_ones'?Number((background.abilities as readonly string[]).includes(ability)):Number(input.plusTwoAbility===ability)*2+Number(input.plusOneAbility===ability);
  return {ability,total:base+increase,base,increase};
 });
 const snapshot=useMemo(()=>{try{return makeDruidSnapshot(input,state);}catch{return null;}},[input,state]);
 const down=useMemo(()=>{if(!levelDownOpen||input.level===1)return null;try{return input.level===8?lowerDruidToLevelSeven(input,state):input.level===7?lowerDruidToLevelSix(input,state):input.level===6?lowerDruidToLevelFive(input,state):input.level===5?lowerDruidToLevelFour(input,state):input.level===4?lowerDruidToLevelThree(input,state):input.level===3?lowerDruidToLevelTwo(input,state):lowerDruidToLevelOne(input,state);}catch{return null;}},[levelDownOpen,input,state]);
 const downSummary:LevelDownSummary|null=down?{
  className:'Druida',fromLevel:input.level,toLevel:input.level===8?7:input.level===7?6:input.level===6?5:input.level===5?4:input.level===4?3:input.level===3?2:1,
  lost:input.level===8?[{title:'Dote y Forma salvaje',description:'Se retira la mejora de nivel 8, dos formas conocidas, el permiso de vuelo y la segunda ranura de nivel 4.'}]:input.level===7?[{title:'Furia elemental y magia de nivel 4',description:'Se retira la opción de Furia elemental, la ranura de nivel 4 y el quinto conjuro del terreno.'}]:input.level===6?[{title:'Recuperación natural',description:'Se retiran el lanzamiento gratuito del terreno y la recuperación de ranuras tras descanso corto.'},{title:'Tercer uso de Forma salvaje',description:'Vuelves al máximo de dos cargas de Forma salvaje.'}]:input.level===5?[{title:'Resurgimiento salvaje',description:'Se retiran los intercambios entre ranuras y cargas de Forma salvaje.'},{title:'Conjuros de nivel 3',description:'El terreno pierde su cuarto conjuro permanente y se retiran dos ranuras de nivel 3.'}]:input.level===4?[{title:'Mejora o dote de nivel 4',description:'Se retira la dote o la mejora de característica y su efecto pasivo.'},{title:'Ampliación de Forma salvaje',description:'Vuelves a cuatro formas conocidas y al VD recomendado 1/4.'}]:input.level===3?[{title:'Círculo de la Tierra',description:'Se retiran los conjuros gratuitos del terreno y Auxilio de la Tierra.'}]:[{title:'Forma salvaje',description:'Se retiran las cuatro formas conocidas y los usos, y vuelves a la forma natural.'},{title:'Compañero salvaje',description:'Dejas de disponer de esta capacidad de nivel 2.'}],
  changes:input.level===8?[{title:'PG y magia',description:'Regresas a once preparados y las elecciones originales del nivel 7. Se conservan heridas y recursos compatibles.'}]:input.level===7?[{title:'PG y magia',description:'Regresas a diez preparados y las elecciones originales del nivel 6. Se conservan heridas y recursos compatibles.'}]:input.level===6?[{title:'PG y magia',description:'Regresas a nueve preparados de clase, dos ranuras de nivel 3 y las elecciones originales del nivel 5. Se conservan las heridas y los gastos de ranuras compatibles.'}]:input.level===5?[{title:'PG y magia',description:'Regresas a siete preparados de clase y a las ranuras de nivel 1 y 2 de nivel 4. Se conserva el gasto de las restantes.'}]:input.level===4?[{title:'PG, magia y formas',description:'Recuperas los seis preparados, trucos y cuatro formas originales de nivel 3. Se retira una ranura de nivel 2, conservando el gasto de las otras.'}]:input.level===3?[{title:'PG y conjuros',description:'Recuperas las elecciones de nivel 2, tres ranuras de nivel 1 y ningún espacio de nivel 2.'}]:[{title:'PG y conjuros',description:'Se restablecen los PG de nivel 1, dos ranuras de conjuro y cuatro preparados.'}],
  preserved:['Nombre, origen, Orden Primordial, equipo, perfil, compañeros, formas y heridas compatibles con el nivel de destino.'],
 }:null;
 function patch(value:Partial<GuidedDruidInput>){setInput(previous=>({...previous,...value}));}
 function updateAbilityScores(abilityGenerationMethod:AbilityGenerationMethod,assignedAbilities:AbilityScores){patch({abilityGenerationMethod,assignedAbilities});}
 function changeBackground(id:BackgroundId){const background=BACKGROUNDS[id];patch({background:id,plusTwoAbility:background.abilities[0],plusOneAbility:background.abilities[1],druidSkills:DRUID_SKILL_OPTIONS.filter(skill=>!(background.skills as readonly string[]).includes(skill)).slice(0,2),backgroundEquipment:{startingPackage:'a',...(id==='soldier'?{gamingSet:'dice_set' as const}:{})},inventoryActions:[]});}
 function changeBackgroundEquipment(value:BackgroundEquipmentChoice){patch({backgroundEquipment:value,inventoryActions:[]});}
 function updatePrimalOrder(order:'magician'|'warden'){const slots=order==='magician'?3:2;patch({primalOrder:order,cantripIds:order==='magician'?[...input.cantripIds,...DRUID_SPELL_RULES.filter(spell=>spell.level===0&&!input.cantripIds.includes(spell.id)).slice(0,Math.max(0,slots-input.cantripIds.length)).map(spell=>spell.id)]:input.cantripIds.slice(0,slots)});}
 function toggleSpell(kind:'cantripIds'|'preparedIds',id:string,selected:boolean){patch({[kind]:selected?[...input[kind],id]:input[kind].filter(value=>value!==id)} as Partial<GuidedDruidInput>);}
 function confirmCreation(){if(!sheet)return;
  setState(previous=>({...previous,hitPointsCurrent:confirmed?Math.max(0,Math.min(sheet.maximumHitPoints,previous.hitPointsCurrent)):sheet.maximumHitPoints,spellSlotsSpent:previous.spellSlotsSpent.slice(0,sheet.slotCount)}));
  setConfirmed(true);setEditing(false);backup.current=null;
 }
 function cancelCreation(){if(backup.current){setInput(backup.current.input);setState(backup.current.state);backup.current=null;setEditing(false);}else router.push('/create');}
 function startEditing(){backup.current={input,state};setEditing(true);}
 function adjustHealth(delta:number,temporary:boolean){if(!sheet)return;setState(previous=>{
  if(temporary)return {...previous,temporaryHitPoints:Math.max(0,Math.min(9999,previous.temporaryHitPoints+delta))};
  if(delta>=0)return {...previous,hitPointsCurrent:Math.min(sheet.maximumHitPoints,previous.hitPointsCurrent+delta)};
  const damage=-delta,absorbed=Math.min(previous.temporaryHitPoints,damage);
  return {...previous,temporaryHitPoints:previous.temporaryHitPoints-absorbed,hitPointsCurrent:Math.max(0,previous.hitPointsCurrent-(damage-absorbed))};
 });}
 function toggleDeathMark(kind:'successes'|'failures',index:number){setState(previous=>{
  const marks=previous.manualDeathMarks??{successes:[false,false,false] as [boolean,boolean,boolean],failures:[false,false,false] as [boolean,boolean,boolean]};
  return {...previous,manualDeathMarks:{...marks,[kind]:marks[kind].map((value,i)=>index===i?!value:value) as [boolean,boolean,boolean]}};
 });}
 function slots(){
  const first=input.level===1?2:input.level===2?3:4;
  const second=input.level>=4?3:input.level===3?2:0;
  const toggle=(index:number)=>setState(previous=>({...previous,spellSlotsSpent:previous.spellSlotsSpent.map((spent,i)=>i===index?!spent:spent)}));
  return <div className="druid-slot-groups">
   <SpellSlotDiamonds level={1} spent={state.spellSlotsSpent.slice(0,first)} onToggle={toggle}/>
   {input.level>=3&&<SpellSlotDiamonds level={2} spent={state.spellSlotsSpent.slice(first,first+second)} onToggle={index=>toggle(first+index)}/>}
   {input.level>=5&&<SpellSlotDiamonds level={3} spent={state.spellSlotsSpent.slice(first+second,first+second+(input.level>=6?3:2))} onToggle={index=>toggle(first+second+index)}/>}
   {input.level>=7&&<SpellSlotDiamonds level={4} spent={state.spellSlotsSpent.slice(10,12)} onToggle={index=>toggle(10+index)}/>}
  </div>;
 }
 function transact(action:InventoryAction):string|null{try{
  const history=input.inventoryActions??[];
  const registered=action.type==='magic_grant'?{...action,instanceId:nextMagicInstanceId(history)} as InventoryAction:action;
  const next={...input,inventoryActions:[...history,registered]};
  calculateDruid(next);setInput(next);setNotice('');return null;
 }catch(error){const message=error instanceof Error?error.message:'No se pudo modificar el equipo';setNotice(message);return message;}}
 function undoInventory(){patch({inventoryActions:(input.inventoryActions??[]).slice(0,-1)});setNotice('');}
 function resetInventory(){patch({inventoryActions:[]});setNotice('');}
 const traits:TraitCollection={traits:[
  ...(['Lanzamiento de conjuros','Druídico',`Orden Primordial: ${input.primalOrder==='magician'?'Mago de la naturaleza':'Guardián'}`,...(input.level>=2?['Forma salvaje','Compañero salvaje']:[]),...(input.level>=3?['Círculo de la Tierra','Conjuros del círculo','Auxilio de la Tierra']:[])]).map((title,index):CharacterTrait=>({id:`druid:${index}`,title,group:'class',source:'Druida',level:index>=5?3:index>=3?2:1,summary:index===0?'Lanzas magia natural con Sabiduría.':index===1?'Hablas druídico y siempre preparas Hablar con los animales.':index===2?'Mago de la naturaleza o Guardián, según tu elección.':index===5?`Terreno activo: ${CIRCLE_LAND_SPELLS[input.circleLand??'arid'].label}.`:index===6?'Tres conjuros siempre preparados, además de tus seis elecciones ordinarias.':index===7?'Puedes gastar Forma salvaje para dañar y curar con una tirada de 2d6.':'Capacidad activa controlada por el jugador.',automation:index===0||index===2||index===6?'calculated':'partial',details:[],explanation:index===3?'Transfórmate en una bestia conocida gastando un uso. La forma se consulta en el Bestiario.':index===4?'Puedes gastar una ranura o una carga de Forma salvaje para invocar un familiar feérico.':index===5?'Elige terreno árido, polar, templado o tropical tras un descanso largo; consulta Hechizos.':index===6?'Los conjuros exclusivos del terreno no consumen preparaciones ordinarias y proceden del Libro maestro.':index===7?'Acción mágica: esfera de radio 10 pies a 60 pies, salvación de Constitución contra tu CD; 2d6 necrótico y 2d6 de curación. Elige objetivos y marca el gasto manualmente.':'Los detalles de uso se resuelven durante la partida.'})),
  {id:'druid:background',title:`Dote de origen: ${BACKGROUNDS[input.background].feat}`,group:'feats',source:`Trasfondo · ${BACKGROUNDS[input.background].name}`,summary:'Dote del origen compartido. Su ampliación se realizará con el catálogo transversal.',automation:'manual',details:[]},
  ...(input.level>=4?[{id:'druid:level4',title:input.level4Improvement?.mode==='feat'?`Dote de nivel 4: ${ALTERNATIVE_FEATS[input.level4Improvement.feat!]}`:'Mejora de característica de nivel 4',group:'feats' as const,source:'Druida · nivel 4',level:4,summary:input.level4Improvement?.mode==='feat'?'Se aplican automáticamente sus efectos pasivos. Las acciones se resuelven durante la partida.':'Los valores finales, tiradas, CA, conjuros y PG incorporan esta mejora.',automation:'calculated' as const,details:[...(input.level4Improvement?.mode==='feat'?[ALTERNATIVE_FEAT_DESCRIPTIONS[input.level4Improvement.feat!]]:[]),...(input.level<8?(sheet?.featToolIds??[]):[]).map(id=>`Competencia con herramienta: ${TOOL_NAMES[id as ToolId]??id}`)]}]:[]),
  ...(input.level>=5?[{id:'druid:level5',title:'Resurgimiento salvaje',group:'class' as const,source:'Druida · nivel 5',level:5,summary:'Puedes intercambiar ranuras y cargas de Forma salvaje desde su pestaña.',automation:'partial' as const,details:['Una vez en cada turno, si no te quedan cargas de Forma salvaje, puedes gastar una ranura de conjuro para recuperar una carga.','Una vez por descanso largo, puedes gastar una carga de Forma salvaje para recuperar una ranura de nivel 1.','Los intercambios son voluntarios; no se hacen automáticamente.']}]:[]),
  ...(input.level>=8?[{id:'druid:level8',title:input.level8Improvement?.mode==='feat'?`Dote de nivel 8: ${ALTERNATIVE_FEATS[input.level8Improvement.feat!]}`:'Mejora de característica de nivel 8',group:'feats' as const,source:'Druida · nivel 8',level:8,summary:'Los efectos pasivos se recalculan automáticamente.',automation:'calculated' as const,details:[...(input.level8Improvement?.mode==='feat'?[ALTERNATIVE_FEAT_DESCRIPTIONS[input.level8Improvement.feat!]]:[]),...(sheet?.featToolIds??[]).map(id=>`Competencia con herramienta (dotes acumuladas): ${TOOL_NAMES[id as ToolId]??id}`)]}]:[]),
  ...(input.level>=7?[{id:'druid:level7',title:'Furia elemental',group:'class' as const,source:'Druida · nivel 7',level:7,summary:input.elementalFury==='potent_spellcasting'?'Sabiduría al daño de tus trucos de Druida.':'Golpe primigenio: 1d8 elemental adicional voluntario al impactar, una vez por turno propio.',automation:'partial' as const,details:['El tipo de daño de Golpe primigenio se elige al impactar; el jugador controla su límite por turno.']}]:[]),
 ...(input.level>=6?[{id:'druid:level6',title:'Recuperación natural',group:'class' as const,source:'Círculo de la Tierra · nivel 6',level:6,summary:'Un conjuro de nivel 1+ del terreno sin ranura y recuperación de hasta la mitad de tu nivel de Druida redondeada hacia arriba en niveles de ranuras gastadas tras descanso corto.',automation:'partial' as const,details:['Puedes marcar un lanzamiento gratuito de un conjuro de nivel 1 o superior siempre preparado por tu terreno; se recupera tras descanso largo.','Tras un descanso corto eliges ranuras gastadas cuya suma de niveles no exceda la mitad de tu nivel de Druida, redondeada hacia arriba; este beneficio también se recupera tras descanso largo.','Los dos beneficios se registran de forma independiente desde la pestaña Hechizos.']}]:[]),
 ],pendingAutomation:['Las elecciones avanzadas de especie y dotes de origen se incorporarán en el catálogo transversal previsto.']};
 const hidden=(id:SheetTab)=>tab!==id;
 return <main className="app-shell wizard-page">
  <header className="topbar"><div className="brand"><span className="brand-mark">D20</span><div><strong>CrónicasDnD</strong><span>Druida · D&D 2024</span></div></div><Link href="/" className="wizard-class-link">Menú de personajes</Link></header>
  <div className="content">
   <p className="sheet-release-note">CLASE · DRUIDA NIVEL {input.level} · SRD 5.2.1</p>
   {confirmed&&<><CharacterHeader name={input.name} level={input.level} species={SPECIES_NAMES[input.species]} background={BACKGROUNDS[input.background].name} className="Druida" valid={Boolean(sheet)} portraitDataUrl={input.profile?.portraitDataUrl} onEdit={startEditing} onLevelUp={input.level<8?()=>setLevelUpOpen(true):undefined} onLevelDown={input.level>1?()=>setLevelDownOpen(true):undefined}/>
   <p className="wizard-progression-hint">{input.level===1?'Siguiente desbloqueo: Forma salvaje, cuatro formas conocidas y Compañero salvaje.':input.level===2?'Siguiente desbloqueo: Círculo de la Tierra, conjuros del terreno y Auxilio de la Tierra.':input.level===3?'Próxima etapa: nivel 4, mejora de característica o dote alternativa y nuevas formas salvajes.':input.level===4?'Siguiente hito: nivel 5, Resurgimiento salvaje y acceso a conjuros de nivel 3.':input.level===5?'Siguiente hito: nivel 6, Recuperación natural del Círculo de la Tierra y una carga más de Forma salvaje.':input.level===6?'Siguiente hito: nivel 7, Furia elemental y acceso a conjuros de nivel 4.':input.level===7?'Siguiente hito: nivel 8, dote y ampliación de Forma salvaje.':'Siguiente hito: nivel 9, competencia +4 y magia de nivel 5.'}</p></>}
   <div className="character-sheet-content" hidden={!confirmed&&routeMode==='creation'}><SaveLoadPanel snapshot={confirmed?snapshot:null} characterClass="druid" validate={validateDruidSnapshot} onLoad={saved=>{setInput(saved.input);setState(saved.druidState);setConfirmed(true);setEditing(false);setTab('principal');}}/></div>
   {sheet&&confirmed&&<CharacterTabs activeTab={tab} onChange={setTab} showWildShape={input.level>=2}/>}
   {!sheet&&<section className="panel" role="alert"><h2>Elecciones por revisar</h2><p>{calculation.error}</p><button type="button" onClick={startEditing}>Reabrir editor</button></section>}
   {sheet&&<section id="sheet-panel-principal" className="sheet-tab-panel" role="tabpanel" aria-labelledby="sheet-tab-principal" hidden={hidden('principal')}>
    <div className="sheet-section-heading"><div><span className="eyebrow">PÁGINA PRINCIPAL</span><h2>Tu hoja de personaje</h2><p>Valores calculados, recursos y tiradas del personaje. Las decisiones activas siguen en tus manos.</p></div></div>
    <SharedPrincipalSheet abilityScores={sheet.abilityScores} abilityModifiers={sheet.abilityModifiers} proficiencyBonus={sheet.proficiencyBonus} skillBonuses={sheet.skillBonuses} savingThrowBonuses={sheet.savingThrowBonuses} trainedSkills={sheet.trainedSkills} trainedSaves={sheet.trainedSaves} initiative={sheet.initiative} armorClass={sheet.armorClass} armorDescription={sheet.armorDescription} hitDiceDescription={`${input.level}d8 · Druida`} mode={mode} onModeChange={setMode}
     hpContent={<SharedHealthControls current={state.hitPointsCurrent} temporary={state.temporaryHitPoints} maximum={sheet.maximumHitPoints} onAdjust={adjustHealth} onError={setNotice}/>}
     attacksContent={<><BasicWeaponAttacks inventory={sheet.inventory} scores={sheet.abilityScores} proficiency={sheet.proficiencyBonus} mode={mode} martialTrained={input.primalOrder==='warden'}/>{input.elementalFury==='primal_strike'&&<DruidPrimalStrikePanel/>}</>}
     resourcesContent={<section className="overview-panel panel"><h3>Recursos de Druida</h3><p>Forma salvaje: {state.wildShape.remaining}/{sheet.wildShapeMaximum}. {input.level===1?'Se desbloquea en nivel 2.':'Gestiona las transformaciones desde la pestaña Forma salvaje.'}{input.level>=3?' Auxilio de la Tierra utiliza estas mismas cargas.':''}{input.level>=5?' Resurgimiento salvaje permite intercambiarlas por ranuras.':''}{input.level>=6?' Recuperación natural se gestiona desde Hechizos.':''}</p>{notice&&<p role="status">{notice}</p>}</section>}
     spellSlotsContent={<section className="overview-panel panel"><h3>Ranuras mágicas</h3>{slots()}</section>}
     footerContent={<><section className="overview-panel panel"><h3>Percepción pasiva</h3><strong className="overview-spotlight">{10+sheet.skillBonuses.perception}</strong><p className="overview-panel-note">10 + bonificador de Percepción</p></section><section className="overview-panel panel"><h3>Movimiento y origen</h3><strong className="overview-spotlight">30 <small>pies</small></strong><p className="overview-panel-note">{SPECIES_NAMES[input.species]} · {BACKGROUNDS[input.background].name}</p></section><SharedDeathSavePanel marks={state.manualDeathMarks} onToggle={toggleDeathMark}/><SharedInspirationPanel checked={state.heroicInspiration} onChange={heroicInspiration=>setState(previous=>({...previous,heroicInspiration}))}/><section className="overview-panel panel"><h3>Descansos</h3><button type="button" onClick={()=>setState(current=>shortRestDruid(input,current))}>Descanso corto</button><button type="button" onClick={()=>setState(current=>longRestDruid(input,current))}>Descanso largo</button></section></>}/>
   </section>}
   {sheet&&<section id="sheet-panel-rasgos" className="sheet-tab-panel" role="tabpanel" aria-labelledby="sheet-tab-rasgos" hidden={hidden('rasgos')}><TraitsPanel collection={traits} error={null} onEdit={startEditing}/></section>}
   {sheet&&<section id="sheet-panel-equipo" className="sheet-tab-panel" role="tabpanel" aria-labelledby="sheet-tab-equipo" hidden={hidden('equipo')}><EquipmentPanel inventory={sheet.inventory} error={calculation.error||null} outOfSync={false} actionCount={input.inventoryActions?.length??0} onInventoryAction={transact} onUndo={undoInventory} onReset={resetInventory} onEdit={startEditing} onOpenAttacks={()=>setTab('principal')}/><p className="overview-panel-note">El Druida maneja armas sencillas, armadura ligera y escudos. Guardián añade competencia con armas marciales y armadura media; la ficha muestra la CA del equipo que lleves puesto.</p></section>}
   {sheet&&<section id="sheet-panel-hechizos" className="sheet-tab-panel" role="tabpanel" aria-labelledby="sheet-tab-hechizos" hidden={hidden('hechizos')}><SharedSpellsLayout spellClass="Druida" description="Los conjuros se consultan desde la biblioteca común; no hay duplicados de reglas." classSpecific={<><h3>Ranuras de conjuro</h3>{slots()}<p className="muted-note">Hablar con los animales siempre está preparado gracias a Druídico. Desde nivel 3 recibes tres conjuros gratuitos de tu terreno, un cuarto desde nivel 5 y un quinto desde nivel 7, aparte de los {input.level===8?'doce':input.level===7?'once':input.level===6?'diez':input.level===5?'nueve':input.level===4?'siete':input.level===3?'seis':input.level===2?'cinco':'cuatro'} preparados normales.</p><button type="button" onClick={startEditing}>Cambiar trucos y preparados</button>{input.level>=3&&input.circleLand&&<DruidCircleLandPanel land={input.circleLand} onLandChange={(land:DruidLand)=>patch({circleLand:land})} remaining={state.wildShape.remaining} state={state} onSpendWildShape={()=>setState(current=>adjustDruidWildShapeUses(input,current,-1))} onNaturalFreeCast={spellId=>setState(druidNaturalRecoveryFreeCast(input,state,spellId))} onNaturalRecoverSlots={indices=>setState(druidNaturalRecoveryRestoreSlots(input,state,indices))} spellAttackBonus={sheet.spellAttackBonus} characterLevel={input.level} mode={mode} spellAdjustments={spellAdjustments}/>}<FeatSpellsPanel spells={sheet.featSpells}/></>}>
    <SpellLibraryPanel rules={SHARED_SPELL_RULES} classLists={SHARED_CLASS_SPELL_LISTS} selection={{learnedIds:[...DRUID_SPELL_IDS.filter(id=>DRUID_SPELL_RULES.find(rule=>rule.id===id)?.level!==0),...input.cantripIds,...(input.circleLand?circleLandSpellIds(input.circleLand,input.level):[]),...sheet.featSpells.map(spell=>spell.id)],preparedIds:[...input.preparedIds,'speak_with_animals',...(input.circleLand?circleLandSpellIds(input.circleLand,input.level):[]),...sheet.featSpells.map(spell=>spell.id)]}} limits={{cantrips:input.cantripIds.length+(input.level>=3?1:0)+sheet.featSpells.filter(spell=>spell.level===0).length,learnedMinimum:0,prepared:input.preparedIds.length+1+(input.level>=3?3+(input.level>=5?1:0)+(input.level>=7?1:0):0)+sheet.featSpells.filter(spell=>spell.level===1).length}} characterLevel={input.level} spellAttackBonus={sheet.spellAttackBonus} spellSaveDC={sheet.spellSaveDC} mode={mode} spellAdjustments={spellAdjustments} maxSlotLevel={input.level>=7?4:input.level>=5?3:input.level>=3?2:1} onLearned={()=>{}} onPrepared={()=>{}} editable={false} learnedLabel="Lista Druida y círculo" preparedLabel="Preparados" note="Todos los conjuros se consultan en el libro maestro. Tu preparación ordinaria es de 4, 5, 6, 7, 9, 10, 11 o 12 según el nivel; Hablar con los animales, los conjuros del terreno (tres desde nivel 3, cuatro desde nivel 5 y cinco desde nivel 7) y los concedidos por dotes no consumen preparaciones. Los duplicados aparecen una sola vez; los recursos activos quedan a cargo del jugador."/>
   </SharedSpellsLayout></section>}
   {sheet&&<section id="sheet-panel-personaje" className="sheet-tab-panel" role="tabpanel" aria-labelledby="sheet-tab-personaje" hidden={hidden('personaje')}><CharacterProfilePanel profile={input.profile??EMPTY_CHARACTER_PROFILE} name={input.name} species={SPECIES_NAMES[input.species]} background={BACKGROUNDS[input.background].name} characterClass="Druida" level={input.level} onChange={profile=>patch({profile})} onEditIdentity={startEditing}/></section>}
   {sheet&&<section id="sheet-panel-companions" className="sheet-tab-panel" role="tabpanel" aria-labelledby="sheet-tab-companions" hidden={hidden('companions')}><SharedCompanionsPanel companions={input.companions??[]} onChange={companions=>patch({companions})}/></section>}
   {sheet&&<section id="sheet-panel-combate" className="sheet-tab-panel" role="tabpanel" aria-labelledby="sheet-tab-combate" hidden={hidden('combate')}><SheetPlaceholder eyebrow="COMBATE · DESARROLLO FUTURO" title="Coming Soon" description="La resolución táctica se incorporará en una fase posterior. Los controles de tiradas y recursos siguen en Principal y Forma salvaje." actionLabel="Volver a Principal" onAction={()=>setTab('principal')}/></section>}
   {sheet&&input.level>=2&&<section id="sheet-panel-forma_salvaje" className="sheet-tab-panel" role="tabpanel" aria-labelledby="sheet-tab-forma_salvaje" hidden={hidden('forma_salvaje')}><DruidWildShapePanel input={input} state={state} onKnownForms={knownForms=>{patch({knownForms});setState(previous=>knownForms.includes(previous.wildShape.activeShapeId??'')?previous:dismissDruidWildShape(previous));}} onTransform={formId=>setState(activateDruidWildShape(input,state,formId))} onEnd={()=>setState(previous=>dismissDruidWildShape(previous))} onAdjustUses={delta=>setState(previous=>adjustDruidWildShapeUses(input,previous,delta))} onShortRest={()=>setState(previous=>shortRestDruid(input,previous))} onLongRest={()=>setState(previous=>longRestDruid(input,previous))} onResurgeShape={slotIndex=>setState(previous=>druidResurgeWildShapeFromSlot(input,previous,slotIndex))} onResurgeSlot={slotIndex=>setState(previous=>druidResurgeLevelOneSlotFromWildShape(input,previous,slotIndex))}/></section>}
   {confirmed&&<footer className="footer">Druida {input.level} · D&D 2024 · Guardado manual de las elecciones y el inventario.</footer>}
  </div>
  {editorVisible&&<CharacterCreationDialog characterClass="Druida" isNew={!confirmed} valid={Boolean(sheet)} error={calculation.error} onSave={confirmCreation} onCancel={cancelCreation}><section className="wizard-editor panel"><div className="wizard-editor-grid"><div>
   <section className="level-wizard-section"><h3>Identidad y origen</h3><label className="field"><span>Nombre</span><input value={input.name} maxLength={120} onChange={e=>patch({name:e.target.value})}/></label>
    <label className="field"><span>Especie</span><select value={input.species} onChange={e=>patch({species:e.target.value as SpeciesId})}>{options(Object.keys(SPECIES_NAMES) as SpeciesId[],id=>SPECIES_NAMES[id])}</select></label>
    <label className="field"><span>Trasfondo</span><select value={input.background} onChange={e=>changeBackground(e.target.value as BackgroundId)}>{options(Object.keys(BACKGROUNDS) as BackgroundId[],id=>BACKGROUNDS[id].name)}</select></label>
    <div className="druid-origin-preview" aria-live="polite"><p><strong>{background.name}</strong> · Características disponibles: {background.abilities.map(ability=>ABILITY_LABELS[ability]).join(', ')}.</p><p>Competencias: {background.skills.map(skill=>SKILL_NAMES[skill]).join(' y ')}. Herramienta: {background.tool}.</p><p>Dote de origen: {background.feat.replace(/_/g,' ')}.</p></div>
    <p className="muted-note">Las especies y dotes de origen más avanzadas se incorporarán conforme al catálogo transversal. El equipo se gestiona desde el inventario compartido.</p>
   </section>
   </div><div><section className="level-wizard-section"><h3>Características</h3><p>Valores iniciales antes de las mejoras del trasfondo.</p><AbilityScoreMethodPicker method={input.abilityGenerationMethod??'standard_array'} scores={input.assignedAbilities} onChange={updateAbilityScores}/>
    <label className="field"><span>Reparto de mejoras</span><select value={input.increaseMode} onChange={e=>patch({increaseMode:e.target.value as GuidedDruidInput['increaseMode']})}><option value="two_plus_one">+2 y +1</option><option value="three_ones">+1 a las tres del trasfondo</option></select></label>
    {input.increaseMode==='two_plus_one'&&<div className="overview-quick-actions"><label className="field"><span>+2</span><select value={input.plusTwoAbility} onChange={e=>patch({plusTwoAbility:e.target.value as Ability})}>{options(BACKGROUNDS[input.background].abilities,ability=>ABILITY_LABELS[ability])}</select></label><label className="field"><span>+1</span><select value={input.plusOneAbility} onChange={e=>patch({plusOneAbility:e.target.value as Ability})}>{options(BACKGROUNDS[input.background].abilities,ability=>ABILITY_LABELS[ability])}</select></label></div>}
    <div className="druid-origin-preview"><p><strong>Resultado tras aplicar el trasfondo</strong> · Selecciona dónde invertir las mejoras y comprueba su efecto antes de confirmar.</p><div className="druid-ability-preview">{abilityPreview.map(({ability,total,base,increase})=><span key={ability}>{ABILITY_LABELS[ability]} <strong>{total}</strong> <small>({base}{increase?` + ${increase}`:''})</small></span>)}</div></div>
   </section>
   </div></div><section className="level-wizard-section"><h3>Orden Primordial y habilidades</h3><label className="field"><span>Orden de nivel 1</span><select value={input.primalOrder} onChange={e=>updatePrimalOrder(e.target.value as 'magician'|'warden')}><option value="magician">Mago de la naturaleza: +1 truco y bono en Arcanos/Naturaleza</option><option value="warden">Guardián: armas marciales y armadura media</option></select></label>
    {input.druidSkills.map((skill,index)=><label className="field" key={index}><span>Habilidad {index+1}</span><select value={skill} onChange={e=>patch({druidSkills:input.druidSkills.map((current,i)=>i===index?e.target.value as Skill:current)})}>{options(DRUID_SKILL_OPTIONS.filter(candidate=>!(BACKGROUNDS[input.background].skills as readonly string[]).includes(candidate)),candidate=>SKILL_NAMES[candidate])}</select></label>)}
   </section>
   <section className="level-wizard-section"><h3>Equipo inicial</h3>
    <label className="field"><span>Paquete del Druida</span><select value={input.equipmentChoice??'equipment'} onChange={event=>patch({equipmentChoice:event.target.value as DruidEquipmentChoice,inventoryActions:[]})}><option value="equipment">A · Equipo y 9 po</option><option value="gold">B · 50 po</option></select></label>
    <p className="muted-note">{DRUID_EQUIPMENT_OPTIONS[input.equipmentChoice??'equipment'].description}</p>
    <label className="field"><span>Paquete del trasfondo</span><select value={input.backgroundEquipment?.startingPackage??'a'} onChange={event=>changeBackgroundEquipment({startingPackage:event.target.value as 'a'|'b',...(input.background==='soldier'?{gamingSet:input.backgroundEquipment?.gamingSet??'dice_set'}:{})})}><option value="a">A · Equipo del trasfondo y {BACKGROUND_PACKAGES[input.background].a.gold} po</option><option value="b">B · {BACKGROUND_PACKAGES[input.background].b.gold} po</option></select></label>
    {input.background==='soldier'&&<label className="field"><span>Juego de azar del Soldado</span><select value={input.backgroundEquipment?.gamingSet??'dice_set'} onChange={event=>changeBackgroundEquipment({startingPackage:input.backgroundEquipment?.startingPackage??'a',gamingSet:event.target.value as keyof typeof GAMING_SETS})}>{options(Object.keys(GAMING_SETS) as (keyof typeof GAMING_SETS)[],id=>GAMING_SETS[id])}</select></label>}
    <p className="muted-note">Los objetos y el oro del trasfondo se añaden al paquete de clase. Cambiar cualquiera de los paquetes reinicia las operaciones posteriores del inventario, igual que en Mago y Brujo.</p>
   </section>
   <section className="level-wizard-section"><h3>Magia de Druida · nivel {input.level}</h3><p>Selecciona {(input.primalOrder==='magician'?3:2)+(input.level>=4?1:0)} trucos y {input.level===1?'cuatro':input.level===2?'cinco':input.level===3?'seis':input.level===4?'siete':input.level===5?'nueve':input.level===6?'diez':input.level===7?'once':'doce'} conjuros preparados de {input.level>=7?'niveles 1 a 4':input.level>=5?'niveles 1, 2 y 3':input.level>=3?'niveles 1 y 2':'nivel 1'}. Hablar con los animales y los conjuros del terreno siempre están preparados sin ocupar estas elecciones.</p>
    <div className="wizard-editor-grid"><SharedSpellChoicePicker title="Trucos conocidos" spells={DRUID_SPELL_RULES.filter(spell=>spell.level===0)} selectedIds={input.cantripIds} required={(input.primalOrder==='magician'?3:2)+(input.level>=4?1:0)} onToggle={(id,selected)=>toggleSpell('cantripIds',id,selected)} characterLevel={input.level} spellAttackBonus={sheet?.spellAttackBonus??0} explanation="Consulta el efecto, lanzamiento, alcance y componentes de cada truco antes de elegirlo."/>
    <SharedSpellChoicePicker title="Conjuros preparados" spells={DRUID_SPELL_RULES.filter(spell=>spell.level>=1&&spell.level<=(input.level>=7?4:input.level>=5?3:input.level>=3?2:1)&&spell.id!=='speak_with_animals')} selectedIds={input.preparedIds} required={input.level===1?4:input.level===2?5:input.level===3?6:input.level===4?7:input.level===5?9:input.level===6?10:input.level===7?11:12} onToggle={(id,selected)=>toggleSpell('preparedIds',id,selected)} characterLevel={input.level} spellAttackBonus={sheet?.spellAttackBonus??0} explanation="Hablar con los animales y los del terreno se preparan automáticamente; no ocupan ninguna de estas elecciones. No es necesario gastar una ranura al preparar."/></div>
   </section>
  </section></CharacterCreationDialog>}
  {levelUpOpen&&<DruidLevelUpWizard input={input} state={state} onClose={()=>setLevelUpOpen(false)} onConfirm={(next,state)=>{setInput(next);setState(state);setLevelUpOpen(false);setTab(next.level===3||next.level>=5?'hechizos':'forma_salvaje');}}/>}
  {levelDownOpen&&<LevelDownDialog preview={downSummary} error={down?'':'El descenso no se puede validar.'} onClose={()=>setLevelDownOpen(false)} onConfirm={()=>{if(!down)return;setInput(down.input);setState(down.state);setTab('principal');setLevelDownOpen(false);}}/>}
 </main>;
}
