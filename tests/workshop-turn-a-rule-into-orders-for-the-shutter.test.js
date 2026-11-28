import test from 'node:test';
import assert from 'node:assert/strict';
import {ordersForTheShutter} from '../src/workshop-turn-a-rule-into-orders-for-the-shutter.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=ordersForTheShutter;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[0,1,2,1]);
 assert.deepEqual(trials.read.run([trials.read.answer].flat()).plot.rows.map(r=>r[2]),["x10が指す場所にある32ビットの温度","比較に使う19をx14に用意","符号なしで19が温度より小さければ飛ぶ"]);
 assert.deepEqual(trials.cold.run([trials.cold.answer].flat()).plot.rows.map(r=>r[3]),["5","2"]);
 assert.deepEqual(trials.store.run([trials.store.answer].flat()).plot.rows.map(r=>r[2]),["温度や設定をレジスタへ","寒い時の設定を一つ増やす","条件で分岐、または元の処理へ戻る","計算結果を出力先に置く"]);
 assert.deepEqual(trials.io.run([trials.io.answer].flat()).plot.rows.map(r=>r[2]),["別の値の入力と期待出力","幅、読んだ時の作用、書き込む順序","使う命令、許可、装置の仕様"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-turn-a-rule-into-orders-for-the-shutter';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='see-how-the-workshop-runs-its-instructions')?.available.includes(id)??false;
 assert.equal(visible(["workshop-find-where-each-instruction-begins"]),false);
 assert.equal(visible(["workshop-read-the-fields-on-an-instruction-plate"]),true);
 assert.equal(newEntrances[id].scenarios.length,4);
 Object.values(ordersForTheShutter).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});
