function completeSentence(text){
 return /[。！？]$/u.test(text)?text:`${text}。`;
}

const clean=text=>String(text??'').trim();
const describesResult=line=>line&&!/^(?:条件を変えました|記録しました|まだ試していません)[。]?$/u.test(line);
const describeReadings=readings=>readings.slice(0,2).map(([label,value])=>`「${label}」は「${value}」`).join('、');
const withoutEnding=value=>clean(value).replace(/[。！？]+$/u,'');
const causal=/(?:ため|ので|ことで|を防|せず|から、|すると|すれば|なら.{3,40}(?:なる|できます|残る|届く))/u;

function measurementComparison(measurements){
 const first=measurements[0];
 if(!first)return '';
 let best;
 for(const [i,before] of measurements.entries()){
  for(const after of measurements.slice(i+1)){
   const changed=before.inputs.flatMap(([,setting],index)=>setting===after.inputs[index]?.[1]?[]:[index]);
   if(!changed.length)continue;
   const matching=before.readings.flatMap(([label,value])=>{
    const other=after.readings.find(([name])=>name===label);
    return other?[[label,value,other[1]]]:[];
   });
   const delta=matching.find(([,a,b])=>String(a)!==String(b));
   const reading=delta??matching[0];
   if(!reading)continue;
   const score=changed.length+(delta?0:1);
   if(!best||score<best.score)best={before,after,changed,reading,score};
  }
 }
 if(best){
  const {before,after,changed,reading:[name,a,b]}=best;
  const detail=inputs=>changed.map(index=>{
   const [label,setting]=inputs[index];
   return `${label}が「${setting}」`;
  }).join('、');
  const initial=detail(before.inputs),next=detail(after.inputs);
  const held=changed.length===1?before.inputs.flatMap(([label,value],index)=>index===changed[0]?[]:[`${label}を「${value}」`]):[];
  const lead=held.length?`${held.join('、')}にそろえると、`:'';
  const results=String(a)===String(b)?
   `${initial}のときも、${next}のときも、${name}は「${a}」でした。`:
   `${initial}のとき${name}は「${a}」、${next}のときは「${b}」でした。`;
  if(lead.length+results.length<=180)return lead+results;
  if(results.length<=155)return results;
 }
 const values=describeReadings(measurements.at(-1).readings);
 return values?`${values}と記録しました。`:'';
}

export function experimentReviewReason(experiment){
 const proofs=experiment.evidence;
 const measured=proofs.filter(item=>item.type==='measurement');
 const required=measured.filter(item=>item.required);
 const comparison=measurementComparison(required.length?required:measured);
 if(comparison)return comparison;
 const completedChecks=proofs.filter(item=>item.type==='check'&&item.checks.length);
 const check=completedChecks.at(-1);
 if(check){
  const previous=completedChecks.at(-2);
  const changed=previous?check.readings.filter(([label,value])=>
   previous.readings.some(([key,before])=>key===label&&String(before)!==String(value))):[];
  const result=describeReadings(changed.length?changed:check.readings.slice(-2));
  if(result)return `「${check.checks.at(-1)}」の条件を満たしたとき、${result}でした。`;
 }
 const observation=experiment.observations.map(clean).findLast(describesResult);
 if(observation)return completeSentence(observation);
 const snapshot=describeReadings(experiment.readings);
 return snapshot?`${snapshot}でした。`:'';
}

export function trialReviewReason(scenario,report,labels=scenario.choices){
 const excluded=new Set([scenario.prompt,...scenario.answer.map(index=>labels[index])].map(withoutEnding));
 const informative=text=>describesResult(text)&&!excluded.has(withoutEnding(text));
 const authored=clean(scenario.reason);
 if(informative(authored))return completeSentence(authored);
 const hint=clean(scenario.hint);
 const observations=(report??[]).map(clean).filter(informative);
 const explanation=[informative(hint)&&causal.test(hint)?hint:'',
  observations.find(line=>line.length<=180&&causal.test(line)),
  informative(hint)?hint:'',observations[0]].find(Boolean);
 return explanation?completeSentence(explanation):'';
}

export function pathReview(result,target){
 const failed=result.cases.find(trial=>!trial.success);
 if(failed){
  const setting=result.cases.length>1?`${failed.name}では、`:'';
  return setting+(failed.trace.some(step=>step.message.startsWith('前は壁'))?
   `壁に向かって進もうとして、そのお願いでは動けませんでした。足跡で壁の手前の向きを確かめてください。`:
   `お願いの最後まで動きました。足跡の終点と${target}の位置を見比べて、向きを変える場所と進む回数を確かめてください。`);
 }
 const directions=['上','右','下','左'];
 return result.cases.map(trial=>{
  const legs=[];
  for(const [i,step] of trial.trace.entries()){
   if(i===0)continue;
   const previous=trial.trace[i-1];
   if(step.x===previous.x&&step.y===previous.y)continue;
   const leg=legs.at(-1);
   if(leg?.direction===step.direction)leg.steps++;
   else legs.push({direction:step.direction,steps:1});
  }
  const path=legs.map(({direction,steps})=>`${directions[direction]}へ${steps}マス`).join('、続いて');
  const setting=result.cases.length>1?`${trial.name}では、`:'';
  const branch=trial.trace.find(step=>step.message.startsWith('壁があるので')||step.message.startsWith('壁がないので'));
  return setting+(branch?branch.message:'')+`ノノは${path}進み、${target}に着きました。`;
 }).join('');
}

export function flowerAttemptReason(run,input){
 if(run.output===null)return run.reason;
 const blue=input.filter(color=>color==='blue').length;
 if(run.output===blue)return input.length?
  `この組の青い札は${blue}枚です。赤い札を除いた枚数と、知らせた${run.output}が一致しました。`:
  '札が一枚もないので青い札も0枚です。手順が知らせた0が、その枚数と合っています。';
 const last=run.history.at(-1);
 const unread=last.remaining.filter(color=>color==='blue').length;
 if(run.output<blue&&unread)return `知らせた数は${run.output}ですが、まだ青い札が${unread}枚残っています。残りの札をめくってから知らせます。`;
 const blueSteps=run.history.filter(step=>step.command==='blue'&&step.current==='blue');
 const countedCards=new Set(blueSteps.map(step=>step.remaining.length));
 if(run.output>blue&&countedCards.size<blueSteps.length)return `知らせた数は${run.output}ですが、この組の青い札は${blue}枚です。次の札をめくらず、同じ青い札をもう一度数えています。`;
 return `この組の青い札は${blue}枚でしたが、手順は${run.output}と知らせました。動きの記録で、青い札をめくったときに合計が一つ増えるか確かめてください。`;
}
