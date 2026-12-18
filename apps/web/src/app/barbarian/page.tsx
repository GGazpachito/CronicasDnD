'use client';
import {useMemo,useRef,useState} from 'react';
import Link from 'next/link';
import {useRouter} from 'next/navigation';
import {BACKGROUNDS,SPECIES_NAMES} from '../../../../../packages/rules-engine/src/guided';
import {EMPTY_CHARACTER_PROFILE} from '../../../../../packages/rules-engine/src/character-profile';
import {nextMagicInstanceId,type InventoryAction} from '../../../../../packages/rules-engine/src/inventory';
import {rollDie} from '../../../../../packages/rules-engine/src/dice';
import type {D20Mode} from '../../../../../packages/rules-engine/src/d20';
import {resolveBarbarianInitiativeResources,barbarianPersistentRageAvailable,barbarianStrengthTestMinimum,calculateBarbarian,defaultBarbarianInput,initialBarbarianState,makeBarbarianSnapshot,validateBarbarianSnapshot,adjustBarbarianHealth,shortRestBarbarian,longRestBarbarian,barbarianTraits,reconcileBarbarianEditedState,barbarianPrimalCheck,type BarbarianPrimalSkill,type GuidedBarbarianInput,type BarbarianState} from '../../../../../packages/rules-engine/src/barbarian';
import CharacterHeader from '../../components/CharacterHeader';
import BarbarianLevelUpWizard from '../../components/BarbarianLevelUpWizard';
import LevelDownDialog from '../../components/LevelDownDialog';
import {previewBarbarianLevelDown} from '../../../../../packages/rules-engine/src/barbarian-level-two-three';
import {BARBARIAN_IMPLEMENTED_MAX_LEVEL,BARBARIAN_SUBCLASS} from '../../../../../packages/rules-engine/src/barbarian-progression';
import CharacterTabs,{type SheetTab} from '../../components/CharacterTabs';
import CharacterCreationDialog from '../../components/CharacterCreationDialog';
import CharacterProfilePanel from '../../components/CharacterProfilePanel';
import SaveLoadPanel from '../../components/SaveLoadPanel';
import SharedPrincipalSheet from '../../components/SharedPrincipalSheet';
import SharedHealthControls from '../../components/SharedHealthControls';
import SharedDeathSavePanel from '../../components/SharedDeathSavePanel';
import SharedInspirationPanel from '../../components/SharedInspirationPanel';
import SharedDefensesPanel from '../../components/SharedDefensesPanel';
import SharedCompanionsPanel from '../../components/SharedCompanionsPanel';
import SharedSpellsLayout from '../../components/SharedSpellsLayout';
import TraitsPanel from '../../components/TraitsPanel';
import EquipmentPanel from '../../components/EquipmentPanel';
import SheetPlaceholder from '../../components/SheetPlaceholder';
import BarbarianOriginEditor from '../../components/BarbarianOriginEditor';
import BarbarianAttackPanel from '../../components/BarbarianAttackPanel';
import BarbarianRelentlessPanel from '../../components/BarbarianRelentlessPanel';
import BarbarianSpellLibrary from '../../components/BarbarianSpellLibrary';
import BarbarianToggle from '../../components/BarbarianToggle';
import BarbarianResources,{type MasteryReplacement} from '../../components/BarbarianResources';
import {SpellAttackEffectsProvider} from '../../components/SpellAttackEffects';
import useCharacterRouteMode from '../../components/useCharacterRouteMode';
const message=(error:unknown)=>error instanceof Error?error.message:'No se pudo calcular el personaje';
function calculate(input:GuidedBarbarianInput,state?:BarbarianState,dangerSenseEnabled=true){try{return {sheet:calculateBarbarian(input,state,dangerSenseEnabled),error:null};}catch(e){return {sheet:null,error:message(e)};}}
export default function BarbarianPage(){
 const router=useRouter(),routeMode=useCharacterRouteMode();const pendingSaveNavigation=useRef(false);
 const [input,setInput]=useState<GuidedBarbarianInput>(defaultBarbarianInput);
 const [state,setState]=useState<BarbarianState>(()=>initialBarbarianState({...defaultBarbarianInput(),name:'Borrador'}));
 const [confirmed,setConfirmed]=useState(false),[draft,setDraft]=useState<GuidedBarbarianInput|null>(null);
 const [tab,setTab]=useState<SheetTab>('principal'),[mode,setMode]=useState<D20Mode>('normal');
 const [notice,setNotice]=useState(''),[error,setError]=useState(''),[sessionRevision,setSessionRevision]=useState(0);
 const [attackRevision,setAttackRevision]=useState(0);
 const [recoverOnInitiative,setRecoverOnInitiative]=useState(false);
 const [levelUp,setLevelUp]=useState(false),[levelDown,setLevelDown]=useState(false);
 const [dangerSenseEnabled,setDangerSenseEnabled]=useState(true),[primalCheck,setPrimalCheck]=useState<BarbarianPrimalSkill|''>(''),[reckless,setReckless]=useState(false),[frenzy,setFrenzy]=useState(false);
 const result=useMemo(()=>calculate(input,state,dangerSenseEnabled),[input,state,dangerSenseEnabled]),sheet=result.sheet;
 const primal=sheet?.primalKnowledge&&sheet.rageActive&&primalCheck?barbarianPrimalCheck(sheet,primalCheck):null;
 const downPreview=useMemo(()=>{if(!levelDown)return {value:null,error:''};try{return {value:previewBarbarianLevelDown(input,state),error:''};}catch(e){return {value:null,error:message(e)};}},[input,state,levelDown]);
 function confirmLevel(next:GuidedBarbarianInput,nextState:BarbarianState){setInput(next);setState(nextState);setLevelUp(false);setLevelDown(false);setRecoverOnInitiative(false);setDangerSenseEnabled(true);setReckless(false);setFrenzy(false);setPrimalCheck('');setTab('principal');setNotice(`Nivel ${next.level} aplicado.`);setError('');setSessionRevision(n=>n+1);}
 const editorInput=draft??input,editorVisible=draft!==null||(!confirmed&&routeMode==='creation');
 const preview=useMemo(()=>calculate(editorInput),[editorInput]);
 const snapshot=useMemo(()=>{if(!confirmed)return null;try{return makeBarbarianSnapshot(input,state);}catch{return null;}},[confirmed,input,state]);
 function startEditing(){setDraft(input);}
 function saveEditor(){if(!preview.sheet)return;const next=editorInput;
  try{
   const updated=confirmed&&sheet?reconcileBarbarianEditedState(input,next,state):initialBarbarianState(next);setState(updated);if(!updated.rageActive){setPrimalCheck('');setFrenzy(false);}
   setInput(next);setConfirmed(true);setDraft(null);setTab('principal');setError('');setNotice('');
  }catch(e){setError(message(e));}
 }
 function cancelEditor(){if(confirmed)setDraft(null);else router.push('/create');}
 function update(change:Partial<GuidedBarbarianInput>){const next={...input,...change};try{const updated=reconcileBarbarianEditedState(input,next,state);setState(updated);if(!updated.rageActive){setPrimalCheck('');setFrenzy(false);}setInput(next);setError('');}catch(e){setError(message(e));}}
 function transact(action:InventoryAction):string|null{try{const history=input.inventoryActions??[];const registered=action.type==='magic_grant'?{...action,instanceId:nextMagicInstanceId(history)}:action;const next={...input,inventoryActions:[...history,registered]};const updated=reconcileBarbarianEditedState(input,next,state);setState(updated);if(!updated.rageActive){setPrimalCheck('');setFrenzy(false);}setInput(next);setError('');return null;}catch(e){const detail=message(e);setError(detail);return detail;}}
 function adjustHealth(delta:number,temporary:boolean){try{const next=adjustBarbarianHealth(input,state,delta,temporary);setState(next);if(!next.rageActive){setPrimalCheck('');setFrenzy(false);}setError('');}catch(e){setError(message(e));}}
 function shortRest(dice:number){try{const rolls=Array.from({length:dice},()=>rollDie(12));const next=shortRestBarbarian(input,state,rolls);setState(next);setError('');setPrimalCheck('');setRecoverOnInitiative(false);setDangerSenseEnabled(true);setReckless(false);setFrenzy(false);setAttackRevision(n=>n+1);setNotice(rolls.length?`Descanso corto: d12 (${rolls.join(', ')}) + CON por dado. PG recuperados: ${next.hitPointsCurrent-state.hitPointsCurrent}.`:'Descanso corto completado.');}catch(e){setError(message(e));}}
 function longRest(replacement?:MasteryReplacement){try{const next=longRestBarbarian(input,state,replacement);setInput(next.input);setState(next.state);setError('');setNotice('Descanso largo completado.');setPrimalCheck('');setRecoverOnInitiative(false);setDangerSenseEnabled(true);setReckless(false);setFrenzy(false);setSessionRevision(n=>n+1);return true;}catch(e){setError(message(e));return false;}}
 function toggleDeathMark(kind:'successes'|'failures',index:number){setState(previous=>{const marks=previous.manualDeathMarks??{successes:[false,false,false] as const,failures:[false,false,false] as const};return {...previous,manualDeathMarks:{...marks,[kind]:marks[kind].map((v,i)=>i===index?!v:v) as [boolean,boolean,boolean]}};});}
 const hidden=(id:SheetTab)=>tab!==id;
 return <main className="app-shell wizard-page"><header className="topbar"><div className="brand"><span className="brand-mark">D20</span><div><strong>CrónicasDnD</strong><span>Bárbaro · D&D 2024</span></div></div><Link href="/" className="wizard-class-link" onNavigate={(event:{preventDefault:()=>void})=>{if(pendingSaveNavigation.current&&!window.confirm('Tienes cambios sin guardar. ¿Descartarlos y volver al menú?'))event.preventDefault();}}>Menú de personajes</Link></header>
 <div className="content"><p className="sheet-release-note">CLASE · BÁRBARO NIVEL {input.level} · SRD 5.2.1</p>
 {confirmed&&<><CharacterHeader name={input.name} level={input.level} species={SPECIES_NAMES[input.species]} background={BACKGROUNDS[input.background].name} className="Bárbaro" valid={!!sheet} portraitDataUrl={input.profile?.portraitDataUrl} onEdit={startEditing} subclass={input.subclass?BARBARIAN_SUBCLASS.name:undefined} onLevelUp={input.level<BARBARIAN_IMPLEMENTED_MAX_LEVEL?()=>setLevelUp(true):undefined} onLevelDown={input.level>1?()=>setLevelDown(true):undefined}/><p className="wizard-progression-hint">Niveles 1–20 implementados · Senda del Berserker.</p></>}
 <div className="character-sheet-content" hidden={!confirmed&&routeMode==='creation'}><SaveLoadPanel characterClass="barbarian" snapshot={snapshot} validate={validateBarbarianSnapshot} onPendingChange={pending=>{pendingSaveNavigation.current=pending;}} onLoad={saved=>{setInput(saved.input);setState(saved.barbarianState);setRecoverOnInitiative(false);setDangerSenseEnabled(true);setReckless(false);setFrenzy(false);setPrimalCheck('');setConfirmed(true);setDraft(null);setTab('principal');setError('');setNotice('');setSessionRevision(n=>n+1);}}/></div>
 {confirmed&&sheet&&<SpellAttackEffectsProvider key={sessionRevision} ability={sheet.spells.find(g=>g.id==='shillelagh')?.spellcastingAbility??'wisdom'}><CharacterTabs activeTab={tab} onChange={setTab}/><div className="character-sheet-content">
 <section id="sheet-panel-principal" role="tabpanel" aria-labelledby="sheet-tab-principal" className="sheet-tab-panel" hidden={hidden('principal')}>
 <SharedPrincipalSheet exhaustion={{level:state.exhaustion??0,onChange:level=>setState(previous=>({...previous,exhaustion:level}))}} abilityScores={sheet.abilityScores} abilityModifiers={sheet.abilityModifiers} proficiencyBonus={sheet.proficiencyBonus} skillBonuses={primal?{...sheet.skillBonuses,[primal.skill]:primal.bonus}:sheet.skillBonuses} savingThrowBonuses={sheet.savingThrowBonuses} trainedSkills={sheet.trainedSkills} trainedSaves={sheet.trainedSaves} skillModes={primal?{...sheet.skillModes,[primal.skill]:primal.mode}:sheet.skillModes} skillAbilities={primal?{[primal.skill]:primal.ability}:undefined} skillModeSources={primal?.sources?{[primal.skill]:primal.sources}:undefined} saveModes={sheet.saveModes} saveModeSources={sheet.dangerSense&&sheet.heavyArmor?{dexterity:['advantage','disadvantage']}:undefined} initiative={sheet.initiative} initiativeOptions={sheet.persistentRage?<><BarbarianToggle checked={recoverOnInitiative&&barbarianPersistentRageAvailable(input,state)} disabled={!barbarianPersistentRageAvailable(input,state)} onChange={setRecoverOnInitiative}>Recuperar Furia en esta iniciativa</BarbarianToggle><small className="muted-note">{state.persistentRageUsed?'Furia persistente gastada hasta descanso largo.':state.rageRemaining===sheet.rageMaximum?'Reserva llena: puedes marcarlo; no se gastará el beneficio si no faltan cargas.':'Furia persistente: recuperación opcional, una vez por descanso largo.'}</small></>:undefined} onInitiativeRolled={()=>{setRecoverOnInitiative(false);try{const next=resolveBarbarianInitiativeResources(input,state,recoverOnInitiative);setState(next);if(next.rageRemaining>state.rageRemaining)setNotice('Furia persistente: todos los usos recuperados.');else if(recoverOnInitiative&&!state.persistentRageUsed&&state.rageRemaining===sheet.rageMaximum)setNotice('Furia al máximo: el beneficio sigue disponible.');setError('');}catch(e){setError(message(e));}}} strengthTestMinimum={barbarianStrengthTestMinimum(sheet)} initiativeMode={sheet.initiativeMode} initiativeModeSources={sheet.initiativeModeSources.length?sheet.initiativeModeSources:undefined} abilityCheckModes={sheet.abilityCheckModes} armorClass={sheet.armorClass} armorDescription={sheet.armorDescription} hitDiceDescription={`${input.level-state.spentHitDice}/${sheet.hitDice.total}d12 · Bárbaro`} mode={mode} onModeChange={setMode}
 hpContent={<><SharedHealthControls current={state.hitPointsCurrent} temporary={state.temporaryHitPoints} maximum={sheet.maximumHitPoints} onAdjust={adjustHealth} onError={setError}/><BarbarianRelentlessPanel input={input} state={state} mode={mode} onChange={setState} onError={setError}/></>}
 attacksContent={<BarbarianAttackPanel key={attackRevision} sheet={sheet} mode={mode} reckless={reckless} onRecklessChange={setReckless} frenzy={frenzy} onFrenzyChange={setFrenzy}/>}
 resourcesContent={<section className="overview-panel panel"><h3>Recursos de Bárbaro</h3><BarbarianResources input={input} state={state} onChange={next=>{if(!next.rageActive){setPrimalCheck('');setFrenzy(false);}setState(next);}} onShortRest={shortRest} onLongRest={longRest} onError={setError} dangerSenseEnabled={dangerSenseEnabled} onDangerSenseChange={setDangerSenseEnabled} primalCheck={primalCheck} onPrimalCheckChange={setPrimalCheck}/></section>}
 footerContent={<><SharedDefensesPanel damageResistances={sheet.damageResistances} damageImmunities={sheet.damageImmunities} conditionImmunities={sheet.conditionImmunities}/><section className="overview-panel panel"><h3>Percepción pasiva</h3><strong className="overview-spotlight">{10+sheet.skillBonuses.perception}</strong><p className="overview-panel-note">10 + bonificador de Percepción</p></section><section className="overview-panel panel"><h3>Movimiento y origen</h3><strong className="overview-spotlight">{sheet.speedFeet} <small>pies</small></strong><p className="overview-panel-note">{sheet.truesightFeet>0&&`Visión verdadera ${sheet.truesightFeet} pies · `}Tamaño {sheet.size==='small'?'pequeño':'mediano'} · {SPECIES_NAMES[input.species]} · {BACKGROUNDS[input.background].name}</p></section><SharedDeathSavePanel marks={state.manualDeathMarks} onToggle={toggleDeathMark}/><p className="overview-panel-note">Al recuperar PG reales se reinician las marcas. Si te estabilizas sin curarte, desmárcalas manualmente.</p><SharedInspirationPanel checked={state.heroicInspiration} onChange={heroicInspiration=>setState(previous=>({...previous,heroicInspiration}))}/></>}
 warningContent={<>{error&&<p role="alert" className="overview-action-message is-error">{error}</p>}{notice&&<p role="status" className="overview-action-message">{notice}</p>}{sheet.advisories.map(advice=><p className="overview-warning" key={advice.id} role="note"><strong>{advice.summary}</strong> · {advice.explanation}</p>)}</>}/></section>
 <section id="sheet-panel-rasgos" role="tabpanel" aria-labelledby="sheet-tab-rasgos" className="sheet-tab-panel" hidden={hidden('rasgos')}><TraitsPanel collection={barbarianTraits(input,sheet)} error={null} onEdit={startEditing}/></section>
 <section id="sheet-panel-equipo" role="tabpanel" aria-labelledby="sheet-tab-equipo" className="sheet-tab-panel" hidden={hidden('equipo')}><EquipmentPanel inventory={sheet.inventory} error={null} outOfSync={false} actionCount={input.inventoryActions?.length??0} onInventoryAction={transact} onUndo={()=>update({inventoryActions:(input.inventoryActions??[]).slice(0,-1)})} onReset={()=>update({inventoryActions:[]})} onEdit={startEditing} onOpenAttacks={()=>setTab('principal')}/><p className="overview-panel-note">Entrenamiento con armaduras ligeras y medias, escudos; no con armadura pesada.</p></section>
 <section id="sheet-panel-hechizos" role="tabpanel" aria-labelledby="sheet-tab-hechizos" className="sheet-tab-panel" hidden={hidden('hechizos')}><SharedSpellsLayout spellClass="Bárbaro" description="No concede ranuras propias. Consulta la magia que proceda de tu origen y los efectos de conjuros compartidos.">{sheet.spellcastingBlocked&&<p role="note" className="overview-warning">No puedes lanzar conjuros {sheet.rageActive?'ni mantener concentración mientras dure Furia':'con armadura pesada sin entrenamiento'}. Los conjuros y efectos recibidos de terceros se resuelven en mesa.</p>}<BarbarianSpellLibrary sheet={sheet} mode={mode}/></SharedSpellsLayout></section>
 <section id="sheet-panel-personaje" role="tabpanel" aria-labelledby="sheet-tab-personaje" className="sheet-tab-panel" hidden={hidden('personaje')}><CharacterProfilePanel profile={input.profile??EMPTY_CHARACTER_PROFILE} name={input.name} species={SPECIES_NAMES[input.species]} background={BACKGROUNDS[input.background].name} characterClass="Bárbaro" level={input.level} onChange={profile=>update({profile})} onEditIdentity={startEditing}/></section>
 <section id="sheet-panel-companions" role="tabpanel" aria-labelledby="sheet-tab-companions" className="sheet-tab-panel" hidden={hidden('companions')}><SharedCompanionsPanel companions={input.companions??[]} onChange={companions=>update({companions})}/></section>
 <section id="sheet-panel-combate" role="tabpanel" aria-labelledby="sheet-tab-combate" className="sheet-tab-panel" hidden={hidden('combate')}><SheetPlaceholder eyebrow="COMBATE · DESARROLLO FUTURO" title="Coming Soon" description="Las tiradas y los recursos están en Principal. La resolución táctica llegará en una fase posterior." actionLabel="Volver a Principal" onAction={()=>setTab('principal')}/></section>
 </div></SpellAttackEffectsProvider>}
 {confirmed&&<footer className="footer">Bárbaro {input.level} · D&D 2024 · Guardado manual de las elecciones y el inventario.</footer>}</div>
 {levelUp&&sheet&&<BarbarianLevelUpWizard input={input} state={state} onClose={()=>setLevelUp(false)} onConfirm={confirmLevel}/>}
 {levelDown&&<LevelDownDialog preview={downPreview.value} error={downPreview.error} onClose={()=>setLevelDown(false)} onConfirm={()=>{if(downPreview.value)confirmLevel(downPreview.value.snapshot.input,downPreview.value.snapshot.barbarianState);}}/>}
 {editorVisible&&<CharacterCreationDialog characterClass="Bárbaro" isNew={!confirmed} valid={!!preview.sheet} error={preview.error} onSave={saveEditor} onCancel={cancelEditor}><BarbarianOriginEditor input={editorInput} onChange={setDraft} lockedMasteries={confirmed}/>{preview.sheet&&preview.sheet.advisories.map(a=><p key={a.id} className="muted-note"><strong>{a.summary}</strong> · {a.explanation}</p>)}</CharacterCreationDialog>}
 </main>;
}
