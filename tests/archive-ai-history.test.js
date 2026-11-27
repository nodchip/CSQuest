import test from 'node:test';
import assert from 'node:assert/strict';
import {archiveAiHistoryTrials} from '../src/archive-ai-history.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {archiveQuestGroups} from '../src/archive-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=archiveAiHistoryTrials;
 assert.equal(trials.tracks.run([1]).plot.rows.length,4);
 assert.equal(trials.recommend.run([0]).ok,false);
 assert.equal(trials.recommend.run([2]).plot.rows.length,3);
 assert.match(trials.generates.run([1]).lines[0],/元の資料と合う/);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='archive-ai-history';
 const visible=(done,endgame=true)=>unlockedQuestGroups(archiveQuestGroups(done,endgame),questGroupPlans.archive,done).find(group=>group.id==='history-mobile')?.available.includes(id)??false;
 assert.equal(visible(["archive-personal-computers","archive-network-history"],true),false);
 assert.equal(visible(["archive-personal-computers","archive-network-history","archive-mobile-cloud"]),true);
 assert.equal(newEntrances[id].scenarios.length,6);
 Object.values(archiveAiHistoryTrials).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});
