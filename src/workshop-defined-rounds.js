export function prior(limit){
 let count=0;
 while(count<limit)count++;
 return count;
}
export function afterwards(limit){
 let count=0;
 do{
  count++;
 }while(count<limit);
 return count;
}
const checking={
 caption:'見回る条件を、作業の前と後のどちらで確かめるか',
 columns:['必要な回数','先に条件を確認する','作業後に条件を確認する'],
 rows:[0,1,3].map(limit=>[String(limit),String(prior(limit)),String(afterwards(limit))]),
};
export const pieces=['通常','読めない','通常','破損','通常'];
function review(){
 const trace=[];
 for(const [i,tag] of pieces.entries()){
  if(tag==='破損'){trace.push([String(i+1),tag,'ここで終了']);break;}
  if(tag==='読めない'){trace.push([String(i+1),tag,'今回だけ飛ばす']);continue;}
  trace.push([String(i+1),tag,'記録']);
 }
 return trace;
}
const control={
 caption:'読めない札を飛ばし、破損した札で終える見回り',
 columns:['何枚目','札の状態','行うこと'],
 rows:[...review(),['5','通常','ここには進まない']],
};
const definitions={
 caption:'繰り返しの短い書き方が行う処理',
 columns:['構成','実行を始めるとき','残りの手順'],
 rows:[
  ['条件を先に調べる繰り返し','条件が真なら進む','処理の後でもう一度条件へ戻る'],
  ['条件を後で調べる繰り返し','まず処理を一度行う','条件が真のときだけ処理へ戻る'],
  ['回数を決める繰り返し','回数の初期値を設定し、条件を確かめる','処理の後に回数を更新し、条件へ戻る'],
 ],
};
function step(choices,answer,feedback,plot){
 return {choices,answer,reference:plot,run(selected){
  if(selected.length!==1||choices[selected[0]]===undefined)return {ok:false,lines:['一つ選んでから試しましょう。']};
  return {ok:selected[0]===answer,lines:[feedback[selected[0]]],plot};
 }};
}
export const workshopDefinedRoundsTrials={
 checking:step([
  '必要な回数が0なら、どちらも一度も見回りません。',
  '必要な回数が0なら、条件を先に確かめると0回で、作業後に確かめると1回です。',
  '必要な回数が0でも、どちらも一度は見回ります。',
 ],1,[
  '最初の条件を調べる時点が異なります。作業が先なら一度行います。',
  '同じ条件でも、初めに調べるか後で調べるかで結果が変わりました。',
  '初めに条件が偽なら、作業を始めない形があります。',
 ],checking),
 control:step([
  '2枚目を飛ばし、1・3枚目を記録し、4枚目で終えます。',
  '2枚目で終えるので、3枚目も4枚目も調べません。',
  '4枚目は飛ばして、5枚目も記録します。',
 ],0,[
  '今回だけ飛ばす場合と、その後も実行しない場合を使い分けられました。',
  '読めない札は今回だけ飛ばします。残りの札は調べます。',
  '破損した札では、その時点で見回り全体を終えます。',
 ],control),
 definitions:step([
  '決めた回数を使うには、結果を書いてから回数を初期化します。',
  'はじめに一度動き、数は進めず毎回同じ条件だけ調べます。',
  '回数を初期化し、条件が合う間は処理して回数を更新し、次の条件へ戻ります。',
 ],2,[
  '何回目かを使う前に、初めの値を決めます。',
  '回数を更新しなければ、条件が変わらず続く場合があります。',
  '短い繰り返しの構成を、初期化、条件、処理、更新に分けられました。',
 ],definitions),
};
