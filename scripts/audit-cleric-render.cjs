const assert=require('node:assert/strict');
const path=require('node:path');
// Prueba de renderizado de componentes reales. No simula clics, CSS ni un navegador.
const root=path.resolve(__dirname,'..');
const ts=require(path.join(root,'apps/web/node_modules/typescript'));
const Module=require('node:module');
const fs=require('node:fs');
for(const ext of ['.ts','.tsx'])require.extensions[ext]=(mod,file)=>{
 const out=ts.transpileModule(fs.readFileSync(file,'utf8'),{compilerOptions:{module:ts.ModuleKind.CommonJS,jsx:ts.JsxEmit.ReactJSX,target:ts.ScriptTarget.ES2022,esModuleInterop:true}}).outputText;
 mod._compile(out,file);
};
require.extensions['.css']=(mod)=>mod.exports={};
const react=require(path.join(root,'apps/web/node_modules/react'));
const {renderToStaticMarkup}=require(path.join(root,'apps/web/node_modules/react-dom/server'));
const h=react.createElement;
const rules=n=>require(path.join(root,'packages/rules-engine/src',n+'.ts'));
const component=n=>require(path.join(root,'apps/web/src/components',n+'.tsx'));
const cleric=rules('cleric');
const input={...cleric.defaultClericInput(),name:'Clériga SSR'};
const provider=component('SpellAttackEffects').SpellAttackEffectsProvider;
const render=child=>renderToStaticMarkup(h(provider,{ability:'wisdom'},child));
for(const divineOrder of ['protector','thaumaturge']){
 const chosen={...input,divineOrder,cantripIds:divineOrder==='thaumaturge'?[...input.cantripIds,'resistance']:input.cantripIds};
 const sheet=cleric.calculateCleric(chosen),state=cleric.initialClericState(chosen);
 const editor=renderToStaticMarkup(h(component('ClericOriginEditor').default,{input:chosen,onChange:()=>{}}));
 const magic=render(h(component('ClericSpellLibrary').default,{input:chosen,sheet,mode:'normal',onPrepared:()=>{}}));
 const rest=renderToStaticMarkup(h(component('ClericResources').default,{input:chosen,state,onShortRest:()=>{},onLongRest:()=>true}));
 const attacks=render(h(component('BasicWeaponAttacks').default,{inventory:sheet.inventory,scores:sheet.abilityScores,proficiency:sheet.proficiencyBonus,mode:'normal',attackProfiles:cleric.clericAttackProfiles(sheet)}));
 for(const label of ['Orden divina','Protector','Taumaturgo','Trucos de Clérigo','Conjuros preparados'])assert(editor.includes(label),label);
 for(const label of ['Trucos de clase','Preparados ordinarios','Rayo guiado','Curar heridas','Magia de origen y dotes'])assert(magic.includes(label),label);
 assert(rest.includes('Preparar conjuros para el descanso largo'));assert(rest.includes('Descanso corto'));assert(rest.includes('Descanso largo'));
 assert(attacks.includes('Maza'));assert(attacks.includes('Golpe sin armas'));assert(!attacks.includes('Marca del cazador'));
 console.log('SSR Clérigo '+divineOrder+': editor, biblioteca, descansos y ataques correctos');
}
const progression=rules('cleric-level-two-three');
const two=progression.advanceClericLevel(input,cleric.initialClericState(input),{hitDieRoll:5,cantripIds:input.cantripIds,preparedIds:progression.defaultClericNextPrepared(input)});
const three=progression.advanceClericLevel(two.input,two.state,{hitDieRoll:5,cantripIds:two.input.cantripIds,preparedIds:['bane','command','healing_word','prayer_of_healing','spiritual_weapon','hold_person']});
for(const r of [two,three]){
 const sheet=cleric.calculateCleric(r.input),editor=renderToStaticMarkup(h(component('ClericOriginEditor').default,{input:r.input,onChange:()=>{}}));
 const magic=render(h(component('ClericSpellLibrary').default,{input:r.input,sheet,mode:'normal',onPrepared:()=>{}}));
 const rest=renderToStaticMarkup(h(component('ClericResources').default,{input:r.input,state:r.state,onShortRest:()=>{},onLongRest:()=>true,onChannel:()=>null,onCorrect:()=>{}}));
 assert(editor.includes('Orden divina'));assert(editor.includes('<select'));assert(!editor.includes('name="cleric-divine-order"'));
 for(const label of ['Canalizar divinidad','Chispa divina','Expulsar muertos vivientes','>Daño</button>','Marcar usos de Canalizar divinidad'])assert(rest.includes(label),label);
 if(r.input.level===3){
  for(const label of ['Dominio de la Vida','Discípulo de la Vida','Curación · 2d8 +6','Curación · 2d8 +4','Daño de fuerza · 1d8 +3','Sin gastar espacio (uso gratuito)','Nivel 2'])assert(magic.includes(label),label);
  assert(!rest.includes('Preservar vida'));assert(!rest.includes('PG para ti'));assert(editor.includes('Siempre preparado'));
 }else{
  assert(!rest.includes('Preservar vida'));assert(!magic.includes('Discípulo de la Vida'));
 }
 console.log('SSR Clérigo nivel '+r.input.level+': selector compacto, canal, preparados y tiradas correctos');
}
const four=progression.advanceClericLevel(three.input,three.state,{hitDieRoll:5,cantripIds:progression.defaultClericNextCantrips(three.input),preparedIds:progression.defaultClericNextPrepared(three.input),improvement:{mode:'plus_two',first:'wisdom'}});
const five=progression.advanceClericLevel(four.input,four.state,{hitDieRoll:5,cantripIds:four.input.cantripIds,preparedIds:[...progression.defaultClericNextPrepared(four.input).slice(0,8),'spirit_guardians']});
const six=progression.advanceClericLevel(five.input,five.state,{hitDieRoll:5,cantripIds:five.input.cantripIds,preparedIds:progression.defaultClericNextPrepared(five.input)});
for(const r of [four,five,six]){
 const sheet=cleric.calculateCleric(r.input),magic=render(h(component('ClericSpellLibrary').default,{input:r.input,sheet,mode:'normal',onPrepared:()=>{},onBlessedHealing:()=>true})),rest=renderToStaticMarkup(h(component('ClericResources').default,{input:r.input,state:r.state,onShortRest:()=>{},onLongRest:()=>true,onChannel:()=>null,onCorrect:()=>{}}));
 assert(rest.includes('>Daño</button>'));assert(!rest.includes('Daño necrótico</button>'));assert(!rest.includes('Daño radiante</button>'));assert(!rest.includes('Preservar vida'));
 assert(rest.includes('Abrasar muertos vivientes')===(r.input.level>=5));assert(magic.includes('Palabra de curación en masa')===(r.input.level>=5));if(r.input.level>=5){assert(magic.includes('Curación · 2d4 +9'));assert(magic.includes('Nivel 3'));assert(magic.includes('Daño · 3d8'));}
 const traits=cleric.clericTraits(r.input,sheet).traits;assert(traits.find(t=>t.id==='cleric:preserve_life').automation==='manual');assert(traits.some(t=>t.id==='cleric:blessed_healer')===(r.input.level===6));
 console.log('SSR Clérigo nivel '+r.input.level+': recursos, conjuros y rasgos correctos');
}
for(const [effect,sear] of [['heal',false],['damage',false],['turn_undead',true]]){
 const result=cleric.activateClericChannel(six.input,six.state,effect,sear,()=>6);
 const cards=component('ClericResources').clericChannelRollCards(result);
 const rendered=renderToStaticMarkup(h(component('WeaponRollCards').WeaponRollCards,{rolls:cards}));
 for(const label of ['overview-roll-cards','overview-dice-card','overview-roll-dice','overview-roll-formula','>6<'])assert(rendered.includes(label),label);
 if(effect==='damage')assert(rendered.includes('mitad si supera: 5'));
}
for(const r of [{input,state:cleric.initialClericState(input)},two,three,four,five]){
 const wizard=renderToStaticMarkup(h(component('ClericLevelUpWizard').default,{input:r.input,state:r.state,onClose:()=>{},onConfirm:()=>{}}));
 assert(wizard.includes('Novedades'));assert(wizard.includes('level-wizard-milestones'));assert(wizard.includes('Subir al nivel '+(r.input.level+1)));
}
