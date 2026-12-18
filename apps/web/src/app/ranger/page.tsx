'use client';
import {useMemo,useRef,useState} from 'react';
import Link from 'next/link';
import {useRouter} from 'next/navigation';
import {BACKGROUNDS,SPECIES_NAMES} from '../../../../../packages/rules-engine/src/guided';
import {EMPTY_CHARACTER_PROFILE} from '../../../../../packages/rules-engine/src/character-profile';
import {nextMagicInstanceId,type InventoryAction} from '../../../../../packages/rules-engine/src/inventory';
import type {D20Mode} from '../../../../../packages/rules-engine/src/d20';
import {adjustRangerResource,calculateRanger,defaultRangerInput,initialRangerState,makeRangerSnapshot,validateRangerSnapshot,adjustRangerHealth,rangerTraits,reconcileRangerEditedState,type GuidedRangerInput,type RangerState} from '../../../../../packages/rules-engine/src/ranger';
import type {WeaponId} from '../../../../../packages/rules-engine/src/martial';
import CharacterHeader from '../../components/CharacterHeader';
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
import RangerOriginEditor from '../../components/RangerOriginEditor';
import RangerSpellLibrary from '../../components/RangerSpellLibrary';
import RangerResources from '../../components/RangerResources';
import RangerLevelUpWizard from '../../components/RangerLevelUpWizard';
import LevelDownDialog from '../../components/LevelDownDialog';
import {shortRestRangerHunter,longRestRangerHunter} from '../../../../../packages/rules-engine/src/ranger-level-three';
import type {HunterPrey,HunterDefense} from '../../../../../packages/rules-engine/src/ranger-hunter';
import {activateRangerTireless} from '../../../../../packages/rules-engine/src/ranger-level-ten-twelve';
import RangerTenTwelveLevelUpWizard from '../../components/RangerTenTwelveLevelUpWizard';
import RangerThirteenFifteenLevelUpWizard from '../../components/RangerThirteenFifteenLevelUpWizard';
import {previewRangerThirteenFifteenDown,activateRangerNaturesVeil} from '../../../../../packages/rules-engine/src/ranger-level-thirteen-fifteen';
import RangerSevenNineLevelUpWizard from '../../components/RangerSevenNineLevelUpWizard';
import RangerFourSixLevelUpWizard from '../../components/RangerFourSixLevelUpWizard';
import RangerHunterLevelUpWizard from '../../components/RangerHunterLevelUpWizard';
import {RANGER_IMPLEMENTED_MAX_LEVEL,RANGER_SUBCLASS} from '../../../../../packages/rules-engine/src/ranger-progression';
import RangerAttackPanel from '../../components/RangerAttackPanel';
import SpellSlotDiamonds from '../../components/SpellSlotDiamonds';
import {SpellAttackEffectsProvider} from '../../components/SpellAttackEffects';
import useCharacterRouteMode from '../../components/useCharacterRouteMode';
const message=(error:unknown)=>error instanceof Error?error.message:'No se pudo calcular el personaje';
function calculate(input:GuidedRangerInput){try{return {sheet:calculateRanger(input),error:null};}catch(e){return {sheet:null,error:message(e)};}}
export default function RangerPage(){
 const router=useRouter(),routeMode=useCharacterRouteMode(),pendingSaveNavigation=useRef(false);
 const [input,setInput]=useState<GuidedRangerInput>(defaultRangerInput),[state,setState]=useState<RangerState>(()=>initialRangerState({...defaultRangerInput(),name:'Borrador'}));
 const [confirmed,setConfirmed]=useState(false),[draft,setDraft]=useState<GuidedRangerInput|null>(null),[tab,setTab]=useState<SheetTab>('principal'),[mode,setMode]=useState<D20Mode>('normal');
 const [notice,setNotice]=useState(''),[error,setError]=useState(''),[sessionRevision,setSessionRevision]=useState(0),[attackRevision,setAttackRevision]=useState(0);
 const [levelUp,setLevelUp]=useState(false),[levelDown,setLevelDown]=useState(false);
 const downPreview=useMemo(()=>{if(!levelDown)return {value:null,error:''};try{return {value:previewRangerThirteenFifteenDown(input,state),error:''};}catch(e){return {value:null,error:message(e)};}},[input,state,levelDown]);
 function confirmLevel(next:GuidedRangerInput,nextState:RangerState){setInput(next);setState(nextState);setLevelUp(false);setLevelDown(false);setTab('principal');setNotice(`Nivel ${next.level} aplicado.`);setError('');setSessionRevision(n=>n+1);setAttackRevision(n=>n+1);}
 const sheet=useMemo(()=>calculate(input).sheet,[input]),editorInput=draft??input,editorVisible=draft!==null||(!confirmed&&routeMode==='creation');
 const preview=useMemo(()=>calculate(editorInput),[editorInput]);
 const snapshot=useMemo(()=>{if(!confirmed)return null;try{return makeRangerSnapshot(input,state);}catch{return null;}},[confirmed,input,state]);
 function startEditing(){setDraft(input);}
 function saveEditor(){if(!preview.sheet)return;const next=editorInput;try{setState(confirmed&&sheet?reconcileRangerEditedState(input,next,state):initialRangerState(next));setInput(next);setConfirmed(true);setDraft(null);setTab('principal');setError('');setNotice('');setAttackRevision(n=>n+1);}catch(e){setError(message(e));}}
 function cancelEditor(){if(confirmed)setDraft(null);else router.push('/create');}
 function update(change:Partial<GuidedRangerInput>){const next={...input,...change};try{setState(reconcileRangerEditedState(input,next,state));setInput(next);setError('');setAttackRevision(n=>n+1);}catch(e){setError(message(e));}}
 function transact(action:InventoryAction):string|null{try{const history=input.inventoryActions??[],registered=action.type==='magic_grant'?{...action,instanceId:nextMagicInstanceId(history)}:action,next={...input,inventoryActions:[...history,registered]};setState(reconcileRangerEditedState(input,next,state));setInput(next);setError('');setAttackRevision(n=>n+1);return null;}catch(e){const detail=message(e);setError(detail);return detail;}}
 function adjustHealth(delta:number,temporary:boolean){try{setState(adjustRangerHealth(input,state,delta,temporary));setError('');}catch(e){setError(message(e));}}
 function shortRest(prey?:HunterPrey,defense?:HunterDefense){try{const next=shortRestRangerHunter(input,state,prey,defense);setInput(next.input);setState(next.state);setError('');setAttackRevision(n=>n+1);setNotice('Descanso corto completado.');return true;}catch(e){setError(message(e));return false;}}
 function longRest(masteries?:readonly WeaponId[],prey?:HunterPrey,defense?:HunterDefense){try{const next=longRestRangerHunter(input,state,masteries,prey,defense);setInput(next.input);setState(next.state);setError('');setNotice('Descanso largo completado.');setSessionRevision(n=>n+1);return true;}catch(e){setError(message(e));return false;}}
 function toggleDeathMark(kind:'successes'|'failures',index:number){setState(previous=>{const marks=previous.manualDeathMarks??{successes:[false,false,false] as const,failures:[false,false,false] as const};return {...previous,manualDeathMarks:{...marks,[kind]:marks[kind].map((v,i)=>i===index?!v:v) as [boolean,boolean,boolean]}};});}
 function resource(key:'spellSlotsRemaining'|'spellSlotsLevel2Remaining'|'spellSlotsLevel3Remaining'|'favoredEnemyRemaining'|'tirelessRemaining'|'spellSlotsLevel4Remaining'|'naturesVeilRemaining',delta:-1|1){try{setState(adjustRangerResource(input,state,key,delta));setError('');}catch(e){setError(message(e));}}
 function tireless(){try{const result=activateRangerTireless(input,state);setState(result.state);setError('');setNotice('Incansable: PG temporales actualizados.');return result;}catch(e){setError(message(e));return null;}}
 function natureVeil(){try{setState(activateRangerNaturesVeil(input,state));setNotice('Velo de la naturaleza: Invisible hasta el final de tu siguiente turno.');setError('');}catch(e){setError(message(e));}}
 function prepare(id:string,checked:boolean){if(checked===input.preparedIds.includes(id))return;update({preparedIds:checked?[...input.preparedIds,id]:input.preparedIds.filter(s=>s!==id)});}
 const hidden=(id:SheetTab)=>tab!==id;
 return <main className="app-shell wizard-page"><header className="topbar"><div className="brand"><span className="brand-mark">D20</span><div><strong>CrónicasDnD</strong><span>Explorador · D&D 2024</span></div></div><Link href="/" className="wizard-class-link" onNavigate={(event:{preventDefault:()=>void})=>{if(pendingSaveNavigation.current&&!window.confirm('Tienes cambios sin guardar. ¿Descartarlos y volver al menú?'))event.preventDefault();}}>Menú de personajes</Link></header>
 <div className="content"><p className="sheet-release-note">CLASE · EXPLORADOR NIVEL {input.level} · SRD 5.2.1</p>
 {confirmed&&<><CharacterHeader name={input.name} level={input.level} species={SPECIES_NAMES[input.species]} background={BACKGROUNDS[input.background].name} className="Explorador" subclass={input.subclass?RANGER_SUBCLASS.name:undefined} valid={!!sheet} portraitDataUrl={input.profile?.portraitDataUrl} onEdit={startEditing} onLevelUp={input.level<RANGER_IMPLEMENTED_MAX_LEVEL?()=>setLevelUp(true):undefined} onLevelDown={input.level>1?()=>setLevelDown(true):undefined}/><p className="wizard-progression-hint">Niveles 1–15 implementados · Cazador desde nivel 3.</p></>}
 <div className="character-sheet-content" hidden={!confirmed&&routeMode==='creation'}><SaveLoadPanel characterClass="ranger" snapshot={snapshot} validate={validateRangerSnapshot} onPendingChange={pending=>{pendingSaveNavigation.current=pending;}} onLoad={saved=>{setInput(saved.input);setState(saved.rangerState);setConfirmed(true);setDraft(null);setTab('principal');setError('');setNotice('');setSessionRevision(n=>n+1);}}/></div>
 {confirmed&&sheet&&<SpellAttackEffectsProvider key={sessionRevision} ability={sheet.druidicCantripIds.includes('shillelagh')?'wisdom':sheet.spells.find(g=>g.id==='shillelagh')?.spellcastingAbility??'wisdom'}><CharacterTabs activeTab={tab} onChange={setTab}/><div className="character-sheet-content">
 <section id="sheet-panel-principal" role="tabpanel" aria-labelledby="sheet-tab-principal" className="sheet-tab-panel" hidden={hidden('principal')}>
 <SharedPrincipalSheet exhaustion={{level:state.exhaustion??0,onChange:level=>setState(previous=>({...previous,exhaustion:level})),shortRestReduces:input.level>=10}} rollEpoch={attackRevision} abilityScores={sheet.abilityScores} abilityModifiers={sheet.abilityModifiers} proficiencyBonus={sheet.proficiencyBonus} skillBonuses={sheet.skillBonuses} savingThrowBonuses={sheet.savingThrowBonuses} trainedSkills={sheet.trainedSkills} expertiseSkills={sheet.expertiseSkills} trainedSaves={sheet.trainedSaves} skillModes={sheet.skillModes} saveModes={sheet.saveModes} abilityCheckModes={sheet.abilityCheckModes} initiative={sheet.initiative} initiativeMode={sheet.initiativeMode} armorClass={sheet.armorClass} armorDescription={sheet.armorDescription} hitDiceDescription={`${sheet.hitDice.total}d10 · Explorador`} mode={mode} onModeChange={setMode}
 hpContent={<SharedHealthControls current={state.hitPointsCurrent} temporary={state.temporaryHitPoints} maximum={sheet.maximumHitPoints} onAdjust={adjustHealth} onError={setError}/>}
 attacksContent={<RangerAttackPanel key={attackRevision} sheet={sheet} mode={mode}/>}
 spellSlotsContent={<section className="overview-panel panel"><h3>Espacios de conjuro</h3><SpellSlotDiamonds level={1} spent={Array.from({length:sheet.slotMaximum},(_,i)=>i>=state.spellSlotsRemaining)} onToggle={i=>resource('spellSlotsRemaining',i<state.spellSlotsRemaining?-1:1)}/>{sheet.slotLevel2Maximum>0&&<SpellSlotDiamonds level={2} spent={Array.from({length:sheet.slotLevel2Maximum},(_,i)=>i>=(state.spellSlotsLevel2Remaining??0))} onToggle={i=>resource('spellSlotsLevel2Remaining',i<(state.spellSlotsLevel2Remaining??0)?-1:1)}/>} {sheet.slotLevel3Maximum>0&&<SpellSlotDiamonds level={3} spent={Array.from({length:sheet.slotLevel3Maximum},(_,i)=>i>=(state.spellSlotsLevel3Remaining??0))} onToggle={i=>resource('spellSlotsLevel3Remaining',i<(state.spellSlotsLevel3Remaining??0)?-1:1)}/>} {sheet.slotLevel4Maximum>0&&<SpellSlotDiamonds level={4} spent={Array.from({length:sheet.slotLevel4Maximum},(_,i)=>i>=(state.spellSlotsLevel4Remaining??0))} onToggle={i=>resource('spellSlotsLevel4Remaining',i<(state.spellSlotsLevel4Remaining??0)?-1:1)}/>}</section>}
 resourcesContent={<section className="overview-panel panel"><h3>Recursos de Explorador</h3><RangerResources key={sessionRevision} input={input} state={state} onShortRest={shortRest} onLongRest={longRest} onResource={resource} onTireless={tireless} onNaturesVeil={natureVeil}/></section>}
 footerContent={<><SharedDefensesPanel damageResistances={sheet.damageResistances} damageImmunities={sheet.damageImmunities} conditionImmunities={sheet.conditionImmunities}/><section className="overview-panel panel"><h3>Percepción pasiva</h3><strong className="overview-spotlight">{10+sheet.skillBonuses.perception}</strong><p className="overview-panel-note">10 + bonificador de Percepción</p></section><section className="overview-panel panel"><h3>Movimiento e idiomas</h3><strong className="overview-spotlight">{sheet.speedFeet} <small>pies</small></strong><p className="overview-panel-note">{sheet.languages.join(' · ')}{!input.standardLanguages?' · Idiomas de origen pendientes de registrar.':''}</p>{sheet.roving&&<p className="overview-panel-note">Escalada: {sheet.climbSpeedFeet} pies · Natación: {sheet.swimSpeedFeet} pies.</p>}</section><SharedDeathSavePanel marks={state.manualDeathMarks} onToggle={toggleDeathMark}/><SharedInspirationPanel checked={state.heroicInspiration} onChange={heroicInspiration=>setState(previous=>({...previous,heroicInspiration}))}/></>}
 warningContent={<>{error&&<p role="alert" className="overview-action-message is-error">{error}</p>}{notice&&<p role="status" className="overview-action-message">{notice}</p>}{sheet.advisories.map(advice=><p className="overview-warning" key={advice.id} role="note"><strong>{advice.summary}</strong> · {advice.explanation}</p>)}</>}/></section>
 <section id="sheet-panel-rasgos" role="tabpanel" aria-labelledby="sheet-tab-rasgos" className="sheet-tab-panel" hidden={hidden('rasgos')}><TraitsPanel collection={rangerTraits(input,sheet)} error={null} onEdit={startEditing}/></section>
 <section id="sheet-panel-equipo" role="tabpanel" aria-labelledby="sheet-tab-equipo" className="sheet-tab-panel" hidden={hidden('equipo')}><EquipmentPanel attunementMaximum={sheet.attunementMaximum} inventory={sheet.inventory} error={null} outOfSync={false} actionCount={input.inventoryActions?.length??0} onInventoryAction={transact} onUndo={()=>update({inventoryActions:(input.inventoryActions??[]).slice(0,-1)})} onReset={()=>update({inventoryActions:[]})} onEdit={startEditing} onOpenAttacks={()=>setTab('principal')}/><p className="overview-panel-note">Entrenamiento con armaduras ligeras, medias y escudos; no con armaduras pesadas.</p></section>
 <section id="sheet-panel-hechizos" role="tabpanel" aria-labelledby="sheet-tab-hechizos" className="sheet-tab-panel" hidden={hidden('hechizos')}><SharedSpellsLayout spellClass="Explorador" description="Magia de Sabiduría. Marca del cazador siempre preparada.">{sheet.spellcastingBlocked&&<p role="note" className="overview-warning">No puedes lanzar conjuros con armadura pesada sin entrenamiento. Los conjuros y efectos recibidos de terceros se resuelven en mesa.</p>}<RangerSpellLibrary key={attackRevision} input={input} sheet={sheet} mode={mode} onPrepared={prepare}/></SharedSpellsLayout></section>
 <section id="sheet-panel-personaje" role="tabpanel" aria-labelledby="sheet-tab-personaje" className="sheet-tab-panel" hidden={hidden('personaje')}><CharacterProfilePanel profile={input.profile??EMPTY_CHARACTER_PROFILE} name={input.name} species={SPECIES_NAMES[input.species]} background={BACKGROUNDS[input.background].name} characterClass="Explorador" level={input.level} onChange={profile=>update({profile})} onEditIdentity={startEditing}/></section>
 <section id="sheet-panel-companions" role="tabpanel" aria-labelledby="sheet-tab-companions" className="sheet-tab-panel" hidden={hidden('companions')}><SharedCompanionsPanel companions={input.companions??[]} onChange={companions=>update({companions})}/></section>
 <section id="sheet-panel-combate" role="tabpanel" aria-labelledby="sheet-tab-combate" className="sheet-tab-panel" hidden={hidden('combate')}><SheetPlaceholder eyebrow="COMBATE · DESARROLLO FUTURO" title="Coming Soon" description="Las tiradas y los recursos están en Principal. La resolución táctica llegará en una fase posterior." actionLabel="Volver a Principal" onAction={()=>setTab('principal')}/></section>
 </div></SpellAttackEffectsProvider>}
 {confirmed&&<footer className="footer">Explorador {input.level} · D&D 2024 · Guardado manual de las elecciones y el inventario.</footer>}</div>
 {levelUp&&sheet&&(input.level===1?<RangerLevelUpWizard input={input} state={state} onClose={()=>setLevelUp(false)} onConfirm={confirmLevel}/>:input.level===2?<RangerHunterLevelUpWizard input={input} state={state} onClose={()=>setLevelUp(false)} onConfirm={confirmLevel}/>:input.level<6?<RangerFourSixLevelUpWizard input={input} state={state} onClose={()=>setLevelUp(false)} onConfirm={confirmLevel}/>:input.level<9?<RangerSevenNineLevelUpWizard input={input} state={state} onClose={()=>setLevelUp(false)} onConfirm={confirmLevel}/>:input.level<12?<RangerTenTwelveLevelUpWizard input={input} state={state} onClose={()=>setLevelUp(false)} onConfirm={confirmLevel}/>:input.level<15?<RangerThirteenFifteenLevelUpWizard input={input} state={state} onClose={()=>setLevelUp(false)} onConfirm={confirmLevel}/>:null)}
 {levelDown&&<LevelDownDialog preview={downPreview.value} error={downPreview.error} onClose={()=>setLevelDown(false)} onConfirm={()=>{if(downPreview.value)confirmLevel(downPreview.value.snapshot.input,downPreview.value.snapshot.rangerState);}}/>}
 {editorVisible&&<CharacterCreationDialog characterClass="Explorador" isNew={!confirmed} valid={!!preview.sheet} error={preview.error} onSave={saveEditor} onCancel={cancelEditor}><RangerOriginEditor input={editorInput} onChange={setDraft} lockedMasteries={confirmed}/>{preview.sheet&&preview.sheet.advisories.map(a=><p key={a.id} className="muted-note"><strong>{a.summary}</strong> · {a.explanation}</p>)}</CharacterCreationDialog>}
 </main>;
}
