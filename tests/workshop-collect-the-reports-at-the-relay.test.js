import test from 'node:test';
import assert from 'node:assert/strict';
import {reportsAtTheRelay} from '../src/workshop-collect-the-reports-at-the-relay.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=reportsAtTheRelay;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[1,0,2,1]);
 assert.deepEqual(trials.relay.run([trials.relay.answer].flat()).plot.rows.map(r=>r[2]),["4件・48バイト","1件・12バイト","一件の長さ12バイト"]);
 assert.deepEqual(trials.round.run([trials.round.answer].flat()).plot.rows.map(r=>r[3]),["それぞれ足す","今の合計には入れない","二回目なので足さない","それぞれ足す"]);
 assert.deepEqual(trials.bounds.run([trials.bounds.answer].flat()).plot.rows.map(r=>r[2]),["8ビットでは255まで、9ビットなら400を保持","締切後は未完了と知らせる","合計だけから内訳は復元できない"]);
 assert.deepEqual(trials.observe.run([trials.observe.answer].flat()).plot.rows.map(r=>r[2]),["状態の容量、処理段階、締切、同じ答え","中継以降の転送量、待ち","同じ入力で量、待ち、一致を比較"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-collect-the-reports-at-the-relay';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='divide-the-workshops-orders-among-different-machines')?.available.includes(id)??false;
 assert.equal(visible(["workshop-trade-an-old-copy-for-the-current-one"]),false);
 assert.equal(visible(["workshop-send-each-number-through-the-multiply-grid"]),true);
 assert.equal(newEntrances[id].scenarios.length,4);
 Object.values(reportsAtTheRelay).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});
