import test from 'node:test';
import assert from 'node:assert/strict';
import {workshopCallFramesTrials} from '../src/workshop-call-frames.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=workshopCallFramesTrials;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[0,1,2,0]);
 assert.deepEqual(trials.stack.run([0]).plot.rows,[
  ['main から outer へ','outer','3'],['outer から inner へ','outer → inner','3'],
  ['outer に復帰','outer','4'],['main に復帰','空','6'],
 ]);
 assert.equal(trials.native.run([1]).plot.rows[2][0],'call inner');
 assert.deepEqual(trials.chains.run([2]).plot.rows.map(r=>r.slice(1)),[['read → outer','10'],['read → helper','1']]);
 assert.match(trials.lifetime.run([0]).plot.rows[1][2],/10 を読む/);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-call-frames';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='runtime-craft')?.available.includes(id)??false;
 assert.equal(visible(["workshop-collection-tradeoffs"]),false);
 assert.equal(visible(["workshop-memory-rooms"]),true);
 assert.equal(newEntrances[id].scenarios.length,4);
 Object.values(workshopCallFramesTrials).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});
