export const weaponStats=(w,l=1)=>({...w,damage:Math.round((w.damage||10)*(1+Math.max(0,l-1)*.08))});export const compareWeapons=(a,b)=>(b.damage||0)-(a.damage||0);
