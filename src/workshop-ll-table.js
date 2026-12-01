// The teaching grammars use $ for end of input and [] for an empty production.
function addAll(target,values){
 const prior=target.size;
 for(const item of values)target.add(item);
 return target.size!==prior;
}
function untilStable(update){
 while(update()) {
  // Every update adds symbols to finite sets.
 }
}

export function createPredictionTable(grammar,start){
 const names=Object.keys(grammar);
 const first=Object.fromEntries(names.map(name=>[name,new Set()]));
 const follow=Object.fromEntries(names.map(name=>[name,new Set()]));
 function firstOf(sequence){
  const result=new Set();
  for(const symbol of sequence){
   if(!Object.hasOwn(first,symbol)){
    result.add(symbol);
    return result;
   }
   addAll(result,[...first[symbol]].filter(token=>token!==null));
   if(!first[symbol].has(null))return result;
  }
  result.add(null);
  return result;
 }

 untilStable(()=>{
  let changed=false;
  for(const name of names)
   for(const rule of grammar[name])changed=addAll(first[name],firstOf(rule))||changed;
  return changed;
 });
 follow[start].add('$');
 untilStable(()=>{
  let changed=false;
  for(const name of names){
   for(const rule of grammar[name]){
    for(const [index,symbol] of rule.entries()){
     if(!Object.hasOwn(follow,symbol))continue;
     const suffix=firstOf(rule.slice(index+1));
     if(suffix.delete(null))changed=addAll(follow[symbol],follow[name])||changed;
     changed=addAll(follow[symbol],suffix)||changed;
    }
   }
  }
  return changed;
 });
 const table=Object.fromEntries(names.map(name=>[name,new Map()]));
 for(const name of names){
  for(const rule of grammar[name]){
   const selection=firstOf(rule);
   if(selection.delete(null))addAll(selection,follow[name]);
   for(const terminal of selection){
    if(!table[name].has(terminal))table[name].set(terminal,[]);
    table[name].get(terminal).push(rule);
   }
  }
 }
 return table;
}

export function predictTrace(table,start,input){
 const stack=[start,'$'],tokens=[...input,'$'],rows=[];
 let cursor=0;
 for(;;){
  const top=stack[0],look=tokens[cursor];
  const rules=Object.hasOwn(table,top)?table[top].get(look)??[]:null;
  const view=[stack.join(' '),look];
  if(rules){
   if(rules.length!==1){
    rows.push([...view,rules.length?'候補が衝突':'規則なし']);
    return {ok:false,rows};
   }
   const [rule]=rules;
   rows.push([...view,rule.length?top+' → '+rule.join(' ')+' を置く':top+' は何も置かない']);
   stack.splice(0,1,...rule);
  }else if(top!==look){
   rows.push([...view,'必要な札がない']);
   return {ok:false,rows};
  }else if(look==='$'){
   rows.push([...view,'受理']);
   return {ok:true,rows};
  }else{
   rows.push([...view,look+' を照合']);
   stack.shift();
   cursor++;
  }
 }
}
