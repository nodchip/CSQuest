import {debugInputs,replayDebug} from './endgame-debug.js';

const countFlowers=(rule,input)=>input.filter(color=>rule==='all'||color==='赤').length;
const buildCards=[
 ['build-original','元の指示書で動かせる版を作ってみる'],
 ['fix-syntax','２番の「返す」の書き方を直す'],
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
   lines.push('２番の手順書を直しました。道具は組み直していません。');
  }else if(op==='fix-condition'){
   source={...source,rule:'red'};
   lines.push('手順書の条件を直しました。道具は組み直していません。');
  }else if(op.startsWith('build')){
   if(op==='build-original'&&source.output==='return'||op==='build-fixed'&&source.output!=='return'){
    lines.push('その版の指示書が用意されていません。');
   }else if(source.output!=='return'){
    failed=true;
    lines.push('組み立てが止まりました。２番の指図には「返す」が必要です。');
   }else{
    built={...source};
    lines.push('道具を組み上げました。新しい手順で動かせます。');
   }
  }else if(!built){
   lines.push('動かせる道具がありません。組み立てがどこで止まったか確かめましょう。');
  }else{
   const empty=op==='run-empty',input=empty?[]:debugInputs[0];
   const actual=countFlowers(built.rule,input),expected=countFlowers('red',input);
   lines.push(`${empty?'空の列':input.join('・')}。期待は${expected}枚、実際は${actual}枚。`);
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
 ['point:1','１枚目を数える前に止まるよう印を置く'],
 ['point:2','２枚目を数える前に止まるよう印を置く'],
 ['run','装置を動かして印の所で止める'],
 ['step','止まった場所から１回分進める'],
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
   lines.push(`${state.point}枚目を処理する直前で停止。期待は${state.expected}枚、実際は${state.actual}枚。`);
  }else if(op==='step'){
   lines.push(`${state.index}枚目の${debugInputs[0][state.index-1]}を処理しました。期待は${state.expected}枚、実際は${state.actual}枚。`);
  }else{
   lines.push(`${label}。`);
  }
 }
 return {ok:state.marked&&!blocked&&choices.length===4,lines};
}
