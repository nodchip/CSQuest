const n=value=>({value});
const operation=(op,left,right)=>({op,left,right});

function evaluate(node){
 if('value' in node)return node.value;
 const left=evaluate(node.left),right=evaluate(node.right);
 switch(node.op){
  case '-':return left-right;
  case '*':return left*right;
  case '+':return left+right;
  case '/':
   if(right===0)throw new RangeError('ゼロで割るため評価エラー');
   return Math.trunc(left/right);
 }
}

function shape(node){
 return 'value' in node?String(node.value):node.op+'('+shape(node.left)+', '+shape(node.right)+')';
}

// Fixed teaching notation: integers, true, parentheses, and four binary operators.
function parse(text){
 const tokens=text.match(/[0-9]+|true|[-+*/()]/g)??[];
 if(tokens.join('')!==text)throw new SyntaxError('読めない文字');
 let index=0;
 function factor(){
  const token=tokens[index++];
  if(token==='('){
   const result=sum();
   if(tokens[index++]!==')')throw new SyntaxError('閉じ括弧がない');
   return result;
  }
  if(token==='true')return n(true);
  if(token&&/^[0-9]+$/.test(token))return n(Number(token));
  throw new SyntaxError('右の項がない');
 }
 function product(){
  let result=factor();
  while(['*','/'].includes(tokens[index])){
   const op=tokens[index++];
   result=operation(op,result,factor());
  }
  return result;
 }
 function sum(){
  let result=product();
  while(['+','-'].includes(tokens[index])){
   const op=tokens[index++];
   result=operation(op,result,product());
  }
  return result;
 }
 const tree=sum();
 if(index!==tokens.length)throw new SyntaxError('式の後に余る札がある');
 return tree;
}
function typeOf(node){
 if('value' in node)return typeof node.value==='boolean'?'真偽値':'整数';
 const left=typeOf(node.left),right=typeOf(node.right);
 if(left!=='整数'||right!=='整数')throw new TypeError('演算に真偽値を渡せない');
 return '整数';
}

const left=parse('8-3-2');
const right=operation('-',n(8),operation('-',n(3),n(2)));
const customary=parse('2+3*4');
const alternative=operation('*',operation('+',n(2),n(3)),n(4));
const ambiguity={
 caption:'二通りの木と、その木で計算した結果',
 columns:['文字の列','木を演算子(左, 右)で表した形','値'],
 rows:[['8-3-2',left],['8-3-2',right],['2+3*4',customary],['2+3*4',alternative]].map(
  ([text,tree])=>[text,shape(tree),String(evaluate(tree))]),
};
const grammar={
 caption:'小さな式の文法と、木の組み立て方',
 columns:['規則','子にできるもの','組み立て'],
 rows:[
  ['<式> ::= <式> - <項> | <式> + <項> | <項>','式と項、または項だけ','+ と - が続くと左の式を先にまとめる'],
  ['<項> ::= <項> * <因子> | <因子>','項と因子、または因子だけ','* のまとまりは式に渡す前に作る'],
  ['<因子> ::= 数 | ( <式> )','数、または括弧で包んだ式','括弧内の演算の木をそのまま返す'],
  ['<式> ::= <項> { (+ | -) <項> }','項のあとに演算子と項の組を0回以上','繰り返す区間を囲んだ書き方。並びから木を作るときは左から組む'],
 ],
};
const derivations={
 caption:'左から、または右から決まりを当てはめて、同じ木を組む',
 columns:['展開の順','途中の規則の並び','葉を左から読んだ列'],
 rows:[
  ['左端から','E ⇒ E - E ⇒ E - E - E ⇒ 8 - E - E ⇒ 8 - 3 - E ⇒ 8 - 3 - 2','8 - 3 - 2'],
  ['右端から','E ⇒ E - E ⇒ E - 2 ⇒ E - E - 2 ⇒ E - 3 - 2 ⇒ 8 - 3 - 2','8 - 3 - 2'],
  ['上の二つで共通の木',shape(left),'底から計算すると '+evaluate(left)],
  ['別の木',shape(right),'底から計算すると '+evaluate(right)],
 ],
};
const representations={
 caption:'括弧を含む式を、二通りの木にする',
 columns:['何を残すか','(8-3)-2 の中身','役割'],
 rows:[
  ['読んだ札を残した木（抜粋）','式(式(項(因子「(」、式、因子「)」)), 「-」, 項(因子(2)))','使った決まりと、最後に巻物に残る印を控える'],
  ['計算のまとまりを残した木',shape(left),'評価で必要な演算と数を残す'],
  ['値',String(evaluate(left)),'計算のまとまりを残した木に沿って計算する'],
 ],
};
const semantics={
 caption:'同じ巻物を構文・型・評価の段階で調べる',
 columns:['巻物','一番上に来る枝','型の確認','評価の結果'],
 rows:['8-','8-true','8/0','8-3-2'].map(text=>{
  let tree;
  try{tree=parse(text);}
  catch(err){if(!(err instanceof SyntaxError))throw err;return [text,'拒否。'+err.message,'進まない','実行しない'];}
  const root=({'-':'減算','/':'除算'}[tree.op]??'演算')+'の木';
  try{typeOf(tree);}
  catch(err){if(!(err instanceof TypeError))throw err;return [text,root,'拒否。'+err.message,'実行しない'];}
  try{return [text,root,'受理。両辺は整数',String(evaluate(tree))];}
  catch(err){if(!(err instanceof RangeError))throw err;return [text,root,'受理。両辺は整数',err.message];}
 }),
};
function single(choices,answer,feedback,plot){
 return {choices,answer,run(selected){
  if(selected.length!==1||choices[selected[0]]===undefined)return {ok:false,lines:['一つ選んでから試しましょう。']};
  return {ok:selected[0]===answer,lines:[feedback[selected[0]]],plot};
 }};
}
export const workshopGrammarTreesTrials={
 ambiguity:single([
  '二回引くことは同じなので、どちらの木も同じ数になります。',
  '左の差を先に求める木は3、右の差を先に求める木は7です。両方を許す文法は曖昧です。',
  '括弧がないので、木を作ることはできません。',
 ],1,[
  '引く順を変えると、先に求める差を左にするか右にするかが変わります。',
  '別々の木が一つの文字列を読み取れ、値も変わりました。曖昧性は木が複数あることです。',
  '規則 E ::= E - E | 数 は、括弧を使わずにどちらの木でも使えます。',
 ],ambiguity),
 derivations:single([
  '左に残った印から組む手順と、右に残った印から組む手順があれば、読み方は必ず二通りになる',
  '途中の札が異なるので、最後にできる文字の列も異なります。',
  '左端か右端かは展開の順です。同じ木にも両方があり、曖昧だと示すには別の木が要ります。',
 ],2,[
  '同じ枝を先に左から埋めても、先に右から埋めても木自体は変わりません。',
  '途中の規則の順は異なりますが、葉を左から読んで比べると同じ列です。',
  '左から組む手順では、まだ置き換えられる印のうち一番左を選びます。右から組む手順なら、毎回一番右を選びます。',
 ],derivations),
 grammar:single([
  '式が + と -、その子の項が * を受け持ちます。引き算は左から、掛け算は足し算より先にまとめられます。',
  '全ての演算に同じ規則 E ::= E 演算子 E を使い、木は必ず一つになります。',
  '引き算を右からまとめ、足し算を掛け算より先にまとめると、普段の式と同じ値になります。',
 ],0,[
  '8-3-2 は3です。2+3*4 は 3*4 が先にまとまって14になります。この見本では、繰り返す区間を { } で囲みます。',
  '一つの規則で全演算を両側に許すと、どの演算が根になるかが決まりません。',
  '右から引くと7になり、2+3を先にすると20になります。',
 ],grammar),
 trees:single([
  '計算のまとまりを残す木に括弧の札を残し、読んだ札を残す木から括弧を消す',
  '読んだ札を残す木には括弧と使った決まりが残る。計算の木では左の枝が引き算になるので、括弧の札がなくてもまとまりが分かる',
  '計算のまとまりを残す木には、計算が終わったあとの値だけを残す',
 ],1,[
  '一つ目の木では、どの札をどの決まりで読んだかを残します。二つ目の木では、枝のつながりだけで計算のまとまりが分かります。',
  '括弧が決めたまとまりは木の形に移り、評価する演算子と数が残ります。',
  '数が3になる前に、どの二つを先に引くかが木に残っています。',
 ],representations),
 semantics:single([
  '8-、8-true、8/0 の三つとも、札の並びを調べる段階で止まる',
  '8-true の木を作れたら、評価も成功します。',
  '右が空なら構文、型が合わないなら型確認、整数のゼロ除算は評価の段階で止まります。',
 ],2,[
  '8-true と 8/0 には左右の子があり、文法は木を作れます。',
  '木を作れることは、演算の規則に合う値を渡せることを保証しません。',
  '札の並びから木を組んだ後、数や文字の種類を確かめ、木に沿って計算します。計算して初めて分かる失敗もあります。',
 ],semantics),
};
