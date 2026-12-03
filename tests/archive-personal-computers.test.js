import {replayWorkshopExperiment} from '../src/workshop-experiments.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import {archivePersonalComputersTrials} from '../src/archive-personal-computers.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {archiveQuestGroups} from '../src/archive-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=archivePersonalComputersTrials;
 assert.equal(trials.ecosystem.run([2]).plot.rows.length,4);
 assert.equal(trials.daily.run([0]).plot.rows.length,3);
 assert.equal(trials.graphical.run([0]).ok,false);
 assert.match(trials.growth.run([0]).lines[0],/1975年/);
 assert.equal(trials.dates.run([2]).ok,false);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='archive-personal-computers';
 const visible=(done,endgame=true)=>unlockedQuestGroups(archiveQuestGroups(done,endgame),questGroupPlans.archive,done).find(group=>group.id==='history-networks')?.available.includes(id)??false;
 assert.equal(visible(["archive-calculation-instruments"],true),false);
 assert.equal(visible(["archive-calculation-instruments","archive-early-computers"]),true);
 assert.equal(newEntrances[id].scenarios.length,6);
 Object.values(archivePersonalComputersTrials).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});

test('trial results determine advancement',()=>{
 const id="archive-personal-computers";
 const trials=[[[["run"],"札の数を入れたり"],[["parts:desk","run"],"5箱"],[["parts:complete","run"],"5箱が控えに残る"]],[[["run"],"当番の順番"],[["where:desk","run"],"今の数をすぐ直せる"],[["backup:copy","run"],"写しを読める"]],[[["run"],"選んだ案内の文"],[["visitor:guest","run"],"旅人の席に届いていない"],[["edition:shared","run"],"選んだ案内の文"]],[[["run"],"地図、帳面"],[["rule:objects","run"],"開いたもの 地図"],[["choice:ledger","run"],"開いたもの 帳面"]],[[["run"],"8刻"],[["device:new","run"],"4刻"],[["device:old","work:paper","run"],"14刻"],[["device:new","run"],"10刻"]],[[["run"],"0年"],[["reader:string","run"],"99年"],[["record:full","reader:number","run"],"100年まで読めるか"]]];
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
