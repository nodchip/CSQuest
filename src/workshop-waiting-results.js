const timings={
 caption:'二つの仕事を、結果が届くまでどう進めるか',
 columns:['待ち方','先に起こること','結果が届くまで','届いた後'],
 rows:[
  ['同期の呼出し','結果を作る仕事を呼ぶ','その手順で別の仕事を進めず待つ','結果を受け取って次の仕事'],
  ['非同期の呼出し','まだ結果のない Promise を受け取る','独立した別の仕事を進められる','結果に依存する仕事を続ける'],
 ],
};
const continuation={
 caption:'JavaScript の見本で Promise の答えを await で待つ',
 columns:['順','観察した処理','続きの処理は実行済みか'],
 rows:[
  ['1','await に到着して停止','いいえ'],
  ['2','呼んだ側が独立した仕事を行う','いいえ'],
  ['3','resolve(3) を呼び、今の処理を続ける','いいえ'],
  ['4','await の続きで3を読む','はい'],
 ],
};
const states={
 caption:'JavaScript の Promise の見本から、答えか失敗の理由を受け取る',
 columns:['観察','状態','await した側で起こること'],
 rows:[
  ['まだ結果を設定していない','保留中','続きが待つ'],
  ['3で正常に確定','履行','値3で続く'],
  ['missing のエラーで確定','拒否','例外として処理へ渡る'],
 ],
};
const futures={
 caption:'Python の Future の見本で、別に進めた仕事の答えを受け取る',
 columns:['時点','Future の状態','読む場合'],
 rows:[
  ['仕事を渡して、作業の完了前','保留中または実行中','result() は呼んだスレッドで待つ'],
  ['仕事が3を返した後','完了','result() は3を返す'],
  ['仕事で ValueError が起きた後','完了','result() は ValueError を送る'],
 ],
};
function step(choices,answer,feedback,plot){
 return {choices,answer,reference:plot,run(selected){
  if(selected.length!==1||choices[selected[0]]===undefined)return {ok:false,lines:['一つ選んでから試しましょう。']};
  return {ok:selected[0]===answer,lines:[feedback[selected[0]]],plot};
 }};
}
export const workshopWaitingResultsTrials={
 timing:step([
  '同期の呼出しはまだ結果がない物を返し、非同期は必ず作業全部を終えてから返します。',
  '同期では値を返すまでその呼出しが続きます。非同期では呼んだ側がほかの仕事を行い、結果を使う部分は後で続けられます。',
  '同期でも非同期でも、すべての続きは同じ順で直ちに実行されます。',
 ],1,[
  '未確定の結果を表すものを受け取る場合が非同期の例です。',
  '結果を使う作業と、それより前にできる作業を分けました。',
  '待つ必要のない仕事と、結果を待つ仕事を見分けます。',
 ],timings),
 await:step([
  'await で関数の続きが保留になり、呼んだ側は別の作業をします。resolve を呼んだ直後の処理が終わってから、続きで値を使います。',
  'await が来たら、同じ処理環境で動く全ての仕事を止めます。',
  'resolve を呼ぶと、その場で await の続きに飛び、呼んだ側はその後に戻ります。',
 ],0,[
  '非同期関数の続きが、現在の処理が終わった後で実行されました。',
  '待つのは、この Promise を待つ非同期関数の続きです。',
  'resolve を呼んだ側が続き、await の再開は後の処理になります。',
 ],continuation),
 states:step([
  '未確定でも、確定した値はいつも0です。',
  '失敗で確定した値は、いつも成功時と同じ数として返ります。',
  '未確定なら待ち、成功なら値を使い、拒否なら例外を受け取ります。',
 ],2,[
  '保留状態ではまだ成功の値もエラーも確定していません。',
  '失敗の理由は正常な値として扱いません。',
  'Promise の保留、履行、拒否を区別できました。',
 ],states),
 futures:step([
  'Python の Future が作られた時点で、result() は必ずすぐ0を返します。',
  'Python の Future は作業結果を表します。完了前に result() を呼ぶと待ち、完了すると値か例外を受け取ります。',
  'JavaScript の Promise と同じように、Python の result() でも必ず同じスレッドの他の処理が継続します。',
 ],1,[
  'Future を受け取る時点で、内部の作業が終わっているとは限りません。',
  '作業を任せる時点と、値やエラーを取り出す時点を分けられました。',
  'Python の concurrent.futures.Future.result() は呼んだスレッドを待たせる場合があります。',
 ],futures),
};
