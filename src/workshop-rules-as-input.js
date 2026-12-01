import {finitePropagate} from './finite-constraint.js';
import {inductiveScore,inductivePredict,inductiveTests} from './inductive-routes.js';

const places=['橋','森','門'];
const permits=new Set(['橋','門']),lamps=new Set(['橋','森']);
const higher={
 caption:'同じ選別が、渡された条件に従って候補を選ぶ',
 columns:['選別に渡す述語','受け取る候補','選別の結果'],
 rows:[['permit：許可証がある',permits],['lit：灯りがついている',lamps]].map(([label,facts])=>[
  label,places.join('、'),places.filter(place=>facts.has(place)).join('、'),
 ]),
};
const initial={x:[1,2,3,4],y:[1,2,3,4]};
const reduced=finitePropagate(finitePropagate(initial,'sum'),'order');
const constraints={
 caption:'範囲を絞ってから、二つの条件を満たす組を選ぶ',
 columns:['段階','X の候補または解','Y の候補または解'],
 rows:[
  ['初め','1、2、3、4','1、2、3、4'],
  ['二つの条件を個別に適用',reduced.x.join('、'),reduced.y.join('、')],
  ...reduced.x.flatMap(x=>reduced.y.filter(y=>x+y===5&&x<y).map(y=>['解',String(x),String(y)])),
 ],
};
const induction={
 caption:'手本に合う規則を、使っていない例で比べる',
 columns:['規則','手本4件に一致','A から F の予想','別の3例に一致'],
 rows:[['direct','道が直接ある'],['two','二歩で行ける'],['memorized','二つの正例を記憶']].map(([rule,label])=>[
  label,String(inductiveScore(rule)),inductivePredict(rule,'A','F')?'通れる':'通れない',
  String(Object.values(inductiveTests).filter(({a,b,truth})=>inductivePredict(rule,a,b)===truth).length),
 ]),
};
function step(choices,answer,feedback,plot){
 return {choices,answer,reference:plot,run(selected){
  if(selected.length!==1||choices[selected[0]]===undefined)return {ok:false,lines:['一つ選んでから試しましょう。']};
  return {ok:selected[0]===answer,lines:[feedback[selected[0]]],plot};
 }};
}
export const workshopRulesAsInputTrials={
 higher:step([
  '選別の節を丸ごと書き換えない限り、別の条件は使えません。',
  '選別を残して permit や lit を渡す値として渡します。call で渡した述語を使うと、出てくる場所が変わります。',
  '渡した述語の名前は、場所を求めるときの真偽に影響しません。',
 ],1,[
  '選別で使う条件を渡す値に移せます。',
  '同じ選別に関係そのものを渡せました。',
  '名前が指す関係に含まれる事実が異なります。',
 ],higher),
 constraints:step([
  '範囲と二つの条件で候補を狭め、残った候補を試します。解は (1,4) と (2,3) です。',
  '合計だけを満たせば、(4,1) も解です。',
  '条件を記録しても、値を選ぶ前に候補は絞れません。',
 ],0,[
  '有限領域の中で、合計と順序の両方を満たしました。',
  'この門では X が Y より小さいことも必要です。',
  '制約を加えると、相手がどの候補でも条件を満たせない値を除けます。',
 ],constraints),
 induction:step([
  '手本が全部合う候補は一つだけです。二歩の規則は試す必要がありません。',
  '手本に合えば新しい例でも全ての候補が同じです。',
  '二歩の規則と正例を覚える規則は手本に合います。A から F で予想が分かれ、二歩の規則が照合に通ります。',
 ],2,[
  '二種類の候補が手本を同じように説明できます。',
  '手本から外れた A から F で二種類の答えが異なります。',
  '候補の論理規則を手本と別の例で照合しました。',
 ],induction),
 compare:step([
  '三つの方式は全て、事前に答えの場所を一つだけ書くことです。',
  '高階では使う述語を渡します。制約では値の満たす条件を置きます。帰納では例を説明する規則を候補から選びます。',
  '制約で値を絞る作業と、帰納で新しい例を説明する規則を選ぶ作業は同じです。',
 ],1,[
  '条件を受け取る、値の候補を狭める、規則自体を見つける目的を比べます。',
  '三つの方式で、何が入力で何を求めるかを見分けられました。',
  '制約で未知なのは値、ここでの帰納で未知なのは規則です。',
 ],induction),
};
