export const enemyById=(c,id)=>c.enemies.find(x=>x.id===id)||null;export const enemiesForZone=(c,id)=>c.enemies.filter(x=>x.zone===id);
