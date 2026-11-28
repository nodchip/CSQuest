import test from 'node:test';
import assert from 'node:assert/strict';
import {ioReadinessAndCompletion} from '../src/workshop-watch-two-delivery-slots-with-one-dispatcher.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=ioReadinessAndCompletion;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[1,0,2]);
 assert.deepEqual(trials.select.run([trials.select.answer].flat()).plot.rows.map(r=>r[2]),["Aから読む","まだ読取りを待つ"]);
 assert.deepEqual(trials.ready.run([trials.ready.answer].flat()).plot.rows.map(r=>r[1]),["一通の伝言がある","書き手はいるが今は空","今は読めない場合がある"]);
 assert.deepEqual(trials.completion.run([trials.completion.answer].flat()).plot.rows.map(r=>r[2]),["独立した作業ができる","必要なら完了後に処理を進める"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-watch-two-delivery-slots-with-one-dispatcher';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='communicate-between-workshops-and-devices')?.available.includes(id)??false;
 assert.equal(visible(["workshop-pack-the-record-so-the-receiver-can-check-it"]),false);
 assert.equal(visible(["workshop-make-room-for-the-letters-the-clerk-cannot-read-yet"]),true);
 assert.equal(newEntrances[id].scenarios.length,3);
 Object.values(ioReadinessAndCompletion).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});
