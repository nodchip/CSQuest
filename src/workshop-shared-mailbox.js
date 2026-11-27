function run(actions,concurrent){
 const queue=[],delivered=[],rows=[];
 let waiting=null;
 const record=(event,value)=>rows.push([event,queue.join('、')||'空',waiting??'なし',value??'なし']);
 for(const [kind,value] of actions){
  if(kind==='send'){
   if(queue.length===2){
    waiting=value;
    record(value+' の書き込みを待つ');
    if(!concurrent)break;
   }else{
    queue.push(value);
    record(value+' を入れる');
   }
  }else{
   const item=queue.shift();
   delivered.push(item);
   record(item+' を読む',item);
   if(waiting!==null){
    const released=waiting;
    queue.push(released);
    waiting=null;
    record(released+' の書き込みを再開');
   }
  }
 }
 return {rows,delivered,waiting};
}
const sends=[['send','A'],['send','B'],['send','C']];
const reads=[['read'],['read'],['read']];
const concurrent=run([...sends,...reads],true);
const blocked=run([...sends,...reads],false);
const sequential=run(sends.flatMap(send=>[send,['read']]),false);
const trace={
 caption:'別々の仕事で容量2の箱を使う',
 columns:['起きたこと','箱にある札（左が先）','入るのを待つ札','今回読めた札'],
 rows:concurrent.rows,
};
const schedules={
 caption:'一つの仕事の順と、二つの仕事の順を比べる',
 columns:['進め方','受け取った札','最後の待ち'],
 rows:[
  ['一件ずつ入れ、その都度読む',sequential],
  ['一つの仕事が三件全部を先に入れようとする',blocked],
  ['送り手と受け手が別々に進む',concurrent],
 ].map(([label,result])=>[label,result.delivered.join('、')||'なし',result.waiting??'なし']),
};
const patterns={
 caption:'受け取りの順を保ちながら、待つときの動きを決める',
 columns:['立場','できる操作','何に待つか'],
 rows:[
  ['送り手','空きがあるときにput','満杯なら空きができるまで待つ'],
  ['受け手','最初の札からget','空なら次の札が入るまで待つ'],
  ['実行環境','awaitで待つ作業を休ませ、進める作業を動かす','待つ間に何度も同じ値を読みに行かなくてよい'],
 ],
};
function single(choices,answer,feedback,plot){
 return {choices,answer,run(selected){
  if(selected.length!==1||choices[selected[0]]===undefined)return {ok:false,lines:['一つ選んでから試しましょう。']};
  return {ok:selected[0]===answer,lines:[feedback[selected[0]]],plot};
 }};
}
export const workshopSharedMailboxTrials={
 wait:single([
  '三つ目のCも、箱が満杯のまま入ります。',
  'AとBで満杯なら、送り手はCを待たせます。受け手がAを取ると、空いた所へCが入ります。',
  '満杯になったときは、先に入れたAをいつも消してCで置き換えます。',
 ],1,[
  '箱の容量は2件です。新しい値を置ける場所が空くまで待ちます。',
  '送り手が待っていても、別の受け手はAを取り、空きを作れます。',
  'この箱は順番を保ちます。古い値を消す規則にはしません。',
 ],trace),
 schedules:single([
  '一つの仕事で送るたびに読めば進みます。全部送ってから読むと三件目で待ちますが、別の受け手がいれば空きを作れます。',
  '一つの仕事が途中で待っても、その仕事の次の読む操作は自動で進みます。',
  '送り手と受け手が別なら、新しい札のCから先に届きます。',
 ],0,[
  '一件ずつ読む順と、二つの仕事を分けて進める順を比べました。どちらも最後はA、B、Cです。',
  '自分で空きを作る命令へ進むには、満杯で待つ操作を先に終える必要があります。',
  'この箱は、先に入れた札から取り出します。',
 ],schedules),
 patterns:single([
  '満杯の間は、送り手が箱の中を何度も調べ続けないといけません。',
  '待つためには、各仕事にCPUが一台ずつ必要です。',
  '空きと取り出せる値を待つ処理を分け、進める仕事を動かします。同じ先入れ先出しの箱を共有します。',
 ],2,[
  'awaitを使うと、待つ処理の代わりに、進める処理を実行できます。',
  '交互に進める実装でも、送る仕事と受け取る仕事を分けられます。',
  '順番を保つための箱と、他の仕事が進める待ち方を組み合わせられました。',
 ],patterns),
};
