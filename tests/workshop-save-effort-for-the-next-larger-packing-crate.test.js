import test from 'node:test';
import assert from 'node:assert/strict';
import {packingCrateAmortizedCases} from '../src/workshop-save-effort-for-the-next-larger-packing-crate.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=packingCrateAmortizedCases;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[0,1,0]);
 assert.deepEqual(trials.moves.run([trials.moves.answer].flat()).plot.rows.map(r=>r[3]),[1,1,1,1,1,1]);
 assert.deepEqual(trials.whole.run([trials.whole.answer].flat()).plot.rows.map(r=>r[2]),[15,31]);
 assert.deepEqual(trials.accounting.run([trials.accounting.answer].flat()).plot.rows.map(r=>r[2]),["2枚を残す","前回の拡張以降の追加から貯めた札で払う","次の拡張へ備える"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-save-effort-for-the-next-larger-packing-crate';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='compare-the-cost-of-solving-the-problem')?.available.includes(id)??false;
 assert.equal(visible(["workshop-compare-work-that-outgrows-or-falls-below-a-baseline"]),false);
 assert.equal(visible(["workshop-count-work-at-each-level-of-the-packing-tree"]),true);
 assert.equal(newEntrances[id].scenarios.length,3);
 Object.values(packingCrateAmortizedCases).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});
