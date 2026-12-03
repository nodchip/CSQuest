import {replayWorkshopExperiment} from '../src/workshop-experiments.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import {archiveHistoryPerspectivesTrials} from '../src/archive-history-perspectives.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {archiveQuestGroups} from '../src/archive-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=archiveHistoryPerspectivesTrials;
 assert.equal(trials.practices.run([1]).plot.rows.length,3);
 assert.equal(trials.milestones.run([1,0,2]).ok,false);
 assert.equal(trials.milestones.run([1,2,0]).plot.rows.length,3);
 assert.equal(trials.security.run([0]).ok,false);
 assert.equal(trials.work.run([1]).plot.rows.length,3);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='archive-history-perspectives';
 const visible=(done,endgame=true)=>unlockedQuestGroups(archiveQuestGroups(done,endgame),questGroupPlans.archive,done).find(group=>group.id==='history-perspectives')?.available.includes(id)??false;
 assert.equal(visible(["archive-ai-history"],true),false);
 assert.equal(visible(["archive-mobile-cloud","archive-ai-history"]),true);
 assert.equal(newEntrances[id].scenarios.length,7);
 Object.values(archiveHistoryPerspectivesTrials).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});

test('trial results determine advancement',()=>{
 const id="archive-history-perspectives";
 const trials=[[[["run"],"店や書庫を探す"],[["place:trail","run"],"短い返事を受け取る"],[["place:coin","run"],"銅貨を受け取る"]],[[["run"],"小さな部品で信号"],[["piece:instructions","run"],"大きさの違う台"],[["piece:documents","run"],"別の書庫の文書"]],[[["run"],"試作で使えた仕事"],[["evidence:distribution","run"],"借りられた場所"]],[[["run"],"別の二枚に"],[["record:cause","run"],"資料に記されていない"],[["record:follow","run"],"控えを分けた"]],[[["run"],"部品が4倍"],[["record:cost","run"],"費用は以前の1.25倍"]],[[["run"],"二つを終えるまで 6刻"],[["tool:new","run"],"二つを終えるまで 3刻"],[["case:puzzle","run"],"二つを終えるまで 7刻"],[["tool:before","run"],"二つを終えるまで 7刻"]],[[["run"],"近くの窓口ですぐ"],[["task:group","run"],"別の場所でも試したい"],[["place:remote","run"],"まとめて数えられた"]]];
 for(const [stage,comparisons] of trials.entries()){
  const actions=[];
  assert.equal(replayWorkshopExperiment(id,stage,actions).done,false);
  for(const [i,[trial,expected]] of comparisons.entries()){
   actions.push(...trial);
   const view=replayWorkshopExperiment(id,stage,actions);
   assert.ok(view.observations.at(-1).includes(expected),view.observations.at(-1));
   assert.equal(view.done,i===comparisons.length-1);
  }
 }
});
