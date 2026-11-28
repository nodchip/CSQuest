import {testAdder} from './adder.js';

const configurations=[
 {p:'OR',sum:'OR',ab:'AND',pc:'AND',carry:'OR'},
 {p:'XOR',sum:'XOR',ab:'AND',pc:'AND',carry:'OR'},
 {p:'XOR',sum:'XOR',ab:'AND',pc:'AND',carry:'AND'},
];
const truth=testAdder(configurations[1]);
const inputs=({a,b,c})=>`${a}${b}${c}`;
const term=({a,b,c})=>[a?'A':'¬A',b?'B':'¬B',c?'C':'¬C'].join('∧');
const specification={
 caption:'A、B、前の桁から来るCを足したときの全パターン',
 columns:['ABC','この桁の和','次の桁への繰り上がり'],
 rows:truth.map(row=>[inputs(row),String(row.expectedSum),String(row.expectedCarry)]),
};
const products={
 caption:'繰り上がりが1になる行から積和形を組み立てる',
 columns:['ABC','その行だけを選ぶ積','その行を含む簡単な積'],
 rows:truth.filter(row=>row.expectedCarry).map(row=>[
  inputs(row),term(row),
  [row.a&&row.b?'A∧B':'',row.a&&row.c?'A∧C':'',row.b&&row.c?'B∧C':''].filter(Boolean).join('、'),
 ]),
};
const minimized={
 caption:'同じ出力を保つか、8通りすべてで比べる',
 columns:['ABC','条件を一行ずつ並べた積和形','AB∨AC∨BC','AB∨Cのみ'],
 rows:truth.map(row=>{
  const {a,b,c}=row;
  const original=truth.some(candidate=>candidate.expectedCarry&&inputs(candidate)===inputs(row));
  return [inputs(row),String(Number(original)),String((a&b)|(a&c)|(b&c)),String((a&b)|c)];
 }),
};
function step(choices,answer,feedback,plot){
 return {choices,answer,reference:plot,run(selected){
  if(selected.length!==1||choices[selected[0]]===undefined)return {ok:false,lines:['一つ選んでから試しましょう。']};
  return {ok:selected[0]===answer,lines:[feedback[selected[0]]],plot};
 }};
}
export const workshopSumAndCarryGatesTrials={
 truth:step([
  '1の入力が一つでもあれば、必ず繰り上がります。',
  '1の入力が奇数個ならこの桁は1、二つ以上なら次の桁へ繰り上がります。',
  '1の入力が三つそろったときだけ繰り上がります。',
 ],1,['001を足しても、この桁が1になるだけです。','この桁と次の桁への出力を分けられました。','011の和は2なので、次の桁に1が立ちます。'],specification),
 products:step([
  '011なら、Aが0、BとCが1の全部が必要です。繰り上がる他の行ともORでつなぎます。',
  '011ならA、B、CをORでつなぎ、繰り上がる他の行ともANDでつなぎます。',
  '011の条件だけあれば、すべての繰り上がりを表せます。',
 ],0,[
  '各行はAND（積）、出力が1になる行のどれかを選ぶのはOR（和）です。',
  '一つの行を選ぶときは、全入力がその行の値であることを求めます。',
  '011に加えて、101、110、111も繰り上がります。',
 ],products),
 simplify:step([
  'AB∨Cで、Cが1の行はすべて繰り上げます。',
  '三つの入力のANDだけにします。',
  'AB∨AC∨BCにし、出力が同じになるか8通りで確かめます。',
 ],2,[
  '001でも1になるため、繰り上がりが余分に生じます。',
  'ANDだけでは111しか残らず、011、101、110を取りこぼします。',
  '1が二つ以上ある条件を、二つ組の三つの積で表せました。',
 ],minimized),
 build:{
  choices:[
   'ORでPを作り、PとCのORをこの桁に使います。',
   'XORでPを作り、PとCのXORをこの桁に、二つのANDの結果をORして次の桁に渡します。',
   'XORでこの桁を作り、二つのANDの結果をさらにANDして次の桁に渡します。',
  ],
  answer:1,
  run(selected){
   if(selected.length!==1||!configurations[selected[0]])return {ok:false,lines:['一つ選んでから試しましょう。']};
   const results=testAdder(configurations[selected[0]]);
   const ok=results.every(row=>row.correct);
   return {
    ok,
    lines:[ok?'8通りで、和と桁上がりが両方とも一致しました。':'出力が合わない行を見て、使うゲートを選び直しましょう。'],
    plot:{
     caption:'選んだ回路を、8通りの入力で試した結果',
     columns:['ABC','和の実測 / 期待','繰り上がりの実測 / 期待','判定'],
     rows:results.map(row=>[inputs(row),`${row.sum} / ${row.expectedSum}`,`${row.carry} / ${row.expectedCarry}`,row.correct?'一致':'不一致']),
    },
   };
  },
 },
};
