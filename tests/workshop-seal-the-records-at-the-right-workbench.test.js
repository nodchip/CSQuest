import test from 'node:test';
import assert from 'node:assert/strict';
import {sealAtRightWorkbench} from '../src/workshop-seal-the-records-at-the-right-workbench.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=sealAtRightWorkbench;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[2,0,1,2]);
 assert.deepEqual(trials.same.run([trials.same.answer].flat()).plot.rows.map(r=>r[2]),["69c4…c55a","69c4…c55a","このテストの出力が一致"]);
 assert.deepEqual(trials.batch.run([trials.batch.answer].flat()).plot.rows.map(r=>r[4]),["802 µs","202 µs","114 µs"]);
 assert.deepEqual(trials.auth.run([trials.auth.answer].flat()).plot.rows.map(r=>r[2]),["決められた暗号の結果を照合","確認後に使う","その記録は受け付けない"]);
 assert.deepEqual(trials.compare.run([trials.compare.answer].flat()).plot.rows.map(r=>r[1]),["鍵、仕事量、入出力を揃えて測る","誰が鍵を使え、外へ出せるかを確認","既知の出力と認証の確認"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-seal-the-records-at-the-right-workbench';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='guard-the-workshops-calculating-machines')?.available.includes(id)??false;
 assert.equal(visible(["workshop-send-only-the-total-from-the-store-room"]),false);
 assert.equal(visible(["workshop-guard-the-assets-that-keep-it-running"]),true);
 assert.equal(newEntrances[id].scenarios.length,4);
 Object.values(sealAtRightWorkbench).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});
