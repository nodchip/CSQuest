import test from 'node:test';
import assert from 'node:assert/strict';
import {guideReadingPermissionsTrials} from '../src/guide-reading-permissions.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {lateRegionQuestGroups} from '../src/late-region-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=guideReadingPermissionsTrials;
 assert.equal(trials.factors.run([2,3,0,1]).plot.rows.length,4);
 assert.equal(trials.critique.run([0]).ok,false);
 assert.match(trials.oracle.run([0]).lines[0],/結論を出さず/);
 assert.equal(trials.physical.run([0]).ok,false);
 assert.match(trials.digital.run([1]).lines[0],/新しい複製/);
 assert.equal(trials.contexts.run([1]).ok,false);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='guide-reading-permissions';
 const visible=done=>unlockedQuestGroups(lateRegionQuestGroups('guide',done,false),questGroupPlans.guide,done).find(group=>group.id==='local-44')?.available.includes(id)??false;
 assert.equal(visible(["guide-license-choices"]),false);
 assert.equal(visible(["guide-license-choices","guide-open-repair"]),true);
 assert.equal(newEntrances[id].scenarios.length,7);
 Object.values(guideReadingPermissionsTrials).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});
