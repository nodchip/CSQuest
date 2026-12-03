import {replayWorkshopExperiment} from '../src/workshop-experiments.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import {harborGovernanceRoles} from '../src/workshop-distinguish-governance-management-and-controls-at-the-harbor-council.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=harborGovernanceRoles;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[0,0]);
 assert.deepEqual(trials.observe.run([trials.observe.answer].flat()).plot.rows.map(r=>r[1]),["組織の目標、許容する危険、責任と見直しを決める","計画、担当、復旧試験、結果の報告を運用する","仕組みで必要な範囲の認可や復旧の機能を実施する"]);
 assert.deepEqual(trials.review.run([trials.review.answer].flat()).plot.rows.map(r=>r[1]),["停止が指定時間を越えたか","原因と不足、今の対策、必要な変更を整理","残る危険を誰が判断し、いつ再確認するかを決める"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-distinguish-governance-management-and-controls-at-the-harbor-council';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='curriculum-sec-governance')?.available.includes(id)??false;
 assert.equal(visible(["workshop-document-evidence-custody-from-collection-through-disposal-and-testimony"]),false);
 assert.equal(visible(["workshop-prioritize-critical-harbor-assets-by-dependencies-and-restoration-goals"]),true);
 assert.equal(newEntrances[id].scenarios.length,2);
 Object.values(harborGovernanceRoles).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});

test('trial results determine advancement',()=>{
 const id="workshop-distinguish-governance-management-and-controls-at-the-harbor-council";
 const trials=[[[["run"],"どこまで遅れを受け入れる"],[["role:leader","run"],"かかった時間と手直し"],[["role:desk","run"],"止まった時に写しを開く"]],[[["run"],"12分遅れた"],[["share:council","run"],"いつ確認するかを決める"],[["test:fixed","run"],"4分早く開いた"]]];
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
