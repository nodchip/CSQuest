const number=value=>({category:'literal',value,type:'Int'});
const boolean=value=>({category:'literal',value,type:'Bool'});
const name=text=>({category:'name',text});
const plus=(left,right)=>({category:'plus',left,right});
const expression=plus(name('x'),number(2));

function text(node){
 if(node.category==='name')return node.text;
 if(node.category==='literal')return String(node.value);
 return '('+text(node.left)+' + '+text(node.right)+')';
}
function evaluateAttributes(node,environment,steps){
 let type,error=null;
 if(node.category==='literal')type=node.type;
 else if(node.category==='name'){
  type=environment[node.text];
  if(type===undefined)error='宣言がない '+node.text;
 }else{
  const left=evaluateAttributes(node.left,environment,steps);
  const right=evaluateAttributes(node.right,environment,steps);
  if(left.error||right.error)error=left.error??right.error;
  else if(left.type===right.type&&right.type==='Int')type='Int';
  else error='+ には両方 Int が必要';
 }
 steps.push([text(node),Object.entries(environment).map(([key,value])=>key+': '+value).join('、')||'空',type??error]);
 return {type,error};
}
function trace(declaration,tree){
 const environment=declaration?{[declaration.name]:declaration.type}:{};
 const steps=[];
 const result=evaluateAttributes(tree,environment,steps);
 return {environment,steps,type:result.type??result.error};
}
const int={name:'x',type:'Int'},bool={name:'x',type:'Bool'};
const attributes={
 caption:'宣言から式へ環境を渡し、式から型を戻す属性',
 columns:['構文の部分','渡すか受け取るもの','属性の規則'],
 rows:[
  ['Program → Decl Expr','Expr.env を継承','Expr.env に、Declが宣言した名前と型を入れる'],
  ['Add → Left + Right','両方の子へ env を継承','Left.env と Right.env の両方に Add.env を渡す'],
  ['葉が名前','type を合成','env にある名前の型を求め、無ければ診断'],
  ['葉が数や真偽値','type を合成','数なら Int、真偽値なら Bool'],
  ['Add → Left + Right','Add.type を合成','両方 Int なら Int。子のエラーか型の不一致を診断'],
 ],
};
const types={
 caption:'同じ式を三つの宣言状態で検査',
 columns:['構文','宣言','合成した型か診断'],
 rows:[
  [int,expression],[bool,expression],[null,expression],[int,plus(expression,boolean(false))],
 ].map(([declaration,tree])=>[
  text(tree),declaration?'x: '+declaration.type:'なし',trace(declaration,tree).type,
 ]),
};
const treeTrace={
 caption:'親から渡した環境と、子から戻った型',
 columns:['型を読む順','継承した環境','合成した属性'],
 rows:trace(int,expression).steps,
};
const dependencies={
 caption:'式の形が同じでも、宣言が結果に入る',
 columns:['式の形','伝播した宣言','解析結果'],
 rows:[trace(int,expression),trace(bool,expression),trace(null,expression)].map(({steps,type})=>[
  '名前 + 数',steps[0][1],type,
 ]),
};
function single(choices,answer,feedback,plot){
 return {choices,answer,run(selected){
  if(selected.length!==1||choices[selected[0]]===undefined)return {ok:false,lines:['一つ選んでから試しましょう。']};
  return {ok:selected[0]===answer,lines:[feedback[selected[0]]],plot};
 }};
}
export const workshopAttributeTreesTrials={
 attributes:single([
  '宣言から環境を作って式へ渡し、葉と子の型は式の側からまとめます。',
  '式の種類に関係なく、宣言の型を足し算の結果にそのまま入れます。',
  '型を先に決め、その値を使って宣言を探します。',
 ],0,[
  '宣言で環境を作り、名前の葉で参照し、子で分かった型から親の型を求めます。',
  '真偽値と数を足す場合には、宣言の型をそのまま結果にはできません。',
  'まず名前に結びついた宣言を探して、子の型を確かめます。',
 ],attributes),
 cases:single([
  'xが書けてさえいれば、整数、真偽値、宣言なしの場合がすべて Int になります。',
  'x: Bool なら x+2 の結果は Bool です。',
  'x: Int では全体が Int、x: Bool では足し算の型の誤り、宣言なしなら名前の誤りです。',
 ],2,[
  '同じ構文でも、渡された環境と子の型で結果が変わります。',
  'xの方は Bool でも、もう一方はIntです。この足し算の約束では両方がIntでなければいけません。',
  '型と診断を、葉で見つかった型や宣言から計算できました。',
 ],types),
 order:{
  choices:[
   '各子の型を調べ、足し算の規則に従って親の結果を決める',
   '名前に何が宣言されているか、上から環境を渡す',
   '式全体の型を先に Int と決め、子に配る',
   '名前の型と数の型を求め、宣言がなければ診断する',
   '子の型を見る前に、式の結果を環境として使う',
  ],
  answer:[1,3,0],
  run(selected){
   const ok=selected.length===3&&selected[0]===1&&selected[1]===3&&selected[2]===0;
   return {ok,lines:[ok?'環境を継承し、葉で分かった型を合成して大きな式を調べました。':'名前に必要な環境を渡し、子が型を返せるところまで進めてから親の型を決めます。'],plot:treeTrace};
  },
 },
 context:single([
  '同じ木になれば、外側の宣言はいつも結果に影響しません。',
  '構文の形だけでは分からない名前の型や未宣言を、環境を持つ属性の規則で調べます。',
  '名前の判定は、入力の文字数だけで調べます。',
 ],1,[
  '名前の葉の型は、外側でどんな宣言をしたかによって違います。',
  '同じ形の木に、宣言についての情報を持たせて限られた文脈依存の検査ができます。',
  '名前の型や宣言の有無は文字数で決まりません。環境を調べます。',
 ],dependencies),
};
