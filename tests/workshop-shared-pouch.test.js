import {replayWorkshopExperiment} from '../src/workshop-experiments.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import {workshopSharedPouchTrials} from '../src/workshop-shared-pouch.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=workshopSharedPouchTrials;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[0,1,2,0]);
 assert.deepEqual(trials.design.run([0]).plot.rows.map(r=>r.slice(1)),[['入る','型が合わない',2],['型が合わない','入る',2],['入る','型が合わない',2]]);
 assert.deepEqual(trials.contract.run([1]).plot.rows.map(r=>r.slice(2)),[['Option<&u8>','Some(&2)'],['Option<&bool>','Some(&true)'],['Option<&u8>','None']]);
 assert.match(trials.bound.run([0]).plot.rows[2][0],/PartialOrd/);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-shared-pouch';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='reusable-pouches')?.available.includes(id)??false;
 assert.equal(visible(["workshop-typed-lanterns"]),false);
 assert.equal(visible(["workshop-typed-lanterns","workshop-typing-time"]),true);
 assert.equal(newEntrances[id].scenarios.length,4);
 Object.values(workshopSharedPouchTrials).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});

test('trial results determine advancement',()=>{
 const id="workshop-shared-pouch";
 const trials=[[[["run"],"袋に入った品 数の石"],[["item:light","run"],"袋へ入らなかったか 入らなかった"],[["design:generic","run"],"袋に入った品 灯りの珠"]],[[["run"],"一番手前で見えるもの 2"],[["bag:lights","run"],"一番手前で見えるもの 点灯"],[["bag:empty","run"],"一番手前で見えるもの 何もない"]],[[["run"],"届けられる"],[["item:light","run"],"袋に入った品の数 0個"],[["type:light","run"],"袋に入った品の数 2個"]],[[["run"],"手前は2の石"],[["type:light","run"],"手前は点灯の珠"],[["task:small","run"],"まだ決まりがない"],[["type:number","run"],"2の石を返す"]]];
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
