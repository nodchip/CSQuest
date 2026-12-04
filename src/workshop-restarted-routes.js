export function withException(broken){
 const log=['受け取る'];
 try{
  if(broken)throw new RangeError('札が破れている');
  log.push('記録する');
 }catch(error){
  if(!(error instanceof RangeError))throw error;
  log.push('問題を知らせる');
 }finally{
  log.push('片づける');
 }
 return log.join(' → ');
}
const exception={
 caption:'途中で例外が出ても、片づけを行う',
 columns:['札の状態','実行した順番'],
 rows:[['普通の札',withException(false)],['破れた札',withException(true)]],
};
const continuation={
 caption:'同じ継続から再び進み、値を10増やして記録する',
 columns:['進み方','受け取った値','その時点の記録'],
 rows:[1,4,7].map((value,i,values)=>[
  i===0?'最初に進む':'保存した継続から進む',String(value),values.slice(0,i+1).map(n=>10+n).join('、'),
 ]),
};
function bind(value,operation){return value===null?null:operation(value);}
export function afterUse(value){
 let called=0;
 const remaining=bind(value,n=>n===0?null:n-1);
 const result=bind(remaining,n=>{called++;return n+10;});
 return [String(value),remaining===null?'値なし':String(remaining),result===null?'値なし':String(result),String(called)];
}
const option={
 caption:'物を一つ使えた場合だけ、その後の計算へ進む',
 columns:['最初の数','一つ使った結果','次の計算の値','次を呼んだ回数'],
 rows:[1,0,4].map(afterUse),
};
const comparison={
 caption:'後の処理へ何を渡すか、いつ処理するかを区別する',
 columns:['仕組み','この例で変わること'],
 rows:[
  ['例外','異常を知らせる処理へ移り、片づけを行う'],
  ['継続','同じ残りの処理へ別の値を渡して先へ進む。その間の記録は残る'],
  ['Optionの連鎖','値の有無に応じて次の処理を呼ぶかを決める'],
 ],
};
function step(choices,answer,feedback,plot){
 return {choices,answer,reference:plot,run(selected){
  if(selected.length!==1||choices[selected[0]]===undefined)return {ok:false,lines:['一つ選んでから試しましょう。']};
  return {ok:selected[0]===answer,lines:[feedback[selected[0]]],plot};
 }};
}
export const workshopRestartedRoutesTrials={
 exception:step([
  '札が破れていても記録し、片づけを省きます。',
  '札が破れていれば知らせ、記録をせず、どちらの場合も片づけます。',
  '破れた札は知らせますが、片づけるのは普通の札だけです。',
 ],1,[
  '例外が出た時点で、続きの記録処理から知らせる処理へ移ります。',
  '通常と異常の両方で、片づける処理を通ることを確認できました。',
  '例外が出た経路でも、最後の片づけが必要です。',
 ],exception),
 continuation:step([
  '受け取った値に10を足し、最初11、再開で14と17を順に記録します。',
  '一度再開すると、それ以前の書込みもすべて元に戻ります。',
  '継続は数字だけを記録しているので、再び10を足す処理には進めません。',
 ],0,[
  '同じ残りの処理を使い、渡した値ごとに記録できました。',
  '継続には残りの処理が含まれます。この例の記録を消す操作はありません。',
  '保存したのは値の続きに行う処理です。再開で新しい値を渡します。',
 ],continuation),
 option:step([
  '残りが0なら値なしとして、次の計算をしません。',
  '最初に0個なら、値なしのまま次を呼んで10を作ります。',
  '1個を使って残り0なら次を呼び、最初から0個なら値なしで次を呼びません。',
 ],2,[
  '残り0という値がある場合と、一つも使えず値がない場合を見分けます。',
  '途中で値がなければ、この連鎖は次の操作を行いません。',
  '値ありの0と値なしを区別し、どこで次の処理を呼ぶかを判断できました。',
 ],option),
 compare:step([
  'どの仕組みも、書き込んだ記録をすべて取り消します。',
  '例外は処理の行き先を変え、継続は残りの処理を再び使い、Optionは値を見て次を呼びます。',
  '次の処理を呼ぶかは、三つとも出てきた数の大小で決まります。',
 ],1,[
  '記録を保存し続ける例もあるので、操作ごとの保証を確かめます。',
  '同じ処理の流れでも、異常、保存した続き、値の有無を分けて扱えました。',
  '問題の発生、保存した続き、値の有無はそれぞれ違う条件です。',
 ],comparison),
};
