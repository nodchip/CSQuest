function completeSentence(text){
 return /[。！？]$/u.test(text)?text:`${text}。`;
}

const clean=text=>String(text??'').trim();
const describesResult=line=>line&&!/^(?:条件を変えました|記録しました|まだ試していません)[。]?$/u.test(line);
const describeReadings=readings=>readings.slice(0,2).map(([label,value])=>`${label}は「${value}」`).join('、');

function measurementComparison(measurements){
 const first=measurements[0];
 if(!first)return '';
 const last=measurements.findLast(value=>value.inputs.some(([,setting],index)=>setting!==first.inputs[index][1]));
 const shared=last&&first.readings.find(([name,value])=>last.readings.some(([other,result])=>other===name&&String(result)!==String(value)));
 if(shared){
  const [name,value]=shared;
  const [,other]=last.readings.find(([label])=>label===name);
  const changes=first.inputs.filter(([label,setting])=>last.inputs.some(([candidate,current])=>candidate===label&&current!==setting));
  const detail=inputs=>inputs.filter(([label])=>changes.some(([changed])=>changed===label)).map(([label,setting])=>`${label}が「${setting}」`).join('、');
  const initial=detail(first.inputs),changed=detail(last.inputs);
  if(initial&&changed&&[initial,changed,name,value,other].join('').length<155){
   return `${initial}のとき${name}は「${value}」、${changed}のときは「${other}」でした。`;
  }
 }
 const values=describeReadings((last??first).readings);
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

export function trialReviewReason(scenario,report){
 const explanation=clean(scenario.reason??scenario.hint);
 const answers=scenario.answer.map(index=>clean(scenario.choices[index]));
 if(explanation&&!answers.includes(explanation)&&explanation!==clean(scenario.prompt))return explanation;
 const outcome=report?.map(clean).find(describesResult);
 return outcome?completeSentence(outcome):'';
}
