import test from 'node:test';
import assert from 'node:assert/strict';
import {machinesThroughTheAges} from '../src/workshop-follow-the-machines-through-the-ages.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=machinesThroughTheAges;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[0,1,2,1]);
 assert.deepEqual(trials.eras.run([trials.eras.answer].flat()).plot.rows.map(r=>r[0]),["1946","1964","1985","2009"]);
 assert.deepEqual(trials.chip.run([trials.chip.answer].flat()).plot.rows.map(r=>r[2]),["多数の部品を取り付けて動かす場所が必要","部品の小型化と回路の集積は別の変化","一つのチップに多くの回路機能を置ける"]);
 assert.deepEqual(trials.systems.run([trials.systems.answer].flat()).plot.rows.map(r=>r[1]),["異なる規模の機種で共通のプログラムを使う","多数の計算機を協調させ、大規模なサービスを届ける","演算・制御などをまとめる"]);
 assert.deepEqual(trials.evidence.run([trials.evidence.answer].flat()).plot.rows.map(r=>r[2]),["一つのチップの例","研究者が示した設計の考え方","別の資料が必要"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-follow-the-machines-through-the-ages';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='build-the-circuits-that-run-the-workshop')?.available.includes(id)??false;
 assert.equal(visible(["workshop-wait-until-the-signal-can-arrive"]),false);
 assert.equal(visible(["workshop-share-the-load-without-wasting-power"]),true);
 assert.equal(newEntrances[id].scenarios.length,4);
 Object.values(machinesThroughTheAges).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});
