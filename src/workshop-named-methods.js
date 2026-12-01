import {methodHashCases,methodHashCells,methodHashState} from './method-hash-lookup.js';

const occupied={
 caption:'振り分け印が同じでも、欄を一つずつ見て名前を確かめる',
 columns:['探す名前','最初の欄','名前の比較を行った欄','見つかった動作'],
 rows:Object.keys(methodHashCases).map(name=>{
  const history=[];
  let state=methodHashState(name,history);
  while(state.next!==null){
   history.push(state.next);
   state=methodHashState(name,history);
  }
  return [name,String(history[0]),history.map(index=>index+' '+(methodHashCells[index]?.key??'空')).join(' → '),state.value??'この表にはない'];
 }),
};

function add(object,count){object.lights+=count;return object.lights;}
const base={name:'基本',parent:null,methods:new Map([
 ['light',object=>add(object,1)],['heal',object=>add(object,1)],['wave',()=> '合図'],
])};
const bright={name:'明るい灯り',parent:base,methods:new Map([
 ['light',object=>add(object,2)],
])};
function make(type){return {type,lights:0};}
function invoke(object,name){
 const visited=[];
 for(let type=object.type;type!==null;type=type.parent){
  visited.push(type.name);
  const method=type.methods.get(name);
  if(method)return [visited.join(' → '),String(method(object)),String(object.lights)];
 }
 return [visited.join(' → '),'動作がない',String(object.lights)];
}
const first=make(base),second=make(bright);
const traversal={
 caption:'同じ名前で呼び、さがした表と更新を比べる',
 columns:['受け手と名前','確認した表','動作の結果','灯りの数'],
 rows:[
  ['基本へ light',...invoke(first,'light')],
  ['明るい灯りへ light',...invoke(second,'light')],
  ['明るい灯りへ heal',...invoke(second,'heal')],
  ['明るい灯りへ wave',...invoke(second,'wave')],
  ['明るい灯りへ temp',...invoke(second,'temp')],
 ],
};
const alias=second;
const receivers=[['明るい灯り自身',second],['同じ灯りの別名',alias],['別に作った基本の灯り',first]];
const before=receivers.map(([,object])=>object.lights);
invoke(alias,'light');
const identity={
 caption:'二つの札が同じ実物を指すか確かめる',
 columns:['読み取り','開始時の数','別名からlightを呼んだ後'],
 rows:receivers.map(([name,object],index)=>[name,String(before[index]),String(object.lights)]),
};
const comparison={
 caption:'名前で表を探す方法と、位置が決まった表を使う方法',
 columns:['方式','入力','役割'],
 rows:[
  ['照合印で振り分けた棚','メソッドの名前','入口の番号を決め、衝突時は名前の一致を調べる。見つからなければ別の型を見る方式もある'],
  ['固定したメソッド表','コンパイル時に決めた欄と実物の型','その型の表から同じ欄を引き、対応する処理を呼ぶ'],
 ],
};
function single(choices,answer,feedback,plot){
 return {choices,answer,run(selected){
  if(selected.length!==1||choices[selected[0]]===undefined)return {ok:false,lines:['一つ選んでから試しましょう。']};
  return {ok:selected[0]===answer,lines:[feedback[selected[0]]],plot};
 }};
}
export const workshopNamedMethodsTrials={
 hash:single([
  'lightとhealの始めの欄が同じなので、どちらも同じ処理になります。',
  '始めの欄から、探す名前と欄の名前を比べます。違う名前なら次の欄へ進み、この表では空の欄で止まります。',
  '空の欄が見つかっても、それまで全て同じ名前だったと思い込みます。',
 ],1,[
  'ハッシュは入口の欄を決めます。実際に見つけるときは、欄にある名前と比べます。',
  'lightとhealで始めの欄が同じでも、名前を照合して対応する動作を見つけました。',
  'この表には、空を飛び越えて同じ位置へ入れた名前はありません。',
 ],occupied),
 traversal:single([
  '明るい灯りにlightがあればそこで呼び、healやwaveのように無ければ基本の型を探します。',
  '呼ぶ前から基本の机にいたので、どの処理も基本の型に決まります。',
  '元の値を変える処理は、常に全ての灯りに同時に届きます。',
 ],0,[
  '呼ぶときの実物から表をたどります。明るい灯りが選び直した処理を使い、無い処理は基本へ探しに行きます。',
  '先に呼んだ処理や机とは別に、この実物が持つ表が探索の始まりです。',
  '処理に渡した受け手の状態を更新します。別の灯りは別の値を持ちます。',
 ],traversal),
 identity:single([
  '同じ灯りの別名を使うと別の実物が生まれ、前の状態は変わりません。',
  '別々の実物でも、同じ名前の処理を呼ぶと両方が変わります。',
  '別名から呼んでも、同じ実物の数が変わります。別に作った灯りの数は変わりません。',
 ],2,[
  '名前を増やしても、ここでは同じ灯りを指したままです。',
  '同じ処理を使えることと、同じ場所を使うことは別です。',
  'どの処理を選んだかと、どの実物の値を変えたかの両方を確かめました。',
 ],identity),
 comparison:single([
  'どちらでも名前のハッシュを計算する必要があります。',
  '固定の表は位置を決めてから、その型の表を引きます。名前を探す方法は、ハッシュと名前の比較を使います。',
  'メソッドが見つからなければ、探した名前をすべて同じ処理へ置き換えます。',
 ],1,[
  '固定の欄を使う方法と、名前をキーに調べる方法を分けます。',
  '使う言語や実装でどの方法を採用するかは異なります。どちらも実際の受け手から処理を選べます。',
  '定められた型を探しても無いなら、呼べないという結果を返す方式もあります。',
 ],comparison),
};
