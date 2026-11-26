import {endToEndCases,endToEndReplay,endToEndStep} from './end-to-end.js';

const answers={set:'answer:same',increment:'answer:two',key:'answer:one'};
const caseIds=Object.keys(endToEndCases);
export const endToEndQuestions=[
 {
  prompt:'Ａはどちらの場面でも最初の返事を受け取れませんでした。Ａだけで何が消えたかを判断できますか？',
  options:{data:'手紙が消えたと分かる',ack:'返事が消えたと分かる',unknown:'返事を受け取れなかったことだけが分かる'},
  answer:'unknown',
  explanation:'手紙が消えた場合も、Ｂが受け取った後の返事が消えた場合も、Ａから見ると返事がありません。時間切れではどちらか決まりません。'
 },
 {
  prompt:'この実験で、Ｂの利用者に同じ手紙を二重に渡さず、Ａが届け終えたと確認できるようにします。どの役割分担が必要ですか？',
  options:{core:'中継器だけが番号を覚えれば、Ｂで利用者へ渡したと分かる',once:'Ａが必ず１回だけ送り、返事なしで達成とみなす',roles:'中継器は宛先を見て転送し、Ｂは番号を確認して返事を返す。Ａは返事を待ち、必要なら再送する'},
  answer:'roles',
  explanation:'Ｂが番号を照合し、利用者へ渡した結果を確認できるのは端点です。中継器は経路や待ち列を扱いますが、途中を通ったことだけでＢの処理を確認することはできません。'
 }
];

export function replayRetryEffect(kind,history){
 if(!Object.hasOwn(answers,kind)||!Array.isArray(history)||history.length>(kind==='key'?40:25))return null;
 let step=0,done=false,caseIndex=0,reviewIndex=0,trialHistory=[],results=[];
 const seq=['send','lose','retry',answers[kind]];
 for(const action of history){
  if(typeof action!=='string'||done)return null;
  if(action==='reset'){
   step=0;caseIndex=0;reviewIndex=0;trialHistory=[];results=[];
  }else if(step<seq.length){
   if(action!==seq[step])return null;
   step++;
   done=kind!=='key'&&step===seq.length;
  }else if(caseIndex<caseIds.length){
   const caseId=caseIds[caseIndex];
   if(action==='next-case'){
    const result=endToEndReplay(caseId,trialHistory);
    if(result.phase!=='done')return null;
    results.push(result);
    caseIndex++;trialHistory=[];
   }else{
    const result=endToEndStep(caseId,trialHistory,action);
    if(!result.ok)return null;
    trialHistory=result.history;
   }
  }else{
   if(action!==`review:${endToEndQuestions[reviewIndex].answer}`)return null;
   reviewIndex++;
   done=reviewIndex===endToEndQuestions.length;
  }
 }
 const caseId=kind==='key'&&step===seq.length?caseIds[caseIndex]:null;
 const trial=caseId?endToEndReplay(caseId,trialHistory):null;
 return {step,done,lamp:kind==='set'&&step>=1,number:kind==='set'?null:step===0?0:kind==='increment'&&step>=3?2:1,requests:step>=3?2:step>=1?1:0,keyRecorded:kind==='key'&&step>=1,trial,results,reviewIndex};
}
export function advanceRetryEffect(kind,history,action){const p=replayRetryEffect(kind,history);if(!p||p.done)return null;const next=action==='reset'?[]:[...history,action];return replayRetryEffect(kind,next)?next:null;}
