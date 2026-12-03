import {replayWorkshopExperiment} from '../src/workshop-experiments.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import {bitsToWordWidth} from '../src/workshop-match-the-bits-to-the-word-width.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=bitsToWordWidth;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[1,0,1,2]);
 assert.deepEqual(trials.sizes.run([trials.sizes.answer].flat()).plot.rows.map(r=>r[2]),["2通り","256通り","65,536通り","4,294,967,296通り"]);
 assert.deepEqual(trials.bytes.run([trials.bytes.answer].flat()).plot.rows.map(r=>r[2]),["0x12345678","0x78563412"]);
 assert.deepEqual(trials.words.run([trials.words.answer].flat()).plot.rows.map(r=>r[3]),["4 / 4 / 4 bytes","4 / 8 / 8 bytes","4 / 4 / 8 bytes"]);
 assert.deepEqual(trials.exchange.run([trials.exchange.answer].flat()).plot.rows.map(r=>r[1]),["4バイトの符号なし整数","リトルエンディアン","機械内部のレジスタ幅と切り離す"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-match-the-bits-to-the-word-width';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='read-the-codes-inside-the-workshop')?.available.includes(id)??false;
 assert.equal(visible(["workshop-let-different-machines-share-the-work"]),false);
 assert.equal(visible(["workshop-read-the-same-tiles-as-number-or-command"]),true);
 assert.equal(newEntrances[id].scenarios.length,4);
 Object.values(bitsToWordWidth).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});

test('trial results determine advancement',()=>{
 const id="workshop-match-the-bits-to-the-word-width";
 const trials=[[[["run"],"数えたもの 8枚"],[["unit:patterns","run"],"数えたもの 256通り"],[["width:two","run"],"数えたもの 65,536通り"],[["unit:tiles","run"],"数えたもの 16枚"],[["width:four","run"],"数えたもの 32枚"],[["unit:patterns","run"],"数えたもの 4,294,967,296通り"]],[[["run"],"大きい位から書いた印 12 34 56 78"],[["order:big","run"],"大きい位から書いた印 78 56 34 12"],[["width:two","run"],"大きい位から書いた印 78 56"],[["order:little","run"],"大きい位から書いた印 56 78"]],[[["run"],"台に並ぶ枠 4、この札が使う枠 4"],[["bench:wide","kind:large","run"],"台に並ぶ枠 8、この札が使う枠 8"],[["bench:compact","run"],"台に並ぶ枠 8、この札が使う枠 4"],[["kind:address","run"],"台に並ぶ枠 8、この札が使う枠 8"]],[[["run"],"必要な四枠がそろっていない"],[["width:four","order:big","run"],"送り手との照合 数が違う"],[["order:little","run"],"同じ数を受け取った"]]];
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
