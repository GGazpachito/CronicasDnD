'use client';
import {useMemo,useRef,useState} from 'react';
import Link from 'next/link';
import {useRouter} from 'next/navigation';
import {BACKGROUNDS,SPECIES_NAMES} from '../../../../../packages/rules-engine/src/guided';
import {EMPTY_CHARACTER_PROFILE} from '../../../../../packages/rules-engine/src/character-profile';
import {nextMagicInstanceId,equippedArmor,type InventoryAction} from '../../../../../packages/rules-engine/src/inventory';
import {rollDie} from '../../../../../packages/rules-engine/src/dice';
import type {D20Mode,D20Result} from '../../../../../packages/rules-engine/src/d20';
import {calculateMonk,defaultMonkInput,initialMonkState,makeMonkSnapshot,validateMonkSnapshot,adjustMonkHealth,shortRestMonk,longRestMonk,monkTraits,adjustMonkFocus,reconcileMonkEditedState,lowerMonkToLevelOne,lowerMonkToLevelTwo,lowerMonkToLevelThree,lowerMonkToLevelFour,lowerMonkToLevelFive,lowerMonkToLevelSix,lowerMonkToLevelSeven,lowerMonkToLevelEight,lowerMonkToLevelNine,lowerMonkToLevelTen,lowerMonkToLevelEleven,lowerMonkToLevelTwelve,lowerMonkToLevelThirteen,lowerMonkToLevelFourteen,lowerMonkToLevelFifteen,lowerMonkToLevelSixteen,lowerMonkToLevelSeventeen,lowerMonkToLevelEighteen,lowerMonkToLevelNineteen,monkEpicDamageResistances,resolveMonkInitiativeFocus,rerollMonkSavingThrow,previewMonkLevelDown,type GuidedMonkInput,type MonkState} from '../../../../../packages/rules-engine/src/monk';
import CharacterHeader from '../../components/CharacterHeader';
import CharacterTabs,{type SheetTab} from '../../components/CharacterTabs';
import CharacterCreationDialog from '../../components/CharacterCreationDialog';
import CharacterProfilePanel from '../../components/CharacterProfilePanel';
import SaveLoadPanel from '../../components/SaveLoadPanel';
import SharedPrincipalSheet from '../../components/SharedPrincipalSheet';
import {armorAbilityCheckModes} from '../../../../../packages/rules-engine/src/defense';
import SharedHealthControls from '../../components/SharedHealthControls';
import SharedDeathSavePanel from '../../components/SharedDeathSavePanel';
import SharedInspirationPanel from '../../components/SharedInspirationPanel';
import SharedDefensesPanel from '../../components/SharedDefensesPanel';
import SharedCompanionsPanel from '../../components/SharedCompanionsPanel';
import SharedSpellsLayout from '../../components/SharedSpellsLayout';
import SharedRestButtons from '../../components/SharedRestButtons';
import TraitsPanel from '../../components/TraitsPanel';
import EquipmentPanel from '../../components/EquipmentPanel';
import SheetPlaceholder from '../../components/SheetPlaceholder';
import MonkOriginEditor from '../../components/MonkOriginEditor';
import MonkAttackPanel from '../../components/MonkAttackPanel';
import MonkSpellLibrary from '../../components/MonkSpellLibrary';
import MonkFocusResources from '../../components/MonkFocusResources';
import {WeaponRollCards,type WeaponRollCard} from '../../components/WeaponRollCards';
import MonkDeflectControls from '../../components/MonkDeflectControls';
import MonkWholenessControls from '../../components/MonkWholenessControls';
import MonkPatientDefenseControls from '../../components/MonkPatientDefenseControls';
import MonkQuiveringPalmControls from '../../components/MonkQuiveringPalmControls';
import MonkEpicFateControls from '../../components/MonkEpicFateControls';
import MonkLevelUpWizard from '../../components/MonkLevelUpWizard';
import LevelDownDialog from '../../components/LevelDownDialog';
import {MONK_IMPLEMENTED_MAX_LEVEL,MONK_SUBCLASS} from '../../../../../packages/rules-engine/src/monk-progression';
import {SpellAttackEffectsProvider} from '../../components/SpellAttackEffects';
import useCharacterRouteMode from '../../components/useCharacterRouteMode';
const message=(error:unknown)=>error instanceof Error?error.message:'No se pudo calcular el personaje';
function calculate(input:GuidedMonkInput){try{return {sheet:calculateMonk(input),error:null};}catch(e){return {sheet:null,error:message(e)};}}
export default function MonkPage(){
 const router=useRouter(),routeMode=useCharacterRouteMode();const pendingSaveNavigation=useRef(false);
 const [input,setInput]=useState<GuidedMonkInput>(defaultMonkInput);
 const [state,setState]=useState<MonkState>(()=>initialMonkState({...defaultMonkInput(),name:'Borrador'}));
 const [confirmed,setConfirmed]=useState(false),[draft,setDraft]=useState<GuidedMonkInput|null>(null);
 const [tab,setTab]=useState<SheetTab>('principal'),[mode,setMode]=useState<D20Mode>('normal');
 const [notice,setNotice]=useState(''),[error,setError]=useState(''),[sessionRevision,setSessionRevision]=useState(0);
 const [initiativeMetabolism,setInitiativeMetabolism]=useState(false);
 const [metabolismRolls,setMetabolismRolls]=useState<WeaponRollCard[]>([]);
 const [epicDimLight,setEpicDimLight]=useState(false);
 const [levelUpOpen,setLevelUpOpen]=useState(false),[levelDownOpen,setLevelDownOpen]=useState(false);
 const result=useMemo(()=>calculate(input),[input]),sheet=result.sheet;
 const editorInput=draft??input,editorVisible=draft!==null||(!confirmed&&routeMode==='creation');
 const preview=useMemo(()=>calculate(editorInput),[editorInput]);
 const snapshot=useMemo(()=>{if(!confirmed)return null;try{return makeMonkSnapshot(input,state);}catch{return null;}},[confirmed,input,state]);
 function startEditing(){setDraft(input);}
 function saveEditor(){if(!preview.sheet)return;const next=editorInput;
  try{
   setState(confirmed&&sheet?reconcileMonkEditedState(input,next,state):initialMonkState(next));
   setInitiativeMetabolism(false);setMetabolismRolls([]);setInput(next);setConfirmed(true);setDraft(null);setTab('principal');setError('');setNotice('');
  }catch(e){setError(message(e));}
 }
 function cancelEditor(){if(confirmed)setDraft(null);else router.push('/create');}
 function update(change:Partial<GuidedMonkInput>){const next={...input,...change};try{calculateMonk(next);setInput(next);setError('');}catch(e){setError(message(e));}}
 function transact(action:InventoryAction):string|null{try{const history=input.inventoryActions??[];const registered=action.type==='magic_grant'?{...action,instanceId:nextMagicInstanceId(history)}:action;const next={...input,inventoryActions:[...history,registered]};calculateMonk(next);setInput(next);setError('');return null;}catch(e){const detail=message(e);setError(detail);return detail;}}
 function adjustHealth(delta:number,temporary:boolean){try{setState(adjustMonkHealth(input,state,delta,temporary));setError('');}catch(e){setError(message(e));}}
 function shortRest(){try{setMetabolismRolls([]);setState(shortRestMonk(input,state));setError('');setNotice('Descanso corto completado.');}catch(e){setError(message(e));}}
 function longRest(){try{setInitiativeMetabolism(false);setMetabolismRolls([]);setState(longRestMonk(input,state));setError('');setNotice('Descanso largo completado.');}catch(e){setError(message(e));}}
 function adjustFocus(delta:-1|1){try{setState(adjustMonkFocus(input,state,delta));setError('');}catch(e){setError(message(e));}}
 function onInitiative(){
  if(!sheet||input.level<2)return;
  try{const roll=initiativeMetabolism&&!state.uncannyMetabolismUsed?rollDie(sheet.martialArtsDie):undefined;
   const next=resolveMonkInitiativeFocus(input,state,roll);setState(next);setInitiativeMetabolism(false);setError('');
   setMetabolismRolls(roll===undefined?[]:[{label:'Metabolismo extraordinario · Curación',kind:'damage',dice:[roll],bonus:input.level,total:roll+input.level,formula:`1d${sheet.martialArtsDie}`,note:`PG recuperados: ${next.hitPointsCurrent-state.hitPointsCurrent}`}]);
   if(roll!==undefined)setNotice(`Metabolismo extraordinario · d${sheet.martialArtsDie}: ${roll} + ${input.level}. PG recuperados: ${next.hitPointsCurrent-state.hitPointsCurrent}.`);
   else if(next.focusRemaining!==state.focusRemaining)setNotice(`Concentración perfecta: ${state.focusRemaining} → ${next.focusRemaining} puntos.`);
   else setNotice('');
  }catch(e){setError(message(e));}
 }
 function changeLevel(next:GuidedMonkInput,nextState:MonkState){if(next.epicBoon?.id!==input.epicBoon?.id)setEpicDimLight(false);setInitiativeMetabolism(false);setMetabolismRolls([]);setInput(next);setState(nextState);setLevelUpOpen(false);setLevelDownOpen(false);setTab('principal');setError('');setNotice(`Monje de nivel ${next.level}.`);}
 let downPreview:ReturnType<typeof previewMonkLevelDown>|null=null;
 let downError='';
 if(levelDownOpen){try{downPreview=previewMonkLevelDown(input,state);}catch(e){downError=message(e);}}
 function repeatSavingThrow(previous:D20Result,index:number){const next=rerollMonkSavingThrow(input,state,previous,index,rollDie(20));setState(next.state);return next.result;}
 function toggleDeathMark(kind:'successes'|'failures',index:number){setState(previous=>{const marks=previous.manualDeathMarks??{successes:[false,false,false] as const,failures:[false,false,false] as const};return {...previous,manualDeathMarks:{...marks,[kind]:marks[kind].map((v,i)=>i===index?!v:v) as [boolean,boolean,boolean]}};});}
 const hidden=(id:SheetTab)=>tab!==id;
 return <main className="app-shell wizard-page"><header className="topbar"><div className="brand"><span className="brand-mark">D20</span><div><strong>CrónicasDnD</strong><span>Monje · D&D 2024</span></div></div><Link href="/" className="wizard-class-link" onNavigate={(event:{preventDefault:()=>void})=>{if(pendingSaveNavigation.current&&!window.confirm('Tienes cambios sin guardar. ¿Descartarlos y volver al menú?'))event.preventDefault();}}>Menú de personajes</Link></header>
 <div className="content"><p className="sheet-release-note">CLASE · MONJE NIVEL {input.level} · SRD 5.2.1</p>
 {confirmed&&<><CharacterHeader name={input.name} level={input.level} species={SPECIES_NAMES[input.species]} background={BACKGROUNDS[input.background].name} className="Monje" subclass={input.subclass===MONK_SUBCLASS.id?MONK_SUBCLASS.name:undefined} valid={!!sheet} portraitDataUrl={input.profile?.portraitDataUrl} onEdit={startEditing} onLevelUp={input.level<MONK_IMPLEMENTED_MAX_LEVEL?()=>setLevelUpOpen(true):undefined} onLevelDown={input.level>1?()=>setLevelDownOpen(true):undefined}/><p className="wizard-progression-hint">{input.level===1?'Siguiente: Concentración, Movimiento sin armadura y Metabolismo extraordinario.':input.level===2?'Siguiente: Guerrero de la Mano Abierta y Desviar ataques (nivel 3).':input.level===3?'Siguiente: mejora de característica o dote y Caída lenta (nivel 4).':input.level===4?'Siguiente: Ataque adicional y Golpe aturdidor (nivel 5).':input.level===5?'Siguiente: Golpes potenciados y Plenitud corporal (nivel 6).':input.level===6?'Siguiente: Evasión (nivel 7).':input.level===7?'Siguiente: segunda mejora de característica o dote (nivel 8).':input.level===8?'Siguiente: Movimiento acrobático (nivel 9).':input.level===9?'Siguiente: Concentración intensificada y Autorrestauración (nivel 10).':input.level===10?'Siguiente: Paso veloz (nivel 11).':input.level===11?'Siguiente: tercera mejora de característica o dote (nivel 12).':input.level===12?'Siguiente: Desviar energía (nivel 13).':input.level===13?'Siguiente: Superviviente disciplinado (nivel 14).':input.level===14?'Siguiente: Concentración perfecta (nivel 15).':input.level===15?'Siguiente: cuarta mejora de característica o dote (nivel 16).':input.level===16?'Siguiente: Palma vibrante (nivel 17).':input.level===17?'Siguiente: Defensa superior (nivel 18).':input.level===18?'Siguiente: Beneficio épico o dote (nivel 19).':input.level===19?'Siguiente: Cuerpo y mente (nivel 20).':'Progresión completa: Monje nivel 20.'}</p></>}
 <div className="character-sheet-content" hidden={!confirmed&&routeMode==='creation'}><SaveLoadPanel characterClass="monk" snapshot={snapshot} validate={validateMonkSnapshot} onPendingChange={pending=>{pendingSaveNavigation.current=pending;}} onLoad={saved=>{setEpicDimLight(false);setInitiativeMetabolism(false);setMetabolismRolls([]);setInput(saved.input);setState(saved.monkState);setConfirmed(true);setDraft(null);setLevelUpOpen(false);setLevelDownOpen(false);setTab('principal');setError('');setNotice('');setSessionRevision(n=>n+1);}}/></div>
 {confirmed&&sheet&&<SpellAttackEffectsProvider key={sessionRevision} ability={sheet.spells.find(g=>g.id==='shillelagh')?.spellcastingAbility??'wisdom'}><CharacterTabs activeTab={tab} onChange={setTab}/><div className="character-sheet-content">
 <section id="sheet-panel-principal" role="tabpanel" aria-labelledby="sheet-tab-principal" className="sheet-tab-panel" hidden={hidden('principal')}>
 <SharedPrincipalSheet exhaustion={{level:state.exhaustion??0,onChange:level=>setState(previous=>({...previous,exhaustion:level}))}} abilityScores={sheet.abilityScores} abilityModifiers={sheet.abilityModifiers} proficiencyBonus={sheet.proficiencyBonus} skillBonuses={sheet.skillBonuses} savingThrowBonuses={sheet.savingThrowBonuses} trainedSkills={sheet.trainedSkills} trainedSaves={sheet.trainedSaves} skillModes={sheet.skillModes} saveModes={sheet.saveModes} abilityCheckModes={armorAbilityCheckModes(equippedArmor(sheet.inventory),[])} initiative={sheet.initiative} initiativeMode={sheet.initiativeMode} onInitiativeRolled={input.level>=2?onInitiative:undefined} initiativeOptions={input.level>=2&&!state.uncannyMetabolismUsed?<label className="overview-panel-note"><input type="checkbox" checked={initiativeMetabolism} onChange={e=>setInitiativeMetabolism(e.target.checked)}/> Usar Metabolismo extraordinario</label>:undefined} armorClass={sheet.armorClass} armorDescription={sheet.armorDescription} hitDiceDescription={`${sheet.hitDice.total}d8 · Monje`} mode={mode} onModeChange={setMode} savingThrowReroll={sheet.disciplinedSurvivor?{label:'Superviviente disciplinado · Repetir salvación fallida · 1 punto',available:(state.focusRemaining??0)>0,onReroll:repeatSavingThrow}:undefined}
 hpContent={<SharedHealthControls current={state.hitPointsCurrent} temporary={state.temporaryHitPoints} maximum={sheet.maximumHitPoints} onAdjust={adjustHealth} onError={setError}/>}
 attacksContent={<MonkAttackPanel sheet={sheet} mode={mode}/>}
 resourcesContent={<section className="overview-panel panel"><h3>Recursos de Monje</h3><MonkFocusResources remaining={state.focusRemaining??0} maximum={sheet.focusMaximum} saveDC={sheet.focusSaveDC} metabolismUsed={state.uncannyMetabolismUsed??false} onAdjust={adjustFocus}/><WeaponRollCards rolls={metabolismRolls}/>{input.level>=3&&<MonkDeflectControls input={input} state={state} onChange={setState}/>} {input.level>=6&&<MonkWholenessControls input={input} state={state} onChange={setState}/>}{sheet.heightenedFocus&&<MonkPatientDefenseControls input={input} state={state} onChange={setState}/>}{sheet.quiveringPalm&&<MonkQuiveringPalmControls input={input} state={state} onChange={setState}/>}{sheet.epicBoon?.id==='fate'&&<MonkEpicFateControls input={input} state={state} onChange={setState}/>}<SharedRestButtons onShortRest={shortRest} onLongRest={longRest}/></section>}
 footerContent={<><SharedDefensesPanel damageResistances={monkEpicDamageResistances(sheet,epicDimLight)} damageImmunities={sheet.damageImmunities} conditionImmunities={sheet.conditionImmunities}/>{sheet.epicBoon?.id==='night_spirit'&&<section className="overview-panel panel"><h3>Espíritu nocturno</h3><label className="field"><span><input type="checkbox" checked={epicDimLight} onChange={e=>setEpicDimLight(e.target.checked)}/> En penumbra u oscuridad</span></label></section>}<section className="overview-panel panel"><h3>Percepción pasiva</h3><strong className="overview-spotlight">{10+sheet.skillBonuses.perception}</strong><p className="overview-panel-note">10 + bonificador de Percepción</p></section><section className="overview-panel panel"><h3>Movimiento y origen</h3><strong className="overview-spotlight">{sheet.speedFeet} <small>pies</small></strong><p className="overview-panel-note">Tamaño {sheet.size==='small'?'pequeño':'mediano'} · {SPECIES_NAMES[input.species]} · {BACKGROUNDS[input.background].name}</p>{sheet.truesightFeet>0&&<p>Visión verdadera: {sheet.truesightFeet} pies</p>}</section><SharedDeathSavePanel marks={state.manualDeathMarks} onToggle={toggleDeathMark}/><SharedInspirationPanel checked={state.heroicInspiration} onChange={heroicInspiration=>setState(previous=>({...previous,heroicInspiration}))}/></>}
 warningContent={<>{error&&<p role="alert" className="overview-action-message is-error">{error}</p>}{notice&&<p role="status" className="overview-action-message">{notice}</p>}{sheet.advisories.map(advice=><p className="overview-warning" key={advice.id} role="note"><strong>{advice.summary}</strong> · {advice.explanation}</p>)}</>}/></section>
 <section id="sheet-panel-rasgos" role="tabpanel" aria-labelledby="sheet-tab-rasgos" className="sheet-tab-panel" hidden={hidden('rasgos')}><TraitsPanel collection={monkTraits(input,sheet)} error={null} onEdit={startEditing}/></section>
 <section id="sheet-panel-equipo" role="tabpanel" aria-labelledby="sheet-tab-equipo" className="sheet-tab-panel" hidden={hidden('equipo')}><EquipmentPanel inventory={sheet.inventory} error={null} outOfSync={false} actionCount={input.inventoryActions?.length??0} onInventoryAction={transact} onUndo={()=>update({inventoryActions:(input.inventoryActions??[]).slice(0,-1)})} onReset={()=>update({inventoryActions:[]})} onEdit={startEditing} onOpenAttacks={()=>setTab('principal')}/><p className="overview-panel-note">Sin entrenamiento con armaduras ni escudos.</p></section>
 <section id="sheet-panel-hechizos" role="tabpanel" aria-labelledby="sheet-tab-hechizos" className="sheet-tab-panel" hidden={hidden('hechizos')}><SharedSpellsLayout spellClass="Monje" description="No concede ranuras propias. Consulta la magia que proceda de tu origen y los efectos de conjuros compartidos."><MonkSpellLibrary sheet={sheet} mode={mode}/></SharedSpellsLayout></section>
 <section id="sheet-panel-personaje" role="tabpanel" aria-labelledby="sheet-tab-personaje" className="sheet-tab-panel" hidden={hidden('personaje')}><CharacterProfilePanel profile={input.profile??EMPTY_CHARACTER_PROFILE} name={input.name} species={SPECIES_NAMES[input.species]} background={BACKGROUNDS[input.background].name} characterClass="Monje" level={input.level} onChange={profile=>update({profile})} onEditIdentity={startEditing}/></section>
 <section id="sheet-panel-companions" role="tabpanel" aria-labelledby="sheet-tab-companions" className="sheet-tab-panel" hidden={hidden('companions')}><SharedCompanionsPanel companions={input.companions??[]} onChange={companions=>update({companions})}/></section>
 <section id="sheet-panel-combate" role="tabpanel" aria-labelledby="sheet-tab-combate" className="sheet-tab-panel" hidden={hidden('combate')}><SheetPlaceholder eyebrow="COMBATE · DESARROLLO FUTURO" title="Coming Soon" description="Las tiradas y los recursos están en Principal. La resolución táctica llegará en una fase posterior." actionLabel="Volver a Principal" onAction={()=>setTab('principal')}/></section>
 </div></SpellAttackEffectsProvider>}
 {confirmed&&<footer className="footer">Monje {input.level} · D&D 2024 · Guardado manual de las elecciones y el inventario.</footer>}</div>
 {editorVisible&&<CharacterCreationDialog characterClass="Monje" isNew={!confirmed} valid={!!preview.sheet} error={preview.error} onSave={saveEditor} onCancel={cancelEditor}><MonkOriginEditor input={editorInput} onChange={setDraft}/>{preview.sheet&&preview.sheet.advisories.map(a=><p key={a.id} className="muted-note"><strong>{a.summary}</strong> · {a.explanation}</p>)}</CharacterCreationDialog>}
 {levelUpOpen&&<MonkLevelUpWizard input={input} state={state} onClose={()=>setLevelUpOpen(false)} onConfirm={changeLevel}/>}
 {levelDownOpen&&<LevelDownDialog preview={downPreview} error={downError} onClose={()=>setLevelDownOpen(false)} onConfirm={()=>{const next=input.level===20?lowerMonkToLevelNineteen(input,state):input.level===19?lowerMonkToLevelEighteen(input,state):input.level===18?lowerMonkToLevelSeventeen(input,state):input.level===17?lowerMonkToLevelSixteen(input,state):input.level===16?lowerMonkToLevelFifteen(input,state):input.level===15?lowerMonkToLevelFourteen(input,state):input.level===14?lowerMonkToLevelThirteen(input,state):input.level===13?lowerMonkToLevelTwelve(input,state):input.level===12?lowerMonkToLevelEleven(input,state):input.level===11?lowerMonkToLevelTen(input,state):input.level===10?lowerMonkToLevelNine(input,state):input.level===9?lowerMonkToLevelEight(input,state):input.level===8?lowerMonkToLevelSeven(input,state):input.level===7?lowerMonkToLevelSix(input,state):input.level===6?lowerMonkToLevelFive(input,state):input.level===5?lowerMonkToLevelFour(input,state):input.level===4?lowerMonkToLevelThree(input,state):input.level===3?lowerMonkToLevelTwo(input,state):lowerMonkToLevelOne(input,state);changeLevel(next.input,next.state);}}/>}
 </main>;
}
