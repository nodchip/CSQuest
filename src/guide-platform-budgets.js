export function frameBudget(method){
 const base=[8,9,11,8,10];
 const effects=[8,8,9,5,7];
 const reducedEffects=[3,4,5,3,4];
 const frames=base.map((time,index)=>method==='wait'?time+effects[index]+6:
  time+(method==='reduced'?reducedEffects[index]:effects[index]));
 return {frames,late:frames.filter(time=>time>16).length};
}

export function mapStorage(method){
 const copies=method==='smaller'?[12,12,12]:method==='one'?[18]:[18,18,18];
 const notes=8;
 return {count:copies.length,total:copies.reduce((sum,size)=>sum+size,notes)};
}

export function mapMemory(method){
 const base=24;
 const decoded=18;
 const alive=method==='one'?1:method==='none'?0:3;
 return {used:base+alive*decoded,displayed:alive>0};
}

export function syncOnTrail(method){
 const edits=[{at:1,id:'甲'},{at:3,id:'乙'},{at:6,id:'丙'}];
 const online=new Set([4,5,6]);
 const queued=new Set(),received=new Set();
 const trace=[];
 for(let tick=0;tick<=6;tick++){
  if(tick===2){
   if(method==='memory')queued.clear();
   trace.push('時刻２にアプリが終了。送っていない札を '+queued.size+' 枚引き継ぎました。');
  }
  const edit=edits.find(item=>item.at===tick);
  if(edit)queued.add(edit.id);
  if(method==='send'){
   if(edit){
    if(online.has(tick))received.add(edit.id);
    trace.push('時刻 '+tick+' の札 '+edit.id+' は'+(online.has(tick)?'届きました。':'圏外で届きませんでした。'));
    queued.delete(edit.id);
   }
   continue;
  }
  if(!online.has(tick)||queued.size===0)continue;
  const before=received.size;
  for(const id of queued)received.add(id);
  trace.push('時刻 '+tick+' に '+queued.size+' 枚を送信し、新たに '+(received.size-before)+' 枚を受理。'+
   (tick===4?'受領の返事が途中で消えました。':'受領の返事が届きました。'));
  // At tick four the reply is lost even though the changes arrived.
  if(tick!==4)queued.clear();
 }
 return {received:[...received],trace};
}

export function locationBudget(method){
 const features={
  continuous:{samples:[0,1,2,3,4,5],fallback:false},
  absent:{samples:[],fallback:false},
  onDemand:{samples:[0,4],fallback:true},
 };
 const {samples,fallback}=features[method];
 const waypoints=[0,4];
 return {cost:samples.length*2,covers:waypoints.every(point=>samples.includes(point)),fallback};
}

const singleSelection={ok:false,lines:['試す札を１枚選びましょう。']};
function trial(choices,answer,describe){
 return {choices,answer,run:choice=>choice.length===1?
  {ok:choice[0]===answer,lines:describe(choice[0])}:singleSelection};
}

export const platformTrials={
 browse:trial(['開所案内は Web、山で記録する道具はモバイルアプリ','開所案内も山の記録も、案内所の据置き画面だけで使う','開所案内はゲーム機、山の記録は常につながる Web 画面'],0,index=>[
  ['札に書かれた行き先を開けば、案内を読めます。山の記録は手元の道具に残し、伝言の道が戻るまで待てます。','据置き画面を持って山に行くことはできません。','案内を見るためにゲーム機が必要になり、山の記録は通信が切れると残せません。'][index],
  'Web は閲覧までの手順を簡単にできます。モバイルアプリでは端末の保存領域や位置情報を使えます。この例では、圏外での扱いを用意してから山へ持って行きます。',
  'Web でも圏外用の保存などを用意できる環境があります。対応する端末や閲覧の道具を確かめて選びます。',
 ]),
 play:trial(['どちらも毎刻の物理計算と対戦を中心にする','広場のゲームにはプレイヤー入力と毎刻の更新、地図の案内にはダイヤル操作への即時応答を用意する','広場のゲームは更新しない画面、地図の案内は対戦の結果が出るまで操作できない画面にする'],1,index=>[
  ['地図の案内では対戦を待つ必要が生じ、経路をすぐには選べません。','ゲームで動きを制御でき、案内では１回の操作で地図が切り替わります。','ゲームの世界が入力に応じて動かず、案内もすぐには操作できません。'][index],
  'ゲームエンジンは入力を読み、世界を更新し、描画します。案内用の対話型システムは操作への応答や入力機器に合わせて作ります。ゲームも対話型システムの一例です。',
 ]),
 devices:trial(['呼び鈴も荷運び車も、Web の表示が更新されるたびに直接動かす','呼び鈴は持ち歩くゲーム機で操作し、荷運び車は行き先に関係なく一定速度で走らせる','呼び鈴には小型の組込み制御器、荷運び車にはセンサーと走行制御を結ぶロボットの基盤を使う'],2,index=>[
  ['回線が止まると呼び鈴が動かず、車は現場の状況に応じて判断できません。','荷運び車に位置や障害物を調べる仕組みがありません。','呼び鈴を現地で鳴らせます。車はセンサーを読み、状況に応じて走行の指示を変えられます。'][index],
  '組込みシステムは機器の中で決まった役割を担います。ロボットではセンサーの測定と、車輪などを動かす指示をつないで制御します。ロボットにも組込み制御器を使えます。',
 ]),
 frames:trial(['遠くの飾りの計算を簡単にして、入力や近くの動きは毎回計算する','すべての飾りを細かく計算する','飾りをすべて計算し、毎回知らせの到着を待ってから表示する'],0,index=>{
  const result=frameBudget(['reduced','full','wait'][index]);
  return [
   '５回の表示の計算時間は '+result.frames.join('・')+' ミリ秒。16 ミリ秒を超えた回数は '+result.late+' 回です。',
   '平均だけで決めると、間に合わない回を見落とします。相手の操作や近くの動きを保ちつつ、遠くの飾りから計算の負担を減らせます。',
  ];
 }),
 storage:trial(['各18単位の地図３枚を保存する','同じ内容を保った各12単位の保存用の地図を３枚とも入れる','各18単位のうち１枚だけを保存する'],1,index=>{
  const result=mapStorage(['large','smaller','one'][index]);
  return [
   '保存した地図 '+result.count+' 枚。旅の記録の８単位を含めた容量は '+result.total+' / 48 単位です。',
   '地図３枚と記録を圏外でも残します。電源を切っても残る保存領域と、開いている画面が使うメモリは別です。',
  ];
 }),
 memory:trial(['地図３枚を最初から開いた状態にする','保存だけしておき、地図は画面に開かない','表示する１枚だけを開き、切替え時は前の地図を閉じてから開く'],2,index=>{
  const result=mapMemory(['all','none','one'][index]);
  return [
   '作業用メモリは '+result.used+' / 64 単位。地図の表示 '+(result.displayed?'あり':'なし')+'。',
   '保存時の地図が小さくても、画面で使うデータに広げると場所を取ります。次の地図に切り替える間のメモリも考えます。',
  ];
 }),
 connection:trial(['送りたい記録を端末の保存領域に置き、つながって受領確認が取れるまで同じ番号で再送する','その場で送る。圏外で届かなければ記録は捨てる','送りたい記録は作業メモリだけに置き、つながったら送る'],0,index=>{
  const result=syncOnTrail(['disk','send','memory'][index]);
  return [
   '最後までに受け取った札は '+result.received.join('・')+'（'+result.received.length+' 件）。',
   ...result.trace,
   '端末が作業を止められても必要な記録は保存領域に残します。受領の返事だけが消えていた場合は、同じ番号で受け取った記録を重複して数えません。',
  ];
 }),
 mobile:trial(['位置を毎刻調べる','曲がり角だけ位置を調べる。許可されていなければ地図を開いて本人が場所を選べるようにする','位置を調べず、地図で場所を選ぶ機能もなくす'],1,index=>{
  const result=locationBudget(['continuous','onDemand','absent'][index]);
  return [
   '位置を調べる場合の消費は '+result.cost+' / 6 単位。必要な２か所を確認 '+(result.covers?'できる':'できない')+'。許可なしで地図を使う方法 '+(result.fallback?'あり':'なし')+'。',
   'モバイルでは、電池、通信の途切れ、保存領域、メモリ、位置情報への許可、アプリが一時停止する場合を考えます。小さい画面や片手の操作でも使えるよう、実際の利用場面で確認します。',
  ];
 }),
};
