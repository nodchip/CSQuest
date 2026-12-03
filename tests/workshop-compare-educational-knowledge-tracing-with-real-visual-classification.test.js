import {replayWorkshopExperiment} from '../src/workshop-experiments.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import {WorkshopTeachingAndVision} from '../src/workshop-compare-educational-knowledge-tracing-with-real-visual-classification.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=WorkshopTeachingAndVision;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[0,2,1]);
 assert.deepEqual(trials.tutor.run([trials.tutor.answer].flat()).plot.rows.map(r=>r[2]),["9/10","1/5"]);
 assert.deepEqual(trials.education.run([trials.education.answer].flat()).plot.rows.map(r=>r[2]),["一回の正誤を、その人の能力の確定にしない","本人が選び直せるようにする"]);
 assert.deepEqual(trials.vision.run([trials.vision.answer].flat()).plot.rows.map(r=>r[2]),["別の書き手の誤分類","推定で、どの実際の練習に役立ったか"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-compare-educational-knowledge-tracing-with-real-visual-classification';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='curriculum-ai-machine-learning')?.available.includes(id)??false;
 assert.equal(visible(["workshop-match-learning-methods-to-the-kind-of-evidence-and-task"]),false);
 assert.equal(visible(["workshop-choose-evaluation-for-support-allocation-and-cost-forecasting"]),true);
 assert.equal(newEntrances[id].scenarios.length,3);
 Object.values(WorkshopTeachingAndVision).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});

test('trial results determine advancement',()=>{
 const id="workshop-compare-educational-knowledge-tracing-with-real-visual-classification";
 const trials=[[[["run"],"今回の結果を見たあとの見込み 60%"],[["outcome:wrong","run"],"今回の結果を見たあとの見込み 4%"],[["seen:ready","run"],"今回の結果を見たあとの見込み 27%"],[["outcome:right","run"],"今回の結果を見たあとの見込み 93%"]],[[["run"],"当たった札 49／90"],[["which:learned","run"],"当たった札 89／90"],[["number:five","run"],"当たった札 29／30"]],[[["run"],"次の練習でもできるか確かめる"],[["use:image","run"],"別の書き手の札を追加して確かめる"]]];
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
