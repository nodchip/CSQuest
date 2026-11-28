import test from 'node:test';
import assert from 'node:assert/strict';
import {equivalentWorkshopThesisCases} from '../src/workshop-compare-the-same-calculation-on-different-models.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=equivalentWorkshopThesisCases;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[0,2,1]);
 assert.deepEqual(trials.models.run([trials.models.answer].flat()).plot.rows.map(r=>r[2]),[5,5,5]);
 assert.deepEqual(trials.thesis.run([trials.thesis.answer].flat()).plot.rows.map(r=>r[1]),["符号化と手順の模倣で示す等価性","何を有効な手続きと考えるかを形式的な模型で捉えるテーゼ","手順を模倣する費用は別に評価"]);
 assert.deepEqual(trials.limitation.run([trials.limitation.answer].flat()).plot.rows.map(r=>r[1]),["全機械と入力に通じる判定がない","等価なモデルに移しても、停止の万能判定は得られない","条件が限定されたものなら判定できる場合がある"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-compare-the-same-calculation-on-different-models';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='match-a-rule-to-a-machine')?.available.includes(id)??false;
 assert.equal(visible(["workshop-choose-which-reading-device-has-enough-memory"]),false);
 assert.equal(visible(["workshop-tell-exactly-which-half-the-pattern-remembers"]),true);
 assert.equal(newEntrances[id].scenarios.length,3);
 Object.values(equivalentWorkshopThesisCases).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});
