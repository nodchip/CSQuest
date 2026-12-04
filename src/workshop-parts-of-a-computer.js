import {instructionCards,instructionExecute,instructionFullRun} from './instruction-cards.js';
const order=['load','jump','add','store','halt'];
const labels={読む:'読む',足す:'足す','0なら分岐':'分岐',書戻し:'書き戻す',停止:'止まる'};
const operationLabels=new Map(Object.values(instructionCards).map(card=>[card.code,labels[card.op]]));
const ending=instructionFullRun(order,3);
const components={
 caption:'命令を実行する各部品と、その間を通るもの',
 columns:['部品','役割','この処理で使うもの'],
 rows:[
  ['ゲート・組合せ回路','入力のビットから出力のビットを求める','加算や、値が0かを調べる部分'],
  ['フリップフロップ・レジスター','合図に合わせてビットを取り込み、値を保つ','今の番地や計算途中の数を保つ'],
  ['記憶','命令と扱うデータを保つ','命令の並びと、12番の黒板の数'],
  ['接続とデータ経路','番地と値を必要な場所へ運ぶ','記憶から読んで計算し、書き戻す'],
  ['制御','命令を読み、どの部品をいつ動かすか選ぶ','加算、書込み、次の番地、停止を指示'],
 ],
};
const trace={
 caption:'組み合わせた部品で、12番の黒板の値に2を足して書き戻す',
 columns:['命令','次に読む番地','途中の数','12番の黒板の値'],
 rows:Array.from({length:ending.steps+1},(_,step)=>{
  const state=instructionExecute(order,3,step);
  const action=state.last?operationLabels.get(state.last.opcode):'始め';
  return [action,String(state.pc),String(state.acc),String(state.value)];
 }),
};
export function register(oldValue,input,clock,load){
 return clock&&load?input:oldValue;
}
let held=0;
const storage={
 caption:'今の入力を使う組合せ回路と、値が残る回路',
 columns:['入力','取り込む合図と許可','ゲートを通った値','記憶する値'],
 rows:[[1,false,true],[1,true,true],[0,true,false]].map(([input,clock,load])=>{
  held=register(held,input,clock,load);
  return [String(input),clock?(load?'合図あり・許可':'合図あり・許可なし'):'合図なし',String(input),String(held)];
 }),
};
const history={
 caption:'計算機を作る部品と、命令を扱う方法の例',
 columns:['年代と例','用いたもの・特徴','何ができるか'],
 rows:[
  ['1941年 Z3','電磁リレー','接点を切り替え、二進数の演算を行う'],
  ['1946年 ENIACの公開','真空管を使った電子回路','多数の部品で電子的に数を処理する'],
  ['1948年 Manchester Baby','電子的な記憶にプログラムを置く','読み出した命令で処理を進める'],
  ['1971年 Intel 4004','集積回路の一枚にCPUを置く','演算や制御を小さな部品にまとめる'],
 ],
};
function step(choices,answer,feedback,plot){
 return {choices,answer,reference:plot,run(selected){
  if(selected.length!==1||choices[selected[0]]===undefined)return {ok:false,lines:['一つ選んでから試しましょう。']};
  return {ok:selected[0]===answer,lines:[feedback[selected[0]]],plot};
 }};
}
export const workshopPartsOfAComputerTrials={
 components:step([
  '記憶が命令を選び、計算した結果をすべての部品に毎回書きます。',
  '制御が命令を読み、接続から必要な値を運び、演算や記憶の更新を選びます。',
  'ゲートだけで記録と命令を保ち、値を運ぶ仕組みは使いません。',
 ],1,[
  '命令を保つ場所と、命令から部品の動きを決める部分を分けます。',
  '部品ごとの役割と、命令を実行するときのつながりを確かめられました。',
  '計算する回路と、値を保つ回路、その間の接続を使います。',
 ],components),
 trace:step([
  '12番の黒板から3を読み、数を2増やして5にし、後の書き戻す指示で12番の黒板を更新します。',
  '足し算の指示を読んだだけで、12番の黒板が5へ変わります。',
  '12番の黒板にある数を命令として読み、計算には黒板に書いてある数でなく、黒板の番号を使います。',
 ],0,[
  '命令の順、計算途中の値、記憶へ書く時点を別々に追えました。',
  '数を計算する命令と、その値を記憶へ書く命令を区別します。',
  '命令が置かれた番地と、扱うデータの番地は別に見ます。',
 ],trace),
 storage:step([
  'レジスターはいつも今の入力と同じで、値は持ち越しません。',
  '取込みを許さないと、前に保った値も0になります。',
  '計算する回路は今の入力から値を出し、レジスターは許された合図まで前の値を保ちます。',
 ],2,[
  '記憶は、入力が変わっても合図と許可がそろうまで保持します。',
  '次の値を取り込まないときは、前に保った値を使います。',
  'ビットを求める部品と、値を保って動く部品を区別できました。',
 ],storage),
 history:step([
  'リレー、真空管、集積回路は同じ年代の同じ部品です。',
  'リレーや真空管で演算した計算機、記憶に命令を置く計算機、一枚にCPUをまとめた例を比べます。',
  '部品が変わると、どの計算機も命令と記憶を使わなくなります。',
 ],1,[
  '部品でどう信号を切り替えたかと、計算機を作った時期を比べます。',
  '部品が変わったことと、命令や記憶の使い方が変わったことを分けられました。',
  '回路を集積しても、命令を読んで演算や記憶を使います。',
 ],history),
};
