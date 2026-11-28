import test from 'node:test';
import assert from 'node:assert/strict';
import {compareQuantumAlgorithmTasks} from '../src/workshop-choose-the-quantum-method-that-matches-the-puzzle.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=compareQuantumAlgorithmTasks;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[2,0,1]);
 assert.deepEqual(trials.oracle.run([trials.oracle.answer].flat()).plot.rows.map(r=>r[2]),["どちらか","隠れたビット列","どの列で組になるか"]);
 assert.deepEqual(trials.period.run([trials.period.answer].flat()).plot.rows.map(r=>r[1]),["1、2、4、8、1、…","測定の候補から周期を推定","2²−1と2²＋1を使い、15と共通する約数3と5を確認"]);
 assert.deepEqual(trials.AMPLIFY.run([trials.AMPLIFY.answer].flat()).plot.rows.map(r=>r[1]),["1/4","1","候補や正解の数に応じて回数を選ぶ"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-choose-the-quantum-method-that-matches-the-puzzle';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='represent-and-work-with-the-workshops-records')?.available.includes(id)??false;
 assert.equal(visible(["workshop-follow-the-archive-mark-through-a-hash-block"]),false);
 assert.equal(visible(["workshop-compare-two-ways-the-council-accepts-a-ledger"]),true);
 assert.equal(newEntrances[id].scenarios.length,3);
 Object.values(compareQuantumAlgorithmTasks).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});
