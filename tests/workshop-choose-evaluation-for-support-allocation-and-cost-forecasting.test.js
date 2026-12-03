import {replayWorkshopExperiment} from '../src/workshop-experiments.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import {WorkshopHealthAndEconomics} from '../src/workshop-choose-evaluation-for-support-allocation-and-cost-forecasting.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=WorkshopHealthAndEconomics;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[0,0,2]);
 assert.deepEqual(trials.support.run([trials.support.answer].flat()).plot.rows.map(r=>r[2]),["同じ予測でも必要性が異なる集団があった","支援への選定を運用で確認する必要がある"]);
 assert.deepEqual(trials.power.run([trials.power.answer].flat()).plot.rows.map(r=>r[2]),["必要分を用意する計画の候補","曜日の繰り返しを表す候補","準備が足りない場合の負担"]);
 assert.deepEqual(trials.metrics.run([trials.metrics.answer].flat()).plot.rows.map(r=>r[2]),["必要な人の取りこぼしと集団別の結果","予測値のずれと過小・過大の負担"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-choose-evaluation-for-support-allocation-and-cost-forecasting';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='curriculum-ai-machine-learning')?.available.includes(id)??false;
 assert.equal(visible(["workshop-copy-a-demonstration-and-test-two-possible-reward-explanations"]),false);
 assert.equal(visible(["workshop-match-learning-methods-to-the-kind-of-evidence-and-task"]),true);
 assert.equal(newEntrances[id].scenarios.length,3);
 Object.values(WorkshopHealthAndEconomics).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});

test('trial results determine advancement',()=>{
 const id="workshop-choose-evaluation-for-support-allocation-and-cost-forecasting";
 const trials=[[[["run"],"頼まれた仕事を始められる"],[["job:light","run"],"頼まれたものとは違う返事"],[["kind:strength","run"],"測った強さと、予想した強さの差"]],[[["run"],"必要な家に届いた数 2／5"],[["clue:cold","run"],"必要な家に届いた数 4／5"]],[[["run"],"ずれの大きさの平均 0.4287"],[["previous:week","run"],"ずれの大きさの平均 0.5020"],[["scope:peak","run"],"見込みが少なかった刻 14"]]];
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
