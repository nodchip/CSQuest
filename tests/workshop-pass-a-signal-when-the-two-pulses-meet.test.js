import {replayWorkshopExperiment} from '../src/workshop-experiments.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import {whenTwoPulsesMeet} from '../src/workshop-pass-a-signal-when-the-two-pulses-meet.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=whenTwoPulsesMeet;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[1,0,2,1]);
 assert.deepEqual(trials.close.run([trials.close.answer].flat()).plot.rows.map(r=>r[4]),["1刻目","なし","直後に0に戻る"]);
 assert.deepEqual(trials.propagate.run([trials.propagate.answer].flat()).plot.rows.map(r=>r[2]),["1","2","3"]);
 assert.deepEqual(trials.events.run([trials.events.answer].flat()).plot.rows.map(r=>r[2]),["24回の素子の確認","6件の到着","実機の消費は別に測る"]);
 assert.deepEqual(trials.ideal.run([trials.ideal.answer].flat()).plot.rows.map(r=>r[1]),["同じ個数でも発火を区別できるか","遅延、計算量、通信とエネルギー","精度、重みの決め方、比較する別方式"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-pass-a-signal-when-the-two-pulses-meet';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='divide-the-workshops-orders-among-different-machines')?.available.includes(id)??false;
 assert.equal(visible(["workshop-collect-the-reports-at-the-relay"]),false);
 assert.equal(visible(["workshop-let-the-little-lamp-decide-by-the-water"]),true);
 assert.equal(newEntrances[id].scenarios.length,4);
 Object.values(whenTwoPulsesMeet).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});

test('trial results determine advancement',()=>{
 const id="workshop-pass-a-signal-when-the-two-pulses-meet";
 const trials=[[[["run"],"合図を返した刻 1"],[["interval:long","run"],"届いた直後の力 0.84375"],[["mode:save","run"],"合図を返した刻 3"]],[[["run"],"右が合図を返した刻 3"],[["travel:2","run"],"右が合図を返した刻 4"],[["interval:long","travel:1","run"],"右が合図を返した刻 なし"]],[[["run"],"帳面に数えた回数 24"],[["mode:signal","run"],"帳面に数えた回数 6"]],[[["run"],"近い合図だけに返事 できなかった"],[["signal:usual","run"],"近い合図だけに返事 できた"],[["signal:strong","run"],"近い合図だけに返事 できなかった"]]];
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
