/** Reglas de daño de los estilos SRD compartidas, sin decidir si hay impacto.
 * El llamante confirma el ataque adicional de Ligera y la empuñadura compatible.
 */
export function lightAttackDamageModifier(baseBonus:number,abilityModifier:number,lightExtra:boolean,twoWeaponFighting:boolean):number{
 return baseBonus-(lightExtra&&!twoWeaponFighting?Math.max(0,abilityModifier):0);
}
export function effectiveGreatWeaponDice(raw:readonly number[],greatWeaponFighting:boolean):number[]{
 return raw.map(d=>greatWeaponFighting?Math.max(3,d):d);
}
