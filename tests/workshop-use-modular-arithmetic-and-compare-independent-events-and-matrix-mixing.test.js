import {replayWorkshopExperiment} from '../src/workshop-experiments.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import {cryptographyMathTools} from '../src/workshop-use-modular-arithmetic-and-compare-independent-events-and-matrix-mixing.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=cryptographyMathTools;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[0,0,2]);
 assert.deepEqual(trials.observe.run([trials.observe.answer].flat()).plot.rows.map(r=>r[1]),["６を５で割った余り１","９の余り４","12の余り２"]);
 assert.deepEqual(trials.review.run([trials.review.answer].flat()).plot.rows.map(r=>r[1]),["3＋1","3","行列式は −1。法５で４になり、０ではない"]);
 assert.deepEqual(trials.apply.run([trials.apply.answer].flat()).plot.rows.map(r=>r[1]),["１の確率は６分の１","84÷30の余り24、30÷24の余り６、24÷６の余り０","長さを割って残りを比べる方法では、最初の長さで割る回数がどう増えるかを見る。物差しの候補を一つずつ試す場合とは違う"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-use-modular-arithmetic-and-compare-independent-events-and-matrix-mixing';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='curriculum-sec-crypto')?.available.includes(id)??false;
 assert.equal(visible(["workshop-verify-that-optimized-code-keeps-the-checked-shelf-contract"]),false);
 assert.equal(visible(["workshop-choose-a-published-cryptographic-design-and-manage-the-secret-key"]),true);
 assert.equal(newEntrances[id].scenarios.length,3);
 Object.values(cryptographyMathTools).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});

test('trial results determine advancement',()=>{
 const id="workshop-use-modular-arithmetic-and-compare-independent-events-and-matrix-mixing";
 const trials=[[[["run"],"5で割った余り 1"],[["number:three","run"],"5で割った余り 4"],[["number:four","run"],"5で割った余り 2"]],[[["run"],"戻せた元の札 3、1"],[["plan:repeat","run"],"元を一つに決められない"]],[[["run"],"全部の出方 6通り"],[["work:pair","run"],"全部の出方 36通り"],[["work:divisor","run"],"割り続けた余り 24、6、0"]]];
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
