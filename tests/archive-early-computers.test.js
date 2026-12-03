import {replayWorkshopExperiment} from '../src/workshop-experiments.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import {archiveEarlyComputersTrials} from '../src/archive-early-computers.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {archiveQuestGroups} from '../src/archive-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=archiveEarlyComputersTrials;
 assert.equal(trials.codebreakers.run([0]).ok,false);
 assert.match(trials.eniac.run([0]).lines[0],/配線やスイッチ/);
 assert.match(trials.census.run([2]).lines[0],/人口や経済/);
 assert.equal(trials.switch.run([2]).ok,false);
 assert.equal(trials.compatible.run([0]).plot.rows.length,5);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='archive-early-computers';
 const visible=(done,endgame=true)=>unlockedQuestGroups(archiveQuestGroups(done,endgame),questGroupPlans.archive,done).find(group=>group.id==='history-calculation')?.available.includes(id)??false;
 assert.equal(visible(["archive-style-handoff"],true),false);
 assert.equal(visible(["archive-calculation-instruments"]),true);
 assert.equal(newEntrances[id].scenarios.length,6);
 Object.values(archiveEarlyComputersTrials).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});

test('trial results determine advancement',()=>{
 const id="archive-early-computers";
 const trials=[[[["run"],"先に調べた人の見つけたこと"],[["record:builders","run"],"手間を減らすよう部品を組んだ"],[["record:clerks","run"],"元の知らせと照らした"]],[[["run"],"台が返した数 3"],[["method:wired","run"],"台が返した数 5"],[["method:twice","run"],"台が返した数 6"]],[[["run"],"該当する人 14人"],[["how:east","run"],"該当する人 6人"],[["how:work","run"],"該当する人 7人"]],[[["run"],"使った力 18目盛り"],[["method:small","run"],"使った力 12目盛り"],[["method:joined","run"],"置く場所 5目盛り"]],[[["run"],"古い巻物をそのまま読めるか 読める"],[["bench:fast","run"],"一度に仕事を頼める束 4束"],[["bench:other","run"],"印を合わせる必要がある"]],[[["run"],"人数を照らした係"],[["work:craft","run"],"大きさや力を測った"],[["work:public","run"],"共通の印を決めた"]]];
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
