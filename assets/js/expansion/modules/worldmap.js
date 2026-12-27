export const mapSummary=zones=>zones.map(z=>({...z,unlocked:(z.level||1)<=1}));
