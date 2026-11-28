import test from 'node:test';
import assert from 'node:assert/strict';
import {undirectedGibbsLanternCases} from '../src/workshop-draw-one-lantern-color-at-a-time-from-its-neighbors.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=undirectedGibbsLanternCases;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[0,2,1]);
 assert.deepEqual(trials.weights.run([trials.weights.answer].flat()).plot.rows.map(r=>r[2]),["3/8","1/8","1/8","3/8"]);
 assert.deepEqual(trials.conditional.run([trials.conditional.answer].flat()).plot.rows.map(r=>r[2]),["0.20なら左は1","0.90なら右は0","一度に更新するのは片方"]);
 assert.deepEqual(trials.estimate.run([trials.estimate.answer].flat()).plot.rows.map(r=>r[1]),["右を0に保ち、左だけを条件付きで引く","順に引き直して、長い記録の頻度を使う","最初の値と、続く試行が似ることの影響が残る"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-draw-one-lantern-color-at-a-time-from-its-neighbors';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='reason-about-uncertainty-over-time-and-between-people')?.available.includes(id)??false;
 assert.equal(visible(["workshop-sum-only-the-hidden-weather-states-that-are-needed"]),false);
 assert.equal(visible(["workshop-close-or-open-an-evidence-path-before-reading-the-lamps"]),true);
 assert.equal(newEntrances[id].scenarios.length,3);
 Object.values(undirectedGibbsLanternCases).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});
