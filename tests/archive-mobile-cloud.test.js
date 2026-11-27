import test from 'node:test';
import assert from 'node:assert/strict';
import {archiveMobileCloudTrials} from '../src/archive-mobile-cloud.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {archiveQuestGroups} from '../src/archive-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=archiveMobileCloudTrials;
 assert.equal(trials.cloud.run([0]).ok,false);
 assert.equal(trials.models.run([0,1,2]).ok,false);
 assert.equal(trials.models.run([2,0,1]).plot.rows.length,3);
 assert.equal(trials.portable.run([1]).plot.rows.length,3);
 assert.equal(trials.continuity.run([0]).ok,false);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='archive-mobile-cloud';
 const visible=(done,endgame=true)=>unlockedQuestGroups(archiveQuestGroups(done,endgame),questGroupPlans.archive,done).find(group=>group.id==='history-mobile')?.available.includes(id)??false;
 assert.equal(visible(["archive-network-history"],true),false);
 assert.equal(visible(["archive-personal-computers","archive-network-history"]),true);
 assert.equal(newEntrances[id].scenarios.length,6);
 Object.values(archiveMobileCloudTrials).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});
