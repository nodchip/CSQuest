import test from 'node:test';
import assert from 'node:assert/strict';
import {primeAndCurveBasics} from '../src/workshop-compare-small-primes-and-curve-points-used-in-public-key-systems.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=primeAndCurveBasics;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[0,2]);
 assert.deepEqual(trials.observe.run([trials.observe.answer].flat()).plot.rows.map(r=>r[1]),["両方とも１と自分以外に正の約数がない","５×11＝55","55の素因子は小さい候補を見ればすぐ分かる"]);
 assert.deepEqual(trials.review.run([trials.review.answer].flat()).plot.rows.map(r=>r[1]),["余り１","125＋10＋２＝137、余り１","(5,1) を二回使うと (6,3)。両辺の余りは９"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-compare-small-primes-and-curve-points-used-in-public-key-systems';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='curriculum-sec-crypto')?.available.includes(id)??false;
 assert.equal(visible(["workshop-choose-a-published-cryptographic-design-and-manage-the-secret-key"]),false);
 assert.equal(visible(["workshop-use-modular-arithmetic-and-compare-independent-events-and-matrix-mixing"]),true);
 assert.equal(newEntrances[id].scenarios.length,2);
 Object.values(primeAndCurveBasics).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});
