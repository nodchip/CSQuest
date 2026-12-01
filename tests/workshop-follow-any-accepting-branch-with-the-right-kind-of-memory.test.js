import test from 'node:test';
import assert from 'node:assert/strict';
import {machineNondeterminismCases} from '../src/workshop-follow-any-accepting-branch-with-the-right-kind-of-memory.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=machineNondeterminismCases;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[0,0,2,1]);
 assert.deepEqual(trials.finite.run([trials.finite.answer].flat()).plot.rows.map(r=>r[2]),["読み終えたとき、候補の中に出口が一つある","集めた枝の行き先に、通す印が一つでもある"]);
 assert.deepEqual(trials.stack.run([trials.stack.answer].flat()).plot.rows.map(r=>r[1]),["中央の # を読む","中央の印がないので非決定的に切り替える場所を選べる"]);
 assert.deepEqual(trials.bounded.run([trials.bounded.answer].flat()).plot.rows.map(r=>r[1]),["各構成から次が高々一つ","各構成から複数の次を許し、受理経路が一つあれば受理","作業領域が線形なら、決定性で二次の領域に収まる"]);
 assert.deepEqual(trials.turing.run([trials.turing.answer].flat()).plot.rows.map(r=>r[1]),["同じ動作を繰り返し、停止しない","3歩で受理","深さ1、深さ2、深さ3と、各深さの枝を順に調べる"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-follow-any-accepting-branch-with-the-right-kind-of-memory';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='match-a-rule-to-a-machine')?.available.includes(id)??false;
 assert.equal(visible(["workshop-compare-the-same-calculation-on-different-models"]),false);
 assert.equal(visible(["workshop-put-the-instructions-on-the-reading-bench"]),true);
 assert.equal(newEntrances[id].scenarios.length,4);
 Object.values(machineNondeterminismCases).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});
