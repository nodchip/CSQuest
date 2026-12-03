import {replayWorkshopExperiment} from '../src/workshop-experiments.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import {WorkshopReadinessProblem} from '../src/workshop-define-an-ai-assistance-task-around-need-and-check-its-performance.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=WorkshopReadinessProblem;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[0,2,1]);
 assert.deepEqual(trials.target.run([trials.target.answer].flat()).plot.rows.map(r=>r[2]),["翌年の支払い","後で別に確認した支援の必要性"]);
 assert.deepEqual(trials.pipeline.run([trials.pipeline.answer].flat()).plot.rows.map(r=>r[2]),["後日の結果は入力から除く","期間と単位をそろえる","候補順位を人が調べられる形にする"]);
 assert.deepEqual(trials.check.run([trials.check.answer].flat()).plot.rows.map(r=>r[1]),["後で必要だと分かった人のうち、先に候補にできた人","候補にした人のうち、後で必要だと分かった人","同じ上限で、後の期間と集団別に比較"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-define-an-ai-assistance-task-around-need-and-check-its-performance';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='curriculum-ai-social-effects')?.available.includes(id)??false;
 assert.equal(visible(["workshop-compare-statistical-digit-classifiers-on-the-same-held-out-tags"]),false);
 assert.equal(visible(["workshop-train-and-check-a-convolutional-network-on-written-digits"]),true);
 assert.equal(newEntrances[id].scenarios.length,3);
 Object.values(WorkshopReadinessProblem).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});

test('trial results determine advancement',()=>{
 const id="workshop-define-an-ai-assistance-task-around-need-and-check-its-performance";
 const trials=[[[["run"],"連絡の候補 E、B"],[["task:need","run"],"そのうち後で必要だったと分かった人数 2"]],[[["run"],"あとからの返事 まだ知らない"],[["paper:later","run"],"連絡のあとでしか使えない"],[["paper:before","case:b","run"],"先に使える帳面か 使える"],[["paper:later","case:d","run"],"あとからの返事 助けを必要とした"]],[[["run"],"西・東で見つけた内訳 1／1、0／2"],[["time:later","run"],"必要な人から見つけた人 1／3"],[["limit:3","run"],"必要な人から見つけた人 3／3"],[["rule:money","run"],"西・東で見つけた内訳 1／2、0／1"]]];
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
