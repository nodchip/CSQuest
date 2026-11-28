import test from 'node:test';
import assert from 'node:assert/strict';
import {parameterizedDockLookup} from '../src/workshop-retrieve-dock-names-as-parameters-and-keep-the-query-structure-fixed.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=parameterizedDockLookup;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[0,1]);
 assert.deepEqual(trials.observe.run([trials.observe.answer].flat()).plot.rows.map(r=>r[1]),["入力によって文の構造が変わる余地がある","先に定めた構造の、名前の位置へ一つの値を渡す","正規名も検索できなくなる"]);
 assert.deepEqual(trials.review.run([trials.review.answer].flat()).plot.rows.map(r=>r[1]),["L'anse → １件、North Dock → ０件、行数は２のまま","問い合わせに渡す値","名前か番号か。くり返し使う二つの構造から選ぶ"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-retrieve-dock-names-as-parameters-and-keep-the-query-structure-fixed';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='curriculum-sec-coding')?.available.includes(id)??false;
 assert.equal(visible(["workshop-keep-a-public-lantern-working-locally-with-limited-sensor-data"]),false);
 assert.equal(visible(["workshop-classify-three-code-review-findings-by-their-defensive-fix"]),true);
 assert.equal(newEntrances[id].scenarios.length,2);
 Object.values(parameterizedDockLookup).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});
