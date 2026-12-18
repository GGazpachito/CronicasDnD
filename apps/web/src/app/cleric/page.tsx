'use client';
import {useMemo,useRef,useState} from 'react';
import Link from 'next/link';
import {useRouter} from 'next/navigation';
import {BACKGROUNDS,SPECIES_NAMES} from '../../../../../packages/rules-engine/src/guided';
import {EMPTY_CHARACTER_PROFILE} from '../../../../../packages/rules-engine/src/character-profile';
import {nextMagicInstanceId,type InventoryAction} from '../../../../../packages/rules-engine/src/inventory';
import type {D20Mode} from '../../../../../packages/rules-engine/src/d20';
import {shortRestCleric,longRestCleric,registerClericWish,correctClericWishCooldown,resetClericEpicFate,activateClericChannel,type ClericChannelEffect,adjustClericResource,calculateCleric,defaultClericInput,initialClericState,makeClericSnapshot,validateClericSnapshot,adjustClericHealth,clericTraits,reconcileClericEditedState,type GuidedClericInput,type ClericState} from '../../../../../packages/rules-engine/src/cleric';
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
import ClericOriginEditor from '../../components/ClericOriginEditor';
import ClericSpellLibrary from '../../components/ClericSpellLibrary';
import ClericResources from '../../components/ClericResources';
import ClericEpicBoonPanel from '../../components/ClericEpicBoonPanel';
import ClericWeaponAttacks from '../../components/ClericWeaponAttacks';
import SpellSlotDiamonds from '../../components/SpellSlotDiamonds';
import {SpellAttackEffectsProvider} from '../../components/SpellAttackEffects';
import useCharacterRouteMode from '../../components/useCharacterRouteMode';
import ClericLevelUpWizard from '../../components/ClericLevelUpWizard';
import LevelDownDialog from '../../components/LevelDownDialog';
import {previewClericLevelDown} from '../../../../../packages/rules-engine/src/cleric-level-two-three';
import {CLERIC_IMPLEMENTED_MAX_LEVEL,CLERIC_SUBCLASS} from '../../../../../packages/rules-engine/src/cleric-progression';
const message=(error:unknown)=>error instanceof Error?error.message:'No se pudo calcular el personaje';
function calculate(input:GuidedClericInput,epicNightDark?:boolean){try{return {sheet:calculateCleric(input,{epicNightDark}),error:null};}catch(e){return {sheet:null,error:message(e)};}}
export default function ClericPage(){
 const router=useRouter(),routeMode=useCharacterRouteMode(),pendingSaveNavigation=useRef(false);
 const [input,setInput]=useState<GuidedClericInput>(defaultClericInput),[state,setState]=useState<ClericState>(()=>initialClericState({...defaultClericInput(),name:'Borrador'}));
 const [confirmed,setConfirmed]=useState(false),[draft,setDraft]=useState<GuidedClericInput|null>(null),[tab,setTab]=useState<SheetTab>('principal'),[mode,setMode]=useState<D20Mode>('normal');
 const [notice,setNotice]=useState(''),[error,setError]=useState(''),[sessionRevision,setSessionRevision]=useState(0),[attackRevision,setAttackRevision]=useState(0);
 const [levelUp,setLevelUp]=useState(false),[levelDown,setLevelDown]=useState(false);
 const downPreview=useMemo(()=>{if(!levelDown)return {value:null,error:null};try{return {value:previewClericLevelDown(input,state),error:null};}catch(e){return {value:null,error:message(e)};}},[input,state,levelDown]);
 const sheet=useMemo(()=>calculate(input,state.epicNightDark).sheet,[input,state.epicNightDark]),editorInput=draft??input,editorVisible=draft!==null||(!confirmed&&routeMode==='creation');
 const preview=useMemo(()=>calculate(editorInput),[editorInput]);
 const snapshot=useMemo(()=>{if(!confirmed)return null;try{return makeClericSnapshot(input,state);}catch{return null;}},[confirmed,input,state]);
 function startEditing(){setDraft(input);}
 function saveEditor(){if(!preview.sheet)return;const next=editorInput;try{setState(confirmed&&sheet?reconcileClericEditedState(input,next,state):initialClericState(next));setInput(next);setConfirmed(true);setDraft(null);setTab('principal');setError('');setNotice('');setAttackRevision(n=>n+1);}catch(e){setError(message(e));}}
 function cancelEditor(){if(confirmed)setDraft(null);else router.push('/create');}
 function update(change:Partial<GuidedClericInput>,resetAttacks=true){const next={...input,...change};try{setState(reconcileClericEditedState(input,next,state));setInput(next);setError('');if(resetAttacks)setAttackRevision(n=>n+1);}catch(e){setError(message(e));}}
 function transact(action:InventoryAction):string|null{try{const history=input.inventoryActions??[],registered=action.type==='magic_grant'?{...action,instanceId:nextMagicInstanceId(history)}:action,next={...input,inventoryActions:[...history,registered]};setState(reconcileClericEditedState(input,next,state));setInput(next);setError('');setAttackRevision(n=>n+1);return null;}catch(e){const detail=message(e);setError(detail);return detail;}}
 function adjustHealth(delta:number,temporary:boolean){try{setState(adjustClericHealth(input,state,delta,temporary));setError('');}catch(e){setError(message(e));}}
 function shortRest(){try{setState(shortRestCleric(input,state));setNotice('Descanso corto completado.');setError('');}catch(e){setError(message(e));}}
 function longRest(preparedIds:readonly string[]){try{const next=longRestCleric(input,state,preparedIds);setInput(next.input);setState(next.state);setError('');setNotice('Descanso largo completado.');setSessionRevision(n=>n+1);setAttackRevision(n=>n+1);return true;}catch(e){setError(message(e));return false;}}
 function toggleDeathMark(kind:'successes'|'failures',index:number){setState(previous=>{const marks=previous.manualDeathMarks??{successes:[false,false,false] as const,failures:[false,false,false] as const};return {...previous,manualDeathMarks:{...marks,[kind]:marks[kind].map((v,i)=>i===index?!v:v) as [boolean,boolean,boolean]}};});}
 function resource(delta:-1|1,key:'spellSlotsRemaining'|'spellSlotsLevel2Remaining'|'spellSlotsLevel3Remaining'|'spellSlotsLevel4Remaining'|'spellSlotsLevel5Remaining'|'spellSlotsLevel6Remaining'|'spellSlotsLevel7Remaining'|'spellSlotsLevel8Remaining'|'spellSlotsLevel9Remaining'|'divineInterventionRemaining'|'channelDivinityRemaining'='spellSlotsRemaining'){try{setState(adjustClericResource(input,state,delta,key));setError('');}catch(e){setError(message(e));}}
 function applyBlessedHealing(amount:number){try{setState(adjustClericHealth(input,state,amount));setError('');return true;}catch(e){setError(message(e));return false;}}
 function prepare(id:string,checked:boolean){if(checked===input.preparedIds.includes(id))return;update({preparedIds:checked?[...input.preparedIds,id]:input.preparedIds.filter(s=>s!==id)},false);}
 function channel(effect:ClericChannelEffect,sear=false){try{const result=activateClericChannel(input,state,effect,sear);setState(result.state);setError('');return result;}catch(e){setError(message(e));return null;}}
 function registerWish(){try{const result=registerClericWish(input,state);setState(result.state);setError('');return result;}catch(e){setError(message(e));return null;}}
 function correctWish(remaining:number){try{setState(correctClericWishCooldown(input,state,remaining));setError('');}catch(e){setError(message(e));}}
 function applyLevel(next:GuidedClericInput,nextState:ClericState){setInput(next);setState(nextState);setLevelUp(false);setLevelDown(false);setError('');setNotice('Nivel actualizado.');setTab('principal');setSessionRevision(n=>n+1);setAttackRevision(n=>n+1);}
 const hidden=(id:SheetTab)=>tab!==id;
 return <main className="app-shell wizard-page"><header className="topbar"><div className="brand"><span className="brand-mark">D20</span><div><strong>CrónicasDnD</strong><span>Clérigo · D&D 2024</span></div></div><Link href="/" className="wizard-class-link" onNavigate={(event:{preventDefault:()=>void})=>{if(pendingSaveNavigation.current&&!window.confirm('Tienes cambios sin guardar. ¿Descartarlos y volver al menú?'))event.preventDefault();}}>Menú de personajes</Link></header>
 <div className="content"><p className="sheet-release-note">CLASE · CLÉRIGO NIVEL {input.level} · SRD 5.2.1</p>
 {confirmed&&<><CharacterHeader name={input.name} level={input.level} species={SPECIES_NAMES[input.species]} background={BACKGROUNDS[input.background].name} className="Clérigo" subclass={input.subclass?CLERIC_SUBCLASS.name:undefined} valid={!!sheet} portraitDataUrl={input.profile?.portraitDataUrl} onEdit={startEditing} onLevelUp={input.level<CLERIC_IMPLEMENTED_MAX_LEVEL?()=>setLevelUp(true):undefined} onLevelDown={input.level>1?()=>setLevelDown(true):undefined}/><p className="wizard-progression-hint">Niveles 1–20 implementados · Dominio de la Vida en nivel 3.</p></>}
 <div className="character-sheet-content" hidden={!confirmed&&routeMode==='creation'}><SaveLoadPanel characterClass="cleric" snapshot={snapshot} validate={validateClericSnapshot} onPendingChange={pending=>{pendingSaveNavigation.current=pending;}} onLoad={saved=>{setInput(saved.input);setState(saved.clericState);setConfirmed(true);setDraft(null);setTab('principal');setError('');setNotice('');setSessionRevision(n=>n+1);}}/></div>
 {confirmed&&sheet&&<SpellAttackEffectsProvider key={sessionRevision} ability={sheet.spells.find(g=>g.id==='shillelagh')?.spellcastingAbility??'wisdom'}><CharacterTabs activeTab={tab} onChange={setTab}/><div className="character-sheet-content">
 <section id="sheet-panel-principal" role="tabpanel" aria-labelledby="sheet-tab-principal" className="sheet-tab-panel" hidden={hidden('principal')}>
 <SharedPrincipalSheet exhaustion={{level:state.exhaustion??0,onChange:level=>setState(previous=>({...previous,exhaustion:level}))}} rollEpoch={attackRevision} onInitiativeRolled={()=>setState(previous=>resetClericEpicFate(input,previous))} abilityScores={sheet.abilityScores} abilityModifiers={sheet.abilityModifiers} proficiencyBonus={sheet.proficiencyBonus} skillBonuses={sheet.skillBonuses} savingThrowBonuses={sheet.savingThrowBonuses} trainedSkills={sheet.trainedSkills} trainedSaves={sheet.trainedSaves} skillModes={sheet.skillModes} saveModes={sheet.saveModes} abilityCheckModes={sheet.abilityCheckModes} initiative={sheet.initiative} initiativeMode={sheet.initiativeMode} armorClass={sheet.armorClass} armorDescription={sheet.armorDescription} hitDiceDescription={`${sheet.hitDice.total}d8 · Clérigo`} mode={mode} onModeChange={setMode}
 hpContent={<SharedHealthControls current={state.hitPointsCurrent} temporary={state.temporaryHitPoints} maximum={sheet.maximumHitPoints} onAdjust={adjustHealth} onError={setError}/>}
 attacksContent={<ClericWeaponAttacks key={attackRevision} sheet={sheet} mode={mode}/>}
 spellSlotsContent={<section className="overview-panel panel"><h3>Espacios de conjuro</h3>{([{level:1,max:sheet.slotMaximum,key:'spellSlotsRemaining'},{level:2,max:sheet.slotLevel2Maximum,key:'spellSlotsLevel2Remaining'},{level:3,max:sheet.slotLevel3Maximum,key:'spellSlotsLevel3Remaining'},{level:4,max:sheet.slotLevel4Maximum,key:'spellSlotsLevel4Remaining'},{level:5,max:sheet.slotLevel5Maximum,key:'spellSlotsLevel5Remaining'},{level:6,max:sheet.slotLevel6Maximum,key:'spellSlotsLevel6Remaining'},{level:7,max:sheet.slotLevel7Maximum,key:'spellSlotsLevel7Remaining'},{level:8,max:sheet.slotLevel8Maximum,key:'spellSlotsLevel8Remaining'},{level:9,max:sheet.slotLevel9Maximum,key:'spellSlotsLevel9Remaining'}] as const).filter(slot=>slot.max>0).map(slot=><SpellSlotDiamonds key={slot.level} level={slot.level} spent={Array.from({length:slot.max},(_,i)=>i>=(state[slot.key]??0))} onToggle={i=>resource(i<(state[slot.key]??0)?-1:1,slot.key)}/>)}</section>}
 resourcesContent={<section className="overview-panel panel"><h3>Recursos y descansos</h3><ClericResources key={sessionRevision+':'+input.preparedIds.join(',')} input={input} state={state} onShortRest={shortRest} onLongRest={longRest} onChannel={channel} onCorrect={delta=>resource(delta,'channelDivinityRemaining')} onInterventionCorrect={delta=>resource(delta,'divineInterventionRemaining')} onWish={registerWish} onWishCorrect={correctWish}/>{input.epicBoon&&<ClericEpicBoonPanel key={sessionRevision+':'+input.epicBoon.id} input={input} sheet={sheet} state={state} onChange={setState}/>}</section>}
 footerContent={<><SharedDefensesPanel damageResistances={sheet.damageResistances} damageImmunities={sheet.damageImmunities} conditionImmunities={sheet.conditionImmunities}/><section className="overview-panel panel"><h3>Percepción pasiva</h3><strong className="overview-spotlight">{10+sheet.skillBonuses.perception}</strong><p className="overview-panel-note">10 + bonificador de Percepción</p></section><section className="overview-panel panel"><h3>Movimiento e idiomas</h3><strong className="overview-spotlight">{sheet.speedFeet} <small>pies</small></strong><p className="overview-panel-note">{sheet.languages.join(' · ')}</p>{sheet.truesightFeet>0&&<p className="overview-panel-note">Visión verdadera: {sheet.truesightFeet} pies.</p>}</section><SharedDeathSavePanel marks={state.manualDeathMarks} onToggle={toggleDeathMark}/><SharedInspirationPanel checked={state.heroicInspiration} onChange={heroicInspiration=>setState(previous=>({...previous,heroicInspiration}))}/></>}
 warningContent={<>{error&&<p role="alert" className="overview-action-message is-error">{error}</p>}{notice&&<p role="status" className="overview-action-message">{notice}</p>}{sheet.advisories.map(advice=><p className="overview-warning" key={advice.id} role="note"><strong>{advice.summary}</strong> · {advice.explanation}</p>)}</>}/></section>
 <section id="sheet-panel-rasgos" role="tabpanel" aria-labelledby="sheet-tab-rasgos" className="sheet-tab-panel" hidden={hidden('rasgos')}><TraitsPanel collection={clericTraits(input,sheet)} error={null} onEdit={startEditing}/></section>
 <section id="sheet-panel-equipo" role="tabpanel" aria-labelledby="sheet-tab-equipo" className="sheet-tab-panel" hidden={hidden('equipo')}><EquipmentPanel attunementMaximum={sheet.attunementMaximum} inventory={sheet.inventory} error={null} outOfSync={false} actionCount={input.inventoryActions?.length??0} onInventoryAction={transact} onUndo={()=>update({inventoryActions:(input.inventoryActions??[]).slice(0,-1)})} onReset={()=>update({inventoryActions:[]})} onEdit={startEditing} onOpenAttacks={()=>setTab('principal')}/><p className="overview-panel-note">Entrenamiento con armaduras ligeras, medias y escudos. {sheet.protector?"Protector: también armaduras pesadas y armas marciales.":"Taumaturgo: sin entrenamiento con armaduras pesadas."}</p></section>
 <section id="sheet-panel-hechizos" role="tabpanel" aria-labelledby="sheet-tab-hechizos" className="sheet-tab-panel" hidden={hidden('hechizos')}><SharedSpellsLayout spellClass="Clérigo" description="Magia divina de Sabiduría. Símbolo sagrado como foco.">{sheet.spellcastingBlocked&&<p role="note" className="overview-warning">No puedes lanzar conjuros con armadura pesada sin entrenamiento. Los conjuros y efectos recibidos de terceros se resuelven en mesa.</p>}<ClericSpellLibrary key={attackRevision} input={input} sheet={sheet} mode={mode} onPrepared={prepare} onBlessedHealing={applyBlessedHealing}/></SharedSpellsLayout></section>
 <section id="sheet-panel-personaje" role="tabpanel" aria-labelledby="sheet-tab-personaje" className="sheet-tab-panel" hidden={hidden('personaje')}><CharacterProfilePanel profile={input.profile??EMPTY_CHARACTER_PROFILE} name={input.name} species={SPECIES_NAMES[input.species]} background={BACKGROUNDS[input.background].name} characterClass="Clérigo" level={input.level} onChange={profile=>update({profile})} onEditIdentity={startEditing}/></section>
 <section id="sheet-panel-companions" role="tabpanel" aria-labelledby="sheet-tab-companions" className="sheet-tab-panel" hidden={hidden('companions')}><SharedCompanionsPanel companions={input.companions??[]} onChange={companions=>update({companions})}/></section>
 <section id="sheet-panel-combate" role="tabpanel" aria-labelledby="sheet-tab-combate" className="sheet-tab-panel" hidden={hidden('combate')}><SheetPlaceholder eyebrow="COMBATE · DESARROLLO FUTURO" title="Coming Soon" description="Las tiradas y los recursos están en Principal. La resolución táctica llegará en una fase posterior." actionLabel="Volver a Principal" onAction={()=>setTab('principal')}/></section>
 </div></SpellAttackEffectsProvider>}
 {confirmed&&<footer className="footer">Clérigo {input.level} · D&D 2024 · Guardado manual de las elecciones y el inventario.</footer>}</div>
 {levelUp&&sheet&&<ClericLevelUpWizard input={input} state={state} onClose={()=>setLevelUp(false)} onConfirm={applyLevel}/>}
 {levelDown&&<LevelDownDialog preview={downPreview.value} error={downPreview.error??undefined} onClose={()=>setLevelDown(false)} onConfirm={()=>{if(downPreview.value)applyLevel(downPreview.value.snapshot.input,downPreview.value.snapshot.clericState);}}/>}
 {editorVisible&&<CharacterCreationDialog characterClass="Clérigo" isNew={!confirmed} valid={!!preview.sheet} error={preview.error} onSave={saveEditor} onCancel={cancelEditor}><ClericOriginEditor input={editorInput} onChange={setDraft}/>{preview.sheet&&preview.sheet.advisories.map(a=><p key={a.id} className="muted-note"><strong>{a.summary}</strong> · {a.explanation}</p>)}</CharacterCreationDialog>}
 </main>;
}
