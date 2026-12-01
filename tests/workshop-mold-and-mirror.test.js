import test from 'node:test';
import assert from 'node:assert/strict';
import {workshopMoldAndMirrorTrials} from '../src/workshop-mold-and-mirror.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=workshopMoldAndMirrorTrials;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[1,0,2,1]);
 assert.deepEqual(trials.generated.run([1]).plot.rows.map(r=>r[2]),['6','15']);
 assert.deepEqual(trials.info.run([0]).plot.rows,[['Lamp','double','1'],['Bright','double','2']]);
 assert.deepEqual(trials.revising.run([2]).plot.rows.map(r=>r[2]),['6','渡す札の枚数を確かめる','7']);
 assert.equal(trials.phases.run([1]).plot.rows.length,3);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-mold-and-mirror';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='functional-machines')?.available.includes(id)??false;
 assert.equal(visible(["workshop-gathered-lanterns"]),false);
 assert.equal(visible(["workshop-shared-mailbox"]),true);
 assert.equal(newEntrances[id].scenarios.length,4);
 Object.values(workshopMoldAndMirrorTrials).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});
