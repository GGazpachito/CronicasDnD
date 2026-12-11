'use client';
import {SHARED_SPELL_RULES,SHARED_CLASS_SPELL_LISTS,sharedSpellRule} from '../../../../packages/rules-engine/src/shared-spell-catalog';
import type {CalculatedMonk} from '../../../../packages/rules-engine/src/monk';
import type {WizardSpellRule} from '../../../../packages/rules-engine/src/wizard-spell-details';
import type {D20Mode} from '../../../../packages/rules-engine/src/d20';
import SpellLibraryPanel from './SpellLibraryPanel';
/** Adaptador de magia de origen para una clase sin ranuras propias. */
export default function MonkSpellLibrary({sheet,mode}:{sheet:CalculatedMonk;mode:D20Mode}){
 const grants=sheet.spells,ids=[...new Set(grants.map(g=>g.id))];
 const extra:WizardSpellRule[]=grants.filter(g=>!sharedSpellRule(g.id)).map(g=>({id:g.id,name:g.name,level:g.level,school:'Origen',description:'Conjuro concedido por origen; su ficha completa todavía no está modelada en el catálogo maestro. Consulta el SRD para sus tiradas y reglas.',attack:false,rolls:[],cantripScales:false}));
 const rules=[...new Map([...SHARED_SPELL_RULES,...extra].map(s=>[s.id,s])).values()];
 const attackBonuses:Record<string,number>={};
 for(const grant of grants)if(!Object.hasOwn(attackBonuses,grant.id))attackBonuses[grant.id]=sheet.proficiencyBonus+sheet.abilityModifiers[grant.spellcastingAbility];
 const cantrips=ids.filter(id=>grants.find(g=>g.id===id)?.level===0),leveled=ids.filter(id=>!cantrips.includes(id));
 const first=grants[0],primary=first?attackBonuses[first.id]:0;
 return <><SpellLibraryPanel rules={rules} classLists={[...SHARED_CLASS_SPELL_LISTS,{id:'monk_origin',label:'Magia de origen',spellIds:ids}]} selection={{learnedIds:ids,preparedIds:ids}} limits={{cantrips:cantrips.length,learnedMinimum:0,prepared:leveled.length}} characterLevel={sheet.level} spellAttackBonus={primary} spellSaveDC={first?8+primary:8} spellAttackBonuses={attackBonuses} mode={mode} maxSlotLevel={0} editable={false} statsAvailable={grants.length>0} knownLabel="Concedidos por origen" preparedLabel="Disponibles" onLearned={()=>{}} onPrepared={()=>{}} note="El Monje no obtiene ranuras de clase. El catálogo es común; los conjuros concedidos por el origen aparecen aquí. Cada ficha usa la primera fuente de ese conjuro; las fuentes adicionales y sus usos gratuitos se resuelven manualmente."/>
 {grants.length>0&&<details className="shared-spells-origin"><summary>Fuentes de magia y estadísticas ({grants.length})</summary><ul>{grants.map((g,i)=><li key={`${g.source}:${g.id}:${i}`}><strong>{g.name}</strong> · {g.source==='background'?'Trasfondo':g.source==='human_feat'?'Dote humana':'Linaje'} · {g.spellcastingAbility==='wisdom'?'Sabiduría':g.spellcastingAbility==='intelligence'?'Inteligencia':'Carisma'} · ataque {sheet.proficiencyBonus+sheet.abilityModifiers[g.spellcastingAbility]} · CD {8+sheet.proficiencyBonus+sheet.abilityModifiers[g.spellcastingAbility]} · {g.level===0?'Truco':g.freeCastPerLongRest?'Uso gratuito por descanso largo':'Según su fuente'}</li>)}</ul></details>}</>;
}
