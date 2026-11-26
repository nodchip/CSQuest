import {herbNames,orderInventoryCases} from './order-inventory.js';
import {orderProgramCustom,orderProgramRun} from './order-program.js';

export const orderInputOutputCards=[
 '最初の注文だけを入力として受け取る',
 '注文の列と現在の在庫を入力として受け取る',
 '各注文の結果を、受け取った順に知らせる',
 '最後に残った薬草の総数だけを知らせる',
];
export const orderRuleCards=[
 '在庫が１以上なら、１個渡し、在庫に「在庫 − １」を代入する',
 '在庫が１以上なら、在庫切れを知らせる',
 '在庫が０なら、在庫切れを知らせ、在庫は変えない',
 '在庫が０でも、１個渡して在庫を１減らす',
 '未登録なら、在庫切れを知らせる',
 '未登録なら、未登録と知らせ、登録を確かめてもらう',
 'どの結果でも、次の注文へ進む',
 '処理の後も、同じ注文にとどまる',
];

const resultNames={take:'渡した',empty:'在庫切れ',missing:'未登録'};
const workingProgram={positive:'take',zero:'empty',missing:'missing',advance:'next'};
const display=records=>records.map(({key,result})=>`${herbNames[key]}は${resultNames[result]}`).join('、')||'なし';

export function runValleyOrderIO(choices){
 if([0,2].some(i=>choices.includes(i)===choices.includes(i+1))){
  return {ok:false,lines:['入力と出力の札を一つずつ選びましょう。']};
 }
 const source=orderInventoryCases.mixed;
 const orders=choices.includes(1)?source.orders:source.orders.slice(0,1);
 const result=orderProgramCustom(workingProgram,{...source,orders});
 const report=choices.includes(2)?
  display(result.trace.map(({key,action:result})=>({key,result}))):
  `残り ${Object.values(result.stock).reduce((sum,amount)=>sum+amount,0)}個`;
 return {
  ok:choices.includes(1)&&choices.includes(2),
  lines:[
   `届いた注文は ${source.orders.map(key=>herbNames[key]).join('・')}。読み込んだ注文は ${orders.map(key=>herbNames[key]).join('・')}。`,
   `知らせた結果は ${report}。`,
  ],
 };
}

export function runValleyOrderRules(choices){
 if([0,2,4,6].some(i=>choices.includes(i)===choices.includes(i+1))){
  return {ok:false,lines:['在庫あり・０・未登録の処理と、注文を進める方法を一つずつ選びましょう。']};
 }
 const program={
  positive:choices.includes(0)?'take':'empty',
  zero:choices.includes(2)?'empty':'take',
  missing:choices.includes(5)?'missing':'empty',
  advance:choices.includes(6)?'next':'stay',
 };
 const trials=Object.entries(orderInventoryCases).map(([id,{name}])=>{
  const result=orderProgramRun(program,id);
  const trace=result.trace.map(({index,key,action,before,after})=>
   `${index+1}件目 ${herbNames[key]}は${resultNames[action]}${before===null?'':`（在庫${before} → ${after}）`}`);
  const line=`${name}。 ${trace.join('、')||'処理なし'}。${result.finished?'最後まで処理しました。':'８回で打ち切りました。同じ注文を処理し続けています。'}`;
  return {ok:result.pass,line};
 });
 return {ok:trials.every(trial=>trial.ok),lines:trials.map(trial=>trial.line)};
}
