'use client';
import {useMemo,useRef,useState} from 'react';
import Link from 'next/link';
import {useRouter} from 'next/navigation';
import {BACKGROUNDS,SPECIES_NAMES} from '../../../../../packages/rules-engine/src/guided';
import {EMPTY_CHARACTER_PROFILE} from '../../../../../packages/rules-engine/src/character-profile';
import {nextMagicInstanceId,type InventoryAction} from '../../../../../packages/rules-engine/src/inventory';
import {rollDie} from '../../../../../packages/rules-engine/src/dice';
import type {D20Mode} from '../../../../../packages/rules-engine/src/d20';
import {applyRogueStrokeOfLuck,consumeRogueStrokeOfLuck,resetRogueEpicFate,calculateRogue,defaultRogueInput,initialRogueState,makeRogueSnapshot,validateRogueSnapshot,adjustRogueHealth,shortRestRogue,longRestRogue,rogueTraits,reconcileRogueEditedState,type GuidedRogueInput,type RogueState} from '../../../../../packages/rules-engine/src/rogue';
import {ROGUE_IMPLEMENTED_MAX_LEVEL,ROGUE_SUBCLASS} from '../../../../../packages/rules-engine/src/rogue-progression';
import {previewRogueLevelDown} from '../../../../../packages/rules-engine/src/rogue-level-two-three';
import RogueLevelUpWizard from '../../components/RogueLevelUpWizard';
import LevelDownDialog from '../../components/LevelDownDialog';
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
import RogueOriginEditor from '../../components/RogueOriginEditor';
import RogueAttackPanel from '../../components/RogueAttackPanel';
import RogueSpellLibrary from '../../components/RogueSpellLibrary';
import RogueMagicDevicePanel from '../../components/RogueMagicDevicePanel';
import RogueResources from '../../components/RogueResources';
import RogueEpicBoonPanel from '../../components/RogueEpicBoonPanel';
import {SpellAttackEffectsProvider} from '../../components/SpellAttackEffects';
import useCharacterRouteMode from '../../components/useCharacterRouteMode';
const message=(error:unknown)=>error instanceof Error?error.message:'No se pudo calcular el personaje';
function calculate(input:GuidedRogueInput,state?:RogueState){try{return {sheet:calculateRogue(input,state),error:null};}catch(e){return {sheet:null,error:message(e)};}}
export default function RoguePage(){
 const router=useRouter(),routeMode=useCharacterRouteMode(),pendingSaveNavigation=useRef(false);
 const [input,setInput]=useState<GuidedRogueInput>(defaultRogueInput),[state,setState]=useState<RogueState>(()=>initialRogueState({...defaultRogueInput(),name:'Borrador'}));
 const [confirmed,setConfirmed]=useState(false),[draft,setDraft]=useState<GuidedRogueInput|null>(null),[tab,setTab]=useState<SheetTab>('principal'),[mode,setMode]=useState<D20Mode>('normal');
 const [notice,setNotice]=useState(''),[error,setError]=useState(''),[sessionRevision,setSessionRevision]=useState(0),[attackRevision,setAttackRevision]=useState(0);
 const [levelUp,setLevelUp]=useState(false),[levelDown,setLevelDown]=useState(false);
 const downPreview=useMemo(()=>{if(!levelDown)return {value:null,error:''};try{return {value:previewRogueLevelDown(input,state),error:''};}catch(e){return {value:null,error:message(e)};}},[input,state,levelDown]);
 function confirmLevel(next:GuidedRogueInput,nextState:RogueState){setInput(next);setState(nextState);setLevelUp(false);setLevelDown(false);setTab('principal');setNotice(`Nivel ${next.level} aplicado.`);setError('');setSessionRevision(n=>n+1);}
 const sheet=useMemo(()=>calculate(input,state).sheet,[input,state]),editorInput=draft??input,editorVisible=draft!==null||(!confirmed&&routeMode==='creation');
 const preview=useMemo(()=>calculate(editorInput),[editorInput]);
 const snapshot=useMemo(()=>{if(!confirmed)return null;try{return makeRogueSnapshot(input,state);}catch{return null;}},[confirmed,input,state]);
 function startEditing(){setDraft(input);}
 function saveEditor(){if(!preview.sheet)return;const next=editorInput;try{setState(confirmed&&sheet?reconcileRogueEditedState(input,next,state):initialRogueState(next));setInput(next);setConfirmed(true);setDraft(null);setTab('principal');setError('');setNotice('');setAttackRevision(n=>n+1);}catch(e){setError(message(e));}}
 function cancelEditor(){if(confirmed)setDraft(null);else router.push('/create');}
 function update(change:Partial<GuidedRogueInput>){const next={...input,...change};try{setState(reconcileRogueEditedState(input,next,state));setInput(next);setError('');setAttackRevision(n=>n+1);}catch(e){setError(message(e));}}
 function transact(action:InventoryAction):string|null{try{const history=input.inventoryActions??[],registered=action.type==='magic_grant'?{...action,instanceId:nextMagicInstanceId(history)}:action,next={...input,inventoryActions:[...history,registered]};setState(reconcileRogueEditedState(input,next,state));setInput(next);setError('');setAttackRevision(n=>n+1);return null;}catch(e){const detail=message(e);setError(detail);return detail;}}
 function adjustHealth(delta:number,temporary:boolean){try{setState(adjustRogueHealth(input,state,delta,temporary));setError('');}catch(e){setError(message(e));}}
 function shortRest(dice:number){try{const rolls=Array.from({length:dice},()=>rollDie(8)),next=shortRestRogue(input,state,rolls);setState(next);setError('');setAttackRevision(n=>n+1);setNotice(rolls.length?`Descanso corto: d8 (${rolls.join(', ')}) + CON por dado. PG recuperados: ${next.hitPointsCurrent-state.hitPointsCurrent}.`:'Descanso corto completado.');}catch(e){setError(message(e));}}
 function longRest(masteries?:readonly WeaponId[]){try{const next=longRestRogue(input,state,masteries);setInput(next.input);setState(next.state);setError('');setNotice('Descanso largo completado.');setSessionRevision(n=>n+1);return true;}catch(e){setError(message(e));return false;}}
 function toggleDeathMark(kind:'successes'|'failures',index:number){setState(previous=>{const marks=previous.manualDeathMarks??{successes:[false,false,false] as const,failures:[false,false,false] as const};return {...previous,manualDeathMarks:{...marks,[kind]:marks[kind].map((v,i)=>i===index?!v:v) as [boolean,boolean,boolean]}};});}
 const correction=input.level===20?{label:'Golpe de suerte',available:!state.strokeOfLuckUsed,apply:(chosen:number,modifier:number)=>{const result=applyRogueStrokeOfLuck(input,state,chosen,modifier);setState(result.state);return result.total;}}:undefined;
 function registerLuck(){try{setState(consumeRogueStrokeOfLuck(input,state));setError('');}catch(e){setError(message(e));}}
 const hidden=(id:SheetTab)=>tab!==id;
 return <main className="app-shell wizard-page"><header className="topbar"><div className="brand"><span className="brand-mark">D20</span><div><strong>CrónicasDnD</strong><span>Pícaro · D&D 2024</span></div></div><Link href="/" className="wizard-class-link" onNavigate={(event:{preventDefault:()=>void})=>{if(pendingSaveNavigation.current&&!window.confirm('Tienes cambios sin guardar. ¿Descartarlos y volver al menú?'))event.preventDefault();}}>Menú de personajes</Link></header>
 <div className="content"><p className="sheet-release-note">CLASE · PÍCARO NIVEL {input.level} · SRD 5.2.1</p>
 {confirmed&&<><CharacterHeader name={input.name} level={input.level} species={SPECIES_NAMES[input.species]} background={BACKGROUNDS[input.background].name} className="Pícaro" valid={!!sheet} portraitDataUrl={input.profile?.portraitDataUrl} onEdit={startEditing} subclass={input.subclass?ROGUE_SUBCLASS.name:undefined} onLevelUp={input.level<ROGUE_IMPLEMENTED_MAX_LEVEL?()=>setLevelUp(true):undefined} onLevelDown={input.level>1?()=>setLevelDown(true):undefined}/><p className="wizard-progression-hint">Niveles 1–20 implementados · Ladrón desde nivel 3.</p></>}
 <div className="character-sheet-content" hidden={!confirmed&&routeMode==='creation'}><SaveLoadPanel characterClass="rogue" snapshot={snapshot} validate={validateRogueSnapshot} onPendingChange={pending=>{pendingSaveNavigation.current=pending;}} onLoad={saved=>{setInput(saved.input);setState(saved.rogueState);setConfirmed(true);setDraft(null);setTab('principal');setError('');setNotice('');setSessionRevision(n=>n+1);}}/></div>
 {confirmed&&sheet&&<SpellAttackEffectsProvider key={sessionRevision} ability={sheet.spells.find(g=>g.id==='shillelagh')?.spellcastingAbility??'wisdom'}><CharacterTabs activeTab={tab} onChange={setTab}/><div className="character-sheet-content">
 <section id="sheet-panel-principal" role="tabpanel" aria-labelledby="sheet-tab-principal" className="sheet-tab-panel" hidden={hidden('principal')}>
 <SharedPrincipalSheet rollEpoch={attackRevision} d20Correction={correction} abilityScores={sheet.abilityScores} abilityModifiers={sheet.abilityModifiers} proficiencyBonus={sheet.proficiencyBonus} skillBonuses={sheet.skillBonuses} savingThrowBonuses={sheet.savingThrowBonuses} trainedSkills={sheet.trainedSkills} expertiseSkills={sheet.expertiseSkills} trainedSkillMinimumDie={sheet.reliableTalent?10:undefined} trainedSaves={sheet.trainedSaves} skillModes={sheet.skillModes} saveModes={sheet.saveModes} abilityCheckModes={sheet.abilityCheckModes} initiative={sheet.initiative} initiativeMode={sheet.initiativeMode} secondaryInitiativeOffset={sheet.secondaryInitiativeOffset} onInitiativeRolled={()=>setState(resetRogueEpicFate)} armorClass={sheet.armorClass} armorDescription={sheet.armorDescription} hitDiceDescription={`${input.level-state.spentHitDice}/${sheet.hitDice.total}d8 · Pícaro`} mode={mode} onModeChange={setMode}
 hpContent={<SharedHealthControls current={state.hitPointsCurrent} temporary={state.temporaryHitPoints} maximum={sheet.maximumHitPoints} onAdjust={adjustHealth} onError={setError}/>}
 attacksContent={<RogueAttackPanel key={attackRevision} sheet={sheet} mode={mode} d20Correction={correction}/>}
 resourcesContent={<section className="overview-panel panel"><h3>Recursos de Pícaro</h3><RogueResources input={input} state={state} onShortRest={shortRest} onLongRest={longRest} onRegisterLuck={registerLuck}/>{input.epicBoon&&<RogueEpicBoonPanel input={input} state={state} onChange={setState}/>}</section>}
 footerContent={<><SharedDefensesPanel damageResistances={sheet.damageResistances} damageImmunities={sheet.damageImmunities} conditionImmunities={sheet.conditionImmunities}/><section className="overview-panel panel"><h3>Percepción pasiva</h3><strong className="overview-spotlight">{10+sheet.skillBonuses.perception}</strong><p className="overview-panel-note">10 + bonificador de Percepción</p></section><section className="overview-panel panel"><h3>Movimiento e idiomas</h3><strong className="overview-spotlight">{sheet.speedFeet} <small>pies</small></strong><p className="overview-panel-note">{sheet.languages.join(' · ')}</p>{sheet.truesightFeet>0&&<p className="overview-panel-note">Visión verdadera: {sheet.truesightFeet} pies.</p>}{sheet.climbSpeedFeet!==undefined&&<p className="overview-panel-note">Escalada: {sheet.climbSpeedFeet} pies.</p>}{sheet.dexterityJump&&<p className="overview-panel-note">Salto opcional con Destreza: longitud {sheet.dexterityJump.longFeet} pies (sin carrera {sheet.dexterityJump.standingLongFeet}); altura {sheet.dexterityJump.highFeet} pies (sin carrera {sheet.dexterityJump.standingHighFeet}). Limitado por el movimiento disponible.</p>}</section><SharedDeathSavePanel marks={state.manualDeathMarks} onToggle={toggleDeathMark}/><SharedInspirationPanel checked={state.heroicInspiration} onChange={heroicInspiration=>setState(previous=>({...previous,heroicInspiration}))}/></>}
 warningContent={<>{error&&<p role="alert" className="overview-action-message is-error">{error}</p>}{notice&&<p role="status" className="overview-action-message">{notice}</p>}{sheet.advisories.map(advice=><p className="overview-warning" key={advice.id} role="note"><strong>{advice.summary}</strong> · {advice.explanation}</p>)}</>}/></section>
 <section id="sheet-panel-rasgos" role="tabpanel" aria-labelledby="sheet-tab-rasgos" className="sheet-tab-panel" hidden={hidden('rasgos')}><TraitsPanel collection={rogueTraits(input,sheet)} error={null} onEdit={startEditing}/></section>
 <section id="sheet-panel-equipo" role="tabpanel" aria-labelledby="sheet-tab-equipo" className="sheet-tab-panel" hidden={hidden('equipo')}><EquipmentPanel attunementMaximum={sheet.attunementMaximum} inventory={sheet.inventory} error={null} outOfSync={false} actionCount={input.inventoryActions?.length??0} onInventoryAction={transact} onUndo={()=>update({inventoryActions:(input.inventoryActions??[]).slice(0,-1)})} onReset={()=>update({inventoryActions:[]})} onEdit={startEditing} onOpenAttacks={()=>setTab('principal')}/>{sheet.useMagicDevice&&<RogueMagicDevicePanel key={attackRevision} sheet={sheet} mode={mode} d20Correction={correction}/>}<p className="overview-panel-note">Entrenamiento con armaduras ligeras; no con escudos ni armaduras medias o pesadas.</p></section>
 <section id="sheet-panel-hechizos" role="tabpanel" aria-labelledby="sheet-tab-hechizos" className="sheet-tab-panel" hidden={hidden('hechizos')}><SharedSpellsLayout spellClass="Pícaro" description="No concede ranuras propias. Consulta la magia que proceda de tu origen y los efectos de conjuros compartidos.">{sheet.spellcastingBlocked&&<p role="note" className="overview-warning">No puedes lanzar conjuros con armadura o escudo sin entrenamiento. Los conjuros y efectos recibidos de terceros se resuelven en mesa.</p>}<RogueSpellLibrary key={attackRevision} sheet={sheet} mode={mode} d20Correction={correction}/></SharedSpellsLayout></section>
 <section id="sheet-panel-personaje" role="tabpanel" aria-labelledby="sheet-tab-personaje" className="sheet-tab-panel" hidden={hidden('personaje')}><CharacterProfilePanel profile={input.profile??EMPTY_CHARACTER_PROFILE} name={input.name} species={SPECIES_NAMES[input.species]} background={BACKGROUNDS[input.background].name} characterClass="Pícaro" level={input.level} onChange={profile=>update({profile})} onEditIdentity={startEditing}/></section>
 <section id="sheet-panel-companions" role="tabpanel" aria-labelledby="sheet-tab-companions" className="sheet-tab-panel" hidden={hidden('companions')}><SharedCompanionsPanel companions={input.companions??[]} onChange={companions=>update({companions})}/></section>
 <section id="sheet-panel-combate" role="tabpanel" aria-labelledby="sheet-tab-combate" className="sheet-tab-panel" hidden={hidden('combate')}><SheetPlaceholder eyebrow="COMBATE · DESARROLLO FUTURO" title="Coming Soon" description="Las tiradas y los recursos están en Principal. La resolución táctica llegará en una fase posterior." actionLabel="Volver a Principal" onAction={()=>setTab('principal')}/></section>
 </div></SpellAttackEffectsProvider>}
 {confirmed&&<footer className="footer">Pícaro {input.level} · D&D 2024 · Guardado manual de las elecciones y el inventario.</footer>}</div>
 {levelUp&&sheet&&<RogueLevelUpWizard input={input} state={state} onClose={()=>setLevelUp(false)} onConfirm={confirmLevel}/>}
 {levelDown&&<LevelDownDialog preview={downPreview.value} error={downPreview.error} onClose={()=>setLevelDown(false)} onConfirm={()=>{if(downPreview.value)confirmLevel(downPreview.value.snapshot.input,downPreview.value.snapshot.rogueState);}}/>}
 {editorVisible&&<CharacterCreationDialog characterClass="Pícaro" isNew={!confirmed} valid={!!preview.sheet} error={preview.error} onSave={saveEditor} onCancel={cancelEditor}><RogueOriginEditor input={editorInput} onChange={setDraft} lockedMasteries={confirmed}/>{preview.sheet&&preview.sheet.advisories.map(a=><p key={a.id} className="muted-note"><strong>{a.summary}</strong> · {a.explanation}</p>)}</CharacterCreationDialog>}
 </main>;
}
