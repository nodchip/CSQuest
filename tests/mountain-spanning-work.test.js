import test from 'node:test';
import assert from 'node:assert/strict';
import {checkNewEntrance,validNewEntranceDrafts} from '../src/new-entrances.js';
import {runMountainKruskal,runMountainPrim,runMountainTreeCompare,runMountainTreeForest,traceMountainTree} from '../src/mountain-spanning-work.js';

const vertices=['A','B','C','D'];
const pairs=['AB','AC','AD','BC','BD','CD'];
const connected=(from,to,edges)=>{
 const visited=new Set([from]),pending=[from];
 while(pending.length){
  const current=pending.pop();
  for(const [id] of edges){
   if(!id.includes(current))continue;
   const other=id[0]===current?id[1]:id[0];
   if(!visited.has(other)){visited.add(other);pending.push(other);}
  }
 }
 return visited.has(to);
};
const sameConnectivity=(original,proposed)=>pairs.every(([a,b])=>connected(a,b,original)===connected(a,b,proposed));

test('greedy forests agree with enumerated minimum building costs on every four-vertex graph over two weights',()=>{
 const weights=[null,1,2];
 for(let config=0;config<weights.length**pairs.length;config++){
  const edges=pairs.flatMap((id,i)=>{
   const weight=weights[Math.floor(config/3**i)%3];
   return weight===null?[]:[[id,weight]];
  });
  let best=Infinity;
  for(let mask=0;mask<2**edges.length;mask++){
   const candidate=edges.filter((_,i)=>mask&(1<<i));
   if(sameConnectivity(edges,candidate))best=Math.min(best,candidate.reduce((total,[,cost])=>total+cost,0));
  }
  const forest=traceMountainTree(vertices,edges,null);
  assert.ok(sameConnectivity(edges,forest.chosen));
  assert.equal(forest.total,best,config);
  assert.equal(forest.chosen.length,vertices.length-forest.groups.length,config);
  for(const root of vertices){
   const part=traceMountainTree(vertices,edges,root);
   const group=forest.groups.find(nodes=>nodes.includes(root));
   assert.deepEqual([...part.visited].sort(),group);
   assert.equal(part.total,forest.chosen.filter(([id])=>group.includes(id[0])).reduce((total,[,cost])=>total+cost,0),config);
  }
 }
});

test('valid alternatives, cycles, path costs and disconnected forests are visible in the reports',()=>{
 assert.match(runMountainPrim([2]).lines[0],/候補は AB・AC/);
 assert.match(runMountainKruskal([2,0,1]).lines.at(-1),/AC はすでにつながった集落の間に輪を作ります/);
 assert.match(runMountainKruskal([2,1,4]).lines.at(-2),/総建設費 7/);
 assert.match(runMountainTreeCompare([0,1]).lines[1],/A→B→D で費用 6。全候補なら A→D で費用 5/);
 assert.match(runMountainTreeForest([0,1]).lines[1],/A・B・C と D・E の二つの木.*総建設費 6/);
});

test('every selection agrees with quest progression and both tied orders restore',()=>{
 const id='mountain-spanning-work',trials=[runMountainPrim,runMountainKruskal,runMountainTreeCompare,runMountainTreeForest];
 function sequences(pool){
  return [[],...pool.flatMap(card=>sequences(pool.filter(other=>other!==card)).map(order=>[card,...order]))];
 }
 for(const [stage,trial] of trials.entries()){
  const options=Array.from({length:stage<2?6:3},(_,i)=>i);
  const inputs=stage<2?sequences(options):Array.from({length:2**options.length},(_,mask)=>options.filter(i=>mask&(1<<i)));
  for(const input of inputs)assert.equal(trial(input).ok,checkNewEntrance(id,stage,input),`${stage}: ${input}`);
 }
 assert.equal(validNewEntranceDrafts({[id]:[[1,2,4],[2,1,4]]},{[id]:[1]}),true);
});
