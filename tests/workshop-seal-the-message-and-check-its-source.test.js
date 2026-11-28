import test from 'node:test';
import assert from 'node:assert/strict';
import {workshopSealTheMessageAndCheckItsSourceTrials} from '../src/workshop-seal-the-message-and-check-its-source.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=workshopSealTheMessageAndCheckItsSourceTrials;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[1,0,2,1]);
 assert.deepEqual(trials.controls.run([trials.controls.answer].flat()).plot.rows.map(r=>r[0]),["秘密の知らせを届ける","公開してよい知らせの出所を確認","通信相手に合う名前を確かめる"]);
 assert.deepEqual(trials.encryption.run([trials.encryption.answer].flat()).plot.rows.map(r=>r[2]),["受理","拒否","拒否","拒否"]);
 assert.deepEqual(trials.signature.run([trials.signature.answer].flat()).plot.rows.map(r=>r[2]),["成功","失敗","失敗"]);
 assert.deepEqual(trials.keyHandling.run([trials.keyHandling.answer].flat()).plot.rows.map(r=>r[0]),["共有鍵や署名の秘密鍵を守る","AES-GCMで同じ鍵を使う","署名を検証する","接続の名前を確認する"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-seal-the-message-and-check-its-source';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='protect-the-workshop-records')?.available.includes(id)??false;
 assert.equal(visible(["workshop-choose-which-check-to-pay-for"]),false);
 assert.equal(visible(["workshop-three-ways-a-service-can-fail"]),true);
 assert.equal(newEntrances[id].scenarios.length,4);
 Object.values(workshopSealTheMessageAndCheckItsSourceTrials).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});
