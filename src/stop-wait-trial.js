const first=7;
const last=8;
const cases=[
 {title:'障害なし'},
 {title:'８番の最初の送信が消える',dataLost:8},
 {title:'７番の最初の確認が消える',ackLost:7},
 {title:'８番が消えた直後に古い７番の確認が届く',dataLost:8,staleAck:7}
];

function runCase(sender,receiver,trial){
 const ledger=[],events=[];
 let expected=first,earlyAck=false;
 function receive(number){
  let same,ack;
  for(const rule of receiver){
   if(rule===2)same=number===expected;
   if((rule===1&&same)||rule===3){
    ledger.push(number);
    if(number===expected)expected++;
    events.push(`${number}番を記帳`);
   }
   if(rule===0&&(same||same===false&&number<expected)){
    ack=number;
    if(!ledger.includes(number))earlyAck=true;
    events.push(`${number}番の確認を返信`);
   }
  }
  return ack;
 }
 let confirmed=0;
 for(let current=first;current<=last;current++){
  let advanced=false;
  for(let attempt=0;attempt<2&&!advanced;attempt++){
   const number=attempt&&sender.includes(4)?current+1:current;
   events.push(`${number}番を${attempt?'再送':'送信'}`);
   let ack;
   if(!attempt&&trial.dataLost===current){
    events.push(`${number}番が消失`);
    if(current===last&&trial.staleAck!==undefined)ack=trial.staleAck;
   }else{
    ack=receive(number);
    if(!attempt&&trial.ackLost===current&&ack!==undefined){
     events.push(`${ack}番の確認が消失`);
     ack=undefined;
    }
   }
   if(ack!==undefined){
    advanced=sender.includes(1)||(sender.includes(2)&&ack===current);
    events.push(`${ack}番の確認を${advanced?'採用':'無視'}`);
   }
   if(!advanced){
    events.push('時間切れ');
    if(!sender.includes(0)||!(sender.includes(3)||sender.includes(4)))break;
   }
  }
  if(!advanced)break;
  confirmed++;
 }
 const ok=confirmed===2&&!earlyAck&&ledger.length===2&&ledger[0]===first&&ledger[1]===last;
 return {title:trial.title,ledger,events,confirmed,earlyAck,ok};
}

// Options keep the same indices as the saved rule-selection and ordering scenes.
export function runStopWaitTrials(sender,receiver){
 return cases.map(trial=>runCase(sender,receiver,trial));
}
