import {replayWorkshopExperiment} from '../src/workshop-experiments.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import {recognizeAlgorithmParadigms} from '../src/workshop-review-why-each-method-fits-its-problem.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=recognizeAlgorithmParadigms;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[0,1,2,0,1,2]);
 assert.deepEqual(trials.reduce.run([trials.reduce.answer].flat()).plot.rows.map(r=>r[1]),["全探索","一定割合の縮小","可変量の縮小"]);
 assert.deepEqual(trials.combine.run([trials.combine.answer].flat()).plot.rows.map(r=>r[1]),["分割統治","問題例の簡約","小さい問題の答えを控えに残して組み合わせる"]);
 assert.deepEqual(trials.improve.run([trials.improve.answer].flat()).plot.rows.map(r=>r[1]),["その場で一番よい手を選び、最後の答えも一番よいかを確かめる","近似。最適との差を確かめる","反復改善。条件を毎回保つ"]);
 assert.deepEqual(trials.cost.run([trials.cost.answer].flat()).plot.rows.map(r=>r[1]),["時間と領域のトレードオフ","指数的な探索への対処","確率的な方法"]);
 assert.deepEqual(trials.implement.run([trials.implement.answer].flat()).plot.rows.map(r=>r[1]),["反復","再帰","停止条件、途中の記録、読みやすさ"]);
 assert.deepEqual(trials.quantum.run([trials.quantum.answer].flat()).plot.rows.map(r=>r[1]),["候補を一つずつ確かめる","印のある候補が観測される確率を上げる","オラクルの回数、用意する費用、測定後の追加処理"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-review-why-each-method-fits-its-problem';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='choose-a-strategy-that-fits-the-problem')?.available.includes(id)??false;
 assert.equal(visible(["workshop-reroute-earlier-flow-to-let-more-water-through"]),false);
 assert.equal(visible(["workshop-count-which-trails-cross-a-random-two-color-split"]),true);
 assert.equal(newEntrances[id].scenarios.length,6);
 Object.values(recognizeAlgorithmParadigms).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});

test('trial results determine advancement',()=>{
 const id="workshop-review-why-each-method-fits-its-problem";
 const trials=[[[["run"],"最後まで調べた組 8"],[["method:halve","run"],"毎回に残した範囲 8、3、1"],[["method:rest","run"],"毎回の余り 28、14、0"]],[[["run"],"そろえた札 1、2、3、4、5、9"],[["method:duplicate","run"],"同じ番号 3"],[["method:save","run"],"五段目までの上り方 8"]],[[["run"],"最初の選び方で使った札 3"],[["case:bound","run"],"置く必要がある少なくとも 2"],[["case:improve","run"],"この三通りの中の最大 16"]],[[["run"],"二日目と三日目の合計 5"],[["case:prune","run"],"ここから先は調べない"],[["case:sample","run"],"全十六通りの平均 2"]],[[["run"],"控えた掛ける数の最大 1"],[["method:nested","run"],"控えた掛ける数の最大 3"]],[[["run"],"調べた札の枚数 4"],[["method:light","run"],"欲しい札が出る割合 100%"]]];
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
