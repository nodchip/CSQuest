import {documentCards} from './document-finder.js';
import {manualRun,manualVersions} from './lantern-manual.js';

const table=(caption,columns,rows)=>({caption,columns,rows});
const commands=table('版ごとの灯具の操作',['版','起動','値を選ぶ操作','使える値'],
 Object.values(manualVersions).map(({name,on,adjust,max})=>[name,on,adjust,'1〜'+max]));
const baseline=['v2-on','v2-set-3'];
export function guideManualExamples(){
 return [
  ['5 を設定',manualRun('d',[...baseline,'v2-set-5'])],
  ['6 を設定',manualRun('d',[...baseline,'v2-set-6'])],
  ['起動前に 3 を設定',manualRun('d',['v2-set-3'])],
 ];
}
const examples=table('版 2 の動作を巻物と照合',['操作','明るさ','実際の表示'],guideManualExamples().map(([name,state])=>[name,state.brightness,state.last]));
const choicesForReaders=['source','reference2','explanation','tutorial','reference1','howto'].map(id=>documentCards[id].name);

function trial(choices,answer,hints,plot){
 return {choices,answer,run(selected){
  if(selected.length!==1||choices[selected[0]]===undefined)return {ok:false,lines:['確かめる札を一つ選びましょう。']};
  return {ok:selected[0]===answer,lines:[hints[selected[0]]],plot};
 }};
}

function order(choices,answer,review,plot){
 return {choices,answer,run(selected){
  const ok=selected.length===answer.length&&answer.every((card,index)=>selected[index]===card);
  return {ok,lines:[ok?review:'誰が何を調べるかと、どんな順に読むかを考えましょう。'],plot};
 }};
}

export const guideManualTrials={
 readers:order(choicesForReaders,[3,5,1,2,0],
 '初めて手を動かす人にはチュートリアル、今の仕事には手順、操作の仕様には同じ版の参照、設計意図には解説を使います。実装や変更を調査する係にはソースと変更履歴も必要です。'),
 sections:order([
  '見出しと対応する版を記す。対象は「灯具・版 2 の明るさを設定する」',
  '確かめた資料の版と記録番号を末尾に置く',
  'その下に短い使用例と、条件を満たさないときに起きることを置く',
  '起動の前提と、操作名・渡す値・許される値を表でそろえる',
  '別の型も使えるとだけ記して、版や操作名は本文から外す',
 ],[0,3,2,1],
 '読む人がまず対象の版と目的を見つけ、同じ形の表で条件を比べ、必要なら例を試せる順です。対応版と出典があれば後で確かめ直せます。',commands),
 compare:trial([
  '版に関係なく、いつでも光量を 1〜5 にできる',
  '版 2 で「灯を起こす」を使った後、明るさを設定する値は 1〜5。版 1 は操作名と上限が違う',
  '版 2 の上限も 3 にし、操作名だけ変えれば資料と一致する',
 ],1,[
  '版 1 は上限 3 で、起動や設定の呼び方も違います。使う版の条件を書きます。',
  '参照は、操作名、受け付ける値、起動の前提を短く探せるよう記します。使っている機種の版もタイトルに示します。',
  '上限と操作名はどちらも変わっています。使っている版の記録を読み、両方を更新します。',
 ],commands),
 invalid:trial([
  '起動済みで明るさ 3 の灯具に 6 を設定する。上限を知らせる表示が出て、明るさは 3 のまま',
  '起動済みで明るさ 3 の灯具に 6 を設定する。受け付ける最大の 5 に丸めて点灯する',
  '起動していない灯具に 3 を設定する。自動的に起動して点灯する',
 ],0,[
  '版 2 の試行では、5 は受け付け、6 は拒否して直前の 3 を保ちました。起動前の設定は受け付けません。参照には成功例だけでなく、失敗時の状態も記します。',
  '6 は 5 に丸められません。設定値を変えず、上限を示します。',
  '先に起動する順が必要です。起動前の操作では、表示と明るさはどうなるかを確かめます。',
 ],examples),
 visuals:trial([
  '操作名と上限、起動の順を飾り絵の色だけで伝える',
  '入力値は版ごとの表にし、図には「起動前 → 起動 → 範囲内の値を設定」と書き添える',
  '分かりやすさのために操作名や値を書かず、完成した灯具の大きな絵だけ置く',
 ],1,[
  '表の見出しで版と入力を結びつけ、順序は絵の色以外でも読む方法を示します。',
  '表は同じ項目を比べるのに向き、図と短い言葉は順序を追うのに向きます。図を見られなくても、必要な順序を読めます。',
  '雰囲気を示す絵も置けますが、操作を調べる人には名前と使える範囲が必要です。',
 ],commands),
 trace:trial([
  '旧版と同じらしいので、未確認の値も受け付けると公開してよい',
  '版 2 の巻物と試験した機器の版を記録し、上限と失敗時を照合する。変更のときは参照と例をまとめて更新する',
  '名前が短い別の設定を参照に書き、なぜ動かないかは問い合わせて聞いてもらう',
 ],1,[
  '旧版からの推測は、実際の装置や仕様を照合してから記します。未確認の範囲は区別します。',
  '出典には対象の版、参照した記録、確かめた操作が分かる情報を残します。試験が通った範囲と、仕様が保証する範囲も確認しましょう。',
  '参照は実際に使える操作に合わせます。問い合わせを待つより、使う版と誤りの扱いを直して伝えます。',
 ]),
};
