import {pipeEofReplay} from './pipe-eof.js';
import {createEnvironmentTrial,stepEnvironment} from './environment.js';
import {compareForgeMedia,forgeSharedHandOff,forgeSignalNotices,forgeTransportPlan} from './forge-process-communication.js';
import {changingConditions,measurement,playEvents} from './workshop-measurements.js';

const ways=measurement('二人の職人が、できた品の印を一枚ずつ書記に渡します。仕事を始める札、仕事の合図、印を中に送れる筒のうち、どれなら二枚の印を渡せるでしょう？',
 [['way','知らせの渡し方',{start:'仕事を始める札だけ',signal:'鐘の合図だけ',pipe:'印を渡す筒を使う'}]],
 ({way})=>{
  const result=way==='pipe'?pipeEofReplay(['writeA','writeB','block','block']):null;
  return [['書記に届いた印',result?.reads.map(mark=>marks[mark]).join('・')||'なし'],
   ['鳴った鐘の回数',way==='signal'?2:0]];
 },[{way:'start'},{way:'signal'},{way:'pipe'}]);
const pipeActions={
 writeA:'アカリが赤い印を送る',writeB:'仲間が青い印を送る',
 closeA:'アカリの書き口を閉じる',closeB:'仲間の書き口を閉じる',
 block:'筒から一枚読む。なければ待つ',nonblock:'筒から一枚読む。待てなければ戻る',
};
const marks={A:'赤',B:'青'};
const readPipe=trial=>[['筒に残る印',trial.buffer.map(mark=>marks[mark]).join('・')||'なし'],
 ['書記が読んだ印',trial.reads.map(mark=>marks[mark]).join('・')||'なし'],
 ['開いた書き口',Object.values(trial.open).filter(Boolean).length]];
const pipe=playEvents([{
 prompt:'筒が空になっても、まだ送る人がいます。開いた書き口が一つのときに、待つ読み方とすぐ戻る読み方を試そう。最後の書き口を閉じて、残った印を読んだあとに読み終えます。',
 controls:pipeActions,start:()=>({history:[],trial:pipeEofReplay([])}),
 send(state,action){
  const history=[...state.history,action];
  try{
   const trial=pipeEofReplay(history);
   const note=trial.last.replaceAll('印A','赤い印').replaceAll('印B','青い印')
    .replace('Aの書き口','アカリの書き口').replace('Bの書き口','仲間の書き口')
    .replace('EAGAIN になります','手ぶらで戻ってきます').replace('EOF（戻り値0）です','これで読み終わりです');
   return {history,trial,note};
  }catch(error){
   if(!(error instanceof RangeError))throw error;
   return {...state,note:history.length>16?'この試運転はここまで。始めから試すともう一度動かせます。':error.message};
  }
 },
 read:state=>readPipe(state.trial),
 checks:{
  'まだ送れる人がいる空の筒で、待つ読み方を試す':state=>state.trial.sawWait,
  'まだ送れる人がいる空の筒で、待たない読み方を試す':state=>state.trial.sawAgain,
  '全員が書き口を閉じたあと、残った印を読んでおく':state=>state.trial.sawBufferedClosed,
  '筒が空で書き口も閉じた状態で読み終える':state=>state.trial.sawEof,
 },
}]);
const shared=measurement('二人で大きな地図を使います。別の箱へ毎回写す、同じ箱に置く、出発の札に渡す、の三つを試し、地図が更新されたあとにどんな控えが読めるか見よう。',
 [['how','地図の渡し方',{box:'二人が同じ箱を読む',copy:'毎回、地図をもう一つの箱に写す',send:'出発するときの札だけを渡す'}]],
 ({how})=>{
  const ready=forgeSharedHandOff(1).copied;
  return [['更新した地図の数',how==='send'?'出発の控えのまま':ready.join('・')],
   ['地図を丸ごと別の箱へ写した回数',how==='copy'?1:0]];
 },[{how:'box'},{how:'copy'},{how:'send'}]);
const order=measurement('二人で読む控えに前の数0と0が残っています。7と9を書き足す途中、手が空いた書記が読みに来ます。どこで合図を出すか変えて、書記が読む数を調べよう。',
 [['timing','書記が読み始める時',{first:'7を書いたあと',finish:'7と9を書いてから',early:'9を書く前の合図で始める'}]],
 ({timing})=>{
  const result=forgeSharedHandOff({first:0,finish:1,early:2}[timing]);
  return [['読んだ控え',result.copied.join('・')],['読み始める合図',result.ready?'あり':'なし']];
 },[{timing:'first'},{timing:'finish'},{timing:'early'}]);
const signals=measurement('書記に仕事が二件立て続けに届き、同じ印の鐘が鳴りました。書記は別の仕事をしていたので、後で一度だけその鐘を受け取ります。鐘を数えるのと、届いた控えを数えるのを比べよう。',
 [['read','書記が何を数えるか',{signal:'届いた合図を数える',ledger:'届いた控えを読む'}]],
 ({read})=>{
  const result=forgeSignalNotices();
  return [['数えられた仕事',read==='signal'?result.delivered:result.payload.length],
   ['実際に届いた仕事',result.sent]];
 },[{read:'signal'},{read:'ledger'}]);
const copies=measurement('一台目の道具を青い札で動かしたあとで、アカリの控えの色を替えます。その色で二台目も動かすと、それぞれが持つ札の色はどうなるでしょう？',
 [['new','二台目を動かす前の色',{blue:'青のまま',red:'赤に書き替える'}]],
 ({new:color})=>{
  let state=createEnvironmentTrial('copies');
  for(const action of ['blue','export','spawn',...(color==='red'?['red']:[]),'spawnAgain'])state=stepEnvironment(state,action);
  const japanese={blue:'青',red:'赤'};
  return [['先に動かした道具',japanese[state.child.value]],['あとで動かした道具',japanese[state.second.value]]];
 },[{new:'blue'},{new:'red'}]);
const media=measurement('職人が数字1を伝言箱と共用の箱と本館の台帳に残します。書記が二度読んだあと、分館に書き替えの知らせが届きます。何がいつ読めるか比べよう。',
 [['medium','書記が受け取る場所',{message:'一回で取り出す伝言箱',box:'二人で使う箱',archive:'分館にある台帳の写し'}]],
 ({medium})=>{
  const {deliveries,sharedReads,mapReads}=compareForgeMedia();
  const readings={message:deliveries,box:sharedReads,archive:mapReads}[medium];
  return [['書記が順に読んだ数',readings.map(value=>value??'何もない').join('・')]];
 },[{medium:'message'},{medium:'box'},{medium:'archive'}]);
const plan=measurement('青い札で道具を動かし、できた数を受け取って仕事を終えます。色の札と結果の渡し方を組み合わせ、最後まで決めた通りに進められるか見よう。',
 [['how','一連の仕事の渡し方',{ledger:'色の控えを渡し、同じ控えで結果を待つ',pipe:'色を渡して始め、結果は筒で受け取る',bell:'色も結果も鐘だけで伝える'}]],
 ({how})=>{
  const {childSetting,result}=forgeTransportPlan({ledger:0,pipe:1,bell:2}[how]);
  return [['道具が受け取った色',childSetting==='blue'?'青':'受け取れなかった'],['受け取れた結果',result??'なし'],
   ['仕事を終える条件',result===null?'結果がないので待つ':'筒の印を読み、書き口がすべて閉じた']];
 },[{how:'ledger'},{how:'pipe'},{how:'bell'}]);
const comparisons=changingConditions([ways,shared,order,signals,copies,media,plan]);
const current=stage=>stage===1?pipe:comparisons;
const index=stage=>stage===0||stage===1?0:stage-1;
export const forgeMessengerPlay={
 'forge-process-communication':{
  prompts:[comparisons.prompts[0],...pipe.prompts,...comparisons.prompts.slice(1)],
  start:stage=>current(stage).start(index(stage)),
  controls:stage=>current(stage).controls(index(stage)),
  apply:(state,action,stage)=>current(stage).apply(state,action,index(stage)),
  view:(state,stage)=>current(stage).view(state,index(stage)),
  complete:(stage,state)=>current(stage).complete(index(stage),state),
  pending:(stage,state)=>current(stage).pending(index(stage),state),
 },
};
