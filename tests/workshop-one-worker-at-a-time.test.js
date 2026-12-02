import {replayWorkshopExperiment} from '../src/workshop-experiments.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import {workshopOneWorkerAtATimeTrials} from '../src/workshop-one-worker-at-a-time.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=workshopOneWorkerAtATimeTrials;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[1,0,2,1]);
 assert.deepEqual(trials.states.run([trials.states.answer].flat()).plot.rows.map(r=>r[1]),["3","4"]);
 assert.deepEqual(trials.counterexample.run([trials.counterexample.answer].flat()).plot.rows.map(r=>r[1]),["空き","北","北、南"]);
 assert.deepEqual(trials.refinement.run([trials.refinement.answer].flat()).plot.rows.map(r=>r[1]),["空き","北","北","空き","南"]);
 assert.deepEqual(trials.refinement.run([trials.refinement.answer].flat()).plot.rows.map(r=>r[2]),["なし","北","北","なし","南"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-one-worker-at-a-time';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='formal-practice')?.available.includes(id)??false;
 assert.equal(visible(["workshop-same-choice-after-mapping"]),false);
 assert.equal(visible(["workshop-preserved-receipts","workshop-possible-path-conditions"]),true);
 assert.equal(newEntrances[id].scenarios.length,4);
 Object.values(workshopOneWorkerAtATimeTrials).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});

test('trial results determine advancement',()=>{
 const id="workshop-one-worker-at-a-time";
 const trials=[[[["run"],"一人までの決まり 合う"],[["start:both","run"],"一人までの決まり 合わない"]],[[["run"],"見つけた状態 3通り"],[["rule:loose","run"],"見つけた状態 4通り"]],[[["north","run"],"台にいる人 北"],[["south","run"],"台にいる人 北、南、一人までの決まり 合わない"]],[[["north","run"],"担当札 北、台にいる人 北"],[["south","run"],"南は空くまで待つ"],[["leave","run"],"担当札 なし、台にいる人 空き"],[["south","run"],"担当札 南、台にいる人 南"]]];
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
