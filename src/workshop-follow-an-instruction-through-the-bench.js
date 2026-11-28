import { createMachine, machineStep } from './machine.js';

function traceRow(label, input, actions) {
  const result = actions.reduce(machineStep, createMachine(input));
  const positions = result.history.filter(action => action.startsWith('fetch:'));
  return [label, positions.map(action => action.slice(6)).join(' → '), String(result.cells[6])];
}
const start = ['fetch:0', 'decode:LOAD'];
const branch = ['fetch:1', 'decode:JZ'];
const finish = ['fetch:4', 'decode:HALT', 'exec:stop'];
function step(choices,answer,feedback,plot){
 return {choices,answer,reference:plot,run(selected){
  if(selected.length!==1||choices[selected[0]]===undefined)return {ok:false,lines:['一つ選んでから試しましょう。']};
  return {ok:selected[0]===answer,lines:[feedback[selected[0]]],plot};
 }};
}

export const instructionThroughTheBench={
 fetch:step([
  "番地6の値は、命令を取り出した時点でレジスタに入る",
  "最初に0番地の命令を取り出し、読込みと分かってから番地6の値をレジスタに入れる",
  "LOAD 6の数字6を、いつもそのままレジスタに入れる",
 ],1,[
  "取り出したのは命令です。値3は実行時に読みます。",
  "命令の取得、解読、実行で変わる場所を追えました。",
  "このLOADの6は、値そのものではなく値を置く番地です。",
 ],{
  caption:"取り出した命令を入れる欄",
  columns:["段階","計算台がすること","命令の欄","レジスタの値"],
  rows:[
   ["取り出す","PC=0の番地を読み、次の位置を1にする","LOAD 6","0"],
   ["解読する","LOADは番地6から値を読む指示と判断","LOAD 6","0"],
   ["実行する","番地6の値3をレジスタに置く","LOAD 6","3"],
  ],
 }),
 branch:step([
  "JZ 4は、レジスタが0なら順に並ぶ位置2の代わりに位置4を選ぶ",
  "JZの後は、レジスタの値に関係なく毎回PCが4になる",
  "JZは番地4の内容を常にレジスタへ読み込む",
 ],0,[
  "条件によって、次にどこから命令を読むかを決めました。",
  "入力3では条件が成り立たず、位置2を使います。",
  "この命令で変更し得るのは次の命令の位置です。",
 ],{
  caption:"ゼロのときだけ別の命令へ進む",
  columns:["入力","LOAD後","JZ 4の実行後のPC","次に何をするか"],
  rows:[
   ["0","レジスタ0","4","停止命令へ進む"],
   ["3","レジスタ3","2","番地7の値2を足す"],
  ],
 }),
 trace:step([
  "入力3でも、最初から停止命令だけを実行する",
  "入力0では、足し算と保存を通った結果2になる",
  "入力3では2を足したあと書き戻し、入力0では足し算と書き戻しを飛ばす",
 ],2,[
  "入力3では条件分岐のあとに足し算と保存が実行されます。",
  "入力0では位置4へ進むので、足し算と書き戻しは実行しません。",
  "両方の入力を試し、どの命令が値を変えるか確かめました。",
 ],{
  caption:"入力から停止まで追う",
  columns:["番地6の入力","命令を読んだ番地の順","停止時の番地6の値"],
  rows:[
   traceRow('0', 'zero', [...start, 'exec:0', ...branch, 'exec:4', ...finish]),
   traceRow('3', 'three', [...start, 'exec:3', ...branch, 'exec:2', 'fetch:2', 'decode:ADD', 'exec:5', 'fetch:3', 'decode:STORE', 'exec:5', ...finish]),
  ],
 }),
 compare:step([
  "一つの命令は実機のどの設計でも、必ず取り出し・解読・実行の3クロックで終わる",
  "命令の役割と結果を追い、実装によって一刻の長さや段の重なりは変わると考える",
  "命令を解読しただけで、実行する前に記憶へ書き込まれると判断する",
 ],1,[
  "命令の働きを説明する段階と、実際にかかるクロック数は同じとは限りません。",
  "計算台の各段で確かめた値を、別の装置を読む手がかりにできました。",
  "どの段で何を更新する設計なのかを確認します。",
 ],{
  caption:"どこで命令を進めるか",
  columns:["操作","命令ごとに確認するもの","装置によって異なるところ"],
  rows:[
   ["取り出し","命令の位置と長さ","PCを進める幅、取得する経路"],
   ["解読","操作の種類、対象の場所","命令セットと命令形式"],
   ["実行と更新","演算、次のPC、レジスタ・記憶への書込み","複数の命令をどう重ねるか"],
  ],
 }),
};
