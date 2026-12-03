import {replayWorkshopExperiment} from '../src/workshop-experiments.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import {conformancePerformanceAndSecurityTestObjectives} from '../src/workshop-select-different-tests-for-contracts-speed-and-authorized-access.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=conformancePerformanceAndSecurityTestObjectives;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[0,2]);
 assert.deepEqual(trials.observe.run([trials.observe.answer].flat()).plot.rows.map(r=>r[1]),["空きがある時に一つ減らし、満員なら変えない","同じ件数を捌く条件で応答の分布を測る","変更を許された役割と、変更できない役割の条件を用意する"]);
 assert.deepEqual(trials.review.run([trials.review.answer].flat()).plot.rows.map(r=>r[1]),["初めての人が助けなしで受付できるか","再開や繰り返しで受付が保たれるか","具体的な出力と負荷、許された役割を調べる"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-select-different-tests-for-contracts-speed-and-authorized-access';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='curriculum-se-validation')?.available.includes(id)??false;
 assert.equal(visible(["workshop-keep-regression-checks-readable-while-the-gate-rules-change"]),false);
 assert.equal(visible(["workshop-compare-usability-and-reliability-evidence-for-a-ferry-notice"]),true);
 assert.equal(newEntrances[id].scenarios.length,2);
 Object.values(conformancePerformanceAndSecurityTestObjectives).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});

test('trial results determine advancement',()=>{
 const id="workshop-select-different-tests-for-contracts-speed-and-authorized-access";
 const trials=[[[["run"],"満員なら受付せず残席も0"],[["record:speed","run"],"真ん中は10刻"],[["record:permit","run"],"担当の係だけが帳面を直せた"]],[[["run"],"五人中三人が聞かずに窓口へ着いた"],[["record:steady","run"],"四件のうち三件を読めた"]]];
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
