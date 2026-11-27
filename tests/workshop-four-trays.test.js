import test from 'node:test';
import assert from 'node:assert/strict';
import {workshopFourTraysTrials} from '../src/workshop-four-trays.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=workshopFourTraysTrials;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[1,[2,0,3],2]);
 assert.equal(trials.nested.run([0,2,3]).ok,false);
 const rows=trials.nested.run([2,0,3]).plot.rows;
 assert.deepEqual(rows[4],['RET','関数 y（E1）','E0','LDC','0']);
 assert.deepEqual(rows[7],['LD x を E1 から読む','3','E2','LD','1']);
 assert.deepEqual(rows.at(-1),['RET','7','E0','STOP','0']);
 assert.deepEqual(trials.kept.run([2]).plot.rows.map(r=>r[1]),['E1','E1、E2','なし']);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-four-trays';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='functional-machines')?.available.includes(id)??false;
 assert.equal(visible(["workshop-passing-lanterns","workshop-lantern-meanings"]),false);
 assert.equal(visible(["workshop-shared-reductions"]),true);
 assert.equal(newEntrances[id].scenarios.length,3);
 Object.values(workshopFourTraysTrials).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});
