import {replayGranularity} from './lock-granularity.js';
import {abaReplay} from './aba-stack.js';

const serial=['acquireA','acquireB','tick','tick','releaseA','tick','tick','releaseB'];
const parallel=['acquireA','acquireB','tick','tick','releaseA','releaseB'];
const returnedHead=['observe','next','popA','popB','pushA'];

function step(choices,answer,feedback,plot){
 return {choices,answer,reference:plot,run(selected){
  if(selected.length!==1||choices[selected[0]]===undefined)return {ok:false,lines:['一つ選んでから試しましょう。']};
  return {ok:selected[0]===answer,lines:[feedback[selected[0]]],plot};
 }};
}
export const workshopChooseHowToGuardSharedDrawersTrials={
 grain:step([
  "棚ごとに鍵を分けると、別々の棚を同時に更新でき、同じ棚は順に使います。",
  "別々の棚でも必ず同じ鍵が必要なので、どの方式も4刻です。",
  "棚ごとに鍵を分けると、同じ棚も二人が同時に更新できます。",
 ],0,[
  "独立した資源を同時に使える場合と、同じ資源を一人ずつ使う場合を分けました。",
  "別々の鍵で守る棚どうしは、並行して使えます。",
  "同じ棚の人は同じ鍵を取るので、順番に更新します。",
 ],{
  caption:"一つの鍵か、棚ごとの鍵か",
  columns:["アクセスする棚","全部に一つの鍵","棚ごとに鍵"],
  rows:[
   ['別々の棚に二刻ずつ','different',parallel],
   ['同じ棚に二刻ずつ','same',serial],
  ].map(([label,target,fineOrder])=>[
   label,`${replayGranularity('coarse',target,serial).time}刻`,`${replayGranularity('fine',target,fineOrder).time}刻`,
  ]),
 }),
 tradeoff:step([
  "対象ごとの鍵には順序が不要で、どんな順でも複数の記録を安全に使えます。",
  "小さな鍵は同じ対象の競合を減らせず、複数の鍵を取る順序も必要です。",
  "システム全体を守る鍵を使うと、独立した仕事は必ず同時に進みます。",
 ],1,[
  "一つの仕事が複数の鍵を使うときは、待ちが輪にならないようにします。",
  "対象ごとの鍵で進められる仕事と、守る順序が必要な仕事を区別しました。",
  "システム全体の鍵を使う部分では、独立した仕事も鍵が空くまで待ちます。",
 ],{
  caption:"複数の棚や記録を一緒に更新する",
  columns:["方法","利点","必要な注意"],
  rows:[
   ["システム全体を守る鍵","別の鍵を取る順番を考えずに済む","独立した仕事も同じ鍵を待つ"],
   ["対象ごとに鍵を持つ","独立した仕事は重ねられる","複数の鍵を取る場合は順序をそろえる"],
   ["比較交換で先頭を更新する","他の仕事が止まっても、別の仕事が進める設計にできる","競合時の再試行と、項目を安全に再利用する条件が必要"],
  ],
 }),
 cas:step([
  "先頭の顔が同じなら、その途中に何も変わっていません。",
  "番号が変わっても同じ札かだけ分かれば、以前見た次の札を使えます。",
  "同じ先頭に戻っても途中で順が変わる場合があり、更新番号も比べると今回の違いが分かります。",
 ],2,[
  "札が外された後に戻ると、同じ札でも次の札が変わっている場合があります。",
  "先頭と一緒に読んだ次の札がまだ正しいかも考えます。",
  "元の値に戻るまでの変化を確認し、読み直して続けられました。",
 ],{
  caption:"先頭の札が別の札へ変わり、あとで同じ札へ戻った",
  columns:["比較するもの","古い記録での更新","次の動き"],
  rows:[
   ['先頭の札だけ','plain','compare:success'],
   ['先頭と更新番号','tagged','compare:fail'],
  ].map(([label,style,compare])=>{
   const trial=abaReplay(style,[...returnedHead,compare]);
   const succeeded=trial.firstResult==='success';
   return [label,succeeded?'通る':'拒否',succeeded?'すでに取られたBを先頭へ戻してしまう':'現在の先頭と次を読み直す'];
  }),
 }),
 progress:step([
  "更新が成立した時点、再試行で誰かが進む条件、まだ参照される項目の寿命を確かめます。",
  "比較交換を含む処理なら、すべての仕事が同じ回数で必ず完了します。",
  "リストから外した項目を、他の仕事が見ているかに関係なくすぐ捨てます。",
 ],0,[
  "鍵を使わない場合に別途確かめる三つの条件を選べました。",
  "一部の仕事が再試行を続けても、別の仕事が更新に成功する場合があります。",
  "まだ見ている仕事があれば、削除した項目をすぐに再利用すると状態を壊す場合があります。",
 ],{
  caption:"共有するリストで、止まった人がいても進む条件",
  columns:["確認すること","意味"],
  rows:[
   ["更新の決まる時点","比較交換などが成功して、新しい先頭が一度に見える"],
   ["どの仕事が進むか","ロックフリーではシステム全体の進行を扱い、全員の待ち時間は保証しない"],
   ["取り出した項目をいつ捨てるか","まだ別の仕事が見ていないかを確かめてから再利用する"],
  ],
 }),
};
