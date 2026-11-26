import test from 'node:test';
import assert from 'node:assert/strict';
import {checkNewEntrance,validNewEntranceDrafts} from '../src/new-entrances.js';
import {runHarborClosure,runHarborCycle,runHarborRoundTrip,runHarborTaskOrder,traceReachability,traceTaskOrder} from '../src/harbor-dependencies.js';

function sequences(pool){
 return [[],...pool.flatMap(vertex=>sequences(pool.filter(other=>other!==vertex)).map(order=>[vertex,...order]))];
}

test('Warshall stages match direct walk enumeration including cycles and isolated vertices',()=>{
 const nodes=['A','B','C'],possible=nodes.flatMap(from=>nodes.map(to=>[from,to]));
 for(let mask=0;mask<2**possible.length;mask++){
  const edges=possible.filter((_,index)=>mask&(1<<index));
  const {stages}=traceReachability(nodes,edges);
  for(const [k,{matrix}] of stages.entries())for(const [i,from] of nodes.entries()){
   const visited=new Set();
   const open=edges.filter(([a])=>a===from).map(([,to])=>to);
   while(open.length){
    const next=open.pop();
    if(visited.has(next))continue;
    visited.add(next);
    if(nodes.indexOf(next)<=k)open.push(...edges.filter(([a])=>a===next).map(([,to])=>to));
   }
   assert.deepEqual(matrix[i],nodes.map(node=>visited.has(node)),`graph ${mask}, stage ${k}, start ${from}`);
  }
 }
 assert.match(runHarborClosure([0]).lines[1],/経由地 B で加わる組は A→D/);
 assert.deepEqual(runHarborRoundTrip([0,1,2]).lines.slice(0,5),[
  'B→B は届く。','D→D は届く。','B→E は届く。','E→E は届かない。','F→F は届かない。',
 ]);
});

test('Kahn processing agrees with listing graph orders and separates a cycle from its downstream work',()=>{
 const nodes=['A','B','C'],possible=nodes.flatMap(from=>nodes.map(to=>[from,to]));
 const orders=sequences(nodes).filter(order=>order.length===nodes.length);
 for(let mask=0;mask<2**possible.length;mask++){
  const edges=possible.filter((_,index)=>mask&(1<<index));
  const valid=orders.filter(order=>edges.every(([a,b])=>order.indexOf(a)<order.indexOf(b)));
  assert.equal(traceTaskOrder(nodes,edges).done,valid.length>0);
  for(const order of orders)assert.equal(traceTaskOrder(nodes,edges,order).done,valid.includes(order));
 }
 assert.match(runHarborTaskOrder([0,1,3,2,4]).lines.at(-1),/D はまだ選べません。今できる作業は C/);
 assert.match(runHarborCycle([0,2]).lines[0],/A・C。残っている作業 B・D・E/);
 assert.match(runHarborCycle([0,2]).lines[1],/循環の中の作業 B・D。循環の後ろで待つ作業 E/);
});

test('all valid orders and other choices agree with progress and alternate orders restore',()=>{
 const id='harbor-dependencies',runs=[runHarborClosure,runHarborRoundTrip,runHarborTaskOrder,runHarborCycle];
 for(const [index,run] of runs.entries()){
  const cardinality=[4,6,5,4][index],choices=Array.from({length:cardinality},(_,i)=>i);
  const inputs=index===2?sequences(choices):Array.from({length:2**cardinality},(_,mask)=>choices.filter(i=>mask&(1<<i)));
  for(const input of inputs)assert.equal(run(input).ok,checkNewEntrance(id,index,input),`scene ${index}: ${input}`);
 }
 assert.equal(validNewEntranceDrafts({[id]:[[0],[0,1,2],[0,2,1,3,4]]},{[id]:[0]}),true);
 assert.equal(validNewEntranceDrafts({[id]:[[0],[0,1,2],[0,2,3,1,4]]},{[id]:[0]}),false);
});
