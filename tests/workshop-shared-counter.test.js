import test from 'node:test';
import assert from 'node:assert/strict';
import {workshopSharedCounterTrials} from '../src/workshop-shared-counter.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=workshopSharedCounterTrials;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[1,0,2,1]);
 assert.deepEqual(trials.race.run([1]).plot.rows.map(r=>r[3]),['0','0','1','1']);
 assert.deepEqual(trials.atomic.run([0]).plot.rows.map(r=>r[3]),['1','2']);
 assert.equal(trials.mutex.run([2]).plot.rows[2][2],'使っているため待つ');
 assert.deepEqual(trials.compare.run([1]).plot.rows.map(r=>r[1]),['1','2','2']);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-shared-counter';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='parallel-work')?.available.includes(id)??false;
 assert.equal(visible(["workshop-shared-mailbox"]),false);
 assert.equal(visible(["workshop-shared-mailbox","workshop-guest-machines"]),true);
 assert.equal(newEntrances[id].scenarios.length,4);
 Object.values(workshopSharedCounterTrials).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});
