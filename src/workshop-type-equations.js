import {applicationBuild,applicationResult,applicationTrial,typeApplicationCases} from './type-application.js';
import {unifyCases,unifyLabel,unifyRule,unifyStep,unifyTrial} from './type-unification.js';

const phases={solved:'解けた',conflict:'基本の型が合わない',occurs:'自分を含むため解けない'};
const actions={remove:'同じ式を消す',bind:'型変数を置き換える',decompose:'同じ構成子の中身を比べる',conflict:'異なる型で拒む',occurs:'出現検査で拒む'};
const notation=equations=>equations.map(eq=>eq.map(unifyLabel).join(' = ')).join('、')||'残りなし';
const bindings=subst=>Object.entries(subst).map(([variable,type])=>unifyLabel(variable)+' = '+unifyLabel(type)).join('、')||'置換なし';
function solve(state){
 while(state.phase==='working'){
  const rule=unifyRule(state.equations[0]);
  unifyStep(state,0,['conflict','occurs'].includes(rule)?'reject':rule);
 }
 return state;
}
const apply={
 caption:'関数の適用から型の条件を作る',
 columns:['場面','最初の条件','判定','結果の型'],
 rows:Object.entries(typeApplicationCases).map(([id,{name}])=>{
  const trial=applicationTrial();
  trial.choice=0;
  applicationBuild(id,trial);
  const first=notation(trial.solver.equations);
  const {phase}=solve(trial.solver);
  return [name,first,phases[phase],phase==='solved'?unifyLabel(applicationResult(trial)):'求まらない'];
 }),
};
const substitutions={
 caption:'部品の型を分けて条件を解く',
 columns:['場面','最初の条件','最初の操作','結果'],
 rows:Object.entries(unifyCases).map(([id,{name}])=>{
  const trial=unifyTrial(id);
  const first=notation(trial.equations),rule=unifyRule(trial.equations[0]);
  const {phase,subst}=solve(trial);
  return [name,first,actions[rule],phase==='solved'?bindings(subst):phases[phase]];
 }),
};
function single(choices,answer,feedback,plot){
 return {choices,answer,run(selected){
  if(selected.length!==1||choices[selected[0]]===undefined)return {ok:false,lines:['一つ選んでから試しましょう。']};
  return {ok:selected[0]===answer,lines:[feedback[selected[0]]],plot};
 }};
}
const order={
 choices:['置換を式の未知の結果型にも当て、どの型になるか読む','式の作り方から条件を作る。関数は渡すものの種類から結果型への矢印を持つ','条件を分解し、変数の置換を残りの条件にも適用する。矛盾や循環を検査する'],
 answer:[1,2,0],
 run(selected){
  const ok=selected.length===order.answer.length&&selected.every((item,i)=>item===order.answer[i]);
  return {ok,lines:[ok?'制約を作り、単一化して得た置換を適用すると、型を推論できます。':'先に式の構成から等式を作り、矛盾しないように整理してから結果の型に当てます。'],plot:apply};
 },
};
export const workshopTypeEquationsTrials={
 collect:single([
  '同じ型を返す道具の型をα→αとし、灯りを渡した式の結果をβとします。条件は α→α = 灯り→β です',
  '灯りを渡すので、道具の型は関数でなく灯り型になります',
  '道具の入口と出口の型を無視して、結果βをいつでも数にします',
 ],0,[
  '渡す値の型と、まだ分からない結果の型を使って、矢印の等式を作れます。',
  '道具そのものは関数です。灯りはその渡す値です。',
  '道具と渡す値の情報から制約を立て、結果の型は制約を解いて決めます。',
 ],apply),
 solve:single([
  '二つの関数型が等しければ、前の関数の入口と後の関数の出口だけを比べます',
  '入口どうしと出口どうしに分けます。α→α = 灯り→β なら、αもβも灯り型です',
  '一つの型変数は、条件ごとに別の型に置き換えます',
 ],1,[
  '二つの矢印を重ね、受け取る側どうし、答えを返す側どうしで種類をそろえます。',
  '変数を置き換えたら残った条件すべてに反映します。すると結果のβも灯りになります。',
  'この式の同じ型変数は同じ型にしなければいけません。',
 ],substitutions),
 errors:single([
  'αを含む袋とαが等しい場合は、αを何回でも展開できるので普通に解けます',
  '数と灯りが等しいと求められたら、先に読んだ方に合わせます',
  '数と灯りを同じにする条件は型の衝突です。αの中に再びαを含む条件は、有限の型を求めるこの規則では拒みます',
 ],2,[
  '型の式に同じ変数が現れるため、有限の置換としてここでは解けません。',
  '数と灯りは異なる基本型です。条件の順を変えても矛盾は解けません。',
  '違う種類の衝突と、型変数が自身を含む出現検査の失敗を区別します。',
 ],substitutions),
 order,
};
