export function compare(levels,{begin=0,record=false}={}){
 const source=new EventTarget();
 const controller=new AbortController();
 const received=[],log=[];
 let level=false;
 const polled=[level];
 if(record)source.addEventListener('lamp-level',e=>log.push(e.detail),{signal:controller.signal});
 for(const [i,next] of levels.entries()){
  if(i===begin)source.addEventListener('lamp-level',e=>received.push(e.detail),{signal:controller.signal});
  if(level===next)continue;
  level=next;
  source.dispatchEvent(new CustomEvent('lamp-level',{detail:{time:i+1,level}}));
 }
 polled.push(level);
 controller.abort();
 return {received,polled,log};
}
const short=compare([true,false]),held=compare([true,true]);
const poll={
 caption:'0と2で状態を読む手順と、変化のたびに知らせる手順',
 columns:['状態','見回り時に読んだ状態','変化の通知','点灯を確認'],
 rows:[['短い点灯',short],['続く点灯',held]].map(([name,value])=>[
  name,value.polled.map(x=>x?'点灯':'消灯').join(' → '),
  value.received.map(({time,level})=>time+'：'+(level?'点灯':'消灯')).join(' → '),
  value.polled.includes(true)?'両方':'通知のみ',
 ]),
};
const usages={
 caption:'待つ対象が決まっている四つの場面',
 columns:['場所','外から来るもの','届いた時に行う処理'],
 rows:[
  ['画面','ボタンを操作','掲示を開く'],
  ['携帯端末','地図のボタンを操作','地図の表示を切り替える'],
  ['ロボット','センサーが障害物を通知','駆動部に停止を指示する'],
  ['受付','要求を受け付ける','対応する応答を作る'],
 ],
};
const strategies={
 caption:'何を手がかりに動くか決める',
 columns:['目的','向く選択','必要な条件'],
 rows:[
  ['決まった時刻の灯りを記録','一定の間隔で見る手順','読む時刻が決まっている'],
  ['短い点灯の開始を知る','変化を通知してもらう','通知源・登録・転送できること'],
  ['受け取りの前に流れた知らせも確認','別の信号の記録を残す仕組み','登録だけで過去を受け取れないことを考える'],
 ],
};
function step(choices,answer,feedback,plot){
 return {choices,answer,reference:plot,run(selected){
  if(selected.length!==1||choices[selected[0]]===undefined)return {ok:false,lines:['一つ選んでから試しましょう。']};
  return {ok:selected[0]===answer,lines:[feedback[selected[0]]],plot};
 }};
}
export const workshopBriefSignalsTrials={
 compare:step([
  '決まった時刻に消灯を二度読めば、その間の短い点灯も自動で分かります。',
  '0と2の見回りでは短い点灯を見ません。前もって登録した通知では、点灯と消灯が届きます。',
  '点灯が2まで続いても、見回りでは点灯を一度も読めません。',
 ],1,[
  '0と2の間に変わって戻った場合、二回の見回りでは同じ状態を読みます。',
  '定期的に読む手順と変化に応じて呼ばれる処理を比較できました。',
  '2まで続く点灯なら、二回目に読めます。',
 ],poll),
 use:step([
  '画面には操作、携帯地図にも操作、ロボットにはセンサー、受付には要求が届いた時の処理を登録できます。',
  '受付で外から届く要求は、いつ来るかを処理手順の冒頭で全部決められます。',
  '反応型の処理は携帯端末でだけ使えます。',
 ],0,[
  '四つの場面で、外から来る知らせと反応を組にできました。',
  '外の要求の到着時刻を、先に全部決めることはできません。',
  '画面、ロボット、受付にも外から来る知らせがあります。',
 ],usages),
 choose:step([
  'イベントを使えば、いつ係を登録しても、過去の知らせが必ず全部届きます。',
  '実際の目的に関係なく、一定の時刻に見る方法はいつも使うべきではありません。',
  '決まった時刻の測定は見回り、短い変化を覚えるには通知が向きます。後から見る必要があれば、別に記録を持ちます。',
 ],2,[
  'この仕組みの登録はこれからの通知を受けるために使います。',
  '決まった時刻の値だけを調べるなら、見回りで目的を満たせます。',
  '読みたい情報と登録の時点を考えて方式を選べました。',
 ],strategies),
};
