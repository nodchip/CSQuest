import test from 'node:test';
import assert from 'node:assert/strict';
import {replayWorkshopExperiment} from '../src/workshop-experiments.js';

const trials={
 "observatory-wind-simulation":[
  [
   [["run"],"半刻ごとの計算 1 → -0.5 → 0.25"],
   [["start:2","run"],"半刻ごとの計算 2 → -1 → 0.5"],
  ],
  [
   [["steps:2","run"],"0 → 0 → 0.125"],
   [["steps:4","run"],"0.2188"],
   [["steps:8","run"],"0.2734"],
  ],
  [
   [["run"],"1 → -2"],
   [["steps:2","run"],"1 → -0.5 → 0.25"],
   [["steps:4","run"],"負の明るさ 生じなかった"],
  ],
  [
   [["steps:2","run"],"横 0.75、高さ 1"],
   [["steps:4","run"],"中心から離れた距離 1.1289"],
   [["steps:8","run"],"中心から離れた距離 1.064"],
  ],
  [
   [["run"],"見積もった風の量 0.4938"],
   [["team:blue","run"],"見積もった風の量 0.2123"],
   [["samples:16","run"],"見積もった風の量 0.2996"],
  ],
  [
   [["samples:16","run"],"ばらつきの目安 0.0745"],
   [["samples:64","run"],"ばらつきの目安 0.0373"],
   [["team:blue","samples:16","run"],"見積もった風の量 0.2996"],
   [["samples:64","run"],"見積もった風の量 0.3832"],
  ],
 ],
 "observatory-lamp-test":[
  [
   [["rule:above","run"],"回数が多い場合だけ"],
   [["rule:both","run"],"外れた回数 0、1、9、10"],
   [["times:20","run"],"15、16、17、18、19、20"],
  ],
  [
   [["run"],"10.94％"],
   [["rule:above","run"],"5.47％"],
   [["rule:exact","run"],"4.39％"],
  ],
  [
   [["run"],"今回の報告 この回数では違いを判断できない"],
   [["seen:9","run"],"2.15％、今回の報告 違いの手がかりがある"],
  ],
  [
   [["run"],"違いの手がかりが出る割合 24.41％"],
   [["times:20","run"],"違いの手がかりが出る割合 61.72％"],
  ],
  [
   [["run"],"22.62％、五本全体で5％以下か 超える"],
   [["rule:bonferroni","run"],"4.90％、五本全体で5％以下か 収まる"],
  ],
 ],
 "observatory-stream-integrals":[
  [
   [["run"],"出発点からのずれ -1.5"],
   [["side:right","run"],"出発点からのずれ 7.5"],
   [["side:left","marks:12","run"],"出発点からのずれ 2.25"],
   [["side:right","run"],"出発点からのずれ 3.75"],
  ],
  [
   [["end:3","run"],"着いた所の目印 3、出発点からのずれ 3"],
   [["start:5","run"],"着いた所の目印 8、出発点からのずれ 3"],
   [["end:1","run"],"着いた所の目印 4"],
  ],
  [
   [["run"],"目印からのずれ -1、通った道の長さ 1"],
   [["end:2","run"],"目印からのずれ 0、通った道の長さ 2"],
   [["end:3","run"],"目印からのずれ 3、通った道の長さ 5"],
  ],
  [
   [["run"],"一刻あたり進む長さ 3"],
   [["width:0.5","run"],"一刻あたり進む長さ 2.5"],
   [["width:0.1","run"],"一刻あたり進む長さ 2.1"],
  ],
  [
   [["run"],"区間 0 から 1、水門が受け取った光の合計 0.8415"],
   [["start:0.5","run"],"区間 0.25 から 1、水門が受け取った光の合計 0.5941"],
  ],
  [
   [["run"],"帳面から求めた数 1"],
   [["method:raw","run"],"帳面から求めた数 2.7183"],
   [["method:multiply","run"],"帳面から求めた数 0.8591"],
  ],
  [
   [["run"],"記録の割合 25％"],
   [["range:middle","run"],"記録の割合 50％"],
   [["range:high","run"],"記録の割合 75％"],
  ],
 ],
 "tower-propagation-paths":[
  [
   [["run"],"空を通る時間の下限 239目盛り"],
   [["legs:4","run"],"空を通る時間の下限 477目盛り"],
   [["orbit:low","run"],"空を通る時間の下限 8目盛り"],
  ],
  [
   [["run"],"487目盛り、刻限に間に合うか 間に合わない"],
   [["orbit:low","run"],"18目盛り、刻限に間に合うか 間に合う"],
   [["wait:110","run"],"118目盛り、刻限に間に合うか 間に合わない"],
  ],
  [
   [["run"],"選んだ塔 見える、知らせ 届いた"],
   [["when:second","run"],"山に遮られて届かなかった"],
   [["target:white","run"],"選んだ塔 見える、知らせ 届いた"],
  ],
  [
   [["run"],"目盛り -80、知らせ 読めた"],
   [["path:blocked","run"],"目盛り -102、知らせ 弱くて読めない"],
   [["path:reflected","run"],"目盛り -85、知らせ 読めた"],
  ],
  [
   [["run"],"目盛り 0.04、知らせ 読めた"],
   [["path:blocked","run"],"目盛り 0、知らせ 弱くて読めない"],
   [["path:reflected","run"],"目盛り 0.02、知らせ 読めた"],
  ],
  [
   [["run"],"目盛り -80、知らせ 読めた"],
   [["path:blocked","run"],"目盛り -102、知らせ 弱くて読めない"],
   [["path:reflected","run"],"目盛り -85、知らせ 読めた"],
   [["kind:visible","path:clear","run"],"目盛り 0.04、知らせ 読めた"],
   [["path:blocked","run"],"目盛り 0、知らせ 弱くて読めない"],
   [["path:reflected","run"],"目盛り 0.02、知らせ 読めた"],
  ],
 ],
 "tower-tcp-performance":[
  [
   [["run"],"次に出せる枠 1通、増やし方が変わる目印 4通"],
   [["start:12","run"],"次に出せる枠 1通、増やし方が変わる目印 6通"],
  ],
  [
   [["start:12","run"],"次に出せる枠 9通"],
   [["event:received","run"],"次に出せる枠 6通、待っていた知らせ 全て届いた"],
   [["start:8","run"],"次に出せる枠 4通"],
  ],
  [
   [["run"],"次に出せる枠 9通"],
   [["event:timeout","run"],"次に出せる枠 1通"],
  ],
  [
   [["run"],"順番を待つ通数の見当 2通、次に出せる枠 12通"],
   [["beat:150","run"],"順番を待つ通数の見当 4通、次に出せる枠 11通"],
  ],
  [
   [["run"],"一刻で増えた分 2.8通"],
   [["span:1","run"],"一刻で増えた分 0.4通"],
   [["span:2","run"],"一刻で増えた分 0.4通"],
   [["span:3","run"],"一刻で増えた分 2.8通"],
  ],
  [
   [["quota:8","run"],"五刻で届いた数 30通、まだ順番を待つ数 10通"],
   [["lane:narrow","run"],"五刻で届いた数 20通、まだ順番を待つ数 20通"],
   [["quota:3","run"],"五刻で届いた数 15通、まだ順番を待つ数 0通"],
  ],
  [
   [["run"],"110拍までに収まるか 収まる"],
   [["quota:8","run"],"110拍までに収まるか 超える"],
  ],
 ],
};

for(const [id,stages] of Object.entries(trials))test(id+' records each condition and requires a comparison',()=>{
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
