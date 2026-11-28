const panels=[2,5,3,4,1,6];
function finish(panel){return 2*panel+1;}
function subtotal(work){return work.reduce((sum,panel)=>sum+finish(panel),0);}
const sequential={
 caption:'一つのスレッドが、決まった順に板を仕上げる',
 columns:['処理した板','入力','仕上がった値','ここまでの合計'],
 rows:panels.map((panel,index)=>[
  String(index+1),String(panel),String(finish(panel)),String(subtotal(panels.slice(0,index+1))),
 ]),
};
const parts=[panels.slice(0,2),panels.slice(2,4),panels.slice(4,6)];
const distribute={
 caption:'同じ仕事を分けて、終わった分を集める',
 columns:['担当','割り当てた入力','担当分の合計'],
 rows:[...parts.map((group,index)=>[String(index+1),group.join('・'),String(subtotal(group))]),
  ['取りまとめ','各担当の合計を足す',String(parts.reduce((sum,group)=>sum+subtotal(group),0))]],
};
const choices=[
 '必要な板をそれぞれ一つの担当へ振り分ける',
 '担当ごとの結果がそろってから足す',
 '担当が受け取った板に同じ計算を実行する',
];
const order=[0,2,1];
const timeline={
 caption:'計算に一枚1拍、取りまとめに1拍かかる模型',
 columns:['仕事を始めてからの拍','一人で進めるとき','三人が同時に進めるとき'],
 rows:Array.from({length:panels.length+1},(_,index)=>[
  String(index+1),
  index<panels.length?'板'+(index+1):'取りまとめ',
  ['板1・3・5','板2・4・6','取りまとめ'][index]??'終了',
 ]),
};
const measured={
 caption:'同じ計算を一つのスレッドと四つのワーカーで実行。各5回の中央値',
 columns:['仕事の件数','一つで逐次','四つで並列','時間の比（逐次 ÷ 並列）'],
 rows:[
  ['1','0.132 ms','0.190 ms','0.69倍'],
  ['24','3.197 ms','1.070 ms','2.99倍'],
  ['96','12.703 ms','3.410 ms','3.72倍'],
 ],
};
function step(choices,answer,feedback,plot){
 return {choices,answer,reference:plot,run(selected){
  if(selected.length!==1||choices[selected[0]]===undefined)return {ok:false,lines:['一つ選んでから試しましょう。']};
  return {ok:selected[0]===answer,lines:[feedback[selected[0]]],plot};
 }};
}
export const workshopCountTheSamePanelsTrials={
 sequential:step([
  '一人が合計を出してから、すべての板を加工します。',
  '一つのスレッドは、板を一枚ずつ計算して途中の合計を更新します。',
  '一人で進める場合も、すべての板を同じ拍に計算します。',
 ],1,[
  '合計を出すには、それぞれの板を加工した値が必要です。',
  '同じスレッドの一連の操作を順番にたどれました。',
  '一つのスレッドで進めるこの例は、一枚目が済んでから次を計算します。',
 ],sequential),
 distribute:{
  choices,
  answer:order,
  run(selected){
   const ok=selected.length===order.length&&order.every((choice,index)=>choice===selected[index]);
   return {ok,lines:[ok?'分ける、各担当で計算する、集める順で逐次版と同じ48になりました。':'各板を一度だけ、同じ規則で計算し、担当ごとの合計がそろってから足します。'],plot:distribute};
  },
 },
 timeline:step([
  '三人が別々の板を同じ拍に扱えます。この模型では全部で3拍です。',
  '三人で同じ板を重複して扱うので、一人の時と同じ7拍です。',
  '人数が三倍なので取りまとめも不要になり、仕事は必ず2拍で終わります。',
 ],0,[
  'それぞれが別の板を同時に進め、最後に全員の結果を取りまとめました。',
  '重複させず、各担当は異なる板を加工できます。',
  '別々に出した結果を集める工程が、この模型では1拍残ります。',
 ],timeline),
 measured:step([
  '一種類の規模だけを測って、他の件数でも時間の比を同じにします。',
  '同じ件数で計算結果と時間を比べます。1件では並列版が遅く、96件では約3.72倍でした。',
  '仕事1件の逐次版と、96件の並列版を比べて同じ仕事が速くなったと報告します。',
 ],1,[
  '規模を変えて、処理を分ける費用がどんな場合に効くかを見ます。',
  '少ない仕事ではやりとりも時間を使い、十分な仕事があれば分担で短くなる例を確認しました。',
  '一つの速さの比には、同じ仕事の件数で得た二つの時間を使います。',
 ],measured),
};
