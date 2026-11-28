import test from 'node:test';
import assert from 'node:assert/strict';
import {estimateAndAliasingDisclosure} from '../src/workshop-show-which-values-were-estimated-and-why-a-fan-can-appear-to-spin-backward.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=estimateAndAliasingDisclosure;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[0,1]);
 assert.deepEqual(trials.missing.run([trials.missing.answer].flat()).plot.rows.map(r=>r[2]),["測った値","両側を直線でつなぐなら11は推定","測った値"]);
 assert.deepEqual(trials.blades.run([trials.blades.answer].flat()).plot.rows.map(r=>r[2]),["+80°を120°ごとに折り返す","−40°を120°ごとに折り返す","初めは同じ向き"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-show-which-values-were-estimated-and-why-a-fan-can-appear-to-spin-backward';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='curriculum-git-sep')?.available.includes(id)??false;
 assert.equal(visible(["workshop-let-visitors-pause-an-immersive-exhibit-and-check-their-surroundings"]),false);
 assert.equal(visible(["workshop-decide-whether-face-recognition-is-justified-at-a-museum-door"]),true);
 assert.equal(newEntrances[id].scenarios.length,2);
 Object.values(estimateAndAliasingDisclosure).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});
