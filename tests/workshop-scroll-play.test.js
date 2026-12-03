import test from 'node:test';
import assert from 'node:assert/strict';
import {replayWorkshopExperiment} from '../src/workshop-experiments.js';

const trials={
 "workshop-token-rules":[
  [
   [["run"],"火灯（名前）／＝（等号）／12（数）"],
   [["text:two","run"],"火（特別な印）／灯（名前）／＝（等号）／12（数）"],
  ],
  [
   [["run"],"数の札 1／2、数の札の枚数 2枚"],
   [["rule:whole","run"],"数の札 12、数の札の枚数 1枚"],
   [["text:short","run"],"数の札 1、数の札の枚数 1枚"],
  ],
  [
   [["run"],"棚に書かれた数 まだ何も書かれていない"],
   [["task:write","run"],"棚に書かれた数 12"],
   [["text:short","run"],"棚に書かれた数 1"],
   [["text:double","run"],"棚に書かれた数 まだ何も書かれていない"],
  ],
  [
   [["run"],"途中で止まった所 最後まで読めた"],
   [["text:double","run"],"途中で止まった所 札を文として並べる所"],
   [["text:stray","run"],"途中で止まった所 文字「＊」を札にする所"],
   [["text:front","run"],"読めた札 なし"],
  ],
  [
   [["run"],"読み取り 最後まで読めた"],
   [["text:nested","run"],"読み取り 閉じる場所が合わない"],
   [["rule:inside","run"],"読み取り 最後まで読めた"],
   [["text:broken","run"],"読み取り 閉じる場所が合わない"],
  ],
 ],
 "workshop-parser-directions":[
  [
   [["run"],"空けた所に置くもの （ □ ）"],
   [["peek:star","run"],"空けた所に置くもの ★"],
   [["peek:close","run"],"空けた所に置くもの 何も置かない"],
   [["peek:end","run"],"空けた所に置くもの 何も置かない"],
  ],
  [
   [["step"],"空けた所に （ □ ） を置く"],
   [["step"],"（ と同じ印を一つ読む"],
   [["step"],"空けた所には何も置かない"],
   [["step"],"） と同じ印を一つ読む"],
   [["step"],"最後まで読めた"],
   [["run"],"あと何手あるか 0"],
  ],
  [
   [["step"],"（ を積み"],
   [["step"],"★ を積み"],
   [["step"],"星を一組にまとめ"],
   [["step"],"） を積み"],
   [["step"],"（ □ ）を一組にまとめ"],
   [["step"],"最後まで読めた"],
   [["run"],"あと何手あるか 0"],
  ],
  [
   [["run"],"外から作る道具 最後まで読めた、積んで作る道具 最後まで読めた"],
   [["text:nested","run"],"外から作る道具 最後まで読めた、積んで作る道具 最後まで読めた"],
   [["text:broken","run"],"外から作る道具 途中で止まった、積んで作る道具 途中で止まった"],
  ],
 ],
 "workshop-grammar-repair":[
  [
   [["run"],"読み取り 最後まで読めた"],
   [["scroll:two","run"],"読み取り 途中で止まった"],
   [["rule:several","run"],"読み取り 最後まで読めた"],
   [["scroll:three","run"],"読み取り 最後まで読めた"],
  ],
  [
   [["run"],"読み取り 最初の数の手前で進み方が分かれた、止まるまでに読んだ印 0個"],
   [["rule:new","run"],"読み取り 最後まで読めた、止まるまでに読んだ印 5個"],
   [["scroll:broken","run"],"読み取り 引く相手の数がない、止まるまでに読んだ印 2個"],
  ],
  [
   [["run"],"始めに出る答え 5、最後に残る数 3"],
   [["work:right","run"],"始めに出る答え 1、最後に残る数 7"],
  ],
 ],
 "workshop-broken-scrolls":[
  [
   [["run"],"残った指示 火＝1／風＝3、外した札 なし"],
   [["scroll:missingEnd","run"],"残った指示 火＝1／土＝4、外した札 風／＝／3"],
  ],
  [
   [["run"],"残った指示 火＝1、外した札 なし"],
   [["policy:panic","run"],"残った指示 火＝1／土＝4"],
   [["policy:insert","run"],"残った指示 火＝1／水＝2（区切りを仮追加）／風＝3／土＝4"],
  ],
  [
   [["run"],"火＝1／水＝2（区切りを仮追加）／風＝3／土＝4"],
   [["scroll:missingNumber","run"],"残った指示 火＝1／風＝3"],
   [["scroll:unfinished","run"],"元の巻物への知らせ 末尾 の手前で 区切りの印 が必要"],
  ],
 ],
};

for(const [id,stages] of Object.entries(trials))test(id+' displays each step before the quest can advance',()=>{
 for(const [stage,comparisons] of stages.entries()){
  const actions=[];
  assert.equal(replayWorkshopExperiment(id,stage,actions).done,false);
  for(const [i,[trial,phrase]] of comparisons.entries()){
   actions.push(...trial);
   const view=replayWorkshopExperiment(id,stage,actions);
   assert.ok(view.observations.at(-1).includes(phrase),view.observations.at(-1));
   assert.equal(view.done,i===comparisons.length-1);
  }
 }
});
