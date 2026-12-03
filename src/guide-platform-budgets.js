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
   trace.push('時刻２に道具が止まりました。送っていない札を '+queued.size+' 枚引き継ぎました。');
  }
  const edit=edits.find(item=>item.at===tick);
  if(edit)queued.add(edit.id);
  if(method==='send'){
   if(edit){
    if(online.has(tick))received.add(edit.id);
    trace.push('時刻 '+tick+' の札 '+edit.id+' は'+(online.has(tick)?'届きました。':'伝言の道が途切れ、届きませんでした。'));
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
 browse:trial(['案内は手持ちの道具で開き、山へは地図と控えを入れた案内箱を持っていく','町の案内も山の記録も、広場に置く一台にまとめる','町と山で同じ案内箱を使い、必要な地図と記録をその場で取り寄せる'],0,index=>[
  ['札に書かれた行き先を開けば、案内を読めます。山の記録は手元の道具に残し、伝言の道が戻るまで待てます。','広場で説明できますが、一台だけでは山に行った係が使えません。','伝言の道が切れた場所では、町から地図を取り寄せたり、記録を送ったりできません。'][index],
  '山へ出る前に、開く地図と書き足す控えが手元の箱にあるか確かめます。',
 ]),
 play:trial(['広場で船を動かし、地図も同じように小舟を動かして行き先を選ぶ','船は手元の操作で動かし、地図はつまみを回すたびに切り替える','船は決めた道を進み、地図は複数の行き先を選んだ後でまとめて切り替える'],1,index=>[
  ['地図の場所まで小舟を動かす必要があり、つまみだけで次の地図を開けません。','船を動かすたびに周りの船も動きます。地図はつまみを一度回すたびに切り替わります。','船の行き先は選べず、つまみを回しても行き先をまとめて選ぶまで地図は変わりません。'][index],
  '船は動かした結果がその場で見えるようにし、案内の地図は見たい場所にすぐ切り替えられるようにします。',
 ]),
 devices:trial(['広場から届く合図を受けて、呼び鈴も荷運び車も動くようにする','呼び鈴はその場で鳴らし、荷運び車には毎日同じ速さと道順を教える','呼び鈴はその場で鳴らし、荷運び車は目印や障害物を確かめながら動かす'],2,index=>[
  ['回線が止まると呼び鈴が動かず、車は現場の状況に応じて判断できません。','呼び鈴は鳴りますが、荷運び車は行く先に物が置かれても気づけません。','呼び鈴を現地で鳴らせます。車は目印と障害物を調べ、状況に応じて止まるか進むか決めます。'][index],
  '呼び鈴と荷運び車では、周りの様子を確かめる必要があるかが違います。',
 ]),
 frames:trial(['船の操作と近くの動きは保ち、遠くの飾りを簡単に描く','近くも遠くも、飾りは同じ細かさで毎回描き直す','飾りを毎回描き、遠くの船の知らせを待ってから映す'],0,index=>{
  const result=frameBudget(['reduced','full','wait'][index]);
  return [
   '５回の表示の計算時間は '+result.frames.join('・')+' ミリ秒。16 ミリ秒を超えた回数は '+result.late+' 回です。',
   '平均だけで決めると、間に合わない回を見落とします。相手の操作や近くの動きを保ちつつ、遠くの飾りから計算の負担を減らせます。',
  ];
 }),
 storage:trial(['元の地図３枚を、１枚18単位のまましまう','入れる量を減らし、１枚12単位で３枚しまう','元の地図は、出発点を示す１枚だけをしまう'],1,index=>{
  const result=mapStorage(['large','smaller','one'][index]);
  return [
   '保存した地図 '+result.count+' 枚。旅の記録の８単位を含めた容量は '+result.total+' / 48 単位です。',
   '伝言が途切れる場所に持っていく地図と記録は、使い終えた箱を閉じた後も残る場所にしまいます。',
  ];
 }),
 memory:trial(['先に地図を３枚とも広げ、その場で見比べる','地図は箱にしまい、案内台には道の名前を並べる','前の地図をしまってから、次の１枚を開く'],2,index=>{
  const result=mapMemory(['all','none','one'][index]);
  return [
   '地図を広げる台は '+result.used+' / 64 単位。地図の表示 '+(result.displayed?'あり':'なし')+'。',
   'しまった地図も、広げると台の場所を使います。前の地図と次に開く地図の両方が載るかも考えます。',
  ];
 }),
 connection:trial(['道具を閉じても札を残し、返事まで同じ番号で送る','札をその場で送り、届かなくても次の札を待つ','道具を開いている間だけ札を置き、便が戻ったら送る'],0,index=>{
  const result=syncOnTrail(['disk','send','memory'][index]);
  return [
   '最後までに受け取った札は '+result.received.join('・')+'（'+result.received.length+' 件）。',
   ...result.trace,
   '道具が止まっても札が残る場所を使います。返事だけが消えたときは、同じ番号の札が二度届いても一度だけ数えます。',
  ];
 }),
 mobile:trial(['道を歩く間、曲がり角を過ぎても毎刻位置を調べる','曲がり角で位置を調べる。許可がなければ地図で選ぶ','位置は調べず、道の名前と目印だけを順に知らせる'],1,index=>{
  const result=locationBudget(['continuous','onDemand','absent'][index]);
  return [
   '位置を調べる場合の消費は '+result.cost+' / 6 単位。必要な２か所を確認 '+(result.covers?'できる':'できない')+'。許可なしで地図を使う方法 '+(result.fallback?'あり':'なし')+'。',
   '持ち歩く道具は電池に限りがあり、便が途切れたり道具が止まったりします。片手で地図を開く旅人も試せるようにしましょう。',
  ];
 }),
};
