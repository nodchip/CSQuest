import test from 'node:test';
import assert from 'node:assert/strict';
import {towerArcConsistencyCases} from '../src/workshop-narrow-the-lantern-towers-colors-before-backtracking.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=towerArcConsistencyCases;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[0,2,1]);
 assert.deepEqual(trials.model.run([trials.model.answer].flat()).plot.rows.map(r=>r[2]),["Bと同じ色にできない","A、Cと同じ色にできない","Bと同じ色にできない"]);
 assert.deepEqual(trials.backtrack.run([trials.backtrack.answer].flat()).plot.rows.map(r=>r[1]),["AとBが同じ。Bの次の候補へ","Cには緑しかなく、Bと同じになる","Cの緑が使える"]);
 assert.deepEqual(trials.arc.run([trials.arc.answer].flat()).plot.rows.map(r=>r[2]),[4,2,1]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-narrow-the-lantern-towers-colors-before-backtracking';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='find-a-solution-in-a-space-of-possibilities')?.available.includes(id)??false;
 assert.equal(visible(["workshop-test-a-new-lantern-pattern-from-two-parent-patterns"]),false);
 assert.equal(visible(["workshop-use-another-practice-game-before-picking-the-festival-move"]),true);
 assert.equal(newEntrances[id].scenarios.length,3);
 Object.values(towerArcConsistencyCases).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});
