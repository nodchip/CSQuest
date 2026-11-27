import test from 'node:test';
import assert from 'node:assert/strict';
import {guideCredentialsTrials} from '../src/guide-credentials-codes.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {lateRegionQuestGroups} from '../src/late-region-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=guideCredentialsTrials;
 assert.deepEqual(trials.kinds.run([3,1,0,2,4]).plot.rows.map(row=>row[0]),['講習の修了証','職業上の認定','免許','学位','教育課程の認定']);
 assert.equal(trials.appointment.run([0]).ok,false);
 assert.equal(trials.appointment.run([1]).ok,true);
 assert.equal(trials.rules.run([1,2,0]).plot.rows.length,3);
 assert.match(trials.scope.run([2]).lines[0],/責任が衝突/);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='guide-credentials-codes';
 const visible=done=>unlockedQuestGroups(lateRegionQuestGroups('guide',done,false),questGroupPlans.guide,done).find(group=>group.id==='local-28')?.available.includes(id)??false;
 assert.equal(visible(["guide-safety-dissent","guide-work-conditions"]),false);
 assert.equal(visible(["guide-safety-dissent","guide-work-conditions","guide-mentored-work"]),true);
 assert.equal(newEntrances[id].scenarios.length,6);
 Object.values(guideCredentialsTrials).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});
