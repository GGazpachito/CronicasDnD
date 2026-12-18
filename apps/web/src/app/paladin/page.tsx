'use client';
import {useMemo,useRef,useState} from 'react';
import Link from 'next/link';
import {useRouter} from 'next/navigation';
import {BACKGROUNDS,SPECIES_NAMES} from '../../../../../packages/rules-engine/src/guided';
import {EMPTY_CHARACTER_PROFILE} from '../../../../../packages/rules-engine/src/character-profile';
import {nextMagicInstanceId,type InventoryAction} from '../../../../../packages/rules-engine/src/inventory';
import type {D20Mode} from '../../../../../packages/rules-engine/src/d20';
import {calculatePaladin,defaultPaladinInput,initialPaladinState,makePaladinSnapshot,validatePaladinSnapshot,adjustPaladinHealth,shortRestPaladin,longRestPaladin,paladinTraits,reconcilePaladinEditedState,adjustPaladinSlot,type GuidedPaladinInput,type PaladinState} from '../../../../../packages/rules-engine/src/paladin';
import PaladinAttackPanel from '../../components/PaladinAttackPanel';
import PaladinLevelUpWizard from '../../components/PaladinLevelUpWizard';
import PaladinLevelThreeWizard from '../../components/PaladinLevelThreeWizard';
import PaladinLevelFiveWizard from '../../components/PaladinLevelFiveWizard';
import PaladinLevelSixWizard from '../../components/PaladinLevelSixWizard';
import PaladinLevelSevenEightWizard from '../../components/PaladinLevelSevenEightWizard';
import {lowerPaladinToLevelEight,lowerPaladinToLevelNine,previewPaladinLevelNineTenDown} from '../../../../../packages/rules-engine/src/paladin-level-nine-ten';
import PaladinLevelFifteenSixteenWizard from '../../components/PaladinLevelFifteenSixteenWizard';
import PaladinLevelSeventeenEighteenWizard from '../../components/PaladinLevelSeventeenEighteenWizard';
import PaladinLevelNineteenTwentyWizard from '../../components/PaladinLevelNineteenTwentyWizard';
import {lowerPaladinToLevelEighteen,lowerPaladinToLevelNineteen,previewPaladinLevelNineteenTwentyDown} from '../../../../../packages/rules-engine/src/paladin-level-nineteen-twenty';
import {paladinHaloSaveMode,type HaloSaveSource} from '../../../../../packages/rules-engine/src/paladin-holy-nimbus';
import {resetPaladinEpicFate} from '../../../../../packages/rules-engine/src/paladin-epic-resources';
import PaladinHolyNimbusPanel from '../../components/PaladinHolyNimbusPanel';
import PaladinEpicBoonPanel from '../../components/PaladinEpicBoonPanel';
import {lowerPaladinToLevelSixteen,lowerPaladinToLevelSeventeen,previewPaladinLevelSeventeenEighteenDown} from '../../../../../packages/rules-engine/src/paladin-level-seventeen-eighteen';
import {lowerPaladinToLevelFourteen,lowerPaladinToLevelFifteen,previewPaladinLevelFifteenSixteenDown,endPaladinSmiteProtection} from '../../../../../packages/rules-engine/src/paladin-level-fifteen-sixteen';
import PaladinLevelThirteenFourteenWizard from '../../components/PaladinLevelThirteenFourteenWizard';
import {lowerPaladinToLevelTwelve,lowerPaladinToLevelThirteen,previewPaladinLevelThirteenFourteenDown} from '../../../../../packages/rules-engine/src/paladin-level-thirteen-fourteen';
import PaladinLevelElevenTwelveWizard from '../../components/PaladinLevelElevenTwelveWizard';
import {lowerPaladinToLevelTen,lowerPaladinToLevelEleven,previewPaladinLevelElevenTwelveDown} from '../../../../../packages/rules-engine/src/paladin-level-eleven-twelve';
import PaladinLevelNineTenWizard from '../../components/PaladinLevelNineTenWizard';
import {lowerPaladinToLevelSix,lowerPaladinToLevelSeven,previewPaladinLevelSevenEightDown} from '../../../../../packages/rules-engine/src/paladin-level-seven-eight';
import PaladinAuraPanel from '../../components/PaladinAuraPanel';
import {lowerPaladinToLevelFive,previewPaladinLevelSixDown,setPaladinAuraIncapacitated} from '../../../../../packages/rules-engine/src/paladin-level-six';
import PaladinSteedPanel from '../../components/PaladinSteedPanel';
import {lowerPaladinToLevelFour,previewPaladinLevelFiveDown} from '../../../../../packages/rules-engine/src/paladin-level-five';
import PaladinLevelFourWizard from '../../components/PaladinLevelFourWizard';
import {lowerPaladinToLevelThree,previewPaladinLevelFourDown} from '../../../../../packages/rules-engine/src/paladin-level-four';
import {lowerPaladinToLevelTwo,previewPaladinLevelThreeDown,isSacredWeaponCarried,activatePaladinSacredWeapon} from '../../../../../packages/rules-engine/src/paladin-level-three';
import {PALADIN_SUBCLASS,PALADIN_IMPLEMENTED_MAX_LEVEL,paladinAlwaysPreparedIds} from '../../../../../packages/rules-engine/src/paladin-progression';
import LevelDownDialog from '../../components/LevelDownDialog';
import {lowerPaladinToLevelOne,previewPaladinLevelDown} from '../../../../../packages/rules-engine/src/paladin-level-two';
import PaladinOriginEditor from '../../components/PaladinOriginEditor';
import PaladinResources from '../../components/PaladinResources';
import PaladinChannelResources from '../../components/PaladinChannelResources';
import PaladinSpellLibrary from '../../components/PaladinSpellLibrary';
import SpellSlotDiamonds from '../../components/SpellSlotDiamonds';
import {paladinAvailableSpellIds} from '../../../../../packages/rules-engine/src/paladin-second-level-spells';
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
import SharedRestButtons from '../../components/SharedRestButtons';
import TraitsPanel from '../../components/TraitsPanel';
import EquipmentPanel from '../../components/EquipmentPanel';
import SheetPlaceholder from '../../components/SheetPlaceholder';
import {SpellAttackEffectsProvider} from '../../components/SpellAttackEffects';
import useCharacterRouteMode from '../../components/useCharacterRouteMode';
const message=(error:unknown)=>error instanceof Error?error.message:'No se pudo calcular el personaje';
function calculate(input:GuidedPaladinInput,state?:PaladinState){try{return {sheet:calculatePaladin(input,state),error:null};}catch(e){return {sheet:null,error:message(e)};}}
export default function PaladinPage(){
 const router=useRouter(),routeMode=useCharacterRouteMode();const pendingSaveNavigation=useRef(false);
 const [input,setInput]=useState<GuidedPaladinInput>(defaultPaladinInput);
 const [state,setState]=useState<PaladinState>(()=>initialPaladinState({...defaultPaladinInput(),name:'Borrador'}));
 const [sacredWeapon,setSacredWeapon]=useState<string|null>(null);
 const [sacredRadiant,setSacredRadiant]=useState(false);
 const [haloSaveSource,setHaloSaveSource]=useState<HaloSaveSource>('other');
 const [levelDialog,setLevelDialog]=useState<'up'|'down'|null>(null);
 const [confirmed,setConfirmed]=useState(false),[draft,setDraft]=useState<GuidedPaladinInput|null>(null);
 const [tab,setTab]=useState<SheetTab>('principal'),[mode,setMode]=useState<D20Mode>('normal');
 const [notice,setNotice]=useState(''),[error,setError]=useState(''),[sessionRevision,setSessionRevision]=useState(0);
 const result=useMemo(()=>calculate(input,state),[input,state]),sheet=result.sheet;
 const editorInput=draft??input,editorVisible=draft!==null||(!confirmed&&routeMode==='creation');
 const preview=useMemo(()=>calculate(editorInput,confirmed?state:undefined),[editorInput,confirmed,state]);
 const snapshot=useMemo(()=>{if(!confirmed)return null;try{return makePaladinSnapshot(input,state);}catch{return null;}},[confirmed,input,state]);
 function endSacredWeapon(){setSacredWeapon(null);setSacredRadiant(false);setHaloSaveSource('other');}
 function startEditing(){setDraft(input);}
 function changeLevel(next:GuidedPaladinInput,nextState:PaladinState){endSacredWeapon();setInput(next);setState(nextState);setLevelDialog(null);setTab('principal');setError('');setNotice(`Nivel ${next.level} confirmado.`);setSessionRevision(n=>n+1);}
 function saveEditor(){if(!preview.sheet)return;const next=editorInput;
  try{
   setState(confirmed&&sheet?reconcilePaladinEditedState(input,next,state):initialPaladinState(next));
   if(sacredWeapon&&!isSacredWeaponCarried(preview.sheet,sacredWeapon))endSacredWeapon();
   setInput(next);setConfirmed(true);setDraft(null);setTab('principal');setError('');setNotice('');
  }catch(e){setError(message(e));}
 }
 function cancelEditor(){if(confirmed)setDraft(null);else router.push('/create');}
 function update(change:Partial<GuidedPaladinInput>){const next={...input,...change};try{const nextSheet=calculatePaladin(next);if(sacredWeapon&&!isSacredWeaponCarried(nextSheet,sacredWeapon))endSacredWeapon();setInput(next);setError('');}catch(e){setError(message(e));}}
 function transact(action:InventoryAction):string|null{try{const history=input.inventoryActions??[];const registered=action.type==='magic_grant'?{...action,instanceId:nextMagicInstanceId(history)}:action;const next={...input,inventoryActions:[...history,registered]};const nextSheet=calculatePaladin(next);if(sacredWeapon&&!isSacredWeaponCarried(nextSheet,sacredWeapon))endSacredWeapon();setInput(next);setError('');return null;}catch(e){const detail=message(e);setError(detail);return detail;}}
 function adjustHealth(delta:number,temporary:boolean){try{setState(adjustPaladinHealth(input,state,delta,temporary));setError('');}catch(e){setError(message(e));}}
 function shortRest(){try{setState(shortRestPaladin(input,state));endSacredWeapon();setError('');setNotice('Descanso corto completado.');}catch(e){setError(message(e));}}
 function longRest(){try{setState(longRestPaladin(input,state));endSacredWeapon();setError('');setNotice('Descanso largo completado.');}catch(e){setError(message(e));}}
 function toggleSlot(index:number,level:1|2|3|4|5=1){if(!sheet)return;try{const remaining=level===1?state.spellSlotsRemaining:level===2?(state.spellSlotsLevelTwoRemaining??0):level===3?(state.spellSlotsLevelThreeRemaining??0):level===4?(state.spellSlotsLevelFourRemaining??0):(state.spellSlotsLevelFiveRemaining??0);setState(adjustPaladinSlot(input,state,index<remaining?-1:1,level));setError('');}catch(e){setError(message(e));}}
 function setPrepared(id:string,checked:boolean){if(!paladinAvailableSpellIds(input.level).includes(id)||paladinAlwaysPreparedIds(input.level).includes(id))return;update({preparedIds:checked?[...new Set([...input.preparedIds,id])]:input.preparedIds.filter(x=>x!==id)});}
 function toggleDeathMark(kind:'successes'|'failures',index:number){setState(previous=>{const marks=previous.manualDeathMarks??{successes:[false,false,false] as const,failures:[false,false,false] as const};return {...previous,manualDeathMarks:{...marks,[kind]:marks[kind].map((v,i)=>i===index?!v:v) as [boolean,boolean,boolean]}};});}
 const hidden=(id:SheetTab)=>tab!==id;
 return <main className="app-shell wizard-page"><header className="topbar"><div className="brand"><span className="brand-mark">D20</span><div><strong>CrónicasDnD</strong><span>Paladín · D&D 2024</span></div></div><Link href="/" className="wizard-class-link" onNavigate={(event:{preventDefault:()=>void})=>{if(pendingSaveNavigation.current&&!window.confirm('Tienes cambios sin guardar. ¿Descartarlos y volver al menú?'))event.preventDefault();}}>Menú de personajes</Link></header>
 <div className="content"><p className="sheet-release-note">CLASE · PALADÍN NIVEL {input.level} · SRD 5.2.1</p>
 {confirmed&&<><CharacterHeader name={input.name} level={input.level} species={SPECIES_NAMES[input.species]} background={BACKGROUNDS[input.background].name} className="Paladín" subclass={input.subclass===PALADIN_SUBCLASS.id?PALADIN_SUBCLASS.name:undefined} valid={!!sheet} portraitDataUrl={input.profile?.portraitDataUrl} onEdit={startEditing} onLevelUp={sheet&&input.level<PALADIN_IMPLEMENTED_MAX_LEVEL?()=>setLevelDialog('up'):undefined} onLevelDown={sheet&&input.level>1?()=>setLevelDialog('down'):undefined}/><p className="wizard-progression-hint">{input.level===1?'Siguiente: Estilo de combate y Castigo del Paladín (nivel 2).':input.level===2?'Siguiente: Canalizar divinidad y Juramento de Devoción (nivel 3).':input.level===3?'Siguiente: Mejora de característica o dote (nivel 4).':input.level===4?'Siguiente: Ataque adicional y Corcel fiel (nivel 5).':input.level===5?'Siguiente: Aura de protección (nivel 6).':input.level===6?'Siguiente: Aura de devoción (nivel 7).':input.level===7?'Siguiente: Mejora de característica o dote (nivel 8).':input.level===8?'Siguiente: Abjurar enemigos (nivel 9).':input.level===9?'Siguiente: Aura de valor (nivel 10).':input.level===10?'Siguiente: Golpes radiantes (nivel 11).':input.level===11?'Siguiente: Mejora de característica o dote (nivel 12).':input.level===12?'Siguiente: conjuros de nivel 4 (nivel 13).':input.level===13?'Siguiente: Toque restaurador (nivel 14).':input.level===14?'Siguiente: Castigo de protección (nivel 15).':input.level===15?'Siguiente: Mejora de característica o dote (nivel 16).':input.level===16?'Siguiente: conjuros de nivel 5 (nivel 17).':input.level===17?'Siguiente: Expansión del aura (nivel 18).':input.level===18?'Siguiente: Beneficio épico o dote (nivel 19).':input.level===19?'Siguiente: Halo sagrado (nivel 20).':'Progresión completa: Paladín y Juramento de Devoción.'}</p></>}
 <div className="character-sheet-content" hidden={!confirmed&&routeMode==='creation'}><SaveLoadPanel characterClass="paladin" snapshot={snapshot} validate={validatePaladinSnapshot} onPendingChange={pending=>{pendingSaveNavigation.current=pending;}} onLoad={saved=>{endSacredWeapon();setInput(saved.input);setState(saved.paladinState);setConfirmed(true);setDraft(null);setLevelDialog(null);setTab('principal');setError('');setNotice('');setSessionRevision(n=>n+1);}}/></div>
 {confirmed&&sheet&&<SpellAttackEffectsProvider key={sessionRevision} ability={sheet.spells.find(g=>g.id==='shillelagh')?.spellcastingAbility??'charisma'}><CharacterTabs activeTab={tab} onChange={setTab}/><div className="character-sheet-content">
 <section id="sheet-panel-principal" role="tabpanel" aria-labelledby="sheet-tab-principal" className="sheet-tab-panel" hidden={hidden('principal')}>
 <SharedPrincipalSheet exhaustion={{level:state.exhaustion??0,onChange:level=>setState(previous=>({...previous,exhaustion:level}))}} abilityScores={sheet.abilityScores} abilityModifiers={sheet.abilityModifiers} proficiencyBonus={sheet.proficiencyBonus} skillBonuses={sheet.skillBonuses} savingThrowBonuses={sheet.savingThrowBonuses} trainedSkills={sheet.trainedSkills} trainedSaves={sheet.trainedSaves} skillModes={sheet.skillModes} saveModes={paladinHaloSaveMode(sheet,haloSaveSource)==='advantage'?{strength:'advantage',dexterity:'advantage',constitution:'advantage',intelligence:'advantage',wisdom:'advantage',charisma:'advantage'}:sheet.saveModes} onInitiativeRolled={()=>{if(input.epicBoon?.id==='fate')setState(previous=>resetPaladinEpicFate(input,previous));}} initiative={sheet.initiative} initiativeMode={sheet.initiativeMode} armorClass={sheet.armorClass} armorDescription={sheet.armorDescription} hitDiceDescription={`${sheet.hitDice.total}d10 · Paladín`} mode={mode} onModeChange={setMode}
 hpContent={<SharedHealthControls current={state.hitPointsCurrent} temporary={state.temporaryHitPoints} maximum={sheet.maximumHitPoints} onAdjust={adjustHealth} onError={setError}/>}
 attacksContent={<PaladinAttackPanel input={input} sheet={sheet} state={state} mode={mode} onChange={setState} sacredWeapon={sacredWeapon} sacredRadiant={sacredRadiant}/>}
 resourcesContent={<section className="overview-panel panel"><h3>Recursos de Paladín</h3><PaladinResources input={input} state={state} onChange={setState}/>{input.level>=3&&<PaladinChannelResources input={input} state={state} onChange={setState} sacredWeapon={sacredWeapon} sacredRadiant={sacredRadiant} onSacredRadiantChange={setSacredRadiant} onSacredWeaponActivate={id=>{const next=activatePaladinSacredWeapon(input,state,id);setState(next.state);setSacredWeapon(next.selectionId);setSacredRadiant(false);}} onSacredWeaponEnd={endSacredWeapon}/>}{input.level===20&&<PaladinHolyNimbusPanel input={input} sheet={sheet} state={state} onChange={next=>{setState(next);setHaloSaveSource('other');}} saveSource={haloSaveSource} onSaveSource={setHaloSaveSource}/>}<PaladinEpicBoonPanel key={sessionRevision} input={input} sheet={sheet} state={state} onChange={setState}/><SharedRestButtons onShortRest={shortRest} onLongRest={longRest}/></section>}
 spellSlotsContent={<section className="overview-panel panel"><h3>Espacios de conjuro</h3><SpellSlotDiamonds level={1} spent={Array.from({length:sheet.slotMaximum},(_,i)=>i>=state.spellSlotsRemaining)} onToggle={toggleSlot}/>{sheet.slotLevelTwoMaximum>0&&<SpellSlotDiamonds level={2} spent={Array.from({length:sheet.slotLevelTwoMaximum},(_,i)=>i>=(state.spellSlotsLevelTwoRemaining??0))} onToggle={i=>toggleSlot(i,2)}/>}{sheet.slotLevelThreeMaximum>0&&<SpellSlotDiamonds level={3} spent={Array.from({length:sheet.slotLevelThreeMaximum},(_,i)=>i>=(state.spellSlotsLevelThreeRemaining??0))} onToggle={i=>toggleSlot(i,3)}/>}{sheet.slotLevelFourMaximum>0&&<SpellSlotDiamonds level={4} spent={Array.from({length:sheet.slotLevelFourMaximum},(_,i)=>i>=(state.spellSlotsLevelFourRemaining??0))} onToggle={i=>toggleSlot(i,4)}/>}{sheet.slotLevelFiveMaximum>0&&<SpellSlotDiamonds level={5} spent={Array.from({length:sheet.slotLevelFiveMaximum},(_,i)=>i>=(state.spellSlotsLevelFiveRemaining??0))} onToggle={i=>toggleSlot(i,5)}/>}</section>}
 footerContent={<>{input.level>=6&&<PaladinAuraPanel sheet={sheet} state={state} onEndSmiteProtection={()=>{try{setState(endPaladinSmiteProtection(input,state));setError('');}catch(e){setError(message(e));}}} onIncapacitated={value=>{try{setState(setPaladinAuraIncapacitated(input,state,value));setHaloSaveSource('other');setError('');}catch(e){setError(message(e));}}}/>}<SharedDefensesPanel damageResistances={sheet.damageResistances} damageImmunities={sheet.damageImmunities} conditionImmunities={sheet.conditionImmunities}/><section className="overview-panel panel"><h3>Percepción pasiva</h3><strong className="overview-spotlight">{10+sheet.skillBonuses.perception}</strong>{sheet.truesightFeet>0&&<p><strong>Visión verdadera:</strong> {sheet.truesightFeet} pies.</p>}<p className="overview-panel-note">10 + bonificador de Percepción</p></section><section className="overview-panel panel"><h3>Movimiento y origen</h3><strong className="overview-spotlight">{sheet.speedFeet} <small>pies</small></strong><p className="overview-panel-note">Tamaño {sheet.size==='small'?'pequeño':'mediano'} · {SPECIES_NAMES[input.species]} · {BACKGROUNDS[input.background].name}</p></section><SharedDeathSavePanel marks={state.manualDeathMarks} onToggle={toggleDeathMark}/><SharedInspirationPanel checked={state.heroicInspiration} onChange={heroicInspiration=>setState(previous=>({...previous,heroicInspiration}))}/></>}
 warningContent={<>{error&&<p role="alert" className="overview-action-message is-error">{error}</p>}{notice&&<p role="status" className="overview-action-message">{notice}</p>}{sheet.advisories.map(advice=><p className="overview-warning" key={advice.id} role="note"><strong>{advice.summary}</strong> · {advice.explanation}</p>)}</>}/></section>
 <section id="sheet-panel-rasgos" role="tabpanel" aria-labelledby="sheet-tab-rasgos" className="sheet-tab-panel" hidden={hidden('rasgos')}><TraitsPanel collection={paladinTraits(input,sheet)} error={null} onEdit={startEditing}/></section>
 <section id="sheet-panel-equipo" role="tabpanel" aria-labelledby="sheet-tab-equipo" className="sheet-tab-panel" hidden={hidden('equipo')}><EquipmentPanel inventory={sheet.inventory} error={null} outOfSync={false} actionCount={input.inventoryActions?.length??0} onInventoryAction={transact} onUndo={()=>update({inventoryActions:(input.inventoryActions??[]).slice(0,-1)})} onReset={()=>update({inventoryActions:[]})} onEdit={startEditing} onOpenAttacks={()=>setTab('principal')}/><p className="overview-panel-note">Entrenamiento con armaduras ligeras, medias y pesadas y escudos.</p></section>
 <section id="sheet-panel-hechizos" role="tabpanel" aria-labelledby="sheet-tab-hechizos" className="sheet-tab-panel" hidden={hidden('hechizos')}><SharedSpellsLayout spellClass="Paladín" description="Carisma · magia de Paladín y de origen."><PaladinSpellLibrary input={input} sheet={sheet} mode={mode} onPrepared={setPrepared}/></SharedSpellsLayout></section>
 <section id="sheet-panel-personaje" role="tabpanel" aria-labelledby="sheet-tab-personaje" className="sheet-tab-panel" hidden={hidden('personaje')}><CharacterProfilePanel profile={input.profile??EMPTY_CHARACTER_PROFILE} name={input.name} species={SPECIES_NAMES[input.species]} background={BACKGROUNDS[input.background].name} characterClass="Paladín" level={input.level} onChange={profile=>update({profile})} onEditIdentity={startEditing}/></section>
 <section id="sheet-panel-companions" role="tabpanel" aria-labelledby="sheet-tab-companions" className="sheet-tab-panel" hidden={hidden('companions')}><SharedCompanionsPanel companions={input.companions??[]} onChange={companions=>update({companions})}>{input.level>=5&&<PaladinSteedPanel input={input} state={state} sheet={sheet} onChange={setState}/>}</SharedCompanionsPanel></section>
 <section id="sheet-panel-combate" role="tabpanel" aria-labelledby="sheet-tab-combate" className="sheet-tab-panel" hidden={hidden('combate')}><SheetPlaceholder eyebrow="COMBATE · DESARROLLO FUTURO" title="Coming Soon" description="Las tiradas y los recursos están en Principal. La resolución táctica llegará en una fase posterior." actionLabel="Volver a Principal" onAction={()=>setTab('principal')}/></section>
 </div></SpellAttackEffectsProvider>}
 {confirmed&&<footer className="footer">Paladín {input.level} · D&D 2024 · Guardado manual de las elecciones y el inventario.</footer>}</div>
 {confirmed&&sheet&&levelDialog==='up'&&input.level===1&&<PaladinLevelUpWizard input={input} state={state} onClose={()=>setLevelDialog(null)} onConfirm={changeLevel}/>}
 {confirmed&&sheet&&levelDialog==='up'&&input.level===2&&<PaladinLevelThreeWizard input={input} state={state} onClose={()=>setLevelDialog(null)} onConfirm={changeLevel}/>}
 {confirmed&&sheet&&levelDialog==='up'&&input.level===3&&<PaladinLevelFourWizard input={input} state={state} onClose={()=>setLevelDialog(null)} onConfirm={changeLevel}/>}
 {confirmed&&sheet&&levelDialog==='up'&&input.level===4&&<PaladinLevelFiveWizard input={input} state={state} onClose={()=>setLevelDialog(null)} onConfirm={changeLevel}/>}
 {confirmed&&sheet&&levelDialog==='up'&&input.level===5&&<PaladinLevelSixWizard input={input} state={state} onClose={()=>setLevelDialog(null)} onConfirm={changeLevel}/>}
 {confirmed&&sheet&&levelDialog==='up'&&(input.level===6||input.level===7)&&<PaladinLevelSevenEightWizard input={input} state={state} onClose={()=>setLevelDialog(null)} onConfirm={changeLevel}/>}
 {confirmed&&sheet&&levelDialog==='up'&&(input.level===8||input.level===9)&&<PaladinLevelNineTenWizard input={input} state={state} onClose={()=>setLevelDialog(null)} onConfirm={changeLevel}/>}
 {confirmed&&sheet&&levelDialog==='up'&&(input.level===10||input.level===11)&&<PaladinLevelElevenTwelveWizard input={input} state={state} onClose={()=>setLevelDialog(null)} onConfirm={changeLevel}/>}
 {confirmed&&sheet&&levelDialog==='up'&&(input.level===12||input.level===13)&&<PaladinLevelThirteenFourteenWizard input={input} state={state} onClose={()=>setLevelDialog(null)} onConfirm={changeLevel}/>}
 {confirmed&&sheet&&levelDialog==='up'&&(input.level===14||input.level===15)&&<PaladinLevelFifteenSixteenWizard input={input} state={state} onClose={()=>setLevelDialog(null)} onConfirm={changeLevel}/>}
 {confirmed&&sheet&&levelDialog==='up'&&(input.level===16||input.level===17)&&<PaladinLevelSeventeenEighteenWizard input={input} state={state} onClose={()=>setLevelDialog(null)} onConfirm={changeLevel}/>}
 {confirmed&&sheet&&levelDialog==='up'&&(input.level===18||input.level===19)&&<PaladinLevelNineteenTwentyWizard input={input} state={state} onClose={()=>setLevelDialog(null)} onConfirm={changeLevel}/>}
 {confirmed&&sheet&&levelDialog==='down'&&input.level>1&&<LevelDownDialog preview={input.level>=19?previewPaladinLevelNineteenTwentyDown(input,state):input.level>=17?previewPaladinLevelSeventeenEighteenDown(input,state):input.level>=15?previewPaladinLevelFifteenSixteenDown(input,state):input.level>=13?previewPaladinLevelThirteenFourteenDown(input,state):input.level>=11?previewPaladinLevelElevenTwelveDown(input,state):input.level>=9?previewPaladinLevelNineTenDown(input,state):input.level>=7?previewPaladinLevelSevenEightDown(input,state):input.level===6?previewPaladinLevelSixDown(input,state):input.level===5?previewPaladinLevelFiveDown(input,state):input.level===4?previewPaladinLevelFourDown(input,state):input.level===3?previewPaladinLevelThreeDown(input,state):previewPaladinLevelDown(input,state)} onClose={()=>setLevelDialog(null)} onConfirm={()=>{const next=input.level===20?lowerPaladinToLevelNineteen(input,state):input.level===19?lowerPaladinToLevelEighteen(input,state):input.level===18?lowerPaladinToLevelSeventeen(input,state):input.level===17?lowerPaladinToLevelSixteen(input,state):input.level===16?lowerPaladinToLevelFifteen(input,state):input.level===15?lowerPaladinToLevelFourteen(input,state):input.level===14?lowerPaladinToLevelThirteen(input,state):input.level===13?lowerPaladinToLevelTwelve(input,state):input.level===12?lowerPaladinToLevelEleven(input,state):input.level===11?lowerPaladinToLevelTen(input,state):input.level===10?lowerPaladinToLevelNine(input,state):input.level===9?lowerPaladinToLevelEight(input,state):input.level===8?lowerPaladinToLevelSeven(input,state):input.level===7?lowerPaladinToLevelSix(input,state):input.level===6?lowerPaladinToLevelFive(input,state):input.level===5?lowerPaladinToLevelFour(input,state):input.level===4?lowerPaladinToLevelThree(input,state):input.level===3?lowerPaladinToLevelTwo(input,state):lowerPaladinToLevelOne(input,state);changeLevel(next.input,next.state);}}/>}
 {editorVisible&&<CharacterCreationDialog characterClass="Paladín" isNew={!confirmed} valid={!!preview.sheet} error={preview.error} onSave={saveEditor} onCancel={cancelEditor}><PaladinOriginEditor input={editorInput} onChange={setDraft}/>{preview.sheet&&preview.sheet.advisories.map(a=><p key={a.id} className="muted-note"><strong>{a.summary}</strong> · {a.explanation}</p>)}</CharacterCreationDialog>}
 </main>;
}
