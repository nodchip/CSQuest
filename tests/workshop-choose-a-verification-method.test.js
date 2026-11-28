import test from 'node:test';
import assert from 'node:assert/strict';
import {workshopChooseAVerificationMethodTrials} from '../src/workshop-choose-a-verification-method.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=workshopChooseAVerificationMethodTrials;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[1,0,2,1]);
 assert.deepEqual(trials.tasks.run([trials.tasks.answer].flat()).plot.rows.map(r=>r[2]),["状態を絞ったモデル検査","仕様に対する証明","利用する環境での統合試験"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-choose-a-verification-method';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='formal-practice')?.available.includes(id)??false;
 assert.equal(visible(["workshop-allocation-with-proof"]),false);
 assert.equal(visible(["workshop-witness-in-tests"]),true);
 assert.equal(newEntrances[id].scenarios.length,4);
 Object.values(workshopChooseAVerificationMethodTrials).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});
