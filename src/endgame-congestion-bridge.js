// Fixed one-sender model; not a TCP implementation.
export const congestionBridgeCases={grow:{start:1,rounds:2},loss:{start:3,rounds:1},recover:{start:1,rounds:4}};
export const congestionSignalSteps=[
 {
  title:'混雑の印を使わない場合',
  situation:'橋の待ち列には上限３通のうち２通が並び、新しく１通が着きました。この橋は待ち列が満杯になる前に混雑を知らせます。最初は送信側と受信側が混雑の印に対応していません。',
  options:{drop:'この例では新しい１通を捨てる',mark:'新しい１通に混雑の印を付ける'},
  answer:'drop',hint:'混雑の印を使えない場合、この試験の橋は受け取った１通を捨てます。'
 },
 {
  title:'送信側が返事を待つ',
  situation:'知らせは届かず、受信側からの返事もありません。橋から混雑を示す情報は送られていません。この例では送信側がどうやって混雑を推定しますか？',
  options:{mark:'受信側から混雑の印を受け取る',timeout:'返事を待つ時間が切れ、損失を手がかりに混雑を推定する'},
  answer:'timeout',hint:'送信側には混雑の印は届きません。タイマーで損失を推定します。'
 },
 {
  title:'損失を手がかりに枠を調整する',
  situation:'返事が来ないため、この例の送信側は損失を混雑の手がかりとして扱います。実際には、返事が遅れたり、混雑以外で知らせが消えたりすることもあります。今の送信枠は４通です。',
  options:{increase:'枠を５通に増やす',half:'この模型の規則で枠を２通に減らす'},
  answer:'half',hint:'混雑への対応として、先ほどの模型と同じ規則で送信枠を半分にします。'
 },
 {
  title:'混雑の印を使える場合',
  situation:'同じ橋で、待ち列３通のうち２通が並ぶ状態からやり直します。今度は、送り手も受け手も混雑を知らせる印を使えます。橋は新しく届いた一通に印を付けて送れます。',
  options:{drop:'新しい１通を捨て、前と同じ返事を待つ',mark:'新しい１通に CE の印を付け、待ち列に入れる'},
  answer:'mark',hint:'ECN に対応したこの例では、まだ空きがあるので捨てずに混雑の印を付けられます。'
 },
 {
  title:'受信側が混雑を知らせる',
  situation:'受け手に一通届き、途中で混雑したことを示す印が付いていました。送り手にはどの返事を送りますか？',
  options:{echo:'確認応答に ECE の印を付けて送り、混雑を伝える',quiet:'到着だけ知らせ、混雑の印は伝えない'},
  answer:'echo',hint:'CE を見つけた受信側は、TCP の確認応答で ECE を使って送信側に混雑を伝えます。'
 },
 {
  title:'届いた印で枠を調整する',
  situation:'今度も最初の送信枠は４通です。知らせは届きましたが、確認応答には混雑の印がありました。送信側はどうしますか？',
  options:{half:'混雑を受けて、この模型の規則で枠を２通に減らす',increase:'知らせが届いたので枠を５通に増やす'},
  answer:'half',hint:'到着したかどうかと、混雑の有無は別です。今回も混雑を知らせる返事に従って枠を減らします。'
 },
 {
  title:'２つの手がかりを区別する',
  situation:'２つの実験で、送信枠を減らす根拠はどう違いましたか？',
  options:{same:'どちらも知らせの損失だけを使った',distinguish:'最初は返事がないこと、後は混雑を伝える印を使った'},
  answer:'distinguish',hint:'最初は損失を手がかりに推定しました。後の例では、知らせが届いても混雑を示す返事を使いました。'
 }
];

export function replayCongestionBridge(kind,history){
 if(!Object.hasOwn(congestionBridgeCases,kind)||!Array.isArray(history))return null;
 const task=congestionBridgeCases[kind];let window=task.start,round=0,pending=null,results=[],done=false;
 let comparing=false,signalIndex=0;
 for(const action of history){
  if(typeof action!=='string'||done)return null;
  if(action==='reset'){window=task.start;round=0;pending=null;results=[];comparing=false;signalIndex=0;continue;}
  if(comparing){
   if(action!==`signal:${congestionSignalSteps[signalIndex].answer}`)return null;
   signalIndex++;
   done=signalIndex===congestionSignalSteps.length;
   continue;
  }
  if(action==='check'){
   if(round!==task.rounds||pending!==null)return null;
   comparing=kind==='recover';
   done=!comparing;
   continue;
  }
  if(round===task.rounds)return null;
  if(pending===null){if(action!=='send')return null;pending={sent:window,delivered:window<=2?window:0,congested:window>2};continue;}
  const expected=pending.congested?'adjust:half':'adjust:up';if(action!==expected)return null;
  window=pending.congested?Math.max(1,Math.floor(window/2)):window+1;results.push({...pending,next:window});pending=null;round++;
 }
 return {window,round,pending,results,done,comparing,signalIndex};
}
