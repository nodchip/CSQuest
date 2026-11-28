import test from 'node:test';
import assert from 'node:assert/strict';
import {greedyCounterexampleAndExchange} from '../src/workshop-check-whether-the-first-best-choice-stays-best.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=greedyCounterexampleAndExchange;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[1,0,2]);
 assert.deepEqual(trials.coins.run([trials.coins.answer].flat()).plot.rows.map(r=>r[2]),["3","2","枚数を少なくしたい"]);
 assert.deepEqual(trials.intervals.run([trials.intervals.answer].flat()).plot.rows.map(r=>r[2]),["4","3","5","6"]);
 assert.deepEqual(trials.exchange.run([trials.exchange.answer].flat()).plot.rows.map(r=>r[1]),["重ならない仕事を最も多く選ぶ","最も早く終わる候補に取り替える","新しい最初の仕事が遅く終わらないので、後の仕事は選べる"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-check-whether-the-first-best-choice-stays-best';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='choose-a-strategy-that-fits-the-problem')?.available.includes(id)??false;
 assert.equal(visible(["workshop-shorten-the-next-measuring-question-by-using-the-remainder"]),false);
 assert.equal(visible(["workshop-sort-two-small-piles-before-joining-the-whole-row"]),true);
 assert.equal(newEntrances[id].scenarios.length,3);
 Object.values(greedyCounterexampleAndExchange).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});
