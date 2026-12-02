import {replayWorkshopExperiment} from '../src/workshop-experiments.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import {workshopTileAddressesTrials} from '../src/workshop-tile-addresses.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=workshopTileAddressesTrials;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[1,0,2,1]);
 assert.deepEqual(trials.address.run([1]).plot.rows.map(r=>r.slice(2)),[['10','22'],['10','22'],['10','22']]);
 assert.deepEqual(trials.grid.run([0]).plot.rows[1],['1','20','21','22','6、8、10']);
 assert.deepEqual(trials.record.run([2]).plot.rows[1],['power','2','2','10']);
 assert.deepEqual(trials.structures.run([1]).plot.rows.map(r=>r[2]),['9','8','9','7']);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-tile-addresses';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='low-level-craft')?.available.includes(id)??false;
 assert.equal(visible(["workshop-exchanged-tiles"]),false);
 assert.equal(visible(["workshop-exchanged-tiles","workshop-machine-shelves"]),true);
 assert.equal(newEntrances[id].scenarios.length,4);
 Object.values(workshopTileAddressesTrials).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});

test('trial results determine advancement',()=>{
 const id="workshop-tile-addresses";
 const trials=[[[["run"],"着いた棚の番号 4、見つけた数 12"],[["location:second","run"],"着いた棚の番号 10、見つけた数 22"],[["way:indirect","run"],"案内札を読み、その札が指す先へ"],[["way:indexed","row:one","column:two","run"],"着いた棚の番号 10、見つけた数 22"]],[[["column:two","run"],"着いた棚の番号 4、見つけた数 12"],[["row:one","column:zero","run"],"着いた棚の番号 6、見つけた数 20"],[["column:two","run"],"着いた棚の番号 10、見つけた数 22"]],[[["part:power","run"],"棚の先頭から 2、欄に入った数 5"],[["box:second","run"],"棚の先頭から 10、欄に入った数 9"],[["box:first","part:next","run"],"棚の先頭から 4、欄に入った数 8"]],[[["run"],"見つけた数 9"],[["kind:list","run"],"見つけた数 8"],[["kind:next","run"],"最初の札の案内をたどる"],[["kind:tool","run"],"見つけた数 7"]]];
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
