import {replayWorkshopExperiment} from '../src/workshop-experiments.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import {FairLearningAuditCouncil} from '../src/workshop-explain-fairness-and-privacy-from-sampling-through-reporting.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=FairLearningAuditCouncil;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[0,1,0]);
 assert.deepEqual(trials.prepare.run([trials.prepare.answer].flat()).plot.rows.map(r=>r[2]),["評価資料の集まり方に偏り","別の資料でも集まり方を点検"]);
 assert.deepEqual(trials.models.run([trials.models.answer].flat()).plot.rows.map(r=>r[1]),["同じ標本と定義で、集団別の誤りを測る","本人の意思や利用機会、人が見直せるかを考える","そもそも写真の分類が必要かを調べる"]);
 assert.deepEqual(trials.present.run([trials.present.answer].flat()).plot.rows.map(r=>r[2]),["母数を示し、少数や再識別への配慮","誰にどう誤ったかを隠し得る"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-explain-fairness-and-privacy-from-sampling-through-reporting';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='curriculum-ai-machine-learning')?.available.includes(id)??false;
 assert.equal(visible(["workshop-learn-from-self-play-and-measure-a-retail-association"]),false);
 assert.equal(visible(["workshop-read-real-recommender-data-with-privacy-and-coverage-in-mind"]),true);
 assert.equal(newEntrances[id].scenarios.length,3);
 Object.values(FairLearningAuditCouncil).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});

test('trial results determine advancement',()=>{
 const id="workshop-explain-fairness-and-privacy-from-sampling-through-reporting";
 const trials=[[[["run"],"残った見取り図 56"],[["select:sharp","run"],"残った見取り図 50"],[["place:hill","run"],"残った見取り図 10"],[["select:all","run"],"残った見取り図 20"]],[[["run"],"間違いと調べた数 10／76"],[["span:hill","run"],"間違いと調べた数 5／20"],[["time:night","run"],"間違いと調べた数 3／8"]],[[["run"],"当番名が見える"],[["view:totals","run"],"小さい区分をまとめたことを添える"],[["view:one","run"],"違いが合計に隠れる"]]];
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
