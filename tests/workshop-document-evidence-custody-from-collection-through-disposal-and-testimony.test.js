import {replayWorkshopExperiment} from '../src/workshop-experiments.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import {chainOfCustodyAndExpertEvidence} from '../src/workshop-document-evidence-custody-from-collection-through-disposal-and-testimony.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=chainOfCustodyAndExpertEvidence;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[0,2]);
 assert.deepEqual(trials.observe.run([trials.observe.answer].flat()).plot.rows.map(r=>r[1]),["識別子、取得の時点、担当、方法、保った内容","誰から誰へ、いつ、なぜ、どの状態と照合値で渡したか","保存の指示と期限を確認し、認められた廃棄の担当と結果を残す"]);
 assert.deepEqual(trials.review.run([trials.review.answer].flat()).plot.rows.map(r=>r[1]),["使用した方法で、一件の不一致を検出した","時計や記録の不足で、原因と担当者は確定できない","依頼者に都合がよいかと無関係に、扱った範囲と方法を説明する"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-document-evidence-custody-from-collection-through-disposal-and-testimony';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='curriculum-sec-forensics')?.available.includes(id)??false;
 assert.equal(visible(["workshop-respond-to-a-harbor-incident-while-preserving-evidence-and-restoring-service"]),false);
 assert.equal(visible(["workshop-check-evidence-authority-scope-and-jurisdiction-before-using-records"]),true);
 assert.equal(newEntrances[id].scenarios.length,2);
 Object.values(chainOfCustodyAndExpertEvidence).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});

test('trial results determine advancement',()=>{
 const id="workshop-document-evidence-custody-from-collection-through-disposal-and-testimony";
 const trials=[[[["run"],"まだ控えがない"],[["discard","run"],"保管の指示の確認が必要"],[["record","run"],"係、時刻、帳面の印がある"],[["transfer","run"],"二人の係、渡した写しの印がある"],[["keep","run"],"指定した期日まで保持"],[["pending","run"],"預かったまま"],[["approved","run"],"担当と結果を記録"]],[[["run"],"未確認"],[["checked","run"],"照合で一件の違いを確認した"],[["reason","run"],"時計のずれが分からない"],[["who","run"],"受け渡しの係しか分からない"]]];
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
