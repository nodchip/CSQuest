import {debugInputs,replayDebug} from './endgame-debug.js';

const countFlowers=(rule,input)=>input.filter(color=>rule==='all'||color==='赤').length;
const buildCards=[
 ['build-original','元の指示書で動かせる版を作ってみる'],
 ['fix-syntax','2番の「返す」の書き方を直す'],
 ['build-fixed','直した指示書で動かせる版を作る'],
 ['run','赤・青・赤で実行する'],
];
const repairCards=[
 ['fix-condition','赤い札のときだけ数を増やすよう直す'],
 ['build','書き直した指示書で動かせる版を作る'],
 ['run','赤・青・赤で実行する'],
 ['run-empty','空の列で実行する'],
];
export const workshopBuildCards=buildCards.map(([,label])=>label);
export const workshopRepairCards=repairCards.map(([,label])=>label);

export function runWorkshopBuildTrial(phase,choices){
 const cards=phase==='build'?buildCards:repairCards;
 let source={rule:'all',output:phase==='build'?'invalid':'return'};
 let built=phase==='build'?null:{...source};
 let failed=false,observedWrong=false,repaired=false,checkedEmpty=false;
 const lines=[];
 for(const choice of choices){
  const [op]=cards[choice];
  if(op==='fix-syntax'){
   source={...source,output:'return'};
   lines.push('2番の手順書を直しました。道具は組み直していません。');
  }else if(op==='fix-condition'){
   source={...source,rule:'red'};
   lines.push('手順書の条件を直しました。道具は組み直していません。');
  }else if(op.startsWith('build')){
   if(op==='build-original'&&source.output==='return'||op==='build-fixed'&&source.output!=='return'){
    lines.push('その版の指示書が用意されていません。');
   }else if(source.output!=='return'){
    failed=true;
    lines.push('組み立てが止まりました。2番の指図には「返す」が必要です。');
   }else{
    built={...source};
    lines.push('道具を組み上げました。新しい手順で動かせます。');
   }
  }else if(!built){
   lines.push('動かせる道具がありません。組み立てがどこで止まったか確かめましょう。');
  }else{
   const empty=op==='run-empty',input=empty?[]:debugInputs[0];
   const actual=countFlowers(built.rule,input),expected=countFlowers('red',input);
   lines.push(`${empty?'札を入れずに試しました':`${input.join('・')}の札で試しました`}。道具は${actual}枚と答えました。${actual===expected?'赤い札の枚数と同じです。':`赤い札は${expected}枚です。`}`);
   if(empty)checkedEmpty=built.rule==='red'&&actual===expected;
   else{
    observedWrong=actual!==expected;
    repaired=built.rule==='red'&&actual===expected;
   }
  }
 }
 return {ok:choices.length===4&&(phase==='build'?failed&&observedWrong:repaired&&checkedEmpty&&choices.at(-1)===3),lines};
}

const debuggerCards=[
 ['point:1','1枚目を数える前に止まるよう印を置く'],
 ['point:2','2枚目を数える前に止まるよう印を置く'],
 ['run','装置を動かして印の所で止める'],
 ['step','止まった場所から1回分進める'],
 ['mark','数えるはずの枚数と違うところを記録する'],
];
export const workshopDebuggerCards=debuggerCards.map(([,label])=>label);

export function runWorkshopDebuggerTrial(choices){
 const history=[],lines=[];
 let state=replayDebug('breakpoint',history),blocked=false;
 for(const choice of choices){
  const [op,label]=debuggerCards[choice];
  const next=replayDebug('breakpoint',[...history,op]);
  if(!next){
   blocked=true;
   lines.push(`${label}ことは、今の状態ではできません。`);
   continue;
  }
  history.push(op);
  state=next;
  if(op==='run'){
   lines.push(`${state.point}枚目の札を調べる前に止めました。道具は${state.actual}枚と数えています。ここまでに赤い札は${state.expected}枚あります。`);
  }else if(op==='step'){
   lines.push(`${state.index}枚目の${debugInputs[0][state.index-1]}の札を調べました。道具は${state.actual}枚と数えました。ここまでに赤い札は${state.expected}枚あります。`);
  }else{
   lines.push(`${label}。`);
  }
 }
 return {ok:state.marked&&!blocked&&choices.length===4,lines};
}
