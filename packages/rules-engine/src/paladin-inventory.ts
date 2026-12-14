/** Equipo inicial del Paladín, SRD 5.2.1 p. 53. */
import {ITEM_NAMES,validateBackgroundEquipment,type StartingInventory,type CatalogItemId,type BackgroundEquipmentChoice,type InitialBackgroundId} from './background-equipment';
import {replayInventory,type InventoryAction} from './inventory';

export type PaladinInventoryInput=Readonly<{background:InitialBackgroundId;backgroundEquipment:BackgroundEquipmentChoice;equipmentChoice:'equipment'|'gold';inventoryActions?:readonly InventoryAction[]}>;
export function paladinStartingInventory(input:PaladinInventoryInput):StartingInventory{
 if(input.equipmentChoice!=='equipment'&&input.equipmentChoice!=='gold')throw new RangeError('Paquete de equipo de Paladín desconocido');
 const bg=validateBackgroundEquipment(input.background,input.backgroundEquipment);
 const items=new Map<CatalogItemId,{quantity:number;sources:{from:'class'|'background';quantity:number}[]}>();
 function add(id:CatalogItemId,quantity:number,from:'class'|'background'){
  const old=items.get(id)??{quantity:0,sources:[]};items.set(id,{quantity:old.quantity+quantity,sources:[...old.sources,{from,quantity}]});
 }
 if(input.equipmentChoice==='equipment'){add('chain_mail',1,'class');add('shield',1,'class');add('longsword',1,'class');add('javelin',6,'class');add('holy_symbol',1,'class');add('priests_pack',1,'class');}
 for(const item of bg.items)add(item.id,item.quantity,'background');
 const classGold=input.equipmentChoice==='equipment'?9:150;
 return {classGold,backgroundGold:bg.gold,totalGold:classGold+bg.gold,items:[...items].map(([id,line])=>({id,name:ITEM_NAMES[id],...line}))};
}
export function paladinInventory(input:PaladinInventoryInput){
 const initial:InventoryAction[]=input.equipmentChoice==='equipment'?[{type:'equip_shield',equipped:true},{type:'equip_weapon',weaponId:'longsword',equipped:true}]:[];
 return replayInventory(paladinStartingInventory(input),input.equipmentChoice==='equipment'?'chain_mail':null,[...initial,...(input.inventoryActions??[])]);
}