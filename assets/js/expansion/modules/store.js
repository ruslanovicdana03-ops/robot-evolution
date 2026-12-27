export function purchase(s,item){if(s.credits<(item.cost||0))return false;s.credits-=item.cost||0;s.inventory.push({id:item.id,amount:1});return true}
