import {replayWorkshopExperiment} from '../src/workshop-experiments.js';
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

test('trial results determine advancement',()=>{
 const id="archive-ai-history";
 const trials=[[[["run"],"まだ調べていない"],[["book:picking","run"],"選んだ部品と、その理由"],[["book:portraits","run"],"正しく分けられたか"],[["book:language","run"],"新しく案内を書かせる時"]],[[["run"],"小さな棚へ置く"],[["piece:wide","run"],"大きな棚へ置く"],[["piece:unsure","run"],"選ばずに係へ戻す"]],[[["run"],"先頭に来た巻物 冬の食料"],[["scope:trail","run"],"先頭に来た巻物 川の案内"]],[[["run"],"別の棚に置いた絵 0枚"],[["deck:novel","run"],"別の棚に置いた絵 1枚"],[["deck:dusk","run"],"別の棚に置いた絵 2枚"]],[[["run"],"時刻 控えと合う"],[["draft:pretty","run"],"夕べの鐘と書いてあり、控えと違う"],[["draft:wrong","run"],"西門と書いてあり、控えと違う"]],[[["run"],"筆を取った係が"],[["plan:help","run"],"違ったら直す"],[["plan:rush","run"],"そのまま掲示に出る"]]];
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
