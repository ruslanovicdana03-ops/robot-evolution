export function activeEvent(now=new Date()){return[0,6].includes(now.getUTCDay())?{name:"Выходные охотников",bonus:1.25,description:"Дополнительные кредиты за победы."}:null}
