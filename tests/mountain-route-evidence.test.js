import test from 'node:test';
import assert from 'node:assert/strict';
import {checkNewEntrance,validNewEntranceDrafts} from '../src/new-entrances.js';
import {planRoadDistances,runMountainFloyd,runMountainFloydCycle,runMountainPredecessors,runMountainSettlements} from '../src/mountain-route-evidence.js';

test('all-pairs route classifications and reconstructed costs agree with independent small-graph searches',()=>{
 const nodes=['A','B','C'],pairs=nodes.flatMap(a=>nodes.filter(b=>a!==b).map(b=>[a,b]));
 function weights(edges,from,to,visited=new Set([from])){
  if(from===to)return [0];
  return edges.filter(([a,b])=>a===from&&!visited.has(b)).flatMap(([,b,w])=>weights(edges,b,to,new Set([...visited,b])).map(cost=>w+cost));
 }
 const configurations=[null,-2,0,3];
 for(let config=0;config<configurations.length**pairs.length;config++){
  const edges=pairs.flatMap(([a,b],i)=>{
   const w=configurations[Math.floor(config/4**i)%4];
   return w===null?[]:[[a,b,w]];
  });
  const cyclic=nodes.filter(start=>edges.some(([a,b,w])=>a===start&&weights(edges,b,start).some(cost=>cost+w<0)));
  const trial=planRoadDistances(nodes,edges);
  for(const from of nodes)for(const to of nodes){
   const costs=weights(edges,from,to),result=trial.result(from,to);
   if(cyclic.some(via=>weights(edges,from,via).length&&weights(edges,via,to).length)){
    assert.equal(result.kind,'unbounded',config);
   }else if(!costs.length){
    assert.equal(result.kind,'unreachable',config);
   }else{
    assert.equal(result.kind,'finite',config);
    assert.equal(result.cost,Math.min(...costs),config);
    assert.equal(result.path[0],from);
    assert.equal(result.path.at(-1),to);
    assert.equal(new Set(result.path).size,result.path.length);
    assert.equal(result.path.slice(1).reduce((sum,place,i)=>sum+edges.find(([a,b])=>a===result.path[i]&&b===place)[2],0),result.cost);
   }
  }
 }
});

test('the adventure contrasts nonnegative settlement, route reconstruction and reachable negative cycles',()=>{
 assert.match(runMountainSettlements([0,1]).lines[1],/A より小さい時間の地点が残っています/);
 assert.match(runMountainSettlements([0,2,1,3]).lines.at(-1),/最短時間は 5 分/);
 assert.match(runMountainPredecessors([0,1,2,3]).lines[1],/G→A→B→S.*S→B→A→G/);
 assert.match(runMountainFloyd([0,2,3]).lines.join(' '),/最小費用 3。道順 S→B→A→G.*費用 4 で早く確定/);
 assert.match(runMountainFloydCycle([0,1,2]).lines.join(' '),/S→G は費用を下げ続けられます。 Z→G は最小費用 6.*S→Z は到着できません/);
});

test('all scene options agree with progression and saved route choices',()=>{
 const id='mountain-route-evidence',runs=[runMountainSettlements,runMountainPredecessors,runMountainFloyd,runMountainFloydCycle];
 function sequences(pool){
  return [[],...pool.flatMap(card=>sequences(pool.filter(other=>other!==card)).map(order=>[card,...order]))];
 }
 for(const [index,run] of runs.entries()){
  const length=[5,4,5,5][index],choices=Array.from({length},(_,i)=>i);
  const inputs=index<2?sequences(choices):Array.from({length:2**length},(_,mask)=>choices.filter(i=>mask&(1<<i)));
  for(const input of inputs)assert.equal(run(input).ok,checkNewEntrance(id,index,input),`scene ${index}: ${input}`);
 }
 assert.equal(validNewEntranceDrafts({[id]:[[0,2,1,3]]},{[id]:[0,1]}),true);
});
