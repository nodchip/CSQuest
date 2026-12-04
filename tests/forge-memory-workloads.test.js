import {replayWorkshopExperiment} from '../src/workshop-experiments.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import {
 decodeMemoryAddress,forgeMemoryTraces,memoryTechnologyMarkup,memoryWorkloadTrials,summarizeBanks,traceDirectCache,
} from '../src/forge-memory-workloads.js';
import {forgeStationQuestGroups} from '../src/forge-station-quest-groups.js';
import {checkNewEntrance,newEntrances} from '../src/new-entrances.js';

const id='forge-memory-workloads';

test('16ビットの番地をタグ、組、まとまり内の位置に分ける',()=>{
 assert.deepEqual(decodeMemoryAddress(54,4,4),{block:13,offset:2,index:1,tag:3});
 for(const bytes of [4,8]){
  for(const address of [0,3,4,15,16,54,65535]){
   const {tag,index,offset}=decodeMemoryAddress(address,bytes,4);
   assert.equal((tag*4+index)*bytes+offset,address);
   assert.ok(index>=0&&index<4&&offset>=0&&offset<bytes);
  }
 }
 assert.match(memoryWorkloadTrials.address.run([0]).lines[1],/上の12ビット/);
 assert.match(memoryTechnologyMarkup(),/キャッシュ.*SRAM[\s\S]*主記憶.*DRAM[\s\S]*記録装置.*SSD/);
});

test('命令とデータの割合により、共通と分離の優劣が逆転する',()=>{
 const sharedA=traceDirectCache(forgeMemoryTraces.A),splitA=traceDirectCache(forgeMemoryTraces.A,{separate:true});
 const sharedB=traceDirectCache(forgeMemoryTraces.B),splitB=traceDirectCache(forgeMemoryTraces.B,{separate:true});
 assert.deepEqual([sharedA.misses,splitA.misses,sharedB.misses,splitB.misses],[8,2,3,7]);
 assert.deepEqual([sharedA.mean,splitA.mean,sharedB.mean,splitB.mean],[21,6,8.5,18.5]);
 assert.deepEqual(sharedB.access.map(entry=>entry.hit),[false,false,true,true,true,true,false,true]);
 for(const result of [sharedA,splitA,sharedB,splitB]){
  const {I,D}=result.samples;
  assert.equal(result.mean,(I.total*I.mean+D.total*D.mean)/(I.total+D.total));
  assert.equal(result.time,result.mean*(I.total+D.total));
 }
 assert.equal(traceDirectCache([]).mean,null);
 assert.deepEqual(memoryWorkloadTrials.instruction.run([2]).plot.rows.at(-1),['全体','8.50 ns','18.50 ns']);
});

test('同じ総容量で転送する量を変え、ミス1回の費用と回数を両方数える',()=>{
 const result=memoryWorkloadTrials.block.run([1]);
 assert.equal(result.ok,true);
 assert.match(result.lines[0],/ミス 4 回 × 12 ns.*56 ns/);
 assert.match(result.lines[1],/ミス 2 回 × 16 ns.*40 ns/);
});

test('4バンクで早く終えられるのは競合や依存がない場合',()=>{
 assert.deepEqual(summarizeBanks().map(({one,four,first})=>[one,four,first]),
  [[32,11,4],[32,32,4],[32,32,4]]);
 const result=memoryWorkloadTrials.banks.run([1]);
 assert.deepEqual(result.plot.rows[0],['連続した住所',32,11]);
 assert.match(result.lines[1],/0\.25件／刻と約0\.73件／刻/);
});

test('6段階の選択と進行判定が一致し、遅延の依頼の達成後に開く',()=>{
 const trials=Object.values(memoryWorkloadTrials);
 const quest=newEntrances[id];
 assert.equal(quest.scenarios.length,6);
 for(const [index,trial] of trials.entries()){
  const stage=quest.scenarios[index];
  assert.ok(replayWorkshopExperiment("forge-memory-workloads",index,[]));
  for(const selection of [[],[0],[1],[2],[3],[0,1],[0,0]]){
   assert.equal(trial.run(selection).ok,checkNewEntrance(id,index,selection));
  }
 }
 const available=(completed,endgame)=>forgeStationQuestGroups('forge',completed,endgame)
  .find(group=>group.id==='cpu').available.includes(id);
 assert.equal(available([],true),false);
 assert.equal(available(['forge-memory-latencies'],true),true);
 assert.equal(available(['forge-memory-latencies'],false),false);
 assert.equal(available([id],false),true);
});
