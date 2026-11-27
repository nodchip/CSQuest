const initial=[['東',2],['西',1]];

export class InsufficientSpare extends Error {}

export function makeLampStock(mode){
 const stock=mode==='list'?initial.map(([name,count])=>({name,count})):new Map(initial);
 function get(name){
  return mode==='list'?stock.find(item=>item.name===name)?.count:stock.get(name);
 }
 function set(name,count){
  if(mode==='list')stock.find(item=>item.name===name).count=count;
  else stock.set(name,count);
 }
 return {
  count:get,
  take(name){
   const count=get(name);
   if(!count)throw new InsufficientSpare(name+' の予備がない');
   set(name,count-1);
   return count-1;
  },
 };
}

export function atWorktable(table,operation){
 table.open=true;
 table.log.push('作業台を開く');
 try{return operation();}
 finally{
  table.open=false;
  table.log.push('作業台を閉じる');
 }
}
