import test from 'node:test';
import assert from 'node:assert/strict';
import {forgeDramTrials,forgePrefetchTrials,runForgeDram,simulateForgePrefetch} from '../src/forge-memory-maintenance.js';
import {checkNewEntrance,newEntrances} from '../src/new-entrances.js';
import {forgeStationQuestGroups} from '../src/forge-station-quest-groups.js';

const id='forge-memory-maintenance';
const command=(kind,value)=>({kind,value});

test('開いた行の二つの列を読め、他の行に移る前に行を閉じる',()=>{
 const result=runForgeDram([command('activate',0),command('read',0),command('read',1),command('close')]);
 assert.deepEqual(result.reads,[3,5]);
 assert.deepEqual([result.open,result.elapsed,result.rejected],[null,6,0]);
 const wrong=runForgeDram([command('read',1),command('activate',0),command('activate',1),command('read',1)]);
 assert.equal(wrong.rejected,2);
 assert.deepEqual(wrong.reads,[5]);
});

test('書込みは対象行に残り、行を閉じて行うリフレッシュで値は変わらない',()=>{
 const result=runForgeDram([
  command('write',0),command('close'),command('activate',1),command('read',0),
  command('refresh'),command('close'),command('refresh'),command('activate',0),command('read',0),
 ],0);
 assert.deepEqual(result.rows,[[42,5],[7,9]]);
 assert.deepEqual(result.reads,[7,42]);
 assert.deepEqual([result.rejected,result.refreshes,result.elapsed],[1,1,14]);
});

test('先読みが当たる列と追い出しを増やす列を区別する',()=>{
 const trials=[
  ['off','near',2,2],['next','near',1,2],['off','far',2,2],['next','far',6,12],
 ];
 for(const [mode,trace,misses,fetches] of trials){
  const result=simulateForgePrefetch(mode,trace);
  assert.deepEqual([result.misses,result.fetches],[misses,fetches]);
 }
 const trace=simulateForgePrefetch('next','far').events;
 assert.deepEqual(trace.slice(0,3).map(({kind,block,evicted,cache})=>[kind,block,evicted,cache]),[
  ['demand',0,null,[0]],['prefetch',1,null,[0,1]],['demand',2,0,[1,2]],
 ]);
 assert.match(forgePrefetchTrials.next.run([1]).lines[1],/命中/);
 assert.match(forgePrefetchTrials.next.run([2]).lines[1],/棚にない/);
});

test('手順と単一選択が進行判定に一致し、記憶棚の依頼の後に開く',()=>{
 const trials=[...Object.values(forgeDramTrials),...Object.values(forgePrefetchTrials)];
 assert.equal(newEntrances[id].scenarios.length,6);
 for(const [index,trial] of trials.entries()){
  const {answer,operationTrial}=newEntrances[id].scenarios[index];
  assert.match(operationTrial,/^ar-maintenance-/);
  for(const selection of [[],[0],[1],[2],[0,0],[99],answer,answer.toReversed(),[...answer,0]]){
   assert.equal(trial.run(selection).ok,checkNewEntrance(id,index,selection));
  }
 }
 const available=(completed,endgame)=>forgeStationQuestGroups('forge',completed,endgame)
  .find(group=>group.id==='cpu').available.includes(id);
 assert.equal(available(['forge-memory-latencies'],true),false);
 assert.equal(available(['forge-memory-workloads'],true),true);
 assert.equal(available(['forge-memory-workloads'],false),false);
 assert.equal(available([id],false),true);
});
