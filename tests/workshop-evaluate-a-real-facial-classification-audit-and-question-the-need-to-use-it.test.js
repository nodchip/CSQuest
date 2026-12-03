import {replayWorkshopExperiment} from '../src/workshop-experiments.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import {IntersectionalCouncilAudit} from '../src/workshop-evaluate-a-real-facial-classification-audit-and-question-the-need-to-use-it.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=IntersectionalCouncilAudit;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[0,2,1]);
 assert.deepEqual(trials.study.run([trials.study.answer].flat()).plot.rows.map(r=>r[2]),["論文の試験資料と当時の製品","同じ試験資料と製品群"]);
 assert.deepEqual(trials.use.run([trials.use.answer].flat()).plot.rows.map(r=>r[2]),["本人が行き先を指で選ぶ","率だけでなく異議と負担を調査"]);
 assert.deepEqual(trials.explain.run([trials.explain.answer].flat()).plot.rows.map(r=>r[2]),["個別の予測の理由とは異なる","判断に実際に効いたかは別に検証が必要","初めから分類が必要かも考える"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-evaluate-a-real-facial-classification-audit-and-question-the-need-to-use-it';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='curriculum-ai-social-effects')?.available.includes(id)??false;
 assert.equal(visible(["workshop-follow-local-and-global-attention-while-generating-a-long-notice"]),false);
 assert.equal(visible(["workshop-adapt-a-shared-foundation-model-without-assuming-its-training-fits-everyone"]),true);
 assert.equal(newEntrances[id].scenarios.length,3);
 Object.values(IntersectionalCouncilAudit).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});

test('trial results determine advancement',()=>{
 const id="workshop-evaluate-a-real-facial-classification-audit-and-question-the-need-to-use-it";
 const trials=[[[["run"],"間違った案内 8／100"],[["span:hill","run"],"間違った案内 6／22"],[["kind:walk","run"],"間違った案内 4／10"],[["span:river","run"],"間違った案内 1／18"]],[[["run"],"入口を間違えたので聞き直しが必要"],[["visitor:returning","run"],"希望の門に案内できた"],[["visitor:new","notice:ask","run"],"案内板が指した入口 東の門"],[["visitor:returning","run"],"案内板が指した入口 西の門"]],[[["run"],"間違いが多い通り方"],[["check:reason","run"],"門を決めた際に使った札"],[["check:arrival","run"],"本人の希望と実際に着いた門が合うか"]]];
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
