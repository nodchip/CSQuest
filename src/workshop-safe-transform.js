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
 choices:['得た式にも、進行を使えば値か次の一手のどちらかだと分かる','はじめの式は閉じており、ある型を持つことを確かめる','一手進むたびに保存を適用し、途中の式にも元の型が付くと示す'],
 answer:[1,2,0],
 run(selected){
  const ok=selected.length===repeat.answer.length&&selected.every((item,i)=>item===repeat.answer[i]);
  return {ok,lines:[ok?'有限回進んだ先まで同じ型を保てます。進行を繰り返し使えるので、型が付いた式は値でないのに動けなくなることがありません。':'最初の型を根拠に、各手で保つ条件を確認し、その型を持つ最後の式に進行を当てます。'],plot:traces};
 },
};
export const workshopSafeTransformTrials={
 step:single([
  '分岐の条件は点灯なので0の枝を選び、そのあと数の0に1を足します。途中も数型です',
  '両方の枝を同時に計算し、点灯と数を最後に組にします',
  '1を足すときに灯りの型に変わり、点灯を返します',
 ],0,[
  'ふつうの機械は、分岐の選択と1を足す操作のどちらでも数型を保ちます。',
  '条件が値なので、その値が選ぶ枝へ一手進みます。この例では片方の枝だけが残ります。',
  '1を足す手順は数値だけに使い、この機械では数値を返します。',
 ],traces),
 faults:single([
  '型が合うのに動けない機械も、進んで型が変わる機械も、どちらも進行と保存を満たします',
  'そもそも型が付かない式が動けないことは、進行の定理に反する例です',
  '型が付くのに値でも一手もない故障は進行に反します。一手進んで型が変わる故障は保存に反します',
 ],2,[
  '進行には値か一手が必要で、保存には一手の前後で同じ型が必要です。',
  'この決まりが当てはまるのは、はじめに値の種類が分かっている式です。',
  '同じ入力でも別の変身規則にすると、二つの性質のどちらが破れるかが違います。',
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
