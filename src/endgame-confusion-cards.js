export const confusionData={narrow:{actual:[1,2,3,4],predicted:[1,2,3,5]},wide:{actual:[1,2,3,4],predicted:[1,2,3,4,5,6]}};
export function confusionCell(kind,n){if(!Object.hasOwn(confusionData,kind)||!Number.isInteger(n)||n<1||n>8)throw new RangeError('札が不正です');const x=confusionData[kind],actual=x.actual.includes(n),predicted=x.predicted.includes(n);return actual?(predicted?'tp':'fn'):(predicted?'fp':'tn');}
export const repairClassifiers={
  baseline:{tp:0,fp:0,fn:2,tn:18},
  detector:{tp:2,fp:3,fn:0,tn:15}
};

export function classificationMetrics({tp,fp,fn,tn}){
 const ratio=(n,d)=>d===0?null:n/d;
 const total=tp+fp+fn+tn;
 return {accuracy:ratio(tp+tn,total),error:ratio(fp+fn,total),precision:ratio(tp,tp+fp),recall:ratio(tp,tp+fn)};
}

export const confusionComparison=[
 {action:'recall:wide'},
 {action:'precision:narrow'},
 {action:'accuracy:baseline',title:'修理が少ないときの正解率',prompt:'正解率は全件のうち、必要・不要を正しく判定した割合です。正解率が高いのはどちらですか？',
  options:[['accuracy:baseline','予測Ｃ'],['accuracy:detector','予測Ｄ'],['accuracy:equal','どちらも同じ']]},
 {action:'recall:detector',title:'見逃しを減らす予測を選ぶ',prompt:'修理が必要なものを見逃さないことを優先します。どちらの予測を選びますか？',
  options:[['recall:baseline','予測Ｃ'],['recall:detector','予測Ｄ']]},
 {action:'precision:undefined',title:'「修理が必要」という予測が一つもない場合',prompt:'予測Ｃの適合率はいくつですか？',
  options:[['precision:zero','０％'],['precision:undefined','分母が０なので定義できない'],['precision:ninety','90％']]}
];
export function replayConfusionCards(kind,history){
 if(!['narrow','wide','compare'].includes(kind)||!Array.isArray(history)||history.length>30)return null;
 let cards=[],step=0,done=false;
 for(const action of history){
  if(typeof action!=='string'||done)return null;
  if(action==='reset'){cards=[];step=0;continue;}
  if(kind==='compare'){if(action!==confusionComparison[step].action)return null;step++;done=step===confusionComparison.length;continue;}
  const m=/^place:(tp|fp|fn|tn)$/.exec(action);if(m&&cards.length<8&&m[1]===confusionCell(kind,cards.length+1)){cards.push(m[1]);continue;}
  if(action==='check'&&cards.length===8){done=true;continue;}return null;
 }
 return {cards,step,done};
}
export function advanceConfusionCards(kind,history,action){const p=replayConfusionCards(kind,history);if(!p||p.done)return null;const next=action==='reset'?[]:[...history,action];return replayConfusionCards(kind,next)?next:null;}
