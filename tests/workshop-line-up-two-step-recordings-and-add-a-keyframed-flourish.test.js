import {replayWorkshopExperiment} from '../src/workshop-experiments.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import {layerRecordedSteps} from '../src/workshop-line-up-two-step-recordings-and-add-a-keyframed-flourish.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=layerRecordedSteps;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[0,0]);
 assert.deepEqual(trials.align.run([trials.align.answer].flat()).plot.rows.map(r=>r[2]),["舞台の左の目印","舞台の右の目印","舞台の左の目印"]);
 assert.deepEqual(trials.overlay.run([trials.overlay.answer].flat()).plot.rows.map(r=>r[2]),["重み0.75","重み0.25","腕だけに後から加える"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-line-up-two-step-recordings-and-add-a-keyframed-flourish';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='curriculum-git-animation')?.available.includes(id)??false;
 assert.equal(visible(["workshop-keep-a-sleeve-round-while-two-joints-twist"]),false);
 assert.equal(visible(["workshop-blend-face-shapes-and-correct-an-elbow-by-its-pose"]),true);
 assert.equal(newEntrances[id].scenarios.length,2);
 Object.values(layerRecordedSteps).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});

test('trial results determine advancement',()=>{
 const id="workshop-line-up-two-step-recordings-and-add-a-keyframed-flourish";
 const trials=[[[["blend","run"],"床についた足 位置と向きがずれる"],[["align","blend","run"],"床についた足 左足が着いたまま"],[["right","blend","run"],"床についた足 両足が浮く"]],[[["blend","run"],"腕を上げた角度 30°"],[["all","blend","run"],"足を上げた高さ 0.2"],[["arm","blend","run"],"腕を上げた角度 40°"]]];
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
