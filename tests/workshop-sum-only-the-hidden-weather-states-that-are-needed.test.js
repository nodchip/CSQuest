import test from 'node:test';
import assert from 'node:assert/strict';
import {bayesVariableEliminationCases} from '../src/workshop-sum-only-the-hidden-weather-states-that-are-needed.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=bayesVariableEliminationCases;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[0,1,0]);
 assert.deepEqual(trials.chain.run([trials.chain.answer].flat()).plot.rows.map(r=>r[1]),["0.24。霧のある場合とない場合を足す","0.14。霧の状態ごとの値を足す","0.60。この模型では露が分かれば他の情報に依存しない","0.10"]);
 assert.deepEqual(trials.factor.run([trials.factor.answer].flat()).plot.rows.map(r=>r[1]),["2ⁿ−1。残り一つは合計1から決まる","最初の分布に1個。後の各状態に前の二条件で2個ずつ、計2n−1","直前の状態が分かれば、それ以前のすべてを条件に入れなくてよい"]);
 assert.deepEqual(trials.width.run([trials.width.answer].flat()).plot.rows.map(r=>r[1]),["2ᵏ通りの割当てがある","次に必要な変数だけを含む中間表にまとめる","一つの表にw+1変数が必要なら2^(w+1)行になり得る"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-sum-only-the-hidden-weather-states-that-are-needed';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='reason-about-uncertainty-over-time-and-between-people')?.available.includes(id)??false;
 assert.equal(visible(["workshop-follow-three-weather-states-through-two-ferry-days"]),false);
 assert.equal(visible(["workshop-cover-the-ledgers-when-the-expected-damage-justifies-it"]),true);
 assert.equal(newEntrances[id].scenarios.length,3);
 Object.values(bayesVariableEliminationCases).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});
