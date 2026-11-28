import test from 'node:test';
import assert from 'node:assert/strict';
import {courierTrailProofCases} from '../src/workshop-verify-a-trail-without-searching-for-one.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=courierTrailProofCases;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[0,2,1]);
 assert.deepEqual(trials.checkTrail.run([trials.checkTrail.answer].flat()).plot.rows.map(r=>r[2]),["四門を一度ずつ訪れ、指定の道だけを通る","西を二回通り、北を訪れない","地図に合う順があるかを決める"]);
 assert.deepEqual(trials.threeSets.run([trials.threeSets.answer].flat()).plot.rows.map(r=>r[1]),["入力長の多項式回数で判定できる","はいの場合に、入力長の多項式回数で検証できる多項式長の証拠がある","すべてのNPの問題を多項式時間で帰着できる先","NPに含まれ、かつNP困難"]);
 assert.deepEqual(trials.consequence.run([trials.consequence.answer].flat()).plot.rows.map(r=>r[1]),["そのNP問題に対する多項式時間の変換","仮定した多項式時間","はい・いいえが保存される"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-verify-a-trail-without-searching-for-one';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='compare-the-cost-of-solving-the-problem')?.available.includes(id)??false;
 assert.equal(visible(["workshop-shorten-a-lookup-through-the-orchard"]),false);
 assert.equal(visible(["workshop-plan-an-answer-before-the-gates-open"]),true);
 assert.equal(newEntrances[id].scenarios.length,3);
 Object.values(courierTrailProofCases).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});
