import test from 'node:test';
import assert from 'node:assert/strict';
import {workshopRecoverADeliveryWithoutDuplicatingItTrials} from '../src/workshop-recover-a-delivery-without-duplicating-it.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=workshopRecoverADeliveryWithoutDuplicatingItTrials;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[2,0,2,1]);
 assert.deepEqual(trials.outcomes.run([trials.outcomes.answer].flat()).plot.rows.map(r=>r[2]),["成功","成功","失敗の報告","失敗の報告"]);
 assert.deepEqual(trials.repeat.run([trials.repeat.answer].flat()).plot.rows.map(r=>r[0]),["既にある記録を読む","台帳へ依頼一件を追加する","初期化で他の仕事も影響を受ける"]);
 assert.deepEqual(trials.closing.run([trials.closing.answer].flat()).plot.rows.map(r=>r[0]),["切断","中止の要求","完了の処理","解放"]);
 assert.deepEqual(trials.tests.run([trials.tests.answer].flat()).plot.rows.map(r=>r[0]),["知らせだけ失われる、装置が止まる、装置が外れる","同じ番号の書込みが再び届く","回復に続けて失敗する、完了が遅れる"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-recover-a-delivery-without-duplicating-it';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='guide-the-workshop-machines')?.available.includes(id)??false;
 assert.equal(visible(["workshop-choose-the-shelf-behind-the-storage"]),false);
 assert.equal(visible(["workshop-send-one-request-to-different-machines"]),true);
 assert.equal(newEntrances[id].scenarios.length,4);
 Object.values(workshopRecoverADeliveryWithoutDuplicatingItTrials).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});
