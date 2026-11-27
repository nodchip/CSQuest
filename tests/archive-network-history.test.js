import test from 'node:test';
import assert from 'node:assert/strict';
import {archiveNetworkHistoryTrials} from '../src/archive-network-history.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {archiveQuestGroups} from '../src/archive-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=archiveNetworkHistoryTrials;
 assert.equal(trials.networks.run([1]).ok,false);
 assert.equal(trials.hypertext.run([1]).plot.rows.length,4);
 assert.match(trials.browsers.run([2]).lines[0],/1993年/);
 assert.equal(trials.distributed.run([1]).ok,false);
 assert.equal(trials.compare.run([2]).plot.rows.length,3);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='archive-network-history';
 const visible=(done,endgame=true)=>unlockedQuestGroups(archiveQuestGroups(done,endgame),questGroupPlans.archive,done).find(group=>group.id==='history-networks')?.available.includes(id)??false;
 assert.equal(visible(["archive-calculation-instruments","archive-early-computers"],true),false);
 assert.equal(visible(["archive-calculation-instruments","archive-early-computers","archive-personal-computers"]),true);
 assert.equal(newEntrances[id].scenarios.length,6);
 Object.values(archiveNetworkHistoryTrials).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});
