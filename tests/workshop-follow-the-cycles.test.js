import {replayWorkshopExperiment} from '../src/workshop-experiments.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import {workshopFollowTheCyclesTrials} from '../src/workshop-follow-the-cycles.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=workshopFollowTheCyclesTrials;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[1,0,2,1]);
 assert.deepEqual(trials.types.run([trials.types.answer].flat()).plot.rows.map(r=>r[3]),["1.6 / 80 ns","3.4 / 170 ns"]);
 assert.deepEqual(trials.types.run([trials.types.answer].flat()).plot.rows.map(r=>r[4]),["1.8 / 120 ns","1.2 / 80 ns"]);
 assert.deepEqual(trials.count.run([trials.count.answer].flat()).plot.rows.map(r=>r[4]),["72 ns","63 ns","60 ns"]);
 assert.deepEqual(trials.memory.run([trials.memory.answer].flat()).plot.rows.map(r=>r[3]),["21","20","16"]);
 assert.deepEqual(trials.memory.run([trials.memory.answer].flat()).plot.rows.map(r=>r[4]),["2.1","2.0","1.6"]);
 assert.deepEqual(trials.changes.run([trials.changes.answer].flat()).plot.rows.map(r=>r[1]),["実行した命令数","平均CPIに含まれる待ち","ミスの回数と、その待ち"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-follow-the-cycles';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='trust-the-workshop-copy')?.available.includes(id)??false;
 assert.equal(visible(["workshop-measures-that-answer-the-question"]),false);
 assert.equal(visible(["workshop-benchmarks-from-guild-orders"]),true);
 assert.equal(newEntrances[id].scenarios.length,4);
 Object.values(workshopFollowTheCyclesTrials).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});

test('trial results determine advancement',()=>{
 const id="workshop-follow-the-cycles";
 const trials=[[[["run"],"かかった時間 80"],[["device:B","run"],"かかった時間 120"],[["work:Q","run"],"かかった時間 80"],[["device:A","run"],"かかった時間 170"]],[[["run"],"終わる時刻 72"],[["change:fewer","run"],"終わる時刻 63"],[["change:faster","run"],"終わる時刻 60"]],[[["run"],"全部の拍 21"],[["place:forest","run"],"全部の拍 16"]],[[["run"],"全部の拍 21"],[["change:near","run"],"全部の拍 13"],[["change:noWait","run"],"全部の拍 10"]]];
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
