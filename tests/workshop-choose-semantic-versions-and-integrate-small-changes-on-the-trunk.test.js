import {replayWorkshopExperiment} from '../src/workshop-experiments.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import {semverAndTrunkBasedRefactoringPolicy} from '../src/workshop-choose-semantic-versions-and-integrate-small-changes-on-the-trunk.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=semverAndTrunkBasedRefactoringPolicy;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[0,2]);
 assert.deepEqual(trials.observe.run([trials.observe.answer].flat()).plot.rows.map(r=>r[1]),["パッチを増やす例は1.4.3","マイナーを増やす例は1.5.0","メジャーを増やす例は2.0.0"]);
 assert.deepEqual(trials.review.run([trials.review.answer].flat()).plot.rows.map(r=>r[1]),["本流へ頻繁に取り込み、共有版の検査を確認","安定版の互換性と同じ約束を自動で推定しない","小さな内部変更や互換性の入口と分けて実施"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-choose-semantic-versions-and-integrate-small-changes-on-the-trunk';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='curriculum-se-refactoring')?.available.includes(id)??false;
 assert.equal(visible(["workshop-rename-a-bound-symbol-with-editor-support-and-check-static-diagnostics"]),false);
 assert.equal(visible(["workshop-decide-when-repeated-change-costs-justify-a-small-refactor"]),true);
 assert.equal(newEntrances[id].scenarios.length,2);
 Object.values(semverAndTrunkBasedRefactoringPolicy).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});

test('trial results determine advancement',()=>{
 const id="workshop-choose-semantic-versions-and-integrate-small-changes-on-the-trunk";
 const trials=[[[["run"],"次の印 1.4.3"],[["change:add","run"],"次の印 1.5.0"],[["change:break","run"],"次の印 2.0.0"]],[[["run"],"そろえた版で試す"],[["change:large","run"],"内部の小さな直しと分ける"],[["change:trial","run"],"前の頼み方が保たれるかは別"]]];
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
