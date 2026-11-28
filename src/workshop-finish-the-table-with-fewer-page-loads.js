import {createWorkingTrial,workingNeedsVictim,workingPages,workingStep} from './working-set.js';
import {anomalySequence,simulatePages} from './page-lab.js';
import {traversalSnapshot} from './table-locality.js';

function step(choices,answer,feedback,plot){
 return {choices,answer,reference:plot,run(selected){
  if(selected.length!==1||choices[selected[0]]===undefined)return {ok:false,lines:['一つ選んでから試しましょう。']};
  return {ok:selected[0]===answer,lines:[feedback[selected[0]]],plot};
 }};
}
export const workshopFinishTheTableWithFewerPageLoadsTrials={
 working:step([
  "枠が二つでも三ページの全内容を残せるので、違いはありません。",
  "三ページを繰り返す仕事では、三枠を使えると最初に一度ずつ取った後で再利用できます。",
  "一度ページを読み出すと、残りの枠が足りなくなってもそのページが残り続けます。",
 ],1,[
  "この順では二枠だと、次に読むページがすでに外されています。",
  "仕事が繰り返し使う三ページを、手元に残せる場合を確認しました。",
  "新しく必要なページを置くために、枠にある別のページを外す場合があります。",
 ],{
  caption:"三ページを繰り返して使う仕事の記憶",
  columns:["枠の数","手元のページを使えた回数","必要なページを取った回数"],
  rows:[['2枠','two'],['3枠','three']].map(([label,id])=>{
   let trial=createWorkingTrial(id);
   while(trial.index<workingPages.length){
    const action=workingNeedsVictim(trial)?'victim:'+trial.order[0]:'read';
    trial=workingStep(trial,action);
   }
   return [label,`${workingPages.length-trial.faults}回`,`${trial.faults}回`];
  }),
 }),
 policies:step([
  "FIFOでは、この順番で枠を一つ増やすと、フォルトが9回から10回へ増えます。",
  "先の順序を使う方式は、OSが常に未来の依頼を知って実行できます。",
  "ページ置換では、どの順序でもLRUが必ず最も少ないフォルトになります。",
 ],0,[
  "枠を増やしても、外す規則と順序で取寄せが増える例を確認しました。",
  "先の順をあらかじめ知る理想の方法は、この例で比較する下限です。",
  "三枠のこの例ではFIFOが9回、LRUが10回です。",
 ],{
  caption:"同じ十二回の参照で、どのページを外すか",
  columns:["外す方法","3枠のフォルト数","4枠のフォルト数"],
  rows:[
   ['FIFO・最も早く入れたページ','fifo'],
   ['LRU・最後に使ったのが最も前のページ','lru'],
   ['先の順序がすべて分かる理想の方法','optimal'],
  ].map(([label,policy])=>[label,...[3,4].map(frames=>`${simulatePages(anomalySequence,frames,policy).faults}回`)]),
 }),
 allocation:step([
  "仕事を増やしても、物理メモリの枠は必要なだけ増えます。",
  "記録が何度も不足する仕事を見つけても、仕事を何件動かすかは変えられません。",
  "必要なページを何度も取り直して作業が進まないときは、同時に動かす件数や配分を見直します。",
 ],2,[
  "仮想の番地を増やせますが、同時に置ける物理枠は限られます。",
  "枠の配分や、同時に動かす仕事の数を見直す場合があります。",
  "ページの入替えに時間を使いすぎるスラッシングへの対策を選べました。",
 ],{
  caption:"合計5枠の機械で、3ページずつ使う二つの仕事",
  columns:["方法","配分","起こり得ること"],
  rows:[
   ["両方を同時に進める","3枠と2枠","二枠の仕事は必要なページを何度も入れ替える"],
   ["一つの仕事を待たせる","動く仕事に3枠","動く仕事の急な入替えを減らし、待つ仕事は遅れる"],
   ["他の仕事から枠を移す","全体で5枠のまま","一方が改善しても、もう一方の交換が増える場合がある"],
  ],
 }),
 traversal:step([
  "二枠でも、列を一回読めば行ごとのページが全部近くに残ります。",
  "同じ計算なら、二枠に収まるページを続けて読む順番を選ぶと取寄せを減らせます。",
  "効率を上げるには、合計したい値をいくつか省きます。",
 ],1,[
  "表は行ごとに一ページを割り当てています。",
  "合計を保ち、ページの取り直しを減らす順番を選べました。",
  "どの順序も16個の値をすべて使います。",
 ],{
  caption:"同じ表を、二枠に入りやすい順番で読む",
  columns:["表の読取り順","フォルト数","16個の値の合計"],
  rows:[['行ごと','rows'],['列ごと','columns'],['2×2の区画ごと','tiles']].map(([label,mode])=>{
   const {faults,sum}=traversalSnapshot(mode,16);
   return [label,`${faults}回`,String(sum)];
  }),
 }),
};
