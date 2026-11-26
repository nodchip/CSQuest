import {receiverReplay} from './flow-receiver.js';

// Three fixed letters; acknowledgements are generated at receipt, then delivered explicitly.
export const windowScripts={
 clean:['send:1','send:2','send:3','ack:3'],
 gap:['send:1','send:2','send:3','ack:1'],
 retry:['send:1','send:2','send:3','ack:1','timeout','resend:2','resend:3','ack:3']
};
const timingLength=10;
export function windowTiming(limit,steps){
 if(![1,3].includes(limit)||!Number.isInteger(steps)||steps<0||steps>timingLength)throw new RangeError('比較条件が不正です。');
 const trace=[],sentAt=[];
 for(let time=0;time<steps;time++){
  const confirmed=sentAt.filter(sent=>sent+3<=time).length;
  let sent=null;
  if(sentAt.length<3&&sentAt.length-confirmed<limit){
   sentAt.push(time);
   sent=sentAt.length;
  }
  trace.push({time,sent,confirmed});
 }
 return trace;
}

export const windowReview=[
 {
  title:'三通の確認が終わった時刻',
  prompt:'１通ずつの方式と最大３通を続けられる方式では、三通すべての確認はいつ終わりましたか？',
  options:{one:'どちらも時刻９',same:'どちらも時刻５',different:'１通ずつは時刻９、最大３通なら時刻５'},
  answer:'different',
  explanation:'１通ずつは時刻０・３・６に送り、最後の返事が時刻９に着きます。最大３通は０・１・２に送り、最後の返事は時刻５です。'
 },
 {
  title:'送信を終えるまでの時間を考える',
  prompt:'実際に知らせを送るとき、三通を確認するまでの時間を左右する条件はどれですか？',
  options:{only:'確認を待たずに送れる通数だけ',factors:'返事が戻る時間、１刻で送れる量、確認を待たずに送れる通数、送り直す回数',none:'順番を守ればどんな回線でも同じ時間'},
  answer:'factors',
  explanation:'窓が埋まっているときは、返事が遅いほど次の送信まで待ちます。回線が１刻に送れる量には上限があり、送り直しもその送信枠を使います。'
 }
];

export function replayWindow(kind,history){
 if(!Object.hasOwn(windowScripts,kind)||!Array.isArray(history))return null;
 const script=windowScripts[kind];
 const s={base:1,sent:[],received:[],discarded:[],pendingAcks:[],deliveredAcks:[],timedOut:false,last:''};
 let timingSteps=0,reviewIndex=0;
 const receiverHistory=['send','send'];
 for(let i=0;i<history.length;i++){
  const action=history[i];
  if(i>=script.length){
   if(kind!=='retry')return null;
   if(timingSteps<timingLength&&action==='timing:tick'){timingSteps++;continue;}
   if(timingSteps<timingLength)return null;
   const review=windowReview[reviewIndex];
   if(review){
    if(action!==`review:${review.answer}`)return null;
    reviewIndex++;continue;
   }
   const next=receiverHistory.length===2?'read':receiverHistory.length===3?'send':null;
   if(!next||action!==`receiver:${next}`)return null;
   receiverHistory.push(next);
   continue;
  }
  if(action!==script[i])return null;const [op,num]=action.split(':'),n=Number(num);
  if(op==='send'||op==='resend'){
   if(op==='send'&&(n<s.base||n>=s.base+3||s.sent.includes(n)))return null;
   if(op==='resend'&&(!s.timedOut||!s.sent.includes(n)||n<s.base))return null;
   s.sent.push(n);
   if(kind!=='clean'&&op==='send'&&n===2){s.last='２番が途中で消失';continue;}
   if(n===s.received.length+1){s.received.push(n);s.pendingAcks.push(n);s.last=`${n}番を順番どおり受信`;}
   else{s.discarded.push(n);s.pendingAcks.push(s.received.length);s.last=`${n}番は順序外なので保存せず、${s.received.length}番までの返事を作成`;}
  }else if(op==='ack'){
   if(!s.pendingAcks.includes(n)||n<s.base-1)return null;s.pendingAcks.splice(s.pendingAcks.indexOf(n),1);s.deliveredAcks.push(n);s.base=n+1;s.last=`${n}番までの返事が送信側に到着`;
  }else if(op==='timeout'){
   if(s.base>3)return null;s.timedOut=true;s.last=`最も古い未確認の${s.base}番の時間切れ`;
  }else return null;
 }
 const step=Math.min(history.length,script.length);
 const comparing=kind==='retry'&&step===script.length;
 const receiver=comparing&&reviewIndex===windowReview.length?receiverReplay('flow',receiverHistory):null;
 return {state:s,step,total:script.length,done:comparing?receiverHistory.length===4:step===script.length,
  comparing,timingSteps,timingLength,reviewIndex,receiver};
}
