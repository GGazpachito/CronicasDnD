/** Reglas de referencia: informan sin decidir por el jugador ni bloquear
 * una elección que pueda acordarse en la mesa.
 * Los errores de estructura y datos corruptos se validan por separado.
 */
export type RuleAdvisory=Readonly<{
 id:string;
 summary:string;
 explanation:string;
 source:'SRD 5.2.1';
}>;

export function tomeRuleAdvisories(input:Readonly<{
 cantripIds:readonly string[];preparedIds:readonly string[];
 tomeCantripIds?:readonly string[];tomeRitualIds?:readonly string[];
}>):readonly RuleAdvisory[]{
 if(!input.tomeCantripIds&&!input.tomeRitualIds)return [];
 const notices:RuleAdvisory[]=[{
  id:'warlock:tome:rest',source:'SRD 5.2.1',summary:'Cuándo elegir los conjuros del Tomo',
  explanation:'Según el SRD, eliges los tres trucos y dos rituales cuando conjuras el Libro de las Sombras al final de un descanso corto o largo. Aquí puedes editarlos sin esperar: tú y tu mesa decidís cuándo corresponde el cambio.',
 }];
 const duplicates=[...(input.tomeCantripIds??[]).filter(id=>input.cantripIds.includes(id)),...(input.tomeRitualIds??[]).filter(id=>input.preparedIds.includes(id))];
 if(duplicates.length>0)notices.push({
  id:'warlock:tome:known-spells',source:'SRD 5.2.1',summary:'Conjuros del Tomo ya preparados',
  explanation:`El SRD indica que los conjuros que eliges para el Tomo no deben estar ya preparados. Actualmente coinciden ${duplicates.length} con otro origen del personaje (${duplicates.join(', ')}). Puedes conservar tu elección si así lo acuerdas con tu mesa.`,
 });
 return notices;
}
