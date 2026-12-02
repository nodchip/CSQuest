const sourceNames={bell:'外の鐘',timer:'予約した処理'};
const boardNames={blue:'青い板',red:'赤い板'};
export function adapt(raw){
 const [source,board,amount]=raw.kind==='ring'
  ?['bell',raw.panel,raw.strokes]:['timer',raw.board,raw.delta];
 return Object.hasOwn(boardNames,board)&&Number.isInteger(amount)&&amount>0?{source,board,amount}:null;
}
export function relay(rawMessages){
 const dispatcher=new EventTarget();
 const lifetime=new AbortController();
 const totals={blue:0,red:0};
 const trace=[];
 dispatcher.addEventListener('board-change',event=>{
  const {source,board,amount}=event.detail;
  totals[board]+=amount;
  trace.push([sourceNames[source],boardNames[board],String(amount),String(totals[board]),
   event.target===dispatcher?'中継器':'不明']);
 },{signal:lifetime.signal});
 for(const raw of rawMessages){
  const detail=adapt(raw);
  if(detail)dispatcher.dispatchEvent(new CustomEvent('board-change',{detail}));
 }
 lifetime.abort();
 return {trace,totals};
}
export const bell={kind:'ring',panel:'blue',strokes:1};
export const timer={kind:'timer',board:'blue',delta:2};
export const red={kind:'ring',panel:'red',strokes:1};
export const invalid={kind:'timer',board:'green',delta:10};
const roles={
 caption:'発生源、変換、配布、受取りと処理',
 columns:['役割','この仕組みで行うこと'],
 rows:[
  ['外の鐘、予約した処理','別々の形式の信号を作る'],
  ['アダプタ','発生源、対象の板、増やす数をそろえる'],
  ['ディスパッチ','board-change を送信し、登録済みへ呼出しを届ける'],
  ['リスナー','受け取った値から指定の板を更新する'],
 ],
};
const events={
 caption:'同じ板へ、違う発生源の知らせを届ける',
 columns:['元の発生源','渡す値で指定した相手','加える数','更新後の値','event.target'],
 rows:relay([bell,timer,red]).trace,
};
const orders={
 caption:'外から届いた知らせと、道具が作った知らせを分けて並べる',
 columns:['外から届く時点と予約処理の順','発生順の処理','青の最終値','赤の最終値'],
 rows:[['青の鐘、赤の鐘、予約',[bell,red,timer]],['青の鐘、予約、赤の鐘',[bell,timer,red]]].map(([label,raw])=>{
  const {trace,totals}=relay([...raw,invalid]);
  return [label,trace.map(row=>row[0]+' → '+row[1]).join(' ／ '),String(totals.blue),String(totals.red)];
 }),
};
function step(choices,answer,feedback,plot){
 return {choices,answer,reference:plot,run(selected){
  if(selected.length!==1||choices[selected[0]]===undefined)return {ok:false,lines:['一つ選んでから試しましょう。']};
  return {ok:selected[0]===answer,lines:[feedback[selected[0]]],plot};
 }};
}
export const workshopTwoNewsSourcesTrials={
 roles:step([
  '鐘が直接すべての表示を変え、予約の処理は作らなくても同じ知らせになります。',
  'アダプタで違う形式をそろえ、中継器がイベントを送ります。登録したリスナーが指定の板を更新します。',
  'リスナーは受取りの登録をせず、届く板の名前を毎回推測します。',
 ],1,[
  '外の鐘と予約した処理の両方から知らせを作ります。',
  '発生源、変換するアダプタ、配布、届いたあとの処理を分けられました。',
  '届け先を指定した渡す値を使い、受け取る処理を先に登録します。',
 ],roles),
 payload:step([
  '自分で渡した detail に外の鐘や予約の区別と、板や数を入れます。event.target は配布した中継器です。',
  'event.target は、通知をどこで送っても必ず元の鐘になります。',
  '増やす数を持たなくても、全ての知らせが同じ値を増やします。',
 ],0,[
  'イベントを配る対象と、元の信号を作ったものを区別できました。',
  'この例では中継器から送ります。元の鐘は detail の情報として別に渡します。',
  'イベントの渡す値が1なら1、2なら2を加えます。',
 ],events),
 source:step([
  '予約した知らせの発生源も、板と同じ名前に変更しないと処理できません。',
  '外からの知らせだけがイベントになるので、予約処理は同じリスナーに届きません。',
  '予約の処理もイベントを作れます。二通りの順で登録先が呼ばれ、二枚の最終値は青3、赤1です。',
 ],2,[
  '同じ板を対象にしても、鐘と予約は異なる発生源です。',
  'プログラムが作るイベントも同じ規約で届けられます。',
  '外とプログラムの通知を並べ、順と最終値を確認できました。',
 ],orders),
};
