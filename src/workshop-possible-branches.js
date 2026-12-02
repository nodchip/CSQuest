const options=[false,true];
const yn=value=>value?'あり':'なし';
export function analyze(permit,request,safe){
 const count=Number(permit);
 const attempt=request&&(!safe||permit);
 return {
  count,attempt,
  outcome:attempt?(count===0?'規則違反':String(10/count)):'計算しない',
 };
}
const cases=options.flatMap(permit=>options.map(request=>[permit,request]));
function inspect(safe){
 return cases.map(([permit,request])=>{
  const {count,attempt,outcome}=analyze(permit,request,safe);
  return [yn(permit),yn(request),String(count),attempt?'進む':'進まない',outcome];
 });
}
const verified={
 caption:'許可と要請を確認する版を、全ての入力で調べる',
 columns:['許可','要請','数 n','計算へ','結果'],
 rows:inspect(true),
};
const broken={
 caption:'二つ目では要請だけを見る場合の全経路',
 columns:['許可','要請','数 n','計算へ','結果'],
 rows:inspect(false),
};
const constraints={
 caption:'以前に読んだ許可の条件を、経路の途中でも引き継ぐ',
 columns:['候補','最初の条件','後の条件','同時に成立するか'],
 rows:[
  ['n=0 で計算へ','許可なしなら n=0','計算へ入るには許可あり','同時には成立しない'],
  ['n=1 で計算へ','許可ありなら n=1','計算へは許可と要請あり','成立する場合がある'],
 ],
};
const counter={
 caption:'規則違反が見つかった道を、入力から最後まで追う',
 columns:['順','通った箇所','その時点で分かること'],
 rows:[
  ['1','許可なし、要請あり','これが調べた入力'],
  ['2','許可がないため値を設定しない','n は0のまま'],
  ['3','要請だけを見て計算へ','n=0で規則違反'],
 ],
};
function step(choices,answer,feedback,plot){
 return {choices,answer,reference:plot,run(selected){
  if(selected.length!==1||choices[selected[0]]===undefined)return {ok:false,lines:['一つ選んでから試しましょう。']};
  return {ok:selected[0]===answer,lines:[feedback[selected[0]]],plot};
 }};
}
export const workshopPossibleBranchesTrials={
 constraints:step([
  'はじめに許可がない経路でも、途中から同じ許可の値が毎回変わるとします。',
  '初めの許可なしと、後の計算で許可があることを同時に満たせません。同じ入力の経路に保ちます。',
  '経路上で条件が矛盾していても、二つが別の場所なら必ず実行できます。',
 ],1,[
  'この例ではいつも同じ入力の許可を調べます。',
  '成立しない条件の組合せを、実行できる経路から除けました。',
  '一つの経路で成立し続ける条件を合わせて確かめます。',
 ],constraints),
 verified:step([
  '許可と要請の四組を調べます。許可と要請が両方あるときだけ計算へ進み、nは1です。',
  'n=0になる場合が一つでもあれば、後で計算へ行かなくても規則違反です。',
  '許可と要請がどちらもなくても、計算へ進むので規則違反です。',
 ],0,[
  '調べた全経路で、計算するときにnが0にならないことを確かめました。',
  'nが0でも、計算を行わないならこの規則を守っています。',
  '計算へ進む条件を、二つの入力から調べます。',
 ],verified),
 broken:step([
  '許可の条件を外しても、計算に入る場合のnは必ず1です。',
  '要請がない場合にだけ計算へ進むので、同じ条件で安全です。',
  '要請だけで計算へ進む場合、許可なし・要請ありの入力でnが0になります。',
 ],2,[
  '計算を始める条件に、nが1になるための許可がなくなっています。',
  '要請の値がある場合に計算します。',
  '条件を変えたときに、規則違反の経路を一つ見つけられました。',
 ],broken),
 counter:step([
  '規則違反という結論だけを残し、入口の値は記録しません。',
  '許可なし・要請ありから始め、値が設定されず、要請で計算へ進む順を示します。',
  '実際に通れない条件も通ったことにして、違反の経路を長くします。',
 ],1,[
  '同じ違反を確かめるため、使った入力と経路を保ちます。',
  '規則違反が起きる入力と、そこへ至る処理を反例として示せました。',
  '反例は、条件を同時に満たす経路から作ります。',
 ],counter),
};
