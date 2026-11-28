import test from 'node:test';
import assert from 'node:assert/strict';
import {evaluateSharedKioskSecurityAndPrivacy} from '../src/workshop-test-who-can-view-shared-kiosk-information-after-a-visit.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=evaluateSharedKioskSecurityAndPrivacy;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[0,2]);
 assert.deepEqual(trials.observe.run([trials.observe.answer].flat()).plot.rows.map(r=>r[2]),["自分の手続を始める画面","担当する記録だけ","空き時間と案内だけ"]);
 assert.deepEqual(trials.review.run([trials.review.answer].flat()).plot.rows.map(r=>r[1]),["退席後、権限のない人が記録を読んだり変更したりできないか","そもそも何を集めて、誰に何の目的で見せるか","復旧時に古い画面や不要な記録が戻らないか"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-test-who-can-view-shared-kiosk-information-after-a-visit';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='curriculum-hci-evaluation')?.available.includes(id)??false;
 assert.equal(visible(["workshop-measure-energy-and-materials-across-two-repair-lifetimes"]),false);
 assert.equal(visible(["workshop-check-whom-a-signup-design-excludes-and-what-people-consented-to"]),true);
 assert.equal(newEntrances[id].scenarios.length,2);
 Object.values(evaluateSharedKioskSecurityAndPrivacy).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});
