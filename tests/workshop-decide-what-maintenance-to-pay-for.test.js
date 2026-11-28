import test from 'node:test';
import assert from 'node:assert/strict';
import {workshopDecideWhatMaintenanceToPayForTrials} from '../src/workshop-decide-what-maintenance-to-pay-for.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=workshopDecideWhatMaintenanceToPayForTrials;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[1,2,0,1]);
 assert.deepEqual(trials.costs.run([trials.costs.answer].flat()).plot.rows.map(r=>r[0]),["一般向けに配布する更新","保守担当の応答を約束する契約","特定の機械の検証や長期の保守"]);
 assert.deepEqual(trials.goals.run([trials.goals.answer].flat()).plot.rows.map(r=>r[0]),["公開の問題報告と公開更新","契約で2時間以内の初回応答を目指す","別途、現場で検証した修正を届ける"]);
 assert.deepEqual(trials.incentives.run([trials.incentives.answer].flat()).plot.rows.map(r=>r[2]),["調べる時間と取りまとめる担当が必要","対象にない構成や期限外の製品がある","必要な機器に適用し、通常の仕事を確認する"]);
 assert.deepEqual(trials.choose.run([trials.choose.answer].flat()).plot.rows.map(r=>r[0]),["短い間なら作業を待てる","夜にも故障すると作業が止まる","古い機械で受付を続ける"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-decide-what-maintenance-to-pay-for';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='choose-how-to-maintain-the-workshops-tools')?.available.includes(id)??false;
 assert.equal(visible(["workshop-check-the-public-repair-notice"]),false);
 assert.equal(visible(["workshop-maintain-the-host-and-each-guest"]),true);
 assert.equal(newEntrances[id].scenarios.length,4);
 Object.values(workshopDecideWhatMaintenanceToPayForTrials).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});
