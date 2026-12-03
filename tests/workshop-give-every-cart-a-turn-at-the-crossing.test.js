import {replayWorkshopExperiment} from '../src/workshop-experiments.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import {cartTurnAtCrossing} from '../src/workshop-give-every-cart-a-turn-at-the-crossing.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=cartTurnAtCrossing;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[2,0,1,2]);
 assert.deepEqual(trials.compete.run([trials.compete.answer].flat()).plot.rows.map(r=>r[2]),["A・A・A","A・B・C","確認した回数に含めない"]);
 assert.deepEqual(trials.stall.run([trials.stall.answer].flat()).plot.rows.map(r=>r[3]),["なし","A","B","C","A"]);
 assert.deepEqual(trials.wait.run([trials.wait.answer].flat()).plot.rows.map(r=>r[1]),["要求を保つ台は、間に多くて他の2台が通る","受け渡しの回数では順を回せても、時間の上限は決まらない","一台のまとめた転送が終わるまで次の台は待つ"]);
 assert.deepEqual(trials.choose.run([trials.choose.answer].flat()).plot.rows.map(r=>r[2]),["ほかの仕事を待たせすぎないか","一回の持ち時間と、受け手の停止","後の注文の待ちと、使える時間"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-give-every-cart-a-turn-at-the-crossing';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='connect-the-workshops-devices-without-losing-work')?.available.includes(id)??false;
 assert.equal(visible(["workshop-choose-how-to-keep-the-outside-archives"]),false);
 assert.equal(visible(["workshop-choose-the-right-road-for-each-device"]),true);
 assert.equal(newEntrances[id].scenarios.length,4);
 Object.values(cartTurnAtCrossing).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});

test('trial results determine advancement',()=>{
 const id="workshop-give-every-cart-a-turn-at-the-crossing";
 const trials=[[[["run"],"橋を渡った荷車 A、A、A"],[["policy:round","run"],"橋を渡った荷車 A、B、C"]],[[["tick","run"],"渡った荷車 まだなし、次に渡れる荷車 A"],[["open","tick","run"],"渡った荷車 A、次に渡れる荷車 B"],[["tick","tick","run"],"渡った荷車 A、B、C"]],[[["run"],"Cが渡るまで 3刻"],[["pause:three","run"],"Cが渡るまで 6刻、その前に渡った回数 2"]],[[["run"],"八刻の間には渡れなかった"],[["plan:cycle","run"],"Bの荷が初めて渡った時刻 2刻"],[["plan:batch","run"],"Bの荷が初めて渡った時刻 5刻"]]];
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
