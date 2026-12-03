import {replayWorkshopExperiment} from '../src/workshop-experiments.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import {harborPolicyLevels} from '../src/workshop-assign-a-harbor-requirement-to-the-right-level-of-security-policy.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=harborPolicyLevels;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[0,1]);
 assert.deepEqual(trials.observe.run([trials.observe.answer].flat()).plot.rows.map(r=>r[1]),["情報を目的に必要な人だけと共有する責任","携帯する道具の紛失時に連絡し、保存期間を短くする共通方針","渡し舟台帳の担当者と閲覧・更新、保存の設定"]);
 assert.deepEqual(trials.review.run([trials.review.answer].flat()).plot.rows.map(r=>r[1]),["どの原則と設定が合っていないか","理由、許可する相手、期間、残る危険","設定と例外をいつ、誰が再評価するか"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-assign-a-harbor-requirement-to-the-right-level-of-security-policy';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='curriculum-sec-governance')?.available.includes(id)??false;
 assert.equal(visible(["workshop-distinguish-governance-management-and-controls-at-the-harbor-council"]),false);
 assert.equal(visible(["workshop-apply-a-timetable-update-control-and-confirm-its-audit-evidence"]),true);
 assert.equal(newEntrances[id].scenarios.length,2);
 Object.values(harborPolicyLevels).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});

test('trial results determine advancement',()=>{
 const id="workshop-assign-a-harbor-requirement-to-the-right-level-of-security-policy";
 const trials=[[[["run"],"必要な仕事と係だけ"],[["scope:carry","run"],"失くした時に係へ連絡"],[["scope:ledger","run"],"保管する期限を決める"]],[[["run"],"応援の係が帳面を開けるか 開けない"],[["permit:indefinite","day:after","run"],"いつ必要なくなるかが書いていない"],[["permit:deadline","day:festival","run"],"応援の係が帳面を開けるか 開ける"],[["day:after","run"],"応援の係が帳面を開けるか 開けない"]]];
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
