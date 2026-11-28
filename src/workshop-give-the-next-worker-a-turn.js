import {replayPrevention} from './deadlock-prevention.js';
import {createStarvationTrial,starvationNext,starvationStep} from './starvation.js';

function step(choices,answer,feedback,plot){
 return {choices,answer,reference:plot,run(selected){
  if(selected.length!==1||choices[selected[0]]===undefined)return {ok:false,lines:['一つ選んでから試しましょう。']};
  return {ok:selected[0]===answer,lines:[feedback[selected[0]]],plot};
 }};
}
export const workshopGiveTheNextWorkerATurnTrials={
 blocked:step([
  "二人とも、自分が待っている鍵を相手に返せば進めます。",
  "AとBがお互いの鍵を待つため、二人ともそのままでは先に進めません。",
  "片方だけ順番が来ないので、二人は同じ作業を続けます。",
 ],1,[
  "二人とも、自分が持っている鍵を手放すか、取得する手順を見直す必要があります。",
  "持っている鍵と待つ鍵から、循環待ちを見つけました。",
  "二人の作業がどちらも止まる例です。",
 ],{
  caption:"二人が赤と青の鍵を持って相手を待つ",
  columns:["作業係","自分が持つ鍵","待つ鍵"],
  rows:[
   ["A","赤","青"],
   ["B","青","赤"],
  ],
 }),
 orders:step([
  "鍵を一つ持ったまま相手を待つ方式だけが、必ず二人の仕事を終えます。",
  "同じ順に取る方式でも、模型で指定した順序では二人が止まります。",
  "この工房では取る順番をそろえるか、必要な鍵を一度に取ると、循環して待つ状況を防げます。",
 ],2,[
  "一つの鍵を持ちながら別の鍵を待つと、待ちの輪ができる場合があります。",
  "同じ順に取る例では、一人の作業が終わって鍵が空くと次の人へ渡ります。",
  "二人の仕事が終わる鍵の使い方を確認しました。",
 ],{
  caption:"鍵を取る順序を変えた結果",
  columns:["鍵の受取り方","試した順序でどうなったか"],
  rows:[
   ['逆の順に取る','opposing',['A','B','A','B']],
   ['同じ順に取る','ordered',['A','B','A','A','B','B','B']],
   ['両方まとめて取る','atomic',['A','B','A','B','B']],
  ].map(([label,mode,history])=>[label,replayPrevention(mode,history).status==='done'?'二人とも完了':'二人とも止まる']),
 }),
 priority:step([
  "固定された優先度では、一人の仕事が後回しのまま続くことがあります。",
  "一つの仕事が進まないので、他の仕事も一つも進んでいません。",
  "待つほど優先度を上げても、今回の修理は一度も選ばれません。",
 ],0,[
  "一部の仕事が進む間に別の一件が待ち続ける、飢餓を確認しました。",
  "急ぎの手紙を処理できているので、修理とほかの仕事を分けて考えます。",
  "修理が選ばれた代わりに、手紙が一通待っています。",
 ],{
  caption:"仕事は進むのに、一人だけ待つ",
  columns:["受付の決め方","5刻以内に修理を選んだ回数","5刻後に残った急ぎの手紙"],
  rows:[['固定の優先度','fixed'],['待っている間に優先度を上げる','aging']].map(([label,mode])=>{
   let trial=createStarvationTrial(mode);
   for(let tick=0;tick<5;tick++)trial=starvationStep(trial,starvationNext(trial));
   return [label,`${Number(trial.lowDone)}回`,`${trial.backlog}通`];
  }),
 }),
 compare:step([
  "待っている場所が違うので、他の仕事が進んでいるかは見ません。",
  "どの場所でも、待った時間や順番を判断に加えれば、同じ一件が後回しになるのを防ぎやすくなります。",
  "どの方法でも、古い一件を進めても他の仕事の待ち時間は変わりません。",
 ],1,[
  "先に進む仕事と長く待つ仕事が何かを確かめます。",
  "CPU、記憶装置、セマフォの共通点を見つけました。",
  "一件の長い待ちを減らすために、ほかの仕事が後になることがあります。",
 ],{
  caption:"順番を決める三つの場面を比べる",
  columns:["待っている仕事","他の仕事が先に選ばれる理由","待ち続けるのを防ぐ候補"],
  rows:[
   ["CPUで動ける古い仕事","高い優先度の仕事が続く","待ち時間に応じて優先度を上げる"],
   ["記憶装置の離れた場所を読む依頼","近い番地の依頼が続く","長く待つ依頼に期限を設定する"],
   ["空いた枠を待つセマフォの利用者","後から来た利用者が先に枠を取る","待っている順に渡す方式を選ぶ"],
  ],
 }),
};
