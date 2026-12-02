export const messages=[['北',2],['北',-1],['南',3],['北',1],['北',4]];
export function observe(bus,board,receive){
 let total=0;
 const lifetime=new AbortController();
 bus.addEventListener('delivery',event=>{
  const value=event.detail;
  if(value.board!==board||value.amount<=0)return;
  total+=value.amount;
  receive(total);
 },{signal:lifetime.signal});
 return ()=>lifetime.abort();
}
function sample(){
 const bus=new EventTarget();
 const current=[],south=[],late=[],trace=[];
 const stop=observe(bus,'北',total=>current.push(total));
 const stopSouth=observe(bus,'南',total=>south.push(total));
 let stopLate;
 for(const [index,[board,amount]] of messages.entries()){
  if(index===2)stopLate=observe(bus,'北',total=>late.push(total));
  if(index===4)stop();
  const previous=current.length;
  bus.dispatchEvent(new CustomEvent('delivery',{detail:{board,amount}}));
  trace.push([board,String(amount),current.length===previous?'—':String(current.at(-1))]);
 }
 stopSouth();
 stopLate();
 return {current,south,late,trace};
}
const run=sample();
const contract={
 caption:'同じ仕組みを使うときにそろえる決まり',
 columns:['役割','登録する情報','動き'],
 rows:[
  ['発生源','delivery イベント','板の名前と増える数を通知'],
  ['変換と選別','必要な板と正の増分','受け取った event.detail の形式を調べる'],
  ['購読','受け取る関数と初期の合計0','届いた値を同じ購読の合計へ加えて知らせる'],
  ['解除','この購読を止める操作','これから届く通知の処理を止める'],
 ],
};
const wiring={
 caption:'RxJS の例で、一件が届いてから受け取り手に渡るまで',
 columns:['順番','処理','つぎへ渡すもの'],
 rows:[
  ['1','fromEvent','登録した発生源から受け取ったイベント'],
  ['2','map','event.detail から得た板と数'],
  ['3','filter','指定の板で、正の数を持つ組だけ'],
  ['4','scan','購読ごとに積み上げた合計'],
 ],
};
const values={
 caption:'北の板の最初の購読で、どの通知から合計が届くか',
 columns:['板','増分','購読へ届く合計'],
 rows:run.trace,
};
const lifecycle={
 caption:'同じ種類の通知へ、時間をずらして購読する',
 columns:['購読','見る板','受け取った合計'],
 rows:[
  ['最初に登録、途中で解除','北',run.current.join(' → ')],
  ['最初に登録、最後まで有効','南',run.south.join(' → ')],
  ['途中で登録、最後まで有効','北',run.late.join(' → ')],
 ],
};
function step(choices,answer,feedback,plot){
 return {choices,answer,reference:plot,run(selected){
  if(selected.length!==1||choices[selected[0]]===undefined)return {ok:false,lines:['一つ選んでから試しましょう。']};
  return {ok:selected[0]===answer,lines:[feedback[selected[0]]],plot};
 }};
}
export const workshopSignalSubscriptionsTrials={
 contract:step([
  '発生源へ毎回すべての画面の更新方法を書き込み、購読を登録する操作は作りません。',
  '発生源、変換と選別、受け取る関数の登録、解除を取り決めます。板を変えて同じ処理を使えます。',
  '発生源と購読が別でも、誰が何を受け取るかを決める必要はありません。',
 ],1,[
  '通知を作る役とは別に、受取りと変換の決まりを作れます。',
  '共通の決まりを作り、板と受け取り手を指定して使えました。',
  'どの通知をどの形で選び、誰に渡すかが必要です。',
 ],contract),
 wiring:step([
  'イベントを受け、渡す値を取り出し、条件で選び、残った値を合計します。',
  '全ての通知を合計してから、板の名前と増分を取り出して選びます。',
  '合計だけ先に受け取り、どのイベントを使うかはその後に決めます。',
 ],0,[
  'イベントから必要な値を読み、対象の値だけ合計する順を作れました。',
  '先に合計すると、別の板や負の数が混ざります。',
  'どの値を合計に入れるか、集計の前に決めます。',
 ],wiring),
 values:step([
  '北の最初の合計は2、負の数で1、南の値を加えて4です。',
  'すべての板を扱うので、北の購読にも南の3だけが届きます。',
  '最初の北2だけで2になり、負の値と南は通りません。次の北1で3になり、解除後の北4は届きません。',
 ],2,[
  '正の数で指定した板の通知だけを合計に入れます。',
  '南は南の購読にだけ渡ります。',
  '北の購読が届くたびに2、3と更新し、解除のあとに届かないことを確かめました。',
 ],values),
 lifecycle:step([
  '途中で登録した北も、古い通知とすべての合計を登録時に受け取ります。',
  '最初の北は2、3、南は3、途中からの北は1、5です。解除した購読にはその後は届きません。',
  '北の購読を一つ解除すると、全ての板の購読が止まります。',
 ],1,[
  'この仕組みは途中から登録した購読に過去の通知を再生しません。',
  '各購読の開始時点と解除の有無が、受け取る合計に反映されました。',
  '一人の解除は、他の購読の受取りを止めません。',
 ],lifecycle),
};
