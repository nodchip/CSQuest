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
 choices:['決まった種類を、返す札の欄にも書き入れる','道具の使い方を読み、受け取る札と返す札について分かることを書く','分かった種類で印を置き換え、説明が食い違ったり、書き終えられなかったりしないか調べる'],
 answer:[1,2,0],
 run(selected){
  const ok=selected.length===order.answer.length&&selected.every((item,i)=>item===order.answer[i]);
  return {ok,lines:[ok?'使い方から条件を集め、分かった種類で印を置き換えました。説明書に返す札の種類を書けます。':'まず使い方を読んで条件を集めます。札の種類が分かってから、返す札の欄を埋めてください。'],plot:apply};
 },
};
export const workshopTypeEquationsTrials={
 collect:single([
  '「灯り → 灯り」と書く。受け取る札と返す札は同じ種類だから',
  '「灯り」とだけ書く。返さない道具と同じように扱う',
  '「灯り → 数」と書く。灯りの札でも答えは数になると考える',
 ],0,[
  '渡す札の種類も返す札の種類も「灯り」です。「灯り → 灯り」と書けます。',
  '道具は札を受け取ったあとに別の札を返します。説明書には両方の種類を書いてください。',
  '受け取った札と同じ種類を返すので、ここで返す札は数ではありません。',
 ],apply),
 solve:single([
  '矢印の左から、αは灯り。右は見なくても、βは数と決められる',
  '左どうしを見ると、αは灯り。右どうしを見ると、βも灯り',
  '矢印の右に書かれたαとβは、別々の種類にできる',
 ],1,[
  'βは矢印の右にあります。右どうしを比べると、βはαと同じ種類です。',
  '同じ印には同じ種類を入れるので、右のαも灯りです。したがって、βも灯りです。',
  '矢印の右どうしは、道具が返す札の種類です。同じ道具なので、αとβは同じ種類になります。',
 ],substitutions),
 errors:single([
  '1つ目は書けない。2つ目は中の袋を何度でも書き足せるので、書き終えられる',
  '1つ目は先に読んだ方の種類を書けばよい。2つ目は外側の袋だけ書けばよい',
  '1つ目は種類が食い違う。2つ目は中の袋を何度書いても終わらない',
 ],2,[
  '中身を1段書くたびに、次の段でも同じ袋を書き直すことになります。説明が終わりません。',
  '数と灯りは別の種類です。どちらを先に読んでも、両方を同じ種類にはできません。',
  '1つ目は数と灯りが食い違います。2つ目は中の袋を書き続けても説明が終わりません。',
 ],substitutions),
 order,
};
