export const normal=['bridge,2','forest,1','bridge,4'];
export const invalid=['bridge,2','forest,oops'];
export const prior='以前の確定結果';
const missing=2,invalidRow=3;
export function task(kind,rows){
 try{
  if(rows===null)throw new Error('ファイルが見つからない',{cause:missing});
  const counts=new Map();
  for(const line of rows){
   const [place,text,...rest]=line.split(',');
   if(!place||!/^\d+$/u.test(text??'')||rest.length)throw new Error('数字の形が不正',{cause:invalidRow});
   counts.set(place,(counts.get(place)??0)+Number(text));
  }
  const keys=[...counts.keys()].sort();
  const output=kind==='counts'?keys.map(place=>place+' '+counts.get(place)):keys;
  return {status:0,message:'処理完了',current:output.join('、')||'空の集計'};
 }catch(error){
  if(error.cause!==missing&&error.cause!==invalidRow)throw error;
  return {status:error.cause,message:error.message,current:prior};
 }
}
const modes={
 caption:'同じ読み取りと検査から、二つの仕事を自動にする',
 columns:['仕事','入力','作る出力'],
 rows:[['場所別の合計','counts'],['場所を重複なしの順に並べる','roster']].map(([label,kind])=>[
  label,normal.join(' ／ '),task(kind,normal).current,
 ]),
};
const failures={
 caption:'失敗の種類と、確定した出力がどうなるか',
 columns:['入力','終了状態','表示する理由','現在の確定出力'],
 rows:[['存在しない',null],['不正な行がある',invalid],['空の記録',[]],['正しい記録',normal]].map(([label,input])=>{
  const {status,message,current}=task('counts',input);
  return [label,String(status),message,current];
 }),
};
const stages={
 caption:'新しい出力へ切り替える順序',
 columns:['手順','失敗した場合にすること'],
 rows:[
  ['入力を開く','見つからないことを知らせる'],
  ['最後の行まで調べる','不正な行の種類を知らせる'],
  ['選んだ処理の一時結果を作る','失敗時は確定結果を切り替えない'],
  ['成功した結果へ切り替える','読み直して内容を確認する'],
 ],
};
function step(choices,answer,feedback,plot){
 return {choices,answer,reference:plot,run(selected){
  if(selected.length!==1||choices[selected[0]]===undefined)return {ok:false,lines:['一つ選んでから試しましょう。']};
  return {ok:selected[0]===answer,lines:[feedback[selected[0]]],plot};
 }};
}
export const workshopCheckedScriptsTrials={
 modes:step([
  '二つの仕事を区別せず、場所ごとの件数をそのまま場所の一覧として渡します。',
  '読み込んで検査する部分を使い回し、合計を出すか、場所だけ重複なしで並べるかを選びます。',
  '同じ場所が二度あれば、合計する仕事でも後の行だけを残します。',
 ],1,[
  '合計には数、一覧には場所が必要です。',
  '共通の検査から、二つの別の出力を作る手順を組めました。',
  '橋の2と4は、両方を加えて6にします。',
 ],modes),
 failures:step([
  'ファイルがないときは2、行の形式が違えば3で終了します。空のファイルは空の結果を作って0で終わります。',
  '入力が欠ける場合も、空の場合も、常に同じ終了状態と同じ理由です。',
  '途中の行を一つ読めたら、後に不正な行があってもその場で正常終了します。',
 ],0,[
  '開けない場合と形式が壊れた場合を識別し、空で正常な場合も区別できました。',
  '空のファイルが存在して開けた場合は、今回の処理では成功します。',
  '最後の行まで検査してから成功を返します。',
 ],failures),
 publish:step([
  '結果を最初に上書きしてから、元の記録が正しいかを確かめます。',
  '失敗の種類によらず前の結果を消し、途中まで求めた結果で確定します。',
  '入力を開いて最後まで検査し、一時の結果を作ります。成功したら切り替え、検査に失敗したら前の結果を保ちます。',
 ],2,[
  '前の結果を保つため、確認がすむまでは切り替えません。',
  '途中で失敗するときは新しい結果が確定できません。',
  '成功時だけ新しい結果を採用し、失敗時は前回分が残りました。',
 ],stages),
};
