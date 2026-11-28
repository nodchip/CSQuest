import test from 'node:test';
import assert from 'node:assert/strict';
import {privateSurveyResponsesCases} from '../src/workshop-count-the-votes-without-revealing-an-individual-answer.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=privateSurveyResponsesCases;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[0,0,2]);
 assert.deepEqual(trials.random.run([trials.random.answer].flat()).plot.rows.map(r=>r[2]),["1/4","3/4"]);
 assert.deepEqual(trials.odds.run([trials.odds.answer].flat()).plot.rows.map(r=>r[1]),["実際の答えによる二つの尤度の比は3","報告「はい」の期待割合は 1/4 + p/2","期待割合と同じと置くと p の推定は70%。標本にはばらつきがある"]);
 assert.deepEqual(trials.repeated.run([trials.repeated.answer].flat()).plot.rows.map(r=>r[2]),["二回で9","二回で9","一回で3"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-count-the-votes-without-revealing-an-individual-answer';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='choose-algorithms-for-the-people-who-use-them')?.available.includes(id)??false;
 assert.equal(visible(["workshop-dispatch-a-supply-cart-using-times-and-open-roads"]),false);
 assert.equal(visible(["workshop-check-who-can-receive-supplies-and-challenge-a-decision"]),true);
 assert.equal(newEntrances[id].scenarios.length,3);
 Object.values(privateSurveyResponsesCases).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});
