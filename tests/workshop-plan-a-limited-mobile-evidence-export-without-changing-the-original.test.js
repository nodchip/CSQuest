import {replayWorkshopExperiment} from '../src/workshop-experiments.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import {mobileEvidenceCollectionPlan} from '../src/workshop-plan-a-limited-mobile-evidence-export-without-changing-the-original.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=mobileEvidenceCollectionPlan;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[0,0]);
 assert.deepEqual(trials.observe.run([trials.observe.answer].flat()).plot.rows.map(r=>r[1]),["時点、見える状態、必要な保全を担当者が確認","端末で読める範囲とは別に、取得の権限と時点が必要","権限がないものは開かず、確認した方法と限界を記録"]);
 assert.deepEqual(trials.review.run([trials.review.answer].flat()).plot.rows.map(r=>r[1]),["取得時点の一部のメッセージが分かる","別の時点と保存範囲の情報を持つ","一方で見えない事象が、当時なかったとは言い切れない"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-plan-a-limited-mobile-evidence-export-without-changing-the-original';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='curriculum-sec-forensics')?.available.includes(id)??false;
 assert.equal(visible(["workshop-recover-a-permitted-note-from-a-verified-training-disk-image"]),false);
 assert.equal(visible(["workshop-record-the-length-and-order-of-owned-loopback-ferry-messages"]),true);
 assert.equal(newEntrances[id].scenarios.length,2);
 Object.values(mobileEvidenceCollectionPlan).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});

test('trial results determine advancement',()=>{
 const id="workshop-plan-a-limited-mobile-evidence-export-without-changing-the-original";
 const trials=[[[["run"],"朝に板に残っていた"],[["record:archive","run"],"板の時刻とそろっていない"],[["record:locked","run"],"確認の範囲に含めない"]],[[["run"],"朝の板に出発"],[["source:second","run"],"昼の棚に到着"],[["source:both","run"],"朝の板に出発、昼の棚に到着"]]];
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
