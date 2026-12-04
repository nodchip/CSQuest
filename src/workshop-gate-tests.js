import {boundaryExpected,boundaryObserved,boundaryRun} from './boundary-test-workshop.js';
import {transitionActions,transitionTrace,transitionSummary,transitionRepeatCaught} from './transition-test-workshop.js';

const verdicts={invalid:'範囲外',closed:'閉じる',open:'開く'};
const boundaryCases=[
 {input:0,expected:'closed'},
 {input:3,expected:'closed'},
 {input:3,expected:'open'},
 {input:5,expected:'open'},
 {input:6,expected:'invalid'},
 {input:1,expected:'closed'},
 {input:-1,expected:'invalid'},
 {input:2,expected:'closed'},
 {input:6,expected:'open'},
];
export const boundaryTestCards=boundaryCases.map(({input,expected})=>`印 ${input} → ${verdicts[expected]}`);

const stateNames={locked:'施錠',unlocked:'解錠'};
const stateCases=[
 {actions:['push','push'],state:'locked',passed:0},
 {actions:['token','push'],state:'unlocked',passed:1},
 {actions:['token','token'],state:'unlocked',passed:0},
 {actions:['token','token','push'],state:'locked',passed:1},
 {actions:['push'],state:'locked',passed:0},
];
export const stateTestCards=stateCases.map(({actions,state,passed})=>`${actions.map(action=>transitionActions[action]).join(' → ')} ／ 最後は${stateNames[state]}、${passed}人通過`);

export function runWorkshopBoundaryTests(choices){
 const cases=choices.map(index=>boundaryCases[index]);
 const insideBoundary=[0,2,3,5];
 const variants={edge:'試作品A',low:'試作品B',high:'試作品C'};
 const inputs=[...new Set(cases.map(({input})=>input))];
 const {partitions,caught}=boundaryRun(inputs);
 const correct=cases.every(({input,expected})=>expected===boundaryExpected(input));
 const lines=cases.map(({input,expected})=>{
  const standard=boundaryExpected(input);
  const comparison=Object.entries(variants).map(([variant,name])=>{
   const actual=boundaryObserved(variant,input);
   return `${name}は「${verdicts[actual]}」と答えました${actual===standard?'':'。決まりと違います'}`;
  });
  return `印${input}には「${verdicts[standard]}」と答える決まりです。${expected===standard?'':`選んだ札には「${verdicts[expected]}」と書いてあります。`}${comparison.join('。')}。`;
 });
 if(cases.length)lines.push(correct?
  `入力の区分 ${partitions.length} / 4、見つけた試作品の不具合 ${caught.length} / 3。`:
  '門の決まりと違う答えを書いた札があります。選び直してから、試作品の不具合を数えましょう。');
 return {ok:correct&&cases.length===6&&insideBoundary.every(input=>inputs.includes(input))&&caught.length===3,lines};
}

export function runWorkshopStateTests(choices){
 const cases=choices.map(index=>stateCases[index]);
 const variants={ghost:'試作品A',unlocked:'試作品B',repeat:'試作品C'};
 const runs=cases.map(({actions})=>actions);
 const reference=cases.map(({actions})=>transitionTrace(actions).at(-1));
 const correct=cases.every(({state,passed},index)=>state===reference[index].state&&passed===reference[index].passed);
 const {covered,caught}=transitionSummary(runs);
 const found=caught.length+Number(transitionRepeatCaught(runs));
 const lines=cases.map(({actions,state,passed},index)=>{
  const rule=reference[index];
  const trace=Object.entries(variants).map(([variant,name])=>{
   const result=transitionTrace(actions,variant).at(-1);
   return `${name}は${stateNames[result.state]}され、${result.passed}人通りました${result.state===rule.state&&result.passed===rule.passed?'':'。決まりと違います'}`;
  });
  const sequence=actions.map(action=>transitionActions[action]).join(' → ');
  const wanted=`決まりどおりなら、最後は${stateNames[rule.state]}され、${rule.passed}人通ります。`;
  const card=rule.state===state&&rule.passed===passed?'':`選んだ札には「${stateNames[state]}され、${passed}人通る」と書いてあります。`;
  return `${sequence}。${wanted}${card}${trace.join('。')}。`;
 });
 if(cases.length)lines.push(correct?
  `試した状態と操作の組 ${covered.length} / 4、見つけた試作品の不具合 ${found} / 3。`:
  '門の決まりと違う答えを書いた札があります。選び直してから、試作品の不具合を数えましょう。');
 return {ok:correct&&cases.length===2&&covered.length===4&&found===3,lines};
}
