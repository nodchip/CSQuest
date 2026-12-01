function ordinary(n,depth=1){
 if(n===0)return {result:0,peak:depth};
 const next=ordinary(n-1,depth+1);
 return {result:n+next.result,peak:next.peak};
}
function loop(n){
 let total=0;
 for(;n>0;n--)total+=n;
 return total;
}
function tail(n,total){
 return n===0?total:tail(n-1,total+n);
}
const strategies={
 caption:'同じ合計を、繰り返す、戻って足す、次の仕事に任せる方法で出す',
 columns:['入力','反復の結果','戻って足す方法の答え','戻って足す方法で同時に使った枠の最大数','末尾呼出しの結果'],
 rows:[0,1,4].map(n=>{
  const result=ordinary(n);
  return [n,loop(n),result.result,result.peak,tail(n,0)].map(String);
 }),
};
const code={
 caption:'Windows x86-64 向けに二つの関数を翻訳した例',
 columns:['関数の形','本体の次の処理','同じ仕事に頼む指図','同時に必要な枠'],
 rows:[
  ['戻ってから足す','返った値を受け取り、今の n を足す','callq normal','戻るまで今の枠を保つ'],
  ['次へ合計を渡す末尾呼出し','返った値をそのまま最終結果にする','jmp tail','今の枠を戻してから次へ渡す'],
 ],
};
function byValue(n){return n+2;}
function throughReference(cell){cell.value+=2;return cell.value;}
const caller={value:5};
const resultByValue=byValue(caller.value);
const unchanged=caller.value;
const resultByReference=throughReference(caller);
const argumentsTable={
 caption:'渡し方を変え、頼んだ側の値まで変わるかを比べる',
 columns:['関数へ渡すもの','最初の値','返った値','呼んだ側に残る値'],
 rows:[
  ['整数値の写し','5',String(resultByValue),String(unchanged)],
  ['同じ位置を指す参照','5',String(resultByReference),String(caller.value)],
 ],
};
const call={
 caption:'抽象機械での通常の呼出しと復帰',
 columns:['段階','使う情報','行うこと'],
 rows:[
  ['呼ぶ','引数、戻り先','必要な引数を渡し、続きの位置を保存'],
  ['中で実行','引数の値または参照','局所の値を使うか、参照先へ書く'],
  ['復帰','返す値、戻り先','結果を渡し、呼出し元の続きへ戻る'],
 ],
};
function step(choices,answer,feedback,plot){
 return {choices,answer,reference:plot,run(selected){
  if(selected.length!==1||choices[selected[0]]===undefined)return {ok:false,lines:['一つ選んでから試しましょう。']};
  return {ok:selected[0]===answer,lines:[feedback[selected[0]]],plot};
 }};
}
export const workshopReusedCallFramesTrials={
 compare:step([
  '反復と再帰では、同じ数の和でも必ず違う結果になります。',
  '三方式は同じ和になります。通常の再帰では戻って足すため、前の枠を残します。',
  '通常の再帰でも、呼出すたびに足し算を全部終えるので、前の枠は必要ありません。',
 ],1,[
  '何を足すかは同じで、作業の順や状態を持つ場所が違います。',
  '反復と再帰が同じ値を作り、枠の扱いが違うことを確かめました。',
  '通常の再帰では、次の結果が返ってから今の n を加えます。',
 ],strategies),
 tail:step([
  '合計を次の引数へ渡し、その呼出しの値をそのまま返します。Clang のこの例では今の枠を戻してジャンプします。',
  '普通の再帰と末尾呼出しは、実行時に必ず同じ機械命令になります。',
  '末尾呼出しでも、次から返ったあとに別の足し算を行います。',
 ],0,[
  '今の呼出しに戻って別の処理をする必要がない場合を選べました。',
  'この例では通常の call と末尾の jump を区別できます。',
  '後の足し算がある場合は、次の結果だけを返す末尾の形ではありません。',
 ],code),
 arguments:step([
  '数を値として渡して変更すると、常に呼んだ側の変数も変更されます。',
  '参照先を変更する場合も、呼んだ側で使う値はいつも5のままです。',
  '両方で返る値は7です。整数を値で渡すと呼んだ側は5のままで、同じ位置を指す参照へ書くと7になります。',
 ],2,[
  '値のコピーに書いても、呼んだ側の元の変数とは別です。',
  '同じ位置を渡す例では、そこへの書込みを呼んだ側でも読めます。',
  '返した値と、呼んだ側が持つ記録に反映される変更を分けました。',
 ],argumentsTable),
 call:step([
  '普通の呼出しでは戻る位置を用意せず、最後に一番初めの命令へ戻ります。',
  '引数を渡して戻り先を保ち、終わると結果をその先で受け取ります。参照を渡す場合は呼出し元と同じ場所も変更できます。',
  '参照先へ書く処理では、関数は呼出し元に戻れません。',
 ],1,[
  '呼んだすぐ後の処理を続けるために、戻り先を保持します。',
  '何を渡し、何を使い、何を返すかを順に確認できました。',
  '参照を扱う場合も、いつもの呼出しと復帰を行えます。',
 ],call),
};
