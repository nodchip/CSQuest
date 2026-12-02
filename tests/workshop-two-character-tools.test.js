import {replayWorkshopExperiment} from '../src/workshop-experiments.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import {workshopTwoCharacterToolsTrials} from '../src/workshop-two-character-tools.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=workshopTwoCharacterToolsTrials;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[1,2,0,1]);
 assert.deepEqual(trials.pairs.run([trials.pairs.answer].flat()).plot.rows.map(r=>r[2]),["留め具","温める輪","札どめ","対応する道具なし"]);
 assert.deepEqual(trials.traits.run([trials.traits.answer].flat()).plot.rows.map(r=>r[2]),["4","9","同名の候補が二つで曖昧"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-two-character-tools';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='advanced-constructs')?.available.includes(id)??false;
 assert.equal(visible(["workshop-three-rule-actions"]),false);
 assert.equal(visible(["workshop-restarted-routes"]),true);
 assert.equal(newEntrances[id].scenarios.length,4);
 Object.values(workshopTwoCharacterToolsTrials).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});

test('trial results determine advancement',()=>{
 const id="workshop-two-character-tools";
 const trials=[[[["run"],"点検した順 木工 → 灯り"],[["order:light","bell:on","run"],"点検した順 灯り → 木工、鈴 鳴った"],[["tool:tower","run"],"鈴 鳴らない"]],[[["run"],"調べた結果 どちらの控えか決まらない"],[["kind:lamp","run"],"調べた結果 4"],[["kind:book","run"],"調べた結果 9"]],[[["run"],"選んだ道具 留め具"],[["stand:ice","run"],"選んだ道具 温める輪"],[["item:map","stand:wood","run"],"選んだ道具 札どめ"]],[[["run"],"荷を置く前に止めた はい"],[["stand:wood","run"],"荷を置く前に止めた いいえ"]]];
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
