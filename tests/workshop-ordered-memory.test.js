import test from 'node:test';
import assert from 'node:assert/strict';
import {workshopOrderedMemoryTrials} from '../src/workshop-ordered-memory.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=workshopOrderedMemoryTrials;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[1,0,2,1]);
 const rows=trials.sequential.run([1]).plot.rows;
 assert.equal(rows.length,6);
 assert.deepEqual([...new Set(rows.map(r=>r.slice(1).join(',')))].sort(),['0,1','1,0','1,1']);
 assert.match(trials.publish.run([2]).plot.rows[0][1],/acquire/);
 assert.deepEqual(trials.targets.run([1]).plot.rows.map(r=>r.slice(1)),[['stlr','movl'],['ldar','movl'],['str','movl']]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-ordered-memory';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='parallel-work')?.available.includes(id)??false;
 assert.equal(visible(["workshop-confirmed-parcels"]),false);
 assert.equal(visible(["workshop-guarded-tray"]),true);
 assert.equal(newEntrances[id].scenarios.length,4);
 Object.values(workshopOrderedMemoryTrials).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});
