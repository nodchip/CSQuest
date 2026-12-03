import test from 'node:test';
import assert from 'node:assert/strict';
import {replayWorkshopExperiment} from '../src/workshop-experiments.js';

const trials={
 "forge-memory-latencies":[
  [
   [["run"],"10回ほど"],
   [["timer:2","run"],"20回ほど"],
  ],
  [
   [["run"],"3.5 刻"],
   [["queue:wait","run"],"7.5 刻"],
  ],
  [
   [["run"],"印を線に乗せる刻み 0.2 刻"],
   [["link:2","run"],"印を線に乗せる刻み 0.1 刻"],
  ],
  [
   [["run"],"いちばん近い控え、"],
   [["place:middle","run"],"次に近い広い控え"],
   [["place:whole","run"],"作業場の大棚"],
   [["place:store","run"],"しまっておく保管庫"],
  ],
  [
   [["run"],"銅貨 64"],
   [["large:dram","run"],"倉の四刻後の印 残っているか分からない"],
   [["care:refresh","run"],"銅貨 28"],
   [["fast:dram","run"],"手元を読む時間 4 刻"],
  ],
  [
   [["run"],"書庫まで取りに行った回数 4"],
   [["size:2","run"],"書庫まで取りに行った回数 2"],
   [["pattern:stride","run"],"書庫まで取りに行った回数 8"],
   [["size:1","run"],"書庫まで取りに行った回数 4"],
  ],
  [
   [["run"],"平均で掛かる刻み 10.4"],
   [["shelf:mid","run"],"平均で掛かる刻み 6.4"],
   [["shelf:big","run"],"平均で掛かる刻み 8.48"],
  ],
  [
   [["run"],"大棚まで行く回数 2、毎回の平均でかかる刻み 3"],
   [["further:30","run"],"大棚まで行く回数 6、毎回の平均でかかる刻み 5"],
   [["near:40","run"],"大棚まで行く回数 12、毎回の平均でかかる刻み 9"],
  ],
 ],
 "forge-memory-workloads":[
  [
   [["run"],"読むまでの刻み 1、灯りを消した後の記録 残らない"],
   [["device:dram","run"],"読むまでの刻み 4"],
   [["device:stone","run"],"灯りを消した後の記録 残る"],
  ],
  [
   [["run"],"棚の区画 1、組の中の位置 2、区画の札に書く印 1"],
   [["address:54","run"],"棚の区画 1、組の中の位置 2、区画の札に書く印 3"],
   [["address:55","run"],"棚の区画 1、組の中の位置 3、区画の札に書く印 3"],
  ],
  [
   [["run"],"手元で見つからなかった回数 4、全体を読む刻み 56"],
   [["size:8","run"],"手元で見つからなかった回数 2、全体を読む刻み 40"],
  ],
  [
   [["run"],"一回あたりの刻み 21"],
   [["shelf:own","run"],"一回あたりの刻み 6"],
  ],
  [
   [["run"],"一回あたりの刻み 8.5"],
   [["shelf:own","run"],"一回あたりの刻み 18.5"],
  ],
  [
   [["run"],"八件がそろう時刻 32 刻"],
   [["banks:4","run"],"八件がそろう時刻 11 刻"],
   [["pattern:stride","run"],"八件がそろう時刻 32 刻"],
   [["pattern:dependent","run"],"使った塔の数 4、最初に届く時刻 4 刻、八件がそろう時刻 32 刻"],
  ],
 ],
 "forge-process-communication":[
  [
   [["run"],"書記に届いた印 なし、鳴った鐘の回数 0"],
   [["way:signal","run"],"書記に届いた印 なし、鳴った鐘の回数 2"],
   [["way:pipe","run"],"書記に届いた印 赤・青"],
  ],
  [
   [["writeA","block","closeA","block","nonblock","run"],"開いた書き口 1"],
   [["writeB","closeB","block","block","run"],"書記が読んだ印 赤・青、開いた書き口 0"],
  ],
  [
   [["run"],"地図を丸ごと別の箱へ写した回数 0"],
   [["how:copy","run"],"地図を丸ごと別の箱へ写した回数 1"],
   [["how:send","run"],"更新した地図の数 出発の控えのまま"],
  ],
  [
   [["run"],"読んだ控え 7・0、読み始める合図 なし"],
   [["timing:finish","run"],"読んだ控え 7・9、読み始める合図 あり"],
   [["timing:early","run"],"読んだ控え 7・0、読み始める合図 あり"],
  ],
  [
   [["run"],"数えられた仕事 1、実際に届いた仕事 2"],
   [["read:ledger","run"],"数えられた仕事 2、実際に届いた仕事 2"],
  ],
  [
   [["run"],"先に動かした道具 青、あとで動かした道具 青"],
   [["new:red","run"],"先に動かした道具 青、あとで動かした道具 赤"],
  ],
  [
   [["run"],"書記が順に読んだ数 1・何もない"],
   [["medium:box","run"],"書記が順に読んだ数 1・1"],
   [["medium:archive","run"],"書記が順に読んだ数 0・1・1"],
  ],
  [
   [["run"],"道具が受け取った色 青、受け取れた結果 なし"],
   [["how:pipe","run"],"道具が受け取った色 青、受け取れた結果 7"],
   [["how:bell","run"],"道具が受け取った色 受け取れなかった"],
  ],
 ],
 "observatory-probability-ranking":[
  [
   [["run"],"アヤメである見込み 20％"],
   [["score:middle","run"],"アヤメである見込み 50％"],
   [["score:high","run"],"アヤメである見込み 80％"],
  ],
  [
   [["run"],"当たりにくさの点 0.693"],
   [["count:once","run"],"当たりにくさの点 0.667"],
   [["count:repeat","run"],"当たりにくさの点 0.648"],
  ],
  [
   [["run"],"別に取った花での当たりにくさ"],
   [["turns:many","run"],"別に取った花での当たりにくさ"],
   [["turns:few","rule:charge","run"],"別に取った花での当たりにくさ"],
   [["turns:many","run"],"別に取った花での当たりにくさ 0.394"],
  ],
  [
   [["run"],"正しく紫の籠に入った花 10"],
   [["cut:middle","run"],"正しく紫の籠に入った花 10"],
   [["cut:high","run"],"正しく紫の籠に入った花 10、間違って紫の籠に入った花 0"],
  ],
  [
   [["run"],"曲線と下の軸の間の広さ 1"],
   [["set:tied","run"],"曲線と下の軸の間の広さ 0.875、境目を50％に固定して当たった割合 75％"],
  ],
  [
   [["divisor:normal","run"],"曲線と下の軸の間の広さ 1"],
   [["divisor:small","run"],"曲線と下の軸の間の広さ 1"],
   [["divisor:large","run"],"見込みと結果の差を二乗して平均 0.032"],
  ],
 ],
};

for(const [id,stages] of Object.entries(trials))test(id+' uses the selected settings to compute a result before advancing',()=>{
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
