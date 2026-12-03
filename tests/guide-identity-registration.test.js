import test from 'node:test';
import assert from 'node:assert/strict';
import {guideIdentityRegistrationTrials} from '../src/guide-identity-registration.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {lateRegionQuestGroups} from '../src/late-region-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=guideIdentityRegistrationTrials;
 assert.deepEqual(Object.values(trials).map(trial=>trial.answer),[1,[0,1,2],0,2,1,0]);
 assert.match(trials.assumptions.run([1]).lines[0],/どう見せ/);
 const partial=trials.setup.run([0,2]);
 assert.equal(partial.ok,false);
 assert.match(partial.plot.rows[0][1],/受付できない/);
 assert.equal(trials.setup.run([0,1,2,3]).ok,false);
 assert.equal(trials.setup.run([0,0,1,2]).ok,false);
 assert.deepEqual(trials.setup.run([2,1,0]).plot.rows.map(row=>row[1]),Array(3).fill('本人が伝えた条件で参加できた'));
 assert.match(trials.reciprocal.run([0]).lines[0],/個人の希望や社会の変化/);
 assert.equal(trials.principles.run([2]).plot.rows.length,5);
 assert.match(trials.access.run([1]).lines[0],/決定に届く/);
 assert.match(trials.release.run([0]).lines[0],/窓口/);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='guide-identity-registration';
 const visible=done=>unlockedQuestGroups(lateRegionQuestGroups('guide',done,false),questGroupPlans.guide,done).find(group=>group.id==='local-52')?.available.includes(id)??false;
 assert.equal(visible(["guide-notice-exposure","guide-accessible-services"]),false);
 assert.equal(visible(["guide-notice-exposure","guide-accessible-services","guide-attention-consent"]),true);
 assert.equal(newEntrances[id].scenarios.length,6);
 Object.values(guideIdentityRegistrationTrials).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});
