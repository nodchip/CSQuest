import test from 'node:test';
import assert from 'node:assert/strict';
import {workshopExchangedTilesTrials} from '../src/workshop-exchanged-tiles.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=workshopExchangedTilesTrials;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[0,1,2,0]);
 assert.match(trials.agreement.run([0]).plot.rows[3][2],/合計 21$/);
 assert.deepEqual(trials.layout.run([1]).plot.rows[4],['1、1','8','5','05 00']);
 assert.deepEqual(trials.endianness.run([2]).plot.rows.map(r=>r.slice(1)),[['12 34','4660','13330'],['34 12','13330','4660']]);
 assert.equal(trials.transfer.run([0]).plot.rows.length,2);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-exchanged-tiles';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='runtime-craft')?.available.includes(id)??false;
 assert.equal(visible(["workshop-starting-tools"]),false);
 assert.equal(visible(["workshop-recompiling-tools"]),true);
 assert.equal(newEntrances[id].scenarios.length,4);
 Object.values(workshopExchangedTilesTrials).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});
