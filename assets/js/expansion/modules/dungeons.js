export const dungeonReward=d=>({credits:d.reward||100,experience:d.xp||50,loot:d.loot||[]});export const canEnterDungeon=(s,d)=>s.level>=(d.level||1);
