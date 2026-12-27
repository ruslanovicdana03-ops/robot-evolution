export function addExperience(s,n){s.xp=(s.xp||0)+n;while(s.xp>=s.level*100){s.xp-=s.level*100;s.level++}return s}export const nextLevelXP=s=>s.level*100;
