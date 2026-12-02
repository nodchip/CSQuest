export function inspectCall(effect,useCopy=false,call=true){
 const state={value:3,other:5};
 const before=state.value;
 if(call&&effect==='write')state.value=9;
 if(call&&effect==='separate')state.other=9;
 const difference=state.value-before;
 const fromCopy=before-before;
 return {before,after:state.value,difference,fromCopy,otherChanged:state.other!==5,
  reads:useCopy?1:2,result:useCopy?fromCopy:difference,report:call};
}
function run(write){
 const {before,after,difference,fromCopy}=inspectCall(write?'write':'read');
 return [before,after,difference,fromCopy].map(String);
}
const changed={
 caption:'同じ場所を二度読み、その間の呼出しで何が変わるか',
 columns:['呼んだ処理','最初の値','再び読んだ値','実際の差','読み直さない差'],
 rows:[['読むだけ',false],['同じ場所に9を書く',true]].map(([title,write])=>[title,...run(write)]),
};
const knowledge={
 caption:'呼出しの効果について保証されることから判断する',
 columns:['分かっていること','二回目を省けるか','理由'],
 rows:[
  ['何を変更するか分からない','保留','同じ場所を書き換える可能性'],
  ['対象を読むだけと保証される','可能','この呼出しで対象の値は変わらない'],
  ['別の独立した領域だけを書く','可能','対象とは別の場所に効果を持つ'],
 ],
};
const ir={
 caption:'同じ形の処理を LLVM のパスに渡した結果',
 columns:['呼出しの宣言','変換後の読取り','変換後の呼出し','結果'],
 rows:[
  ['効果が不明','1回目と2回目を残す','残す','二つの読みの差'],
  ['memory(read)','読取りの結果を使わない','残す','0'],
 ],
};
const checks={
 caption:'解析で置換を選んだら、変えるものと保つものを見分ける',
 columns:['検査','確認する内容'],
 rows:[
  ['呼出しに書込みがないとき','読みを省いても差が0'],
  ['呼出しが同じ場所へ書くとき','再び読むと9になり、差が6'],
  ['呼出しを消せるか','この変更では呼出しの効果は別に扱う'],
 ],
};
function step(choices,answer,feedback,plot){
 return {choices,answer,reference:plot,run(selected){
  if(selected.length!==1||choices[selected[0]]===undefined)return {ok:false,lines:['一つ選んでから試しましょう。']};
  return {ok:selected[0]===answer,lines:[feedback[selected[0]]],plot};
 }};
}
export const workshopInterveningCallsTrials={
 changed:step([
  '呼出しが9を書いても、前に読んだ値との差が0でそろいます。',
  '同じ場所に9を書いた場合は差が6です。前の値だけを再利用すると誤って0になります。',
  '読み直すたびに、書込みがなくても必ず値が変わります。',
 ],1,[
  '二度目の読取りは、間に書いた値を返します。',
  '書込みの効果と、読みを省いた場合の違いを確かめました。',
  '変化がなければ同じ値を読み続けます。',
 ],changed),
 knowledge:step([
  '書込まない保証があるなら読みを省けます。何を変えるか不明なら通常この位置で読み直します。',
  '二回とも同じ変数名なので、呼んだ処理の中身が分からなくてもいつも省けます。',
  '呼出しがあれば、対象の値を変えない保証があっても絶対に省けません。',
 ],0,[
  '解析で分かった効果に応じて、置換してよい範囲を選べました。',
  '変数の名前が同じでも、途中で同じ場所に変更を行えます。',
  '例えば読み取りだけという保証があれば、その場所の値は変わりません。',
 ],knowledge),
 ir:step([
  '呼出しの効果の宣言を変えても、二つの出力は必ず一文字も変わりません。',
  '読みを省く場合、呼び出した処理も必ず削除します。',
  '効果が不明なら二回の読みを残しました。memory(read) では差を0にして、呼出しは残しました。',
 ],2,[
  '書込みを行う可能性を取り除ける条件で、生成された処理が変わりました。',
  'この例で省くのは値を読む処理です。呼出しの扱いは別です。',
  '解析結果が関係した命令と、残る命令を実際に確かめました。',
 ],ir),
 checks:step([
  '実行テストが一例通れば、呼出しの効果に関係なく置換します。',
  '値が変わる反例を試し、書込みがない条件を確かめた場合だけ置換します。残る呼出しも確認します。',
  '値が変わると分かった場合は、最初の読みを変えるだけで置換できます。',
 ],1,[
  '入力や呼出しの効果によって、値が異なる場合を比べます。',
  '解析結果を使って変換を選び、保たなければならない動作を確認できました。',
  '前の値を保持する意味と、現在の値を読み直す意味を両方扱います。',
 ],checks),
};
