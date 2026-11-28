import test from 'node:test';
import assert from 'node:assert/strict';
import {clauseTokenGraphCases} from '../src/workshop-turn-clause-tokens-into-a-graph-puzzle.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=clauseTokenGraphCases;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[0,1,0]);
 assert.deepEqual(trials.tokens.run([trials.tokens.answer].flat()).plot.rows.map(r=>r[1]),["x、y、z","¬x、y、w","¬y、¬z、w"]);
 assert.deepEqual(trials.set.run([trials.set.answer].flat()).plot.rows.map(r=>r[3]),["三枚は両立","x が矛盾","y が矛盾"]);
 assert.deepEqual(trials.direction.run([trials.direction.answer].flat()).plot.rows.map(r=>r[1]),["節ごとに一つ真の札を選ぶと、線で結ばない三枚が得られる","節ごとに一枚あり、矛盾しない割当てで全節を真にできる","札を入力長に比例して作り、札の組を調べて線を引く","候補枚数と候補同士に線がないことを多項式時間で確かめる"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-turn-clause-tokens-into-a-graph-puzzle';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='compare-the-cost-of-solving-the-problem')?.available.includes(id)??false;
 assert.equal(visible(["workshop-plan-an-answer-before-the-gates-open"]),false);
 assert.equal(visible(["workshop-verify-a-trail-without-searching-for-one"]),true);
 assert.equal(newEntrances[id].scenarios.length,3);
 Object.values(clauseTokenGraphCases).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});
