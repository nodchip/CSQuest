import {safetyCases,safetyLabel,safetyStatus,safetyStep,safetyType} from './type-safety.js';

const typeName=type=>({number:'数型',light:'灯り型'}[type]??'型なし');
const statusName={step:'一手進む',value:'最後の値',stuck:'値でなく動けない'};
const traces={
 caption:'ふつうの機械で手を進める',
 columns:['手数','計算している式','型','次に何ができるか'],
 rows:[0,1,2].map(steps=>{
  let term=safetyCases.normal.term;
  for(let i=0;i<steps;i++)term=safetyStep(term);
  return [steps,safetyLabel(term),typeName(safetyType(term)),statusName[safetyStatus('normal',steps)]];
 }),
};
const faults={
 caption:'止まる故障と型を変える故障',
 columns:['機械と式','はじめの型','次に進めるか','進んだ後の型'],
 rows:['stuck','brokenProgress','brokenPreservation'].map(id=>{
  const {name,term,rule}=safetyCases[id];
  const next=safetyStep(term,rule);
  return [name,typeName(safetyType(term)),statusName[safetyStatus(id,0)],next===null?'一手なし':typeName(safetyType(next))];
 }),
};
const progress={
 caption:'式の形に分けて進行を確かめる',
 columns:['式','中身が一手進むとき','中身が値のとき'],
 rows:[
  ['数や灯りの値','一手は不要','すでに値なので条件を満たす'],
  ['1を足す','中身を進めた式に一手進む','数型の値は数値。1を足した数値に進む'],
  ['灯りで分岐','条件を進めた式に一手進む','灯り型の値は点灯か消灯。対応する枝へ進む'],
 ],
};
const preservation={
 caption:'一手ごとに元の型を保つ理由',
 columns:['どの一手か','型を保つ理由'],
 rows:[
  ['数値か灯りの値','値には一手がないので、値からの一手という前提を満たさない'],
  ['足す式の中身を進める','中身は帰納法の仮定で数型を保ち、1を足す型規則を再適用できる'],
  ['数値に1を足す','一手の結果が数値なので、元と同じ数型になる'],
  ['分岐の条件を進める','条件は灯り型を保ち、枝は同じ型のまま'],
  ['条件から枝を選ぶ','どちらの枝も、元の分岐全体と同じ型を持つ'],
 ],
};
function single(choices,answer,feedback,plot){
 return {choices,answer,run(selected){
  if(selected.length!==1||choices[selected[0]]===undefined)return {ok:false,lines:['一つ選んでから試しましょう。']};
  return {ok:selected[0]===answer,lines:[feedback[selected[0]]],plot};
 }};
}
const repeat={
 choices:['途中まで進んだところでも、答えが出るか、まだ次へ進めるかを確かめる','まず、道具が必要とする種類の札がそろっているか確かめる','一手進むたびに、答えの種類が元と同じことを確かめる'],
 answer:[1,2,0],
 run(selected){
  const ok=selected.length===repeat.answer.length&&selected.every((item,i)=>item===repeat.answer[i]);
  return {ok,lines:[ok?'正しい札で始め、一手進むたびに答えの種類を保ちます。どこまで進んでも、答えが出たか、次へ進めるかのどちらかです。':'最初に使う札を確かめてから、一手ごとに答えの種類が保たれるかを調べます。'],plot:traces};
 },
};
export const workshopSafeTransformTrials={
 step:single([
  '灯りがついているので0を選ぶ。次に0に1を足して、数の1を答える',
  '灯りがついた場合と消えた場合を両方計算してから、1を足す',
  '灯りの印そのものに1を足してから、灯りの状態を確かめる',
 ],0,[
  'まず0を選び、次に1を足します。元の手順も、一手ずつ進めた後も、答えは数です。',
  '灯りはついているので、使うのは0の方だけです。消えている場合まで計算する必要はありません。',
  '灯りの印は、使う数を選ぶための合図です。1を足せるのは、選んだ数です。',
 ],traces),
 faults:single([
  '途中で止まる故障も、答えが灯りの印に変わる故障も、どちらの決まりにも反しない',
  '初めに間違った種類の札を入れて止まるだけでも、決まり1に反する',
  '正しい札で途中で止まる故障は決まり1に、答えが灯りの印に変わる故障は決まり2に反する',
 ],2,[
  '正しい札なのに途中で止まる場合は決まり1に反します。動いても答えの種類が変わる場合は決まり2に反します。',
  '決まり1は、まず道具に合う種類の札を入れた場合についてです。',
  '1台は足し算の途中で止まり、もう1台は足し算の答えを数から灯りの印に変えてしまいました。',
 ],faults),
 progress:single([
  '型が付けば、最後の値になっていてもさらに一手進めなければいけません',
  '値か一手かを小さい部分で調べ、外側へつなぎます。数型の値は数値、灯り型の値は点灯か消灯です',
  '分岐は二つの枝の値を両方とも計算するまで、条件を調べられません',
 ],1,[
  '型が付いた式がすでに値であれば、進行を満たします。',
  '先に決めた型に沿って、直接つないだ小さな式ごとに同じ確かめ方を使います。出てきた値を見れば、次の規則を選べます。',
  'この言語の規則では、条件を進めるか、点灯・消灯の値で一方の枝を選びます。',
 ],progress),
 preservation:single([
  '数型の中身が進んでも数型を保ちます。分岐で選んだ枝は、元の型規則で分岐全体と同じ型です',
  '一手で変数や値の形が変わるので、型も必ず変えます',
  '次に進んだ式の型が何か一つ決まれば、元と同じ型である必要はありません',
 ],0,[
  '部分式で保たれた型を使い、式全体の規則を適用し直します。定められた評価規則ごとに前後を比べます。',
  '式が変わることと、その式に付く型が変わることは別です。',
  '保存では元と同じ型を持つことを示す必要があります。',
 ],preservation),
 repeat,
};
