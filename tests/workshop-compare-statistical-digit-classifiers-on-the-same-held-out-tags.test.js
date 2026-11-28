import test from 'node:test';
import assert from 'node:assert/strict';
import {DigitClassifierEvaluation} from '../src/workshop-compare-statistical-digit-classifiers-on-the-same-held-out-tags.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=DigitClassifierEvaluation;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[0,1,0]);
 assert.deepEqual(trials.models.run([trials.models.answer].flat()).plot.rows.map(r=>r[2]),["説明は簡単。かすれで穴を数え違う","複雑な境界も表せる。比較する手本が多い","クラスごとに一つで軽い。複数の書き方が混ざる"]);
 assert.deepEqual(trials.counts.run([trials.counts.answer].flat()).plot.rows.map(r=>r[3]),["0","1","29"]);
 assert.deepEqual(trials.compare.run([trials.compare.answer].flat()).plot.rows.map(r=>r[2]),["89/90","89/90"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-compare-statistical-digit-classifiers-on-the-same-held-out-tags';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='curriculum-ai-vision')?.available.includes(id)??false;
 assert.equal(visible(["workshop-draw-a-touch-map-and-turn-where-a-light-shines-into-tones"]),false);
 assert.equal(visible(["workshop-combine-separate-sense-reports-and-keep-conflicting-evidence"]),true);
 assert.equal(newEntrances[id].scenarios.length,3);
 Object.values(DigitClassifierEvaluation).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});
