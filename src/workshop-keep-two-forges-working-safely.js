import {createSpinTrial,spinStep} from './spinlock.js';
import {createReentrantTrial,reentrantStep} from './reentrant-work.js';

function step(choices,answer,feedback,plot){
 return {choices,answer,reference:plot,run(selected){
  if(selected.length!==1||choices[selected[0]]===undefined)return {ok:false,lines:['一つ選んでから試しましょう。']};
  return {ok:selected[0]===answer,lines:[feedback[selected[0]]],plot};
 }};
}
export const workshopKeepTwoForgesWorkingSafelyTrials={
 spin:step([
  "使用中の札を確かめるだけで、二人は同時に入りません。",
  "空きの確認と使用中への変更を一回の原子的な操作にして、一人ずつ入れるようにします。",
  "同じ札なら、二つのコアから同時に変更しても順番を決めなくて済みます。",
 ],1,[
  "空いていると確認した後に、もう一人も同じ確認をする場合があります。",
  "鍵の空きを見て取る操作をひとまとめにできました。",
  "二つのコアから見ると、確認と変更が別の作業になる場合があります。",
 ],{
  caption:"二つのコアで一枚の鍵を取り合う",
  columns:["取る方法","同時に入れたか","二人目が待った回数"],
  rows:[
   ['空きの確認と使用中への変更を分ける','split',['A','B','A','B','A','B']],
   ['空きを調べて使用中にする操作をまとめる','atomic',['A','B','A','B','B']],
  ].map(([label,mode,history])=>{
   const result=history.reduce(spinStep,createSpinTrial(mode));
   return [label,result.overlap?'入れた':'入れなかった',`${result.waits}回`];
  }),
 }),
 waiting:step([
  "仕事が長く待ちそうなら、待機できる場所ではスリープして他の仕事へCPUを渡します。",
  "待ちが長いほど、何度も鍵を確かめるほうがCPUを節約できます。",
  "一つのCPUで鍵の持ち主を止めたまま、その鍵が空くのを待ち続けます。",
 ],0,[
  "短い待ちと長い待ちで、CPUの使い方を選べました。",
  "スピンする間は、CPUを使って繰り返し鍵を調べます。",
  "鍵を手放す仕事が進める条件を確かめます。",
 ],{
  caption:"鍵が空くまで、コアが何をするか",
  columns:["待ち方","待っている間","選びやすい例"],
  rows:[
   ["スピンして待つ","鍵を取る操作を繰り返す","別コアの保持者がすぐ手放す短い待ち"],
   ["待機する","待つ仕事を止めて、別の仕事を実行できる","待ちが長いか、保持者が動けるようにする必要がある"],
  ],
 }),
 reentrant:step([
  "Bが終わったらAにはBの結果をそのまま返します。",
  "共通の札を使ったままでも、重なって呼べば最初のAの印が残ります。",
  "進めている呼出しごとに途中の記録を持ち、それぞれに自分の結果を返します。",
 ],2,[
  "Aを再開するには、Aが途中まで持っていた記録を使います。",
  "Bが同じ札を書き換えると、Aが戻ってもBが残っています。",
  "AとBが重なっても呼出しごとの途中の状態を守れました。",
 ],{
  caption:"Aが終わる前に同じ道具をBが使った結果",
  columns:["途中の記録の置き場","Bが返した印","Aが返した印"],
  rows:[['共通の一枚の札','broken'],['呼出しごとの記録','local']].map(([label,mode])=>{
   const result=['callA','callB','return','return'].reduce(reentrantStep,createReentrantTrial(mode));
   return [label,...result.outputs.map(entry=>entry.value)];
  }),
 }),
 rules:step([
  "共有する状態にアクセスする関数なら、スピンロックを一つ足すだけでどんな位置から呼んでも安全です。",
  "呼出しごとの状態を分け、共有状態や鍵が必要な処理を途中で再び呼べるか確認します。",
  "入力の種類が同じなら、共有する途中の記録を確認する必要はありません。",
 ],1,[
  "途中で再び呼ばれる場合、元の呼出しが持つ鍵を待って進めなくなることがあります。",
  "鍵が守る共有状態と、再び呼んでも保つべき状態を分けました。",
  "途中の記録を共有すると、順番によって変わる結果があります。",
 ],{
  caption:"二つのコアや割込みから利用する関数を見直す",
  columns:["確認すること","理由"],
  rows:[
   ["共有する状態にどの操作が触れるか","呼出しごとの記録と、共有する資源の範囲を明確にする"],
   ["記憶の読書きが別のコアへ伝わる順番","鍵の取得・解放の順序に合った同期を用意する"],
   ["関数を実行中にもう一度呼んだ場合","共有する状態や、元の呼出しが持つ鍵を待つことの影響を確認する"],
  ],
 }),
};
