import test from 'node:test';
import assert from 'node:assert/strict';
import {SmallDigitNetwork} from '../src/workshop-train-and-check-a-convolutional-network-on-written-digits.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=SmallDigitNetwork;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[0,0,2]);
 assert.deepEqual(trials.network.run([trials.network.answer].flat()).plot.rows.map(r=>r[2]),["6×6×8","3×3×8","３・５・８の確率"]);
 assert.deepEqual(trials.fit.run([trials.fit.answer].flat()).plot.rows.map(r=>r[2]),["正解との差で重みを変える","重みを固定して予測を比べる"]);
 assert.deepEqual(trials.result.run([trials.result.answer].flat()).plot.rows.map(r=>r[3]),["24","30","30"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-train-and-check-a-convolutional-network-on-written-digits';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='curriculum-ai-vision')?.available.includes(id)??false;
 assert.equal(visible(["workshop-combine-separate-sense-reports-and-keep-conflicting-evidence"]),false);
 assert.equal(visible(["workshop-compare-statistical-digit-classifiers-on-the-same-held-out-tags"]),true);
 assert.equal(newEntrances[id].scenarios.length,3);
 Object.values(SmallDigitNetwork).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});
