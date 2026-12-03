import {replayWorkshopExperiment} from '../src/workshop-experiments.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import {workshopExchangedTilesTrials} from '../src/workshop-exchanged-tiles.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=workshopExchangedTilesTrials;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[0,1,2,0]);
 assert.match(trials.agreement.run([0]).plot.rows[3][2],/合計 21$/);
 assert.deepEqual(trials.layout.run([1]).plot.rows[4],['1、1','8','5','05 00']);
 assert.deepEqual(trials.endianness.run([2]).plot.rows.map(r=>r.slice(1)),[['12 34','4660','13330'],['34 12','13330','4660']]);
 assert.equal(trials.transfer.run([0]).plot.rows.length,2);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-exchanged-tiles';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='runtime-craft')?.available.includes(id)??false;
 assert.equal(visible(["workshop-starting-tools"]),false);
 assert.equal(visible(["workshop-recompiling-tools"]),true);
 assert.equal(newEntrances[id].scenarios.length,4);
 Object.values(workshopExchangedTilesTrials).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});

test('trial results determine advancement',()=>{
 const id="workshop-exchanged-tiles";
 const trials=[[[["run"],"何行読むか分からない"],[["meta:single","run"],"足して得た数 6"],[["meta:all","run"],"足して得た数 21"]],[[["run"],"先頭から飛ばす札 4"],[["size:two","run"],"先頭から飛ばす札 8"],[["order:column","run"],"先頭から飛ばす札 6"]],[[["run"],"二枚から読んだ一つの数 4660"],[["higher:last","run"],"二枚から読んだ一つの数 13330"]],[[["run"],"同じ数を読めた"],[["place:remote","run"],"向こうの棚には盆がないので読めない"],[["send:copy","run"],"同じ数を読めた"]]];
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
