import {gate} from './circuit.js';
import {clockMemoryRun} from './clocked-memory.js';
import {counterTrace} from './two-bit-counter.js';

const gateTrace={
 caption:'扉を開けられる印があるとき、手動か自動の操作を通す',
 columns:['許可・手動・自動','元のゲートの出力','共通の許可をまとめた出力','許可を調べない回路'],
 rows:[0,1].flatMap(enable=>[0,1].flatMap(manual=>[0,1].map(automatic=>{
  const original=gate('OR',gate('AND',enable,manual),gate('AND',enable,automatic));
  const simplified=gate('AND',enable,gate('OR',manual,automatic));
  return [''+enable+manual+automatic,String(original),String(simplified),String(gate('OR',manual,automatic))];
 }))),
};
const storage={
 caption:'入力を動かした時と、クロックが立ち上がった時の出力',
 columns:['操作','入力','ゲートをそのまま通した出力','次の合図まで残す出力'],
 rows:clockMemoryRun(['one','clock','zero','clock']).events.map(({action,input,output})=>[
  {one:'入力を1へ',clock:'クロックが立ち上がる',zero:'入力を0へ'}[action],String(input),String(input),String(output),
 ]),
};
const sequential={
 caption:'二つのビットが、合図の前の値を使って次の値に移る',
 columns:['立上りの回数','以前の値から同時に更新','右を先に変えた後の値で左を更新'],
 rows:counterTrace('toggle','carry',4).map((state,tick)=>[
  String(tick),state.toString(2).padStart(2,'0'),[0,3,2,1,0][tick].toString(2).padStart(2,'0'),
 ]),
};
const writes=[
 {address:0,value:'01',load:false},
 {address:1,value:'10',load:true},
 {address:0,value:'11',load:true},
 {address:1,value:'00',load:false},
];
const memory={
 caption:'番地の付いた二つの小棚。許しがあるときだけ選んだ番地へ書く',
 columns:['書込む番地','合図時の入力','書込み許可','読んだ番地0','読んだ番地1'],
 rows:writes.reduce(({values,rows},{address,value,load})=>{
  const next=[...values];
  if(load)next[address]=value;
  return {values:next,rows:[...rows,[String(address),value,load?'あり':'なし',...next]]};
 },{values:['00','00'],rows:[]}).rows,
};
function step(choices,answer,feedback,plot){
 return {choices,answer,reference:plot,run(selected){
  if(selected.length!==1||choices[selected[0]]===undefined)return {ok:false,lines:['一つ選んでから試しましょう。']};
  return {ok:selected[0]===answer,lines:[feedback[selected[0]]],plot};
 }};
}
export const workshopAClockToKeepBitsTrials={
 gateTrace:step([
  '手動か自動が1なら、許可が0でも扉を開けるように変えます。',
  '手動か自動かをORで調べ、その結果と許可を一度だけANDでつなぎます。',
  '三つすべてが1のときだけ扉が開くANDに変えます。',
 ],1,[
  '許可が0、操作が1のとき、元の回路と違う値が出ます。',
  '共通の許可をまとめ、三つの入力の全8通りで出力が一致しました。',
  '許可と手動が1なら、自動が0でも元の回路は扉を開けます。',
 ],gateTrace),
 storage:step([
  '普通のゲートも記憶石も、入力が変わったら同じように出力を変えます。',
  '記憶石は入力を一度も見ないので、出力は最初の値から変わりません。',
  '記憶石は合図の立上りで入力を取り込み、次の立上りまでは値を保ちます。',
 ],2,[
  '記憶石は入力が1へ変わっても、次の立上りまでは最初の0を保ちます。',
  '立上りで新しい入力を取り込むので、出力が変わる時があります。',
  '入力が同じ1でも、合図の前後で記憶の出力が変わると分かりました。',
 ],storage),
 sequential:step([
  '次の左右の値をどちらも合図の直前の状態から求め、同じ合図で更新します。',
  '右を更新してから、新しい右の値を使って左を更新します。',
  '状態が二つのビットなので、合図が何回来ても片方の値しか変わりません。',
 ],0,[
  '前の状態を共有すると、00、01、10、11、00の順で進みます。',
  '右を先に変えて使うと、初めの00は11になり、順が変わります。',
  '一回の合図で複数のビットを同時に変えることもできます。',
 ],sequential),
 memory:step([
  '許可がなくても、選んだ番地へ毎回入力を書き込みます。',
  '同じ合図で二つの番地に同じ値を書き込みます。',
  '書込み許可と合図がそろったら指定した番地だけを変え、別の番地の値は残します。',
 ],2,[
  '許可なしの行では、選んだ番地も前の値を保ちます。',
  '番地を指定すると、一方を変えても別の方は記録を保てます。',
  '合図で覚えるビットをまとめ、番地ごとに値を保てました。',
 ],memory),
};
