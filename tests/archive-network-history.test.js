import {replayWorkshopExperiment} from '../src/workshop-experiments.js';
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

test('trial results determine advancement',()=>{
 const id="archive-network-history";
 const trials=[[[["run"],"東の棚へ届いた包み 2"],[["load:both","run"],"西の書庫へ届いた包み 0"],[["route:shared","run"],"西の書庫へ届いた包み 2"]],[[["run"],"頼みが届かない"],[["plan:route","run"],"地図の文と絵が開けない"],[["plan:all","run"],"地図へ進む札が読めた"]],[[["run"],"地図につながる見出しを読める"],[["reader:new","script:local","run"],"巻物をどう開くか分からない"],[["script:shared","run"],"文と地図を一緒に読めた"]],[[["run"],"いまの台帳を読めた"],[["path:stop","run"],"いまの数は分からない"],[["record:none","run"],"港の数を確かめられない"]],[[["booth:find","run"],"人数だけでは分からない"],[["details:budget","run"],"増えた銅貨 -10枚"],[["booth:store","run"],"増えた銅貨 6枚"]],[[["run"],"次の便を待つ"],[["tool:reader","run"],"遠くの巻物をその場で開けた"],[["path:isolated","run"],"台への便が戻るまで開けない"]]];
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
