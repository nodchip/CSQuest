import {replayWorkshopExperiment} from '../src/workshop-experiments.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import {workshopTravellingCodeTrials} from '../src/workshop-travelling-code.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=workshopTravellingCodeTrials;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[1,0,2,1]);
 assert.deepEqual(trials.storage.run([1]).plot.rows.map(r=>r[2]),['A','B','B']);
 assert.deepEqual(trials.text.run([0]).plot.rows.map(r=>r[2]),['A／1バイト','A［0］é／4バイト']);
 assert.deepEqual(trials.machine.run([2]).plot.rows[3].slice(1),['Aのメモリで12','Bのメモリで7']);
 assert.match(trials.linkage.run([1]).plot.rows[2][2],/結果が8/);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-travelling-code';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='low-level-craft')?.available.includes(id)??false;
 assert.equal(visible(["workshop-exchanged-tiles","workshop-machine-shelves"]),false);
 assert.equal(visible(["workshop-tile-addresses"]),true);
 assert.equal(newEntrances[id].scenarios.length,4);
 Object.values(workshopTravellingCodeTrials).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});

test('trial results determine advancement',()=>{
 const id="workshop-travelling-code";
 const trials=[[[["copy","run"],"元の作業台 A、一枚目の案内札から読める字 A"],[["tag","edit","run"],"元の作業台 A、一枚目の案内札から読める字 B、二枚目の案内札から読める字 B"]],[[["end","run"],"読んだ字と印 A、読んだ目盛り 1つ"],[["length","run"],"A［区切り］é、読んだ目盛り 4つ"]],[[["start","west","run"],"西の台で読んだ数 7"],[["edit","west","run"],"西の台で読んだ数 12"],[["east","run"],"東の台で読んだ数 7"]],[[["low","test","run"],"指示書の答え 札の場所が分からない"],[["connect","test","run"],"指示書が指す棚 10、指示書の答え 8"],[["high","connect","test","run"],"指示書が指す棚 20、指示書の答え 8"]]];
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
