import {readQuantity} from './workshop-layers-of-a-tool.js';
import {layeredRead} from './read-recovery.js';

const errors={
 caption:'どの層で検出し、次の層へ何を知らせるか',
 columns:['場面','検出した場所','上へ渡す結果','係への案内'],
 rows:[
  ['台帳が見つからない','OSのファイルを開く機能','コードENOENTで失敗','置き場所を確認'],
  ['台帳を開けたが末尾が欠けた','ライブラリの書式確認',readQuantity('{"oil":'),'書式を確認'],
  ['在庫が0','ライブラリは正常に読めた',readQuantity('{"oil":0}'),'補充する'],
 ],
};
const report=layeredRead('io-error','report');
const ignore=layeredRead('io-error','ignore');
const propagation={
 caption:'同じ失敗を通知する場合と、無視する場合',
 columns:['層','失敗として通知','失敗を無視'],
 rows:[['OS',report.os,ignore.os],['ライブラリ',report.library,ignore.library],['アプリ',report.app,ignore.app]],
};
const fallback=9;
const supplied=0;
const shown=supplied||fallback;
const trace={
 caption:'正常に読めた0が、画面で9になるまで一行ずつたどる',
 columns:['止まった場所','読めた在庫','画面に渡す値'],
 rows:[
  ['ファイルを読む前','まだない','まだない'],
  ['台帳の解析が終わった直後',String(supplied),'まだない'],
  ['予備値を選んだ後',String(supplied),String(shown)],
 ],
};
const repairs={
 caption:'記録がない場合、正常な0、書式不正がどうなるか',
 columns:['入力にあったもの','以前の値の選び方','直したとき'],
 rows:[
  ['記録なし（undefined）',String(undefined||fallback),String(undefined??fallback)],
  ['在庫0',String(shown),String(supplied??fallback)],
  ['在庫4',String(4||fallback),String(4??fallback)],
  ['台帳の書式不正','数値の表示に入る前に、書式エラーを知らせる','書式エラーの案内を保つ'],
 ],
};
function step(choices,answer,feedback,plot){
 return {choices,answer,reference:plot,run(selected){
  if(selected.length!==1||choices[selected[0]]===undefined)return {ok:false,lines:['一つ選んでから試しましょう。']};
  return {ok:selected[0]===answer,lines:[feedback[selected[0]]],plot};
 }};
}
export const workshopTraceTheLedgerFailureTrials={
 errors:step([
  '台帳がなければOS、書式が壊れていればライブラリで気づき、在庫0なら正常な値を表示します。',
  '台帳がないときも在庫0のときも、毎回OSが同じエラーを返します。',
  '読取りに成功した場合は、その後どんな書式でも有効です。',
 ],0,[
  'ファイルを開く問題、書式の問題、正常な値を分けられました。',
  '在庫0は読取りに成功した値です。ファイルがないときとは異なります。',
  'ファイルのデータを受け取った後で、その意味が合うか確認します。',
 ],errors),
 propagation:step([
  'エラーを隠し、読めなかった値は数値として表示します。',
  '下の層が失敗を知らせ、上の層は意味を確かめて係に次の行動を伝えます。',
  'どの層でも同じエラーの文を、そのまま係の画面に並べます。',
 ],1,[
  '読んだことにすると、上の層は回復が必要だと判断できません。',
  '異常を検出した層から、案内を出す層まで失敗が伝わりました。',
  '内部のエラーの意味を保ち、使う係には次の行動を簡潔に案内します。',
 ],propagation),
 trace:step([
  'ファイルの読取り前に、OSが9を返したと分かります。',
  '台帳を解析して0を得た時点で、0を破損データとして知らせます。',
  '解析直後は0で、予備値を選んだ直後に9です。画面向けの値を決めた箇所に原因があります。',
 ],2,[
  'OSの処理より後で、解析器が正常な値0を返しています。',
  'この台帳の0は正しい数です。後で値が変わった箇所を見ます。',
  '初めて値が変わった行を見つけ、修正する層を絞れました。',
 ],trace),
 repairs:step([
  '値が欠けたときだけ予備値にし、在庫0を表示できることと書式エラーを試します。',
  '在庫0を含むすべての入力を9へ変え、既存の表示に合わせます。',
  '予備値を0に替え、値が欠けている場合も一律に在庫0と表示します。',
 ],0,[
  '直した箇所と、修正後も保つ失敗の案内を確かめられました。',
  '正常に読んだ値まで変えると、原因を直したことになりません。',
  '欠落と在庫0が同じ表示になり、係は在庫の実態を判断できません。',
 ],repairs),
};
