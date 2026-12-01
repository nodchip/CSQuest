const rules=new Map([['Dry',0],['Wet',2]]);
const variable={kind:'variable',name:'S'};
const atom=name=>({kind:'seed',name});
const literal=value=>({kind:'int',value});
const glow=seed=>({kind:'call',seed});

function reduce(expr,binding){
 if(expr.kind==='int')return expr.value;
 const seed=expr.seed.kind==='variable'?binding[expr.seed.name]:expr.seed.name;
 return seed===undefined?null:rules.get(seed);
}
function narrowing(term,expected){
 return [...rules.keys()].map(seed=>{
  const binding={S:seed};
  const result=reduce(term,binding);
  return [seed,String(result),result===expected?'条件成立':'条件不成立'];
 });
}
const equations={
 caption:'種ごとの規則を置き換えて結果を求める',
 columns:['等式で定める規則','何に置き換えるか','別の表し方と照合'],
 rows:[...rules.keys()].map(seed=>[
  'glow('+seed+') = '+rules.get(seed),String(reduce(glow(atom(seed)),{})),String(rules.get(seed)),
 ]),
};
const narrowed={
 caption:'glow(S) が2になるよう、規則に合わせて S を決める',
 columns:['選んだ規則の種','式を置き換えた値','2との比較'],
 rows:narrowing(glow(variable),2),
};
const wait={
 caption:'必要な札の値が決まるまで、式を先に進めず待つ',
 columns:['別の条件から分かったこと','式を計算した結果','glow(S) = 2 を調べる'],
 rows:[['Sがまだ不明',{}],['S = Wet',{S:'Wet'}],['S = Dry',{S:'Dry'}]].map(([name,binding])=>{
  const value=reduce(glow(variable),binding);
  return [name,value===null?'未評価':String(value),value===null?'待つ':value===2?'条件成立':'条件不成立'];
 }),
};
const equivalent={
 caption:'式の形の一致と、値まで計算してからの一致',
 columns:['二つの式','形だけで調べると','等式の規則で計算した値','値の単一化'],
 rows:[
  [glow(atom('Wet')),literal(2),'glow(Wet) と 2'],
  [glow(atom('Dry')),literal(2),'glow(Dry) と 2'],
 ].map(([left,right,caption])=>{
  const a=reduce(left,{}),b=reduce(right,{});
  return [caption,left.kind===right.kind?'同じ種類':'異なる形',a+' と '+b,a===b?'一致':'不一致'];
 }),
};
const conditions={
 caption:'同じ規則から何を解けるか',
 columns:['求める値','規則を選んだ結果','残る S'],
 rows:[0,1,2].map(value=>{
  const solutions=narrowing(glow(variable),value).filter(r=>r[2]==='条件成立').map(r=>r[0]);
  return [String(value),solutions.length?'条件を満たす枝がある':'どの枝も条件を満たさない',solutions.join('、')||'なし'];
 }),
};
function single(choices,answer,feedback,plot){
 return {choices,answer,run(selected){
  if(selected.length!==1||choices[selected[0]]===undefined)return {ok:false,lines:['一つ選んでから試しましょう。']};
  return {ok:selected[0]===answer,lines:[feedback[selected[0]]],plot};
 }};
}
export const workshopWaitingEquationsTrials={
 equations:single([
  'glow(Wet) = 2 なら、Wetのときには等式の左を右の値へ置き換えられます。',
  '世界に数の2が出るたび、それを必ずWetの種へ置き換えます。',
  '種を換えても、どの式も同じ数になります。',
 ],0,[
  'プログラムの等式で、その条件に合う式を値へ直しました。',
  'この試行では関数の規則を用いて、定義した向きに式を計算します。',
  '規則を読むと、DryとWetでは計算した値が異なります。',
 ],equations),
 narrowed:single([
  'Sが決まっていないので、規則を使うための変数の値は調べません。',
  'DryとWetの規則に合わせてSを具体化し、式を置き換えます。2になる方の変数の値を残します。',
  'どの決まりを選んでも、先に答えを２とし、S に何も割り当てない',
 ],1,[
  '規則を選べる場合は、変数をその規則に合わせてから、右辺の値を調べられます。',
  '狭義化は、変数の値を規則に合う形にしたうえで、その規則で式を置き換えます。',
  '2を求める条件を満たすのはWetの枝です。Sに何が入るかも結果になります。',
 ],narrowed),
 wait:single([
  'Sが分からなければ、その時点で全ての式が失敗したと決めます。',
  'Sが分からなければ、待つ処理でも必ず二つの枝を試します。',
  '別の条件がSを決めるまで、この式を待たせる方法があります。Sが決まると計算を再開できます。',
 ],2,[
  'まだ条件の結果が出ていない場合と、どの値でも失敗した場合とは違います。',
  '待機では自分で種を選ばず、別の条件から値が来てから計算します。',
  '必要な入力が決まるまで止まり、決まったときに計算する待機を確かめました。',
 ],wait),
 unification:single([
  'glow(Wet) と2では形が違います。規則を適用して値にすると、同じ2として確かめられます。',
  '形だけを比べてもglow(Wet) と2は同じです。規則は使いません。',
  'glow(Dry) と2も、種の種類が分かっているので必ず同じです。',
 ],0,[
  '意味的単一化では、式を値まで計算してから、それぞれの値が合うかを調べます。',
  '関数呼び出しと数の形は違います。値が合うには規則を適用します。',
  'Dryを計算すると0です。計算した値が2にそろうか確かめます。',
 ],equivalent),
 solutions:single([
  '関数を使えば、指定した数が0、1、2のどれでも必ず種が見つかります。',
  '等式の計算と探索を組み合わせると、0にはDry、2にはWetが見つかり、1にはこの規則の答えがありません。',
  '名前にどの種を割り当てても、どの決まりでも同じ値になる',
 ],1,[
  'この規則で作れる値と、求める条件が合うかを枝ごとに調べます。',
  '式を計算しながら、条件を満たす変数の値が得られる場合と、枝が全て失敗する場合を区別しました。',
  'どの種を選んで名前に割り当てたかで、式の右側が変わります。',
 ],conditions),
};
