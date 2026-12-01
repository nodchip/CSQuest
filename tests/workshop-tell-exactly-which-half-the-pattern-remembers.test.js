import test from 'node:test';
import assert from 'node:assert/strict';
import {ribbonBackreferenceCases} from '../src/workshop-tell-exactly-which-half-the-pattern-remembers.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=ribbonBackreferenceCases;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[0,0,2]);
 assert.deepEqual(trials.operators.run([trials.operators.answer].flat()).plot.rows.map(r=>r[1]),["区切りの左右がそれぞれ0か1の列","区切りの左全体を捕まえ、右側が同じ列なら合う"]);
 assert.deepEqual(trials.examples.run([trials.examples.answer].flat()).plot.rows.map(r=>r[2]),["合う","合わない","合わない","合う"]);
 assert.deepEqual(trials.limitations.run([trials.limitations.answer].flat()).plot.rows.map(r=>r[1]),["札をつなぐ、どちらかを選ぶ、繰り返す決まりで見分ける並び","入れ子や w#逆順(w) のような山札で照らせる形","同じ順序の w#w も表せる"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-tell-exactly-which-half-the-pattern-remembers';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='match-a-rule-to-a-machine')?.available.includes(id)??false;
 assert.equal(visible(["workshop-teach-the-apprentices-how-to-estimate-work"]),false);
 assert.equal(visible(["workshop-choose-which-reading-device-has-enough-memory"]),true);
 assert.equal(newEntrances[id].scenarios.length,3);
 Object.values(ribbonBackreferenceCases).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});
