import {tlbSwitchState} from './tlb-switch.js';
import {cacheAffinitySchedule} from './cache-affinity.js';

function step(choices,answer,feedback,plot){
 return {choices,answer,reference:plot,run(selected){
  if(selected.length!==1||choices[selected[0]]===undefined)return {ok:false,lines:['一つ選んでから試しましょう。']};
  return {ok:selected[0]===answer,lines:[feedback[selected[0]]],plot};
 }};
}
export const workshopMeasureTheCostOfCrossingTheGateTrials={
 cost:step([
  "頼む量が同じなら、どちらも50刻かかります。",
  "一往復2刻なら、六往復減らすと12刻減ります。",
  "最初の方法はカーネルに入るので何も消費しません。",
 ],1,[
  "処理する量が同じでも、入口を通る回数に差があります。",
  "境界を通る時間を、ほかの処理時間と分けて計算できました。",
  "処理を引き受けて元へ戻るにも時間を使います。",
 ],{
  caption:"境界を何回通るかで変わる費用",
  columns:["方法","境界を通る往復","往復の費用","全体の費用"],
  rows:[['別々に頼む',10],['対応する依頼をまとめる',4]].map(([label,trips])=>{
   const entry=2*trips;
   return [label,`${trips}回`,`${entry}刻`,`${30+entry}刻`];
  }),
 }),
 tlb:step([
  "番地の対応を控えた札を毎回すべて捨てると、Ｐに戻ったときも最初の読み取りで番地を引き直す",
  "どの仕事の番地表かを印で示すと、最初に読み取るときに番地を二回引き直す",
  "TLBの変換を使えない場合、必ずディスクから記録を読みます。",
 ],0,[
  "Pの変換を使い直せる場合と、もう一度求める場合を区別できました。",
  "印を使うと、以前Pが使った変換をPに戻ってから再利用できます。",
  "TLBにないとき、まずページ表などで変換を調べます。",
 ],{
  caption:"P、Q、Pの順に同じ番号のページを読む",
  columns:["番地を引いた控えの扱い","TLBにあった回数","変換をやり直した回数"],
  rows:[['切替えごとに消去','flush'],['仕事ごとの番地表を見分け、控えを残す','tagged']].map(([label,mode])=>{
   const {hits,misses}=tlbSwitchState(mode,5);
   return [label,`${hits}回`,`${misses}回`];
  }),
 }),
 cache:step([
  "データが残っているコアへ二件とも置く割当てが、いつでも早く終わります。",
  "TLBの項目が見つかれば、値の手元の控えにも必ず同じデータがあります。",
  "使うデータが残っていれば再開が速くなりますが、別々のコアで同時に進める利点もあります。",
 ],2,[
  "データが残る費用と、同じコアを待つ費用の両方を比べます。",
  "番地の変換と、使うデータは異なる情報です。",
  "データの再利用と、同時に実行する利点を比べられました。",
 ],{
  caption:"前の仕事のデータが残るコアへ戻る",
  columns:["A、Bの割当て","再開時にデータが残る仕事","二件の完了まで"],
  rows:[['AもBも同じコア','00'],['AとBを別々のコア','01']].map(([label,assignment])=>{
   const {jobs,makespan}=cacheAffinitySchedule('together',assignment);
   const warm=jobs.flatMap((job,index)=>job.warm?['AB'[index]]:[]);
   return [label,warm.join('、'),`${makespan}刻`];
  }),
 }),
 mitigation:step([
  "保護を維持した設定で、同じ仕事の負荷を比べ、何が増えたかを調べます。",
  "Spectre対策が働くたび、値の手元の控えとTLBは必ずすべて消えます。",
  "機械やOSが違っても、すべての切替えはゲームと同じ刻数です。",
 ],0,[
  "切替えの処理、再利用できる情報、追加の対策を区別して比較できました。",
  "緩和策ごとに制御するものは違います。分岐予測、値の手元の控え、TLBを区別します。",
  "費用はCPUやOSの設定、負荷によって変わります。",
 ],{
  caption:"安全対策を適用した場合の追加費用",
  columns:["費用の候補","追加の可能性","何が変わるか"],
  rows:[
   ["モードや実行する作業の切替え","入口、状態保存・復元","OSやCPU、切り替える内容による"],
   ["作業の再開","値の手元の控えやTLBを使い直す費用","残る情報やコアの割当てによる"],
   ["Spectre対策","分岐予測の状態を制御する追加の処理など","CPUとOS、選んだ緩和策、通る経路による"],
  ],
 }),
};
