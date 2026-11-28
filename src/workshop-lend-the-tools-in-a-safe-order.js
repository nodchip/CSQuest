function completionOrder(available,allocated){
 const jobs=[{name:'A',maximum:3},{name:'B',maximum:2}];
 const remaining=jobs.map((job,index)=>({...job,held:allocated[index]}));
 const order=[];
 while(remaining.length){
  const index=remaining.findIndex(job=>job.maximum-job.held<=available);
  if(index<0)return null;
  const [finished]=remaining.splice(index,1);
  available+=finished.held;
  order.push(finished.name);
 }
 return order;
}

function step(choices,answer,feedback,plot){
 return {choices,answer,reference:plot,run(selected){
  if(selected.length!==1||choices[selected[0]]===undefined)return {ok:false,lines:['一つ選んでから試しましょう。']};
  return {ok:selected[0]===answer,lines:[feedback[selected[0]]],plot};
 }};
}
export const workshopLendTheToolsInASafeOrderTrials={
 conditions:step([
  "二人とも同じ工具を必要とすることだけで、必ずデッドロックになります。",
  "一つの鍵を持ったまま、待つ輪を作ることなど、四つの条件が重なります。",
  "鍵を持っている人が誰かを問わず、仕事を先に始めた人の遅さだけが原因です。",
 ],1,[
  "一つの工具を順番に使う場合は、作業を終えて次の人へ渡せます。",
  "鍵を独占し、持ったまま待ち、強制返却されず、待ちが循環する条件を確認しました。",
  "鍵をどう持ち、何を待っているかを確認します。",
 ],{
  caption:"二人の作業が止まるために重なった条件",
  columns:["条件","工房で起きたこと"],
  rows:[
   ["排他","一つの鍵は一人しか使えない"],
   ["持ったまま待つ","一つ持ったまま次の鍵を待つ"],
   ["強制的に取り上げない","鍵は作業を終えた人が返す"],
   ["循環して待つ","AがBの鍵を、BがAの鍵を待つ"],
  ],
 }),
 prevention:step([
  "仕事が止まる前に取得順を決め、止まった後の対応に使う手順も別に決めます。",
  "取得順をそろえるには、二人が逆の順序で鍵を取ります。",
  "どんな途中の作業でも、必ず処理を失わずに取り消せます。",
 ],0,[
  "予防、割当て前の確認、回復を区別できました。",
  "赤、青のように同じ順序を使い、待ちの輪を作らないようにします。",
  "回復には途中の記録を戻せる設計が必要です。",
 ],{
  caption:"止まる前と、止まってからの対処",
  columns:["対処","使う時点","工房での例"],
  rows:[
   ["取得する順をそろえる","事前に条件を崩す","すべての作業で赤から取る"],
   ["完了できる順序が残るかを調べる","新しく貸す前","終えて返せる順が残る割当てを選ぶ"],
   ["待ちの輪を見つけて回復する","止まってから","準備していた方法で作業を戻し、鍵を返す"],
  ],
 }),
 safe:step([
  "どちらの場合も、現在の貸出しだけで二人とも仕事を終えられます。",
  "Aに追加で貸すと残りが0本になりますが、Aがすぐに必要な本数に達します。",
  "最大でAは3本、Bは2本を使います。残り1本でBを終え、返却後にAを終えます。",
 ],2,[
  "必要な最大本数まで貸せる人がいるかを先に確かめます。",
  "Aに追加で貸すと2本になり、Aの最大3本にはまだ届きません。",
  "今の割当てで、どの順にすれば全員が完了できるかを見つけました。",
 ],{
  caption:"三本の工具を貸す前に、全員が完了できる順序を調べる",
  columns:["三本の工具の使い方","残っている工具","完了できる順序"],
  rows:[
   ['Aに1本、Bに1本を貸したまま',[1,1]],
   ['空いている1本をAに追加で貸す',[2,1]],
  ].map(([label,allocated])=>{
   const available=3-allocated[0]-allocated[1];
   const order=completionOrder(available,allocated);
   return [label,`${available}本`,order?order.join('→'):'見つからない'];
  }),
 }),
 fairness:step([
  "待ち時間に応じて順番を調整し、工具が返る条件やほかの仕事が待つ時間も調べます。",
  "工具をいつまでも返さなくても、受付順だけで待ち時間を保証できます。",
  "待っている相手を救うには、どんな急ぎの仕事もずっと止めます。",
 ],0,[
  "待ち続ける仕事への対策と、それが働くための条件を確認しました。",
  "どの仕事も工具が返らないと始められません。",
  "待つ時間と優先度を組み合わせて、どちらにも順番が来るようにします。",
 ],{
  caption:"後から来る仕事が続いても順番を回す",
  columns:["受付方法","期待できること","影響する条件"],
  rows:[
   ["待つ時間で優先度を上げる","長く待った仕事が選ばれやすくなる","優先度の上げ方と新しい仕事の到着"],
   ["順に工具を渡す","後から来た人が並んだ人を抜かなくなる","貸した工具が一定時間で返ること"],
   ["期限を見て古い依頼を送る","同じ場所の新しい依頼だけ選び続けるのを防ぐ","順番が変わり、近い場所をまとめる利点を失うことがある"],
  ],
 }),
};
