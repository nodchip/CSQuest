export function record(operation,situation,includeReading=false){
 if(operation==='読む'&&!includeReading)return ['読む本体'];
 const report=['周囲'];
 if(situation==='保留')return [...report,'実行せず保留'];
 report.push('実行前',operation+'本体');
 report.push(situation==='故障'?'例外の後':'正常に戻った後','終了後');
 return report;
}
const scope={
 caption:'書く処理に共通の記録をまとめる',
 columns:['操作','記録が適用される節目','観察'],
 rows:['書く','修理中の書込み','読む'].map((name,i)=>[
  name,i===2?'対象外':'書くメソッドの実行',
  record(i===2?'読む':'書く',i===1?'故障':'正常').join(' → '),
 ]),
};
const paths={
 caption:'正常に戻る場合と例外で抜ける場合を比べる',
 columns:['入力','実行前','本体の後','必ず行う終了の処理'],
 rows:['正常','故障'].map(kind=>{
  const log=record('書く',kind);
  return [kind,log[1],log[3],log[4]];
 }),
};
const around={
 caption:'周囲の処理で、本体へ進むかを決める',
 columns:['書く場合','周囲の判断','書く本体','記録の順'],
 rows:['正常','故障','保留'].map(kind=>{
  const log=record('書く',kind);
  return [kind,log.includes('書く本体')?'proceed する':'proceed しない',
    log.includes('書く本体')?'実行':'実行しない',log.join(' → ')];
 }),
};
function step(choices,answer,feedback,plot){
 return {choices,answer,reference:plot,run(selected){
  if(selected.length!==1||choices[selected[0]]===undefined)return {ok:false,lines:['一つ選んでから試しましょう。']};
  return {ok:selected[0]===answer,lines:[feedback[selected[0]]],plot};
 }};
}
export const workshopAdvicePathsTrials={
 scope:step([
  '通常、故障、読む処理の全てで、本体を修正して毎回同じ記録処理を複製します。',
  '複数の書込みに共通する記録をアスペクトに置き、書くメソッドの実行を適用するジョインポイントにします。',
  'アスペクトには記録を置きますが、どの操作で使うかは区別できません。',
 ],1,[
  '共通の記録を一か所の定義にまとめられます。',
  '横断する記録と、それを実行する節目を分けられました。',
  'この例では、書く処理の実行だけを節目として選べます。',
 ],scope),
 paths:step([
  '本体の前は両方で記録します。正常後と例外後で違う記録を行い、終了後はどちらでも行います。',
  '故障した場合は実行前の処理も無効になり、記録が残りません。',
  '正常に戻った後の処理を、例外の場合も同じように実行します。',
 ],0,[
  'どの結果でどのアドバイスが動くかを比較できました。',
  '本体を始める前に、実行前の処理は行われています。',
  '正常に戻るときと例外で終わるときの処理は分けて選べます。',
 ],paths),
 around:step([
  '周囲の処理が本体を保留しても、本体は必ず一度だけ実行します。',
  '周囲の処理を置くと、正常や故障の本体には一切進めません。',
  '保留の入力なら周囲だけが実行し、本体に進みません。ほかは proceed して本体や内側の記録が動きます。',
 ],2,[
  '本体に進むことを選ばなければ、この例では書く処理は行われません。',
  '通常は proceed を呼ぶことで内側の処理を実行します。',
  '周囲から内側を呼ぶ場合と、本体の代わりに値を返す場合を区別できました。',
 ],around),
};
