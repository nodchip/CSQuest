import test from 'node:test';
import assert from 'node:assert/strict';
import {workshopGuestMachinesTrials} from '../src/workshop-guest-machines.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=workshopGuestMachinesTrials;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[1,0,2,1]);
 assert.deepEqual(trials.loading.run([1]).plot.rows.map(r=>r[0]),['設計を読む','部品をつなぐ','最初の灯りを用意する']);
 assert.deepEqual(trials.check.run([0]).plot.rows.map(r=>r[1]),['通す','足し算には数の札が二枚必要','足し算には数の札が二枚必要']);
 assert.deepEqual(trials.threads.run([2]).plot.rows,[['A','2','0','2'],['B','3','2','5']]);
 assert.deepEqual(trials.access.run([1]).plot.rows.map(r=>r[2]),['なし','8']);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-guest-machines';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='runtime-craft')?.available.includes(id)??false;
 assert.equal(visible(["workshop-recompiling-tools"]),false);
 assert.equal(visible(["workshop-exchanged-tiles"]),true);
 assert.equal(newEntrances[id].scenarios.length,4);
 Object.values(workshopGuestMachinesTrials).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});
