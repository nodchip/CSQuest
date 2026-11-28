import test from 'node:test';
import assert from 'node:assert/strict';
import {rightStartingPointForAddress} from '../src/workshop-use-the-right-starting-point-for-an-address.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=rightStartingPointForAddress;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[1,1,1,0]);
 assert.deepEqual(trials.modes.run([trials.modes.answer].flat()).plot.rows.map(r=>r[2]),["−4を数として計算に使う","x6とx7から値を読む","x6に−4を足した番地から32ビット読む","条件が真なら位置20の命令へ進む"]);
 assert.deepEqual(trials.indexed.run([trials.indexed.answer].flat()).plot.rows.map(r=>r[2]),["番地124","バイト差12","番地140","29"]);
 assert.deepEqual(trials.trace.run([trials.trace.answer].flat()).plot.rows.map(r=>r[3]),["29","0"]);
 assert.deepEqual(trials.check.run([trials.check.answer].flat()).plot.rows.map(r=>r[2]),["添字3は最後の要素。4以降は読まない","128、124、140は4の倍数","範囲やアクセスの許可、メモリの規則を確認"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-use-the-right-starting-point-for-an-address';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='see-how-the-workshop-runs-its-instructions')?.available.includes(id)??false;
 assert.equal(visible(["workshop-read-the-fields-on-an-instruction-plate"]),false);
 assert.equal(visible(["workshop-turn-a-rule-into-orders-for-the-shutter"]),true);
 assert.equal(newEntrances[id].scenarios.length,4);
 Object.values(rightStartingPointForAddress).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});
