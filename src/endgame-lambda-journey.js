import {lambdaCases} from './lambda-reduction.js';

const reductionReasons={
 simple:[['外から入れた a が x の位置に入ります。巻物に札を渡したので、受け口の指示も消え、a だけが残ります。',
  'x は外から来た札を置く場所です。a を渡した後も x のままでは、受け取った札が使われません。',
  'λx が残ると、もう一度 x の札を受け取る巻物になります。この式では、すでに a を渡しました。']],
 capture:[['内側の受け口だけを z に変えます。式の中の x は外側の受け口の場所なので、次の操作まで x のままです。',
  '中の x は外側の受け口が受け持ちます。x まで z にすると、次に外から渡す y が本体に入りません。',
  '内側の受け口が y のままで、外側の x の場所まで y に変わっています。この段階で変えるのは内側の受け口だけです。'],
 ['本体の x には、外から渡された y が入ります。λz.z では、次に z へ渡す札を返してしまいます。',
  '受け口まで y に戻すと、本体の y が内側の受け口の札になります。外から持ってきた y が、そのままでは残りません。',
  '外から持ってきた y は、内側の受け口 z と名前が異なります。λz.y なら、あとから z にどんな札を渡しても、外からの y が残ります。']],
};

export function lambdaJourneyReason(kind,index,action){
 if(kind==='compare')return action==='answer:fresh'
  ?'名前が重ならない最初の巻物では、そのまま a を入れられます。二つ目では内側を z に変えると、外からの y が内側の受け口の札に置き換わらずに残ります。'
  :'外からの y を内側の受け口に結び付けると、あとでその受け口に別の札を入れたとき、残したかった y まで変わります。';
 return reductionReasons[kind][index][Number(action.slice('choose:'.length))];
}

export function replayLambdaJourney(kind,history){
 if(!['simple','capture','compare'].includes(kind)||!Array.isArray(history)||history.length>4)return null;
 let index=0,seen=[],done=false;
 for(const action of history){
  if(done||typeof action!=='string')return null;
  if(kind==='compare'){
   const m=/^inspect:(simple|capture)$/.exec(action);if(m&&!seen.includes(m[1])){seen.push(m[1]);continue;}
   if(action==='answer:fresh'&&seen.length===2){done=true;continue;}return null;
  }
  if(action===`choose:${lambdaCases[kind].steps[index].answer}`){index++;if(index===lambdaCases[kind].steps.length)done=true;continue;}return null;
 }
 return {index,seen,done,step:kind==='compare'||done?null:lambdaCases[kind].steps[index],result:kind==='compare'?null:lambdaCases[kind].result};
}
export function advanceLambdaJourney(kind,history,action){const p=replayLambdaJourney(kind,history);if(!p||p.done)return null;const next=action==='reset'?[]:[...history,action];return replayLambdaJourney(kind,next)?next:null;}
