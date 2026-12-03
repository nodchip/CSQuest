import {replayWorkshopExperiment} from '../src/workshop-experiments.js';
import {test} from 'node:test';
import assert from 'node:assert/strict';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {readUncommittedTimeline,snapshotTimeline,staffTransactions,runAcidRules,runDirtyRead,runSnapshot,runStaffTransactions,selectedAcidRules} from '../src/valley-transaction-rules.js';

test('ACID の対策を故障した記録と比較し、同じ性質の矛盾する選択を拒む',()=>{
 const results=selectedAcidRules([0,2,3,5]);
 assert.deepEqual(results.map(item=>item.broken.after),['北2・南1','北-1・南7','在庫1','再起動後4']);
 assert.deepEqual(results.map(item=>item.protectedTrial.after),['北5・南1','北1・南5','在庫0','再起動後7']);
 assert.equal(runAcidRules([0,2,3,5]).ok,true);
 assert.equal(runAcidRules([0,2,3,4,5]).ok,false);
 assert.equal(runAcidRules([0,1,2,3]).ok,false);
});

test('未確定中の観測、確定後の再読、検索範囲の変化を水準ごとに比べる',()=>{
 assert.deepEqual([0,1,2,3].map(readUncommittedTimeline),[[5,1,5],[5,5,5],[5,5,5],[5,5,5]]);
 assert.deepEqual(snapshotTimeline(1),{quantities:[5,4],ranges:[['S1'],['S1','S4']]});
 assert.deepEqual(snapshotTimeline(2),{quantities:[5,5],ranges:[['S1'],['S1']]});
 assert.deepEqual(snapshotTimeline(3),snapshotTimeline(2));
});

test('別々の行への変更も両方が休憩する場合は直列化できず、再試行では担当が残る',()=>{
 assert.deepEqual(staffTransactions(2),{northSaw:['北','南'],southSaw:['北','南'],conflict:false,beforeRetry:[],final:[]});
 assert.deepEqual(staffTransactions(3),{northSaw:['北','南'],southSaw:['北','南'],conflict:true,beforeRetry:['南'],final:['南']});
});

test('５つの段階で選んだ対策・分離水準が一致する必要がある',()=>{
 const id='valley-transaction-rules',steps=newEntrances[id].scenarios;
 const trials=[runAcidRules,runDirtyRead,choice=>runSnapshot(choice,1),choice=>runSnapshot(choice,2),runStaffTransactions];
 assert.equal(steps.length,trials.length);
 for(const [index,step] of steps.entries()){
  assert.equal(checkNewEntrance(id,index,step.answer),true);
  assert.equal(trials[index](step.answer).ok,true);
  assert.equal(checkNewEntrance(id,index,[]),false);
  assert.equal(trials[index]([]).ok,false);
 }
});

test('trial results determine advancement',()=>{
 const id="valley-transaction-rules";
 const trials=[[[["run"],"北2・南1"],[["rules:safe","run"],"北5・南1"],[["case:consistency","rules:bare","run"],"北-1・南7"],[["rules:safe","run"],"北1・南5"],[["case:isolation","rules:bare","run"],"在庫1"],[["rules:safe","run"],"在庫0"],[["case:durability","rules:bare","run"],"再起動後4"],[["rules:safe","run"],"再起動後7"]],[[["run"],"書きかけた間に読んだ束数 1"],[["rule:each","run"],"書きかけた間に読んだ束数 5"]],[[["run"],"四束で確定した後の読み直し 4"],[["rule:copy","run"],"四束で確定した後の読み直し 5"]],[[["run"],"S4の札を足した後に見つけた札 S1、S4"],[["rule:copy","run"],"S4の札を足した後に見つけた札 S1"],[["rule:order","run"],"S4の札を足した後に見つけた札 S1"]],[[["run"],"係が誰もいない"],[["rule:order","run"],"南の係は確かめ直して持ち場に残る"]]];
 for(const [stage,comparisons] of trials.entries()){
  const actions=[];
  assert.equal(replayWorkshopExperiment(id,stage,actions).done,false);
  for(const [i,[trial,expected]] of comparisons.entries()){
   actions.push(...trial);
   const view=replayWorkshopExperiment(id,stage,actions);
   assert.ok(view.observations.at(-1).includes(expected),view.observations.at(-1));
   assert.equal(view.done,i===comparisons.length-1);
  }
 }
});
