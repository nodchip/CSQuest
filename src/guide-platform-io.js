export function lampCalibration(threshold){
 const shaded=[30,28,33],bright=[71,74,70];
 return {
  shaded:shaded.map(value=>value<threshold),
  bright:bright.map(value=>value<threshold),
 };
}

export function dialSteps(method){
 const signals=[0.04,0.7,-0.05,-0.6,0];
 return signals.map(value=>method==='digital'?Number(value>0):method==='raw'?Math.sign(value):
  Math.abs(value)<0.1?0:Math.sign(value));
}

export function cartSignal(method){
 const distance=[5,3,1];
 return distance.map(value=>{
  const near=method!=='blind'&&value<=1;
  return {motor:method==='linked'&&near?'停止':'進む',
   indicator:method==='blind'?'測定なし':near?'停止位置':'走行中'};
 });
}

export function confirmationFeedback(method,{saved,vibration}){
 const confirmation=saved?(method==='vibration'?'':'地図を保存しました'):'';
 const status=saved?confirmation:method==='vibration'?'':'保存できませんでした';
 const pulse=vibration&&(method==='onPress'||saved);
 return {status,pulse};
}

export function changeWaymark({role,session,method}){
 const granted=session&&(method==='display'||role==='係');
 return {granted,route:granted?'北口へ':'東口へ'};
}

export function serviceDuringOutage(method){
 const events=['接続中','停止中','停止中','復旧'];
 return events.map(event=>{
  if(event!=='停止中')return {event,route:'東口',status:'最新',writes:true};
  if(method==='closed')return {event,route:'なし',status:'利用停止',writes:false};
  return {event,route:'東口',status:method==='mark'?'時刻０の地図・通行状況は未確認':'最新',writes:false};
 });
}

export function cartDuringFault(localChecks,conditions){
 const {sensorLost,linkLost}=conditions;
 let lastCommand=0;
 return Array.from({length:6},(_,tick)=>{
  if(!linkLost||tick<2)lastCommand=tick;
  const sensorGood=!sensorLost||tick<3;
  const fresh=tick-lastCommand<2;
  return localChecks&&(!sensorGood||!fresh)?'停止':'走行';
 });
}

const singleSelection={ok:false,lines:['試す札を１枚選びましょう。']};
function trial(choices,answer,describe){
 return {choices,answer,run:choice=>choice.length===1?
  {ok:choice[0]===answer,lines:describe(choice[0])}:singleSelection};
}

export const platformIOTrials={
 sensor:trial(['値が20未満なら灯をともす','値が50未満なら灯をともす','値が80未満なら灯をともす'],1,index=>{
  const result=lampCalibration([20,50,80][index]);
  return [
   '日陰で灯がともったのは '+result.shaded.filter(Boolean).length+' / 3 回。日なたでは '+result.bright.filter(Boolean).length+' / 3 回です。',
   '光センサーは周囲の明るさによって信号を変えます。アナログの信号は変換器で数値にします。設置場所で実際に測った値を比べて、境目を選びます。',
  ];
 }),
 control:trial(['ダイヤルは押されたかだけを読み、すべて同じ向きに進める','数値が少しでも０から動いたら、符号の向きに地図を動かす','中心付近の小さなゆれは読み飛ばし、それを超えたら符号の向きに地図を切り替える'],2,index=>{
  const labels={'-1':'戻る',0:'そのまま',1:'進む'};
  const motions=dialSteps(['digital','raw','deadzone'][index]);
  return [
   '５回の入力で地図は「'+motions.map(value=>labels[value]).join('」「')+'」でした。',
   'ボタンからは押されたかを読めます。左右に動かせる操作器からは、方向と動きの大きさを読みます。中立付近を無視する範囲をデッドゾーンと呼びます。',
  ];
 }),
 actuator:trial(['近づいたら走行用モーターへ停止を指示し、表示灯にも停止を知らせる','近づいたら表示灯だけ変え、モーターの指示はそのままにする','障害物を測るセンサーをいったん止め、モーターの指示はそのままにする'],0,index=>{
  const result=cartSignal(['linked','lampOnly','blind'][index]);
  return [
   '距離５・３・１でのモーターへの指示は「'+result.map(item=>item.motor).join('」「')+'」です。',
   '表示灯の状態は「'+result.map(item=>item.indicator).join('」「')+'」です。',
   '表示灯を変えても車輪は止まりません。測定値を入力として受け取り、車輪を動かすアクチュエーターへの出力を変えます。',
  ];
 }),
 haptic:trial(['保存ボタンを押すたびに振動し、結果は文字で知らせる','保存できたときだけ短く振動し、成功か失敗かは文字でも知らせる','保存できたときに振動するだけにする'],1,index=>{
  const method=['onPress','both','vibration'][index];
  const cases=[[true,true],[false,true],[true,false],[false,false]];
  return [
   ...cases.map(([saved,vibration])=>{
    const {status,pulse}=confirmationFeedback(method,{saved,vibration});
    return (saved?'保存成功':'保存失敗')+'、振動機能 '+(vibration?'あり':'なし')+'。表示は「'+(status||'なし')+'」、振動 '+(pulse?'あり':'なし')+'。';
   }),
   '操作の入力を受ける部品と、指に振動を返す部品は別の役割を持ちます。確認の振動は、保存が済んだときだけ出します。振動を切った人も文字で結果が分かります。',
  ];
 }),
 access:trial(['利用者の画面から編集ボタンを隠すだけにする','ログイン中なら係か旅人かを確認せず、だれでも編集できるようにする','読む操作は開放し、書き換える処理が毎回、有効なログインと係の権限を確かめる'],2,index=>{
  const sessions=[{role:'係',session:true},{role:'旅人',session:true},{role:'係',session:false}];
  const responses=sessions.map(details=>changeWaymark({...details,method:['display','display','verified'][index]}));
  return [
   '有効な係・旅人・期限切れの係から同じ変更を求めたときの結果は '+responses.map(x=>x.granted?'許可':'拒否').join('・')+' です。',
   '利用者に案内を読んでもらいながら、書き換えは権限を持つ係に限ります。画面にボタンを出すかと、変更を受け付けるかは別の判断です。',
  ];
 }),
 uptime:trial(['確認済みの地図を時点付きで出し、通行状況と案内の更新は復旧を待つ','地図を閉じて、復旧するまで道も見られないようにする','以前の地図を最新と表示し、いま通れるかも断定する'],0,index=>{
  const trace=serviceDuringOutage(['mark','closed','pretend'][index]);
  return [
   ...trace.filter(({event},tick)=>tick!==2).map(({event,route,status,writes})=>
    event+'。案内「'+route+'」、表示「'+status+'」、更新 '+(writes?'可':'保留')+'。'),
   '可用性は必要なときに機能を使えることです。手元の写しで地図の閲覧を続けても、最新の通行状況は未確認と伝えます。',
  ];
 }),
 tolerance:trial(['再接続するまで、最後に受けた指示で進む','車が新しい指示を受け取れないか、距離を測れないときは、車自身で走行を止める','案内所から停止の指示が届くまで、最後の指示で進む'],1,index=>{
  const samples=[
   ['通常',{sensorLost:false,linkLost:false}],
   ['時刻２から通信断',{sensorLost:false,linkLost:true}],
   ['時刻３から測定不能',{sensorLost:true,linkLost:false}],
  ];
  return [
   ...samples.map(([label,conditions])=>label+'。時刻０から５の動きは '+cartDuringFault(index===1,conditions).join(' → ')+'。'),
   '今回の車は指示が２刻前のものになるか、測定が途切れたら現地で止まります。障害が起きても許された動きだけに限る設計です。',
  ];
 }),
};
