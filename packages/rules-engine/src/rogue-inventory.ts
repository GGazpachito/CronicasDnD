/** Equipo inicial del Pícaro, SRD 5.2.1 p. 61. */
import {ITEM_NAMES,validateBackgroundEquipment,type StartingInventory,type CatalogItemId,type BackgroundEquipmentChoice,type InitialBackgroundId} from './background-equipment';
import {replayInventory,type InventoryAction} from './inventory';
import {validateMagicWards} from './magic-wards';

export type RogueInventoryInput=Readonly<{background:InitialBackgroundId;backgroundEquipment:BackgroundEquipmentChoice;equipmentChoice:'equipment'|'gold';inventoryActions?:readonly InventoryAction[]}>;
export function rogueStartingInventory(input:RogueInventoryInput):StartingInventory{
 if(input.equipmentChoice!=='equipment'&&input.equipmentChoice!=='gold')throw new RangeError('Paquete de equipo de Pícaro desconocido');
 const bg=validateBackgroundEquipment(input.background,input.backgroundEquipment);
 const items=new Map<CatalogItemId,{quantity:number;sources:{from:'class'|'background';quantity:number}[]}>();
 function add(id:CatalogItemId,quantity:number,from:'class'|'background'){
  const old=items.get(id)??{quantity:0,sources:[]};items.set(id,{quantity:old.quantity+quantity,sources:[...old.sources,{from,quantity}]});
 }
 if(input.equipmentChoice==='equipment'){add('leather',1,'class');add('dagger',2,'class');add('shortsword',1,'class');add('shortbow',1,'class');add('arrow',20,'class');add('quiver',1,'class');add('thieves_tools',1,'class');add('burglars_pack',1,'class');}
 for(const item of bg.items)add(item.id,item.quantity,'background');
 const classGold=input.equipmentChoice==='equipment'?8:100;
 return {classGold,backgroundGold:bg.gold,totalGold:classGold+bg.gold,items:[...items].map(([id,line])=>({id,name:ITEM_NAMES[id],...line}))};
}
export function rogueInventory(input:RogueInventoryInput & {level?:number}){
 const initial:InventoryAction[]=input.equipmentChoice==='equipment'?[{type:'equip_weapon',weaponId:'shortsword',equipped:true}]:[];
 // Se reproduce el historial con capacidad 4; al descender puede contener una cuarta vinculación histórica ya retirada.
 const result=replayInventory(rogueStartingInventory(input),input.equipmentChoice==='equipment'?'leather':null,[...initial,...(input.inventoryActions??[])],4);
 validateMagicWards(result.magicItems,(input.level??1)>=13?4:3);return result;
}
