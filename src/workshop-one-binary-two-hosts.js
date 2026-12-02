// Clang wasm32 build of: int adjust(int qty) { return qty * 2 + 1; }
// The fixed host exercise only accepts integers from -100 through 100.
const bytes=Uint8Array.from(atob('AGFzbQEAAAABBgFgAX8BfwMCAQAFAwEAAQcTAgZtZW1vcnkCAAZhZGp1c3QAAAoMAQoAIABBAXRBAXIL'),char=>char.charCodeAt(0));
const compiled=new WebAssembly.Module(bytes);
export function createAdjust(){
 const run=new WebAssembly.Instance(compiled).exports.adjust;
 return value=>Number.isInteger(value)&&value>=-100&&value<=100?String(run(value)):'受け付けない';
}
export const adjust=createAdjust();
const boundary={
 caption:'JavaScript の見本から、C の見本で作った部品へ数を渡す',
 columns:['渡す値','受け取る型と範囲に合うか','結果'],
 rows:[-2,0,4,2.5,'4'].map(value=>{
  const result=adjust(value);
  return [typeof value==='string'?'文字の「'+value+'」':String(value),result==='受け付けない'?'いいえ':'はい',result];
 }),
};
const interoperability={
 caption:'言語間で同じ意味で値を受け渡すための約束',
 columns:['段階','確認すること'],
 rows:[
  ['呼ぶところを選ぶ','WebAssemblyの外へ出す名前はadjust'],
  ['値を渡す','整数として受け付ける。渡す場所と型はi32'],
  ['結果を受け取る','負と0、正の値を同じ単位で読む'],
 ],
};
const portability={
 caption:'同じWebAssemblyの部品を二つの環境で実行した結果',
 columns:['固定した条件','Node.js','Edge'],
 rows:[
  ['入力−2・0・4',[-2,0,4].map(adjust).join('、'),'-3、1、9'],
  ['使った部品','同じWebAssemblyのバイト列','同じWebAssemblyのバイト列'],
  ['必要なもの','WebAssemblyを実行できる処理系','WebAssemblyを実行できる処理系'],
 ],
};
const tradeoffs={
 caption:'実際の言語を、使う場面の条件で比べる',
 columns:['言語と役割','利点の例','設計で確かめること'],
 rows:[
  ['表示と受渡しを行うJavaScript','ブラウザーとNode.jsの両方で部品を呼べる','入力の種類と範囲を受渡し前に確認'],
  ['整数処理を行うC','決めた型の整数を扱う部品を作れた','対象へ翻訳し、型と範囲の約束を保つ'],
  ['接続した全体','固定の整数の三入力で結果を一致させた','OSの外部機能を必要とする場合は別に確かめる'],
 ],
};
function step(choices,answer,feedback,plot){
 return {choices,answer,reference:plot,run(selected){
  if(selected.length!==1||choices[selected[0]]===undefined)return {ok:false,lines:['一つ選んでから試しましょう。']};
  return {ok:selected[0]===answer,lines:[feedback[selected[0]]],plot};
 }};
}
export const workshopOneBinaryTwoHostsTrials={
 boundary:step([
  '見た目が数字なら、文字の「4」も先に調べず渡します。',
  '決めた範囲の整数だけを渡し、−2・0・4を試して返ってくる数を確かめます。',
  '2.5を渡しても、整数の部品が同じ小数として受け取ります。',
 ],1,[
  '渡す値の見た目と、実際に渡す型は別です。',
  '言語間で渡す値を決め、例を部品へ渡して結果を確かめられました。',
  'この部品の渡す値は整数です。小数をそのまま表せる形ではありません。',
 ],boundary),
 interoperability:step([
  '名前と、渡す値と返す値の型を合わせます。外側の入力も条件を確かめます。',
  '部品の名前が合えば、型や返す答えは考えずに呼べます。',
  'CとJavaScriptの両方で同じソースの書き方に変えます。',
 ],0,[
  '呼ぶための名前と、値の表現の約束を用意できました。',
  '名前に加え、値をどのように受け取るかを合わせます。',
  '書き方は異なっていても、接続する場所の約束を共有できます。',
 ],interoperability),
 portability:step([
  'Node.jsとEdgeは同じCのソースを、どちらもそのまま実行します。',
  '同じ部品が使えれば、外部へのすべての操作も同じになると分かります。',
  'WebAssemblyを動かせる二つの環境に、同じバイト列を渡し、同じ入力の結果を照合します。',
 ],2,[
  'Cから変換したWebAssemblyの部品を、両方へ渡しています。',
  '外部の機能を使う部品では、頼む手順が環境にあるかも確認します。',
  '同じ部品をそれぞれの処理系で実行できることを確かめられました。',
 ],portability),
 tradeoffs:step([
  '三つの結果が合っていれば、どの言語でも使い方と速さはすべて同じだと分かります。',
  '表示を扱う条件、数を受け渡す型、動かせる環境を比べ、得意な役割と残る検査を選びます。',
  '整数を使える言語は、閲覧の道具や外部の処理系を確認しなくても動かせます。',
 ],1,[
  '役割によって確認することが異なります。速度は測っていません。',
  '実際に使った二つの言語を、仕事の条件に照らして評価できました。',
  '言語の構文と、使う環境でどの機能が動くかを分けます。',
 ],tradeoffs),
};
