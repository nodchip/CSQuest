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
 const granted=method==='role'?role==='係':session&&(method==='display'||role==='係');
 return {granted,route:granted?'北口へ':'東口へ'};
}

export function serviceDuringOutage(method){
 const events=['接続中','停止中','停止中','復旧'];
 return events.map(event=>{
  if(event!=='停止中')return {event,route:'東口',status:'最新',writes:true};
  if(method==='closed')return {event,route:'なし',status:'利用停止',writes:false};
  return {event,route:'東口',status:method==='mark'?'時刻0の地図・通行状況は未確認':'最新',writes:false};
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

const singleSelection={ok:false,lines:['試す札を1枚選びましょう。']};
function trial(choices,answer,describe){
 return {choices,answer,run:choice=>choice.length===1?
  {ok:choice[0]===answer,lines:describe(choice[0])}:singleSelection};
}

export const platformIOTrials={
 sensor:trial(['値が20未満なら灯をともす','値が50未満なら灯をともす','値が80未満なら灯をともす'],1,index=>{
  const result=lampCalibration([20,50,80][index]);
  return [
   '日陰で灯がともったのは '+result.shaded.filter(Boolean).length+' / 3 回。日なたでは '+result.bright.filter(Boolean).length+' / 3 回です。',
   '灯を置く場所の明るさを測ると、日陰と日なたで針の振れ方が違いました。その間に境目を置くと、日陰だけで灯せます。',
  ];
 }),
 control:trial(['片側への傾きだけを読み、地図を一方へ送る','わずかな傾きも読み、その向きへ地図を送る','小さな揺れは待ち、はっきり傾いた方へ送る'],2,index=>{
  const labels={'-1':'戻る',0:'そのまま',1:'進む'};
  const motions=dialSteps(['digital','raw','deadzone'][index]);
  return [
   '5回の入力で地図は「'+motions.map(value=>labels[value]).join('」「')+'」でした。',
   '手を真ん中に置くだけで地図が動くなら、少し傾いた程度では動かないようにします。大きく傾いた時は、その向きへ地図を送ります。',
  ];
 }),
 actuator:trial(['近づいたら車輪を止め、合図の灯も変える','近づいたら合図の灯を変え、車輪は回す','近づいたら距離を測るのを止め、車輪は回す'],0,index=>{
  const result=cartSignal(['linked','lampOnly','blind'][index]);
  return [
   '距離5・3・1での車輪への指示は「'+result.map(item=>item.motor).join('」「')+'」です。',
   '表示灯の状態は「'+result.map(item=>item.indicator).join('」「')+'」です。',
   '合図の灯は係に知らせるためのものです。荷運び車を止めるには、車輪を回す道具にも止まれと知らせます。',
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
 access:trial(['書き換えを頼む人が、今日の札を持つか確かめる','書き換えを頼む人が、係の札を持つか確かめる','係の札を持ち、札の期限内かを両方確かめる'],2,index=>{
  const sessions=[{role:'係',session:true},{role:'旅人',session:true},{role:'係',session:false}];
  const responses=sessions.map(details=>changeWaymark({...details,method:['display','role','verified'][index]}));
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
   '手元の写しでも道順は読めます。今日の通行止めは写しでは分からないので、案内を届ける窓口が開くのを待ちます。',
  ];
 }),
 tolerance:trial(['次の知らせが届かなければ、車が止まる','知らせか距離の測りが途切れたら、車が止まる','車が距離を測れなくなったら、車が止まる'],1,index=>{
  const samples=[
   ['通常',{sensorLost:false,linkLost:false}],
   ['時刻2から知らせが途切れる',{sensorLost:false,linkLost:true}],
   ['時刻3から測定不能',{sensorLost:true,linkLost:false}],
  ];
  return [
   ...samples.map(([label,conditions])=>label+'。時刻0から5の動きは '+cartDuringFault(true,{
    sensorLost:conditions.sensorLost&&index!==0,linkLost:conditions.linkLost&&index!==2,
   }).join(' → ')+'。'),
   '今回の車は指示が2刻前のものになるか、測定が途切れたら現地で止まります。障害が起きても許された動きだけに限る設計です。',
  ];
 }),
};
