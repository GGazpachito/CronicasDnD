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
const ranger=rules('ranger');
const a2=rules('ranger-level-two');
const a3=rules('ranger-level-three');
const a46=rules('ranger-level-four-six');
const a79=rules('ranger-level-seven-nine');
const a1012=rules('ranger-level-ten-twelve');
const a1315=rules('ranger-level-thirteen-fifteen');
const a1618=rules('ranger-level-sixteen-eighteen');
const a1920=rules('ranger-level-nineteen-twenty');
const improvement=first=>({mode:'plus_two',first});
let input={...ranger.defaultRangerInput(),name:'Auditoría SSR'};
let state=ranger.initialRangerState(input);
const attack=component('RangerAttackPanel').default;
const library=component('RangerSpellLibrary').default;
const resources=component('RangerResources').default;
const epic=component('RangerEpicBoonPanel').default;
const provider=component('SpellAttackEffects').SpellAttackEffectsProvider;
const stages={};
for(let level=1;level<=20;level++){
 stages[level]={input,state};
 if(level===20)break;
 const target=level+1;
 const choice={hitDieRoll:6,preparedIds:a46.defaultRangerNextPrepared(input)};
 let n;
 if(target===2)n=a2.advanceRangerToLevelTwo(input,state,{...choice,standardLanguages:['elvish','dwarvish'],extraLanguages:['druidic','sylvan'],expertiseSkill:'perception',fightingStyle:'druidic_warrior',druidicCantripIds:['guidance','starry_wisp']});
 else if(target===3)n=a3.advanceRangerToLevelThree(input,state,{...choice,hunterPrey:'colossus_slayer'});
 else if(target<=6)n=a46.advanceRangerFourSix(input,state,{...choice,...(target===4?{improvement:improvement('constitution')}:{})});
 else if(target<=9)n=a79.advanceRangerSevenNine(input,state,{...choice,...(target===7?{hunterDefense:'escape_the_horde'}:target===8?{improvement:improvement('wisdom')}:target===9?{additionalExpertise:['nature','survival']}:{})});
 else if(target<=12)n=a1012.advanceRangerTenTwelve(input,state,{...choice,...(target===12?{improvement:improvement('wisdom')}:{})});
 else if(target<=15)n=a1315.advanceRangerThirteenFifteen(input,state,choice);
 else if(target<=18)n=a1618.advanceRangerSixteenEighteen(input,state,{...choice,...(target===16?{improvement:improvement('constitution')}:{})});
 else n=a1920.advanceRangerNineteenTwenty(input,state,{...choice,...(target===19?{epicBoon:{id:'dimensional_travel',ability:'wisdom'}}:{})});
 ({input,state}=n);
}
for(const level of [1,3,7,10,11,17,19,20]){
 const {input,state}=stages[level],sheet=ranger.calculateRanger(input);
 const render=child=>renderToStaticMarkup(h(provider,{ability:'wisdom',hunterMarkDie:sheet.hunterMarkDie,rangerSuperiorPrey:sheet.superiorHunterPrey},child));
 const html=render(h(attack,{sheet,mode:'normal'}));
 const magic=render(h(library,{sheet,input,mode:'normal',onPrepared:()=>{}}));
 const rest=renderToStaticMarkup(h(resources,{input,state,onShortRest:()=>true,onLongRest:()=>true,onResource:()=>{},onTireless:()=>null,onNaturesVeil:()=>{}}));
 for(const page of [html,magic]){
  assert(page.includes('Marca del cazador · +1d'+(level===20?'10':'6')));
  assert.equal(page.includes('Presa superior · +1d'),level>=11);
  assert(!page.includes('Tirar daño al segundo objetivo'));
 }
 assert(magic.includes('PREPARADOS ORDINARIOS'));
 assert(magic.includes('Preparado ordinario'));
 assert(magic.includes('Concedido · siempre disponible'));
 assert(rest.includes('Conjuro preparado del descanso largo'));
 assert.equal(rest.includes('Tirar PG temporales'),level>=10);
 assert.equal(rest.includes('Activar Velo'),level>=14);
 assert.equal(rest.includes('Tácticas defensivas'),level>=7);
 assert.equal(rest.includes('Presa del cazador ·'),level>=3);
 if(level===20){assert(magic.includes('1d10 de fuerza adicional'));assert.equal(renderToStaticMarkup(h(epic,{input,sheet,state,onChange:()=>{}})),'');}
 console.log('SSR controles, biblioteca, descanso nivel '+level+': OK');
}
const catalog=rules('shared-spell-catalog');
const other=renderToStaticMarkup(h(component('SpellLibraryPanel').default,{rules:catalog.SHARED_SPELL_RULES,classLists:catalog.SHARED_CLASS_SPELL_LISTS,selection:{learnedIds:['fire_bolt'],preparedIds:['fire_bolt']},limits:{cantrips:1,learnedMinimum:0,prepared:1},characterLevel:1,spellAttackBonus:4,spellSaveDC:12,mode:'normal',onLearned:()=>{},onPrepared:()=>{}}));
assert(!other.includes('PREPARADOS ORDINARIOS'));assert(!other.includes('Presa superior'));console.log('SSR biblioteca compartida sin opciones del Explorador: OK');

// Un conjuro concedido por origen no elimina su posible preparación ordinaria.
const overlap={...stages[1].input,humanFeat:'magic_initiate',humanFeatDetails:{magicInitiate:{list:'druid',spellcastingAbility:'wisdom',cantrips:['guidance','starry_wisp'],level1Spell:'cure_wounds'}}};
const overlapSheet=ranger.calculateRanger(overlap);
const overlapHtml=renderToStaticMarkup(h(provider,{ability:'wisdom',hunterMarkDie:6},h(library,{sheet:overlapSheet,input:overlap,mode:'normal',onPrepared:()=>{}})));
assert.match(overlapHtml,/PREPARADOS ORDINARIOS<\/span><strong>2<small> \/ 2<\/small>/);
const cureCard=overlapHtml.split('<article class="wizard-spell-entry">').find(part=>part.includes('<h4>Curar heridas</h4>'));
assert(cureCard&&cureCard.includes('Concedido · siempre disponible')&&cureCard.includes('Preparado ordinario'));
console.log('SSR preparado ordinario coincidente con conjuro de origen: OK');
