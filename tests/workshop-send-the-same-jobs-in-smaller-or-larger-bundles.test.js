import {replayWorkshopExperiment} from '../src/workshop-experiments.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import {batchingThroughputAndCommunication} from '../src/workshop-send-the-same-jobs-in-smaller-or-larger-bundles.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=batchingThroughputAndCommunication;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[1,0,2]);
 assert.deepEqual(trials.batches.run([trials.batches.answer].flat()).plot.rows.map(r=>r[2]),["256","256","全件が一致"]);
 assert.deepEqual(trials.measure.run([trials.measure.answer].flat()).plot.rows.map(r=>r[3]),["6.58 ms","2.22 ms"]);
 assert.deepEqual(trials.fix.run([trials.fix.answer].flat()).plot.rows.map(r=>r[1]),["総処理量、待ち、送付と返答の回数","最初の札を貯める時間、遅い人の応答","一束に入る仕事の数、近くの記録を使えるか、ほかの仕事と同じ道具を取り合うか"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-send-the-same-jobs-in-smaller-or-larger-bundles';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='test-the-workshops-parallel-designs')?.available.includes(id)??false;
 assert.equal(visible(["workshop-estimate-workbench-space-before-running-the-jobs"]),false);
 assert.equal(visible(["workshop-generate-orders-that-might-overfill-the-waiting-shelf"]),true);
 assert.equal(newEntrances[id].scenarios.length,3);
 Object.values(batchingThroughputAndCommunication).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});

test('trial results determine advancement',()=>{
 const id="workshop-send-the-same-jobs-in-smaller-or-larger-bundles";
 const trials=[[[["bundle:1","run"],"使いが出た回数 256回"],[["bundle:16","run"],"使いが出た回数 16回"]],[[["bundle:4","run"],"最後の返事 448刻"],[["bundle:16","run"],"最初の返事 19刻"],[["bundle:8","run"],"最後の返事 352刻"]],[[["rule:full","run"],"最初の返事 22刻"],[["rule:deadline","run"],"最初の返事 6刻"]]];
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
