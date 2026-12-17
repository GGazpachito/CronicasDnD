'use client';
import {SHARED_SPELL_RULES,SHARED_CLASS_SPELL_LISTS,sharedSpellRule} from '../../../../packages/rules-engine/src/shared-spell-catalog';
import type {CalculatedRogue} from '../../../../packages/rules-engine/src/rogue';
import type {WizardSpellRule} from '../../../../packages/rules-engine/src/wizard-spell-details';
import type {D20Mode,D20Correction} from '../../../../packages/rules-engine/src/d20';
import SpellLibraryPanel from './SpellLibraryPanel';
/** Adaptador de magia de origen para una clase sin ranuras propias. */
export default function RogueSpellLibrary({sheet,mode,d20Correction}:{sheet:CalculatedRogue;mode:D20Mode;d20Correction?:D20Correction}){
 const grants=sheet.spells,ids=[...new Set(grants.map(g=>g.id))];
 const extra:WizardSpellRule[]=grants.filter(g=>!sharedSpellRule(g.id)).map(g=>({id:g.id,name:g.name,level:g.level,school:'Origen',description:'Conjuro concedido por origen; su ficha completa todavía no está modelada en el catálogo maestro. Consulta el SRD para sus tiradas y reglas.',attack:false,rolls:[],cantripScales:false}));
 const rules=[...new Map([...SHARED_SPELL_RULES,...extra].map(s=>[s.id,s])).values()];
 const attackBonuses:Record<string,number>={};
 for(const grant of grants)if(!Object.hasOwn(attackBonuses,grant.id))attackBonuses[grant.id]=sheet.proficiencyBonus+sheet.abilityModifiers[grant.spellcastingAbility];
 const cantrips=ids.filter(id=>grants.find(g=>g.id===id)?.level===0),leveled=ids.filter(id=>!cantrips.includes(id));
 const first=grants[0],primary=first?attackBonuses[first.id]:0;
 // No presentar una CD o un bono únicos si las fuentes mágicas tienen estadísticas distintas.
 const uniformStats=grants.length>0&&grants.every(g=>sheet.proficiencyBonus+sheet.abilityModifiers[g.spellcastingAbility]===primary);
 return <><SpellLibraryPanel d20Correction={d20Correction} rules={rules} classLists={[...SHARED_CLASS_SPELL_LISTS,{id:'rogue_origin',label:'Magia de origen',spellIds:ids}]} selection={{learnedIds:ids,preparedIds:ids}} limits={{cantrips:cantrips.length,learnedMinimum:0,prepared:leveled.length}} characterLevel={sheet.level} spellAttackBonus={primary} spellSaveDC={first?8+primary:8} spellAttackBonuses={attackBonuses} mode={mode} maxSlotLevel={0} editable={false} readOnlyDetails={sheet.spellcastingBlocked} statsAvailable={uniformStats} knownLabel="Concedidos por origen" preparedLabel="Disponibles" onLearned={()=>{}} onPrepared={()=>{}} note={`El Pícaro no obtiene ranuras de clase. El catálogo es común; conjuros concedidos por origen y dotes. Las tiradas de un conjuro concedido usan su primera fuente. ${grants.length>0&&!uniformStats?'Las fuentes tienen estadísticas distintas: consulta el detalle de cada fuente para su ataque y CD.':'Consulta el detalle de cada fuente para sus estadísticas.'}`}/>
 {grants.length>0&&<details className="shared-spells-origin"><summary>Fuentes de magia y estadísticas ({grants.length})</summary><ul>{grants.map((g,i)=><li key={`${g.source}:${g.id}:${i}`}><strong>{g.name}</strong> · {g.source==='background'?'Trasfondo':g.source==='human_feat'?'Dote humana':g.source==='level_feat'?`Dote · ${g.sourceInstance??'nivel 4'}`:'Linaje'} · {g.spellcastingAbility==='wisdom'?'Sabiduría':g.spellcastingAbility==='intelligence'?'Inteligencia':'Carisma'} · ataque {sheet.proficiencyBonus+sheet.abilityModifiers[g.spellcastingAbility]} · CD {8+sheet.proficiencyBonus+sheet.abilityModifiers[g.spellcastingAbility]} · {g.level===0?'Truco':g.freeCastPerLongRest?'Uso gratuito por descanso largo':'Según su fuente'}</li>)}</ul></details>}</>;
}
