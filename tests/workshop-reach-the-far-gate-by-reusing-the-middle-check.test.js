import test from 'node:test';
import assert from 'node:assert/strict';
import {midpointConfigurationMathCases} from '../src/workshop-reach-the-far-gate-by-reusing-the-middle-check.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=midpointConfigurationMathCases;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[0,0,2]);
 assert.deepEqual(trials.middle.run([trials.middle.answer].flat()).plot.rows.map(r=>r[3]),["いいえ","はい","いいえ"]);
 assert.deepEqual(trials.reuse.run([trials.reuse.answer].flat()).plot.rows.map(r=>r[1]),["構成の番号を保存するのに O(log M) ビット","O(log M) 段で1歩まで縮む","片側を終えてから、同じ作業場所でもう片側を判定"]);
 assert.deepEqual(trials.containment.run([trials.containment.answer].flat()).plot.rows.map(r=>r[1]),["決定性ではその先も繰り返す","あり得る構成の数は 2 の多項式乗で抑えられる","停止前に同じ構成に戻らない"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-reach-the-far-gate-by-reusing-the-middle-check';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='compare-the-cost-of-solving-the-problem')?.available.includes(id)??false;
 assert.equal(visible(["workshop-encode-an-accepting-machine-record-as-conditions"]),false);
 assert.equal(visible(["workshop-count-work-cells-without-counting-the-read-only-input"]),true);
 assert.equal(newEntrances[id].scenarios.length,3);
 Object.values(midpointConfigurationMathCases).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});
