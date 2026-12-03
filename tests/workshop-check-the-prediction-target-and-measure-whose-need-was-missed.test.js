import {replayWorkshopExperiment} from '../src/workshop-experiments.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import {AssistanceBiasAudit} from '../src/workshop-check-the-prediction-target-and-measure-whose-need-was-missed.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=AssistanceBiasAudit;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[0,0,2]);
 assert.deepEqual(trials.proxy.run([trials.proxy.answer].flat()).plot.rows.map(r=>r[2]),["費用が同じでも必要性は違った","費用はアクセスの違いにも影響される"]);
 assert.deepEqual(trials.measure.run([trials.measure.answer].flat()).plot.rows.map(r=>r[3]),["5","25","30"]);
 assert.deepEqual(trials.remedy.run([trials.remedy.answer].flat()).plot.rows.map(r=>r[2]),["全ての施設で効果を実測してはいない","集団と時期が変わると結果も変わり得る"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-check-the-prediction-target-and-measure-whose-need-was-missed';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='curriculum-ai-social-effects')?.available.includes(id)??false;
 assert.equal(visible(["workshop-define-an-ai-assistance-task-around-need-and-check-its-performance"]),false);
 assert.equal(visible(["workshop-clean-support-records-and-keep-track-of-whose-data-is-missing"]),true);
 assert.equal(newEntrances[id].scenarios.length,3);
 Object.values(AssistanceBiasAudit).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});

test('trial results determine advancement',()=>{
 const id="workshop-check-the-prediction-target-and-measure-whose-need-was-missed";
 const trials=[[[["run"],"必要な家に届く割合 70／100"],[["target:need","run"],"必要な家に届く割合 90／100"]],[[["run"],"必要な家に届く割合 45／50"],[["village:hill","run"],"必要な家に届く割合 25／50"],[["village:both","run"],"必要な家に届く割合 70／100"]],[[["run"],"必要な家に届く割合 45／50"],[["village:hill","run"],"必要な家に届く割合 25／50"],[["village:river","target:need","run"],"必要な家に届く割合 47／50"],[["village:hill","run"],"必要な家に届く割合 43／50"]]];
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
