import test from 'node:test';
import assert from 'node:assert/strict';
import {divideAndConquerMerge} from '../src/workshop-sort-two-small-piles-before-joining-the-whole-row.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=divideAndConquerMerge;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[0,1,2]);
 assert.deepEqual(trials.divide.run([trials.divide.answer].flat()).plot.rows.map(r=>r[2]),["1、6、4、8","1、4、6、8","合わせる"]);
 assert.deepEqual(trials.combine.run([trials.combine.answer].flat()).plot.rows.map(r=>r[1]),["小さい1を先に取る","小さい2を次に取る","もう片方の残りを順に付ける"]);
 assert.deepEqual(trials.shape.run([trials.shape.answer].flat()).plot.rows.map(r=>r[2]),["その側だけで探す","二つとも並べ、結果を合わせる","まとめる回数も見る"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-sort-two-small-piles-before-joining-the-whole-row';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='choose-a-strategy-that-fits-the-problem')?.available.includes(id)??false;
 assert.equal(visible(["workshop-leave-one-fewer-tag-or-half-the-shelf-after-each-step"]),false);
 assert.equal(visible(["workshop-shorten-the-next-measuring-question-by-using-the-remainder"]),true);
 assert.equal(newEntrances[id].scenarios.length,3);
 Object.values(divideAndConquerMerge).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});
