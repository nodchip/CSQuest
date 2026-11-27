import test from 'node:test';
import assert from 'node:assert/strict';
import {
 measureMemoryWalks,memoryProcessingPlans,memoryProcessingTrials,memoryWalks,walkRecordLinks,
} from '../src/forge-memory-processing.js';
import {checkNewEntrance,newEntrances} from '../src/new-entrances.js';
import {forgeStationQuestGroups} from '../src/forge-station-quest-groups.js';

const id='forge-memory-processing';

test('専用の作業行で AND と OR を作り、誤った定数や保存順を受け付けない',()=>{
 const {and,or}=memoryProcessingPlans;
 assert.match(and.run(and.answer).lines[1],/多数決は 1000/);
 assert.match(or.run(or.answer).lines[1],/多数決は 1110/);
 const withOne=[1,3,2,0,4];
 assert.equal(and.run(withOne).ok,false);
 assert.match(and.run(withOne).lines[1],/多数決は 1110.*求める値は 1000/);
 assert.equal(or.run([5,4,1,2,3]).ok,false);
 assert.match(memoryProcessingTrials.traffic.run([1]).lines[0],/３行、記憶の中では０行/);
});

test('同じ数の番地を一度ずつたどり、どちらの順でも結果が一致する',()=>{
 const {sequence,shuffled}=memoryWalks(128);
 assert.notDeepEqual(sequence,shuffled);
 for(const arrangement of [sequence,shuffled]){
  const seen=new Set();
  let position=0;
  for(let index=0;index<arrangement.length;index++){
   seen.add(position);
   position=arrangement[position];
  }
  assert.equal(seen.size,128);
  assert.deepEqual(walkRecordLinks(arrangement),{position:0,checksum:8128});
 }
});

test('実測は計る順を交互にし、時間の逆転や不明な値を捨てる',()=>{
 let tick=0;
 const result=measureMemoryWalks(()=>tick++,32);
 assert.equal(result.checksum,496);
 assert.deepEqual(result.samples.map(sample=>sample.first),['sequence','shuffled','sequence','shuffled']);
 assert.ok(result.samples.every(sample=>sample.sequence===1&&sample.shuffled===1));
 assert.equal(measureMemoryWalks(()=>tick--,32),null);
 assert.equal(measureMemoryWalks(()=>NaN,32),null);
 assert.ok(measureMemoryWalks().samples.every(sample=>sample.sequence>=0&&sample.shuffled>=0));
 assert.match(memoryProcessingTrials.penalty.run([1]).lines[0],/全体で 68 ns/);
 assert.match(memoryProcessingTrials.penalty.run([1]).lines[1],/全体で 158 ns/);
});

test('６段階の判定は操作と一致し、記録の復旧を終えると開く',()=>{
 const trials=[...Object.values(memoryProcessingPlans),...Object.values(memoryProcessingTrials)];
 const quest=newEntrances[id];
 assert.equal(quest.scenarios.length,6);
 for(const [index,trial] of trials.entries()){
  const stage=quest.scenarios[index];
  assert.match(stage.operationTrial,/^ar-processing-/);
  for(const selection of [[],[0],[1],[2],[4],[0,1],[0,0],stage.answer,stage.answer.toReversed()]){
   assert.equal(trial.run(selection).ok,checkNewEntrance(id,index,selection));
  }
 }
 const available=(completed,endgame)=>forgeStationQuestGroups('forge',completed,endgame)
  .find(group=>group.id==='cpu').available.includes(id);
 assert.equal(available(['forge-memory-maintenance'],true),false);
 assert.equal(available(['forge-memory-recovery'],true),true);
 assert.equal(available(['forge-memory-recovery'],false),false);
 assert.equal(available([id],false),true);
});
