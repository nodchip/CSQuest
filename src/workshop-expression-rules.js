const precedence={
 caption:'同じ三つの数で、どこを先に一つのまとまりにするか',
 columns:['規則','式のまとまり','結果'],
 rows:[
  ['掛け算を先にまとめる','2 + (3 × 4)',String(2+3*4)],
  ['足し算を先にまとめる','(2 + 3) × 4',String((2+3)*4)],
 ],
};
const associativity={
 caption:'同じ優先順位の引き算が二つ並んだときのまとまり',
 columns:['規則','式のまとまり','結果'],
 rows:[
  ['左から結び付く','(4 − 2) − 1',String((4-2)-1)],
  ['右から結び付く','4 − (2 − 1)',String(4-(2-1))],
 ],
};
export function callOrder(addFirst=false){
 const trace=[];
 const mark=n=>{trace.push(n);return n;};
 const value=addFirst?(mark(2)+mark(3))*mark(4):mark(2)+mark(3)*mark(4);
 return {trace,value};
}
const calls=callOrder();
export function difference(rightFirst){
 let stock=4;
 const read=()=>stock;
 const add=()=>++stock;
 if(!rightFirst)return read()-add();
 const right=add();
 return read()-right;
}
const evaluation={
 caption:'式のまとまりと、途中で呼ぶ処理の順序を分ける',
 columns:['調べたこと','順番または値'],
 rows:[
  ['JavaScriptで値を返す処理を呼んだ順',calls.trace.join(' → ')],
  ['先にまとまる演算','3 × 4'],
  ['式全体の値',String(calls.value)],
  ['在庫を読んでから、1個足した後の在庫を引く',String(difference(false))],
  ['在庫を1個増やす方を先に実行し、その後に在庫を読む',String(difference(true))],
 ],
};
const cases={
 caption:'書き方を少し変えたとき、どの規則の結果を比べられるか',
 columns:['比較したい規則','使う例','差'],
 rows:[
  ['優先順位','二つの種類の演算で括弧を変える','14と20'],
  ['結合性','引き算が二つ続く式で括弧を変える','1と3'],
  ['評価順','値を作るたびに記録する処理を呼ぶ','途中の記録の順と、在庫の例で −1 と0'],
 ],
};
function step(choices,answer,feedback,plot){
 return {choices,answer,reference:plot,run(selected){
  if(selected.length!==1||choices[selected[0]]===undefined)return {ok:false,lines:['一つ選んでから試しましょう。']};
  return {ok:selected[0]===answer,lines:[feedback[selected[0]]],plot};
 }};
}
export const workshopExpressionRulesTrials={
 precedence:step([
  '掛け算のまとまりを先に作ると14、足し算のまとまりを先に作ると20です。',
  'どちらも14です。',
  '掛け算を先に作ると20、足し算を先に作ると14です。',
 ],0,[
  '異なる優先順位で、同じ三つの数の計算結果が変わることを確認できました。',
  'どこで括弧を作るかで、後で掛ける数や足す数が変わります。',
  'それぞれの括弧の中を先に計算して比べます。',
 ],precedence),
 associativity:step([
  '引き算はどちらからまとめても、4から3を引くのと同じです。',
  '左からまとめると1、右からまとめると3です。',
  '左からまとめると3、右からまとめると1です。',
 ],1,[
  '右からまとめる場合は、先に2から1を引きます。',
  '同じ種類の演算でも、まとまりの向きが結果を変えると分かりました。',
  '左からまとめる場合は、先に4から2を引きます。',
 ],associativity),
 evaluation:step([
  '掛け算があるので、値を返す処理は3、4、2の順で呼びます。',
  'どの処理も同時に呼ぶので、途中の順序は記録できません。',
  'JavaScriptでは2、3、4の順で値を作り、3と4を掛けてから足します。',
 ],2,[
  '演算のまとまりは、値を返す関数を呼ぶ順序と区別します。',
  'この式では、値を作るそれぞれの呼出しの順番が決まっています。',
  '値を作る順と、演算を組み立てる規則を別に確認できました。',
 ],evaluation),
 cases:step([
  '規則ごとに違いが出る括弧や、値を作るときに記録する処理を使って比べます。',
  'どの規則でも1 + 2 + 3の答えだけを見れば、違いが分かります。',
  '計算の結果だけで、値を作った処理が呼ばれた順序も特定できます。',
 ],0,[
  '出力や途中の記録が変わる手本を組み合わせられました。',
  '普通の整数の加算では、括弧の向きが違っても和は同じです。',
  '同じ答えになっても、途中の順序が異なることがあります。',
 ],cases),
};
