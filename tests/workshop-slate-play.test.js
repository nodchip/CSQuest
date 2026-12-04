import test from 'node:test';
import assert from 'node:assert/strict';
import {replayWorkshopExperiment} from '../src/workshop-experiments.js';

const trials={
 "workshop-name-boxes":[
  [
   [["run"],"「灯」の札 大机の黒板に「2」、「しるし」の札 大机の黒板に「2」"],
   [["area:inside","run"],"「灯」の札 小机の黒板に「9」、「しるし」の札 大机の黒板に「2」"],
  ],
  [
   [["run"],"札をたどった先 小机の黒板、そこにある数 7、7を書けたか 書けた"],
   [["target:add","run"],"計算で出た数 10、新しい数を書ける板 指定されていない"],
   [["target:limit","run"],"札をたどった先 規則の石板、そこにある数 5、7を書けたか 書き替えの許可がない"],
  ],
  [
   [["markA"],"大机の黒板に「10」と書きました"],
   [["markB","run"],"大机の黒板 10、小机の黒板 11、大机にある「灯」の札で読む数 10"],
  ],
 ],
 "workshop-binding-paths":[
  [
   [["run"],"見つかった控え 10"],
   [["route:caller","run"],"見つかった控え 1"],
  ],
  [
   [["run"],"作業が始まると0に戻す札 1、先の作業から残す札 1"],
   [["turn:2","run"],"作業が始まると0に戻す札 1、先の作業から残す札 2"],
  ],
  [
   [["run"],"この机 4、一つ外側の机 10、工房の入口 100"],
   [["place:enclosing","run"],"この机 3、一つ外側の机 11、工房の入口 100"],
   [["place:global","run"],"この机 3、一つ外側の机 10、工房の入口 101"],
  ],
  [
   [["run"],"探す欄 行3 の 灯、見つかった札 行1で置いた札"],
   [["place:inside","run"],"探す欄 行5 の 灯、見つかった札 行4で置いた札"],
   [["place:outside","run"],"探す欄 行7 の 灯、見つかった札 行1で置いた札"],
   [["place:early","run"],"探す欄 行2 の 油、見つかった札 まだ置かれていない"],
  ],
 ],
 "workshop-shared-lanterns":[
  [
   [["run"],"はじめの仕事の答え 12、次の仕事の答え 15、共用の札に残る数 15"],
   [["method:own","run"],"はじめの仕事の答え 12、次の仕事の答え 13、共用の札に残る数 10"],
  ],
  [
   [["run"],"一台目の控え 15、二台目の控え 10"],
   [["desk:other","run"],"一台目の控え 12、二台目の控え 13"],
  ],
  [
   [["run"],"一枚目の札で読む数 12、二枚目の札で読む数 12"],
   [["board:copy","run"],"一枚目の札で読む数 12、二枚目の札で読む数 10"],
  ],
  [
   [["run"],"最初の答え 12、次に出た答え 13"],
   [["input:prior","run"],"最初の答え 12、次に出た答え 15"],
  ],
 ],
 "workshop-execution-plans":[
  [
   [["run"],"札を作らない"],
   [["method:prepared","run"],"札を10刻で作り、2刻で台へ置く"],
   [["method:received","run"],"届いた札を2刻で台へ置く"],
   [["method:adapt","run"],"4回目の前に札を4刻で作る"],
  ],
  [
   [["run"],"全部終わるまで 5刻"],
   [["method:prepared","run"],"全部終わるまで 13刻"],
   [["method:received","run"],"全部終わるまで 3刻"],
   [["method:adapt","run"],"全部終わるまで 5刻"],
   [["times:20","run"],"全部終わるまで 36刻"],
   [["method:read","run"],"全部終わるまで 100刻"],
   [["method:prepared","run"],"全部終わるまで 32刻"],
  ],
  [
   [["run"],"間に合わない"],
   [["method:received","run"],"終わるか 間に合う"],
   [["job:large","run"],"屋根の台で使える札は届いていない"],
   [["method:adapt","run"],"終わるか 間に合う"],
   [["method:prepared","run"],"台に掛かる時間 32刻"],
  ],
  [
   [["decorated"],"巻物を読んで豆を数えました"],
   [["plain","plain","plain","plain"],"丸い受け皿向けに札を作り"],
   [["decorated","run"],"今回、数を五倍した答え 35、今まで使った時間 30刻"],
  ],
 ],
 "workshop-mold-and-mirror":[
  [
   [["run"],"出来上がり 6粒"],
   [["factor:5","run"],"出来上がり 15粒"],
   [["beans:4","run"],"出来上がり 20粒"],
  ],
  [
   [["run"],"受け取る札 1枚"],
   [["tool:decorated","run"],"受け取る札 2枚"],
  ],
  [
   [["run"],"札が一枚足りない"],
   [["cards:fresh","run"],"出来上がり 7粒"],
  ],
  [
   [["fill"],"机にはひな型だけがあります"],
   [["make","fill"],"受け取り口を見て"],
   [["inspect"],"1枚受け取ります"],
   [["fill","run"],"豆の数 20粒"],
  ],
 ],
};

for(const [id,stages] of Object.entries(trials))test(id+' uses the current labels and records the affected slate',()=>{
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
