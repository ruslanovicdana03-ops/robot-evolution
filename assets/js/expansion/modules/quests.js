export function completeQuest(s,q){if(s.completed.includes(q.id))return false;s.completed.push(q.id);s.credits+=q.reward||0;return true}export const isQuestComplete=(s,q)=>s.completed.includes(q.id);
