import {reachableThrough} from './transitive-closure.js';

const tasks=['A','B','C','D','E'],places=[...tasks,'F'];
const routes=[['A','B'],['A','C'],['B','D'],['C','D'],['D','E']];
const cycleRoutes=[...routes,['D','B']];
const afterB=[['A','D'],['B','E'],['A','E'],['D','A']];
const roundTrips=[['B','B'],['D','D'],['B','E'],['E','E'],['F','F'],['E','B']];
const pairLabel=([from,to])=>`${from}→${to}`;
export const harborRouteText=routes.map(pairLabel).join('、');
export const harborClosureCards=afterB.map(pairLabel);
export const harborRoundTripCards=roundTrips.map(pairLabel);
export const harborOrderCards=['A 港を点検する','B 灯りを用意する','C 荷物を用意する','D 船に積む','E 出航の知らせを送る'];
export const harborCycleCards=[
 'B と D は、互いが先に終わるのを待つ',
 'E は循環の一部なので、E の前提だけを外せば B と D も進む',
 'E は循環に入っていないが、D が終わるまで進めない',
 'B と D に循環があれば、A と C もどちらとも始められない',
];

export function traceReachability(nodes,edges){
 const indexes=new Map(nodes.map((name,index)=>[name,index]));
 const matrix=nodes.map(()=>nodes.map(()=>false));
 for(const [from,to] of edges)matrix[indexes.get(from)][indexes.get(to)]=true;
 const stages=nodes.map((via,k)=>{
  const added=reachableThrough(matrix,k);
  for(const [from,to] of added)matrix[from][to]=true;
  return {via,pairs:added.map(([from,to])=>[nodes[from],nodes[to]]),matrix:matrix.map(row=>[...row])};
 });
 return {stages,matrix};
}

export function traceTaskOrder(nodes,edges,requested=null){
 const next=new Map(nodes.map(id=>[id,[]]));
 const degree=new Map(nodes.map(id=>[id,0]));
 for(const [a,b] of edges){next.get(a).push(b);degree.set(b,degree.get(b)+1);}
 const ready=new Set(nodes.filter(id=>degree.get(id)===0)),pending=new Set(nodes);
 const log=[];
 let rejected=null;
 while(ready.size&&(requested===null||log.length<requested.length)){
  const current=requested===null?ready.values().next().value:requested[log.length];
  if(!ready.has(current)){rejected=current;break;}
  const available=[...ready];
  ready.delete(current);
  pending.delete(current);
  for(const neighbor of next.get(current)){
   const remaining=degree.get(neighbor)-1;
   degree.set(neighbor,remaining);
   if(remaining===0)ready.add(neighbor);
  }
  log.push({available,current,next:[...ready]});
 }
 return {log,rejected,pending:[...pending],ready:[...ready],done:pending.size===0};
}

const list=values=>values.join('・')||'なし';
const sameSet=(selection,expected)=>selection.length===expected.length&&expected.every(value=>selection.includes(value));
const reaches=(matrix,from,to)=>matrix[places.indexOf(from)][places.indexOf(to)];
const spell=(matrix,from,to)=>`${pairLabel([from,to])} は${reaches(matrix,from,to)?'届く':'届かない'}`;

export function runHarborClosure(selection){
 const {stages}=traceReachability(places,routes);
 const state=stages[1];
 const expected=afterB.flatMap((pair,i)=>reaches(state.matrix,...pair)?[i]:[]);
 return {ok:sameSet(selection,expected),lines:[
  `経由地 A で加わる組は ${list(stages[0].pairs.map(pairLabel))}。`,
  `経由地 B で加わる組は ${list(state.pairs.map(pairLabel))}。A→B と B→D がつながります。`,
  `経由地 D も使える段階では ${list(stages[3].pairs.map(pairLabel))} が加わります。`,
  '各段階では、その場所より前に使えるようになった経由地を通る道もつなぎ合わせます。この方法で全地点の間を調べるのが Warshall 法です。',
 ]};
}

export function runHarborRoundTrip(selection){
 const {matrix}=traceReachability(places,cycleRoutes);
 const expected=roundTrips.flatMap((pair,i)=>reaches(matrix,...pair)?[i]:[]);
 return {ok:sameSet(selection,expected),lines:[
  ...roundTrips.map(([from,to])=>`${spell(matrix,from,to)}。`),
  'B→D→B と D→B→D のように、１本以上の道を使って出発地に戻れます。E や F からは出発する道がありません。',
 ]};
}

export function runHarborTaskOrder(selection){
 const plan=selection.map(index=>tasks[index]);
 const {done,log,ready,rejected}=traceTaskOrder(tasks,routes,plan);
 const next=rejected?`${rejected} はまだ選べません。今できる作業は ${list(ready)}。`:
  done?'必要な作業をすべて終えました。A の次は B と C のどちらからでも始められます。':`まだ終えていない作業があります。今できる作業は ${list(ready)}。`;
 return {ok:done&&selection.length===tasks.length,lines:[
  ...log.map(({available,current,next})=>`できる作業 ${list(available)} から ${current} を完了。次にできる作業は ${list(next)}。`),next,
 ]};
}

export function runHarborCycle(selection){
 const {log,pending,ready}=traceTaskOrder(tasks,cycleRoutes);
 const {matrix}=traceReachability(places,cycleRoutes);
 const loops=pending.filter(id=>reaches(matrix,id,id));
 const downstream=pending.filter(id=>!loops.includes(id));
 return {ok:sameSet(selection,[0,2]),lines:[
  `前提が残らず進められた作業 ${list(log.map(({current})=>current))}。残っている作業 ${list(pending)}。次に選べる作業 ${list(ready)}。`,
  `循環の中の作業 ${list(loops)}。循環の後ろで待つ作業 ${list(downstream)}。`,
  '残りがあるのに前提が０件の作業がなければ、循環があります。前提を数え、作業を終えるたびに、その後の作業の残り件数を１つずつ減らす方法を Kahn 法と呼びます。',
 ]};
}
