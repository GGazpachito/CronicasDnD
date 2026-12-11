/** Paquetes iniciales del Monje, SRD 5.2.1 p. 49. Todas las compras y
 * operaciones posteriores utilizan el diario existente de inventario. */
import {MUSICAL_INSTRUMENTS,type ToolId} from './origin-feats';
import {ITEM_NAMES,validateBackgroundEquipment,type StartingInventory,type CatalogItemId,type BackgroundEquipmentChoice,type InitialBackgroundId} from './background-equipment';
import {replayInventory,type InventoryAction} from './inventory';
export const MONK_ARTISAN_TOOLS=['alchemists_supplies','brewers_supplies','calligraphers_supplies','carpenters_tools','cartographers_tools','cobblers_tools','cooks_utensils','glassblowers_tools','jewelers_tools','leatherworkers_tools','masons_tools','painters_supplies','potters_tools','smiths_tools','tinkers_tools','weavers_tools','woodcarvers_tools'] as const satisfies readonly ToolId[];
export const MONK_TOOL_OPTIONS:readonly ToolId[]=[...MONK_ARTISAN_TOOLS,...MUSICAL_INSTRUMENTS];
export type MonkInventoryInput=Readonly<{background:InitialBackgroundId;backgroundEquipment:BackgroundEquipmentChoice;equipmentChoice:'equipment'|'gold';monkTool:ToolId;inventoryActions?:readonly InventoryAction[]}>;
export function monkStartingInventory(input:MonkInventoryInput):StartingInventory{
 if(!MONK_TOOL_OPTIONS.includes(input.monkTool))throw new RangeError('Elige una herramienta de artesano o un instrumento musical');
 if(input.equipmentChoice!=='equipment'&&input.equipmentChoice!=='gold')throw new RangeError('Paquete de equipo de Monje desconocido');
 const bg=validateBackgroundEquipment(input.background,input.backgroundEquipment);
 const items=new Map<CatalogItemId,{quantity:number;sources:{from:'class'|'background';quantity:number}[]}>();
 function add(id:CatalogItemId,quantity:number,from:'class'|'background'){
  const old=items.get(id)??{quantity:0,sources:[]};items.set(id,{quantity:old.quantity+quantity,sources:[...old.sources,{from,quantity}]});
 }
 if(input.equipmentChoice==='equipment'){add('spear',1,'class');add('dagger',5,'class');add(input.monkTool,1,'class');add('explorers_pack',1,'class');}
 for(const item of bg.items)add(item.id,item.quantity,'background');
 const classGold=input.equipmentChoice==='equipment'?11:50;
 return {classGold,backgroundGold:bg.gold,totalGold:classGold+bg.gold,items:[...items].map(([id,line])=>({id,name:ITEM_NAMES[id],...line}))};
}
export function monkInventory(input:MonkInventoryInput){
 const initial:InventoryAction[]=input.equipmentChoice==='equipment'?[{type:'equip_weapon',weaponId:'spear',equipped:true}]:[];
 return replayInventory(monkStartingInventory(input),null,[...initial,...(input.inventoryActions??[])]);
}
