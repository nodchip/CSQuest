import test from 'node:test';
import assert from 'node:assert/strict';
import {shallowPoolRipple} from '../src/workshop-advance-a-ripple-and-keep-track-of-water-flowing-between-cells.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=shallowPoolRipple;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[0,0]);
 assert.deepEqual(trials.ripple.run([trials.ripple.answer].flat()).plot.rows.map(r=>r[3]),["0","0","両端の外はずれ0"]);
 assert.deepEqual(trials.flux.run([trials.flux.answer].flat()).plot.rows.map(r=>r[2]),["左から1.5 L入り、右へ0.5 L出る","高さに加えて流速も記録","時間が長い場合は分ける"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-advance-a-ripple-and-keep-track-of-water-flowing-between-cells';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='curriculum-git-simulation')?.available.includes(id)??false;
 assert.equal(visible(["workshop-move-smoke-through-a-grid-and-correct-the-flow-in-each-cell"]),false);
 assert.equal(visible(["workshop-carry-sediment-down-a-heightfield-and-check-what-was-deposited"]),true);
 assert.equal(newEntrances[id].scenarios.length,2);
 Object.values(shallowPoolRipple).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});
