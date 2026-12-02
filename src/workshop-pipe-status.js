export function copies({fail,merge,pipefail}){
 const read=['red','blue'];
 const diagnostic='warning';
 const sorted=(merge?[...read,diagnostic]:read).sort();
 const codes=[fail?7:0,0,0];
 return {sorted,count:sorted.length,codes,warning:merge?'集計へ':diagnostic,
  status:pipefail?codes.findLast(code=>code!==0)??0:codes.at(-1)};
}
const streams={
 caption:'パイプへ流す出力を変えて件数を比べる',
 columns:['接続','並べ替えへ届いた行','数えた行','診断の行'],
 rows:[['|：標準出力だけ',false],['|&：二つの出力',true]].map(([mode,merge])=>{
  const {sorted,count,warning}=copies({merge});
  return [mode,sorted.join('、'),String(count),warning];
 }),
};
const statuses={
 caption:'読み込みが二行を出した後に 7 で終わる場合',
 columns:['終了状態の規則','数えた行','各段階の終了状態','パイプ全体'],
 rows:[['通常',false],['pipefail 有効',true]].map(([mode,pipefail])=>{
  const {codes,status,count}=copies({fail:true,pipefail});
  return [mode,String(count),codes.join('、'),String(status)];
 }),
};
const stages={
 caption:'シェルが外部の道具とデータの通り道を整える',
 columns:['段階','入力','出力と記録'],
 rows:[
  ['読み込み','巻物の二行','データを標準出力、診断を標準エラーへ'],
  ['sort','パイプから読む','並べ替えた行を次のパイプへ'],
  ['wc -l','並べ替えた行を読む','行数を標準出力に返す'],
 ],
};
const processes={
 caption:'同じ道具を二度動かした結果',
 columns:['起動','仕事場の管理役がそれぞれを見分ける印','終了時に返すもの'],
 rows:[
  ['bash -c を一度目に起動','一度目のプロセスの ID','その実行で決まった終了状態'],
  ['同じ bash -c を二度目に起動','二度目のプロセスの ID','その実行で決まった終了状態'],
 ],
};
function step(choices,answer,feedback,plot){
 return {choices,answer,reference:plot,run(selected){
  if(selected.length!==1||choices[selected[0]]===undefined)return {ok:false,lines:['一つ選んでから試しましょう。']};
  return {ok:selected[0]===answer,lines:[feedback[selected[0]]],plot};
 }};
}
export const workshopPipeStatusTrials={
 pipeline:step([
  '最初に wc -l を動かし、数を sort し、最後に巻物を読みます。',
  '巻物の標準出力を sort の入力へ、sort の標準出力を wc -l の入力へつなぎます。',
  '三つを起動すれば、出力をどこにも接続せずに前の結果を読めます。',
 ],1,[
  '行を読む前に行数は決まりません。巻物から行数までの流れを考えます。',
  'シェルのパイプで各段階の標準入出力をつなげました。',
  '次の作業へデータを渡すには、入力と出力の接続を指定します。',
 ],stages),
 streams:step([
  '標準出力だけをつなぐと二行を数えます。診断までつなぐと三行になります。',
  '診断が標準エラーへ行く場合も、標準出力だけのパイプで三行を数えます。',
  '診断を出す処理があると、どちらのつなぎ方でも数える行は0です。',
 ],0,[
  'データだけを数える場合と、診断も数える場合の差を確かめました。',
  '通常のパイプは標準エラーを次の入力に渡しません。',
  '診断の出力先と、データが続く先は別です。',
 ],streams),
 statuses:step([
  '末尾の処理が成功して二行を数えたので、読み込みは0で終わったと分かります。',
  '前の処理が7で終わると、後の処理も自動で7になります。',
  '各段階は 7、0、0 です。通常のパイプ全体は0、pipefail を有効にすると7です。',
 ],2,[
  '行を受け取って数えられたことと、読み込みが最後まで成功したことを区別します。',
  '後の処理は受け取った行で動き、それぞれの終了状態を返します。',
  '途中の失敗を、末尾の成功と分けて確認できました。',
 ],statuses),
 processes:step([
  '同じ bash プログラムなら、二回起動しても同じプロセスが恒久的に使われます。',
  '同じプログラムを起動しても、実行のたびに別のプロセスとして識別でき、それぞれが終了状態を返せます。',
  'コマンドが終了すると、必ずプログラムのファイルも削除されます。',
 ],1,[
  '別の起動として、それぞれに OS の識別が与えられます。',
  '実行するプログラムと、ある時点で実行中のプロセスを分けて考えられました。',
  '終了するのはプロセスで、実行ファイルは残ります。',
 ],processes),
};
