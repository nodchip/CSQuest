const kind={name:'kind',size:1,alignment:1};
const lights={name:'lights',size:4,alignment:4};
const flags={name:'flags',size:2,alignment:2};
const align=(offset,n)=>Math.ceil(offset/n)*n;

function place(fields){
 let used=0;
 const locations=[];
 for(const field of fields){
  const offset=align(used,field.alignment);
  locations.push([field.name,offset]);
  used=offset+field.size;
 }
 const boundary=Math.max(...fields.map(field=>field.alignment));
 return {locations,size:align(used,boundary)};
}
const wide=place([kind,lights,flags]),tight=place([lights,flags,kind]);
const layout={
 caption:'記録の中の各欄の位置と、列に並べたときの一つ分の幅',
 columns:['並べ方','フィールドと先頭からの位置','一つの大きさ','3つ並べる大きさ'],
 rows:[['kind → lights → flags',wide],['lights → flags → kind',tight]].map(([label,{locations,size}])=>[
  label,locations.map(([name,offset])=>name+' '+offset).join(' ／ '),size+'バイト',3*size+'バイト',
 ]),
};
const stride={
 caption:'同じ大きさの構造体が三つ並ぶ',
 columns:['構造体の順','0番の位置','1番の位置','2番の位置'],
 rows:[['最初の並べ方',wide],['大きい欄を先にする並べ方',tight]].map(([name,shape])=>[
  name,...[0,1,2].map(index=>String(index*shape.size)),
 ]),
};
function modelAllocation(){
 let saved=0;
 function call(){
  let local=0;
  saved++;
  local++;
  return {saved,local,heap:{count:local+4}};
 }
 const a=call(),b=call();
 return [
  ['静的な値',String(a.saved),String(b.saved),'呼び出しの間も残る'],
  ['スタックの自動変数',String(a.local),String(b.local),'呼ぶたびに初期化。この枠の復帰で不要'],
  ['仕事に合わせて場所を取った箱',String(a.heap.count),String(b.heap.count),'仕事を頼んだ場所が受け取れば、復帰後も使える'],
 ];
}
const storage={
 caption:'データを置く場所と、値が必要な期間',
 columns:['場所','最初の呼び出し','次の呼び出し','そこでの寿命'],
 rows:modelAllocation(),
};
const managedArray=[{lamp:1},{lamp:2},{lamp:3}];
const metadata={
 caption:'手順の途中にある値を扱うための印',
 columns:['情報','教示例','何に必要か'],
 rows:[
  ['実物の種類の一覧を指す札','道具に付いた種類の札で指示書を探す','道具に合ったやり方を選ぶ'],
  ['棚の札の枚数','棚に並ぶ札の枚数 '+managedArray.length,'指定した番号が範囲に入るかを調べる'],
  ['戻り先','仕事を頼むとき、次の指示の目印を控える','呼んだ所の続きへ戻る'],
  ['作業枠の基準を指す札','今の机がどこにあるかを控える','渡す値や途中の値を、基準からの差で見つける'],
 ],
};
function single(choices,answer,feedback,plot){
 return {choices,answer,run(selected){
  if(selected.length!==1||choices[selected[0]]===undefined)return {ok:false,lines:['一つ選んでから試しましょう。']};
  return {ok:selected[0]===answer,lines:[feedback[selected[0]]],plot};
 }};
}
export const workshopMachineShelvesTrials={
 layout:single([
  '1・4・2バイトの欄をどんな順で並べても必ず合計7バイトにぴったり収まります。',
  'この処理系では、各欄の位置がそろうよう余白が入り、最後にも余白が入ります。順を変えると12から8バイトに変わります。',
  '余白を減らすために、最初の欄と二番目の欄を同じ位置に置きます。',
 ],1,[
  '各欄を決まった間隔に置くため、欄の大きさを足しただけの値と全体の大きさは異なります。',
  'lightsのような4バイトの欄は、この例で4の倍数の位置に置きます。配列の次の箱でも、それが保たれる幅を使います。',
  '二つの欄を同じ位置に置けば、独立した値を保てません。',
 ],layout),
 stride:single([
  '元の並びの2番は最初から24バイト、新しい並びでは16バイト目です。各要素の幅だけ同じ間隔で進みます。',
  '2番は元の並びでも新しい並びでも、フィールド数が同じなので2バイト目です。',
  '配列の要素の位置はそれぞれの灯りの数によって変わります。',
 ],0,[
  '3つ並べると、次の要素へ進む間隔は一つの構造体の大きさです。',
  'フィールドをいくつ持つかと、要素が何バイトあるかは別です。',
  '一つに必要な大きさが決まっているので、内容の値で場所は変わりません。',
 ],stride),
 storage:single([
  '仕事が終わって戻ったら、次回へ残す札も、外に渡した箱も、すぐに片付けられる',
  '一度作った仕事中だけの札は、次に同じ仕事を頼んだとき必ず前の値を引き継ぐ',
  '静的な値は呼び出しをまたいで残ります。枠の値は戻ったら不要です。別に確保して返した箱は後から使えます。',
 ],2,[
  '置いた場所や確保した方法によって、返す時点が違います。',
  '仕事中だけの札は、頼むたびに初めの値に戻します。前の数を引き継ぐのは、次回へ残す札です。',
  '自分で場所を取った箱は、受け取った側が使い終えたときに片付けます。自動で片付ける仕組みも、まだ札をたどって届く箱を残します。',
 ],storage),
 metadata:single([
  'どのメタデータも品物の計算結果で、命令をどこへ戻すかには関わりません。',
  'クラスと配列長は使い方を知る情報です。戻る位置と枠の基準は、呼び出しを動かすための情報です。',
  'どの書き方でも、C の列の先頭を指す札を渡せば、列の長さは必ず同じ場所から読み取れる',
 ],1,[
  '戻り先は指示の続きへ戻るために使います。数の結果とは別の情報です。',
  'データと合わせて何を覚えるかは、型の使い方や呼び出しの進め方で決まります。',
  '列の長さが分かる見本もあります。C の見本で列の先頭を指す札だけを渡しても、長さは分かりません。',
 ],metadata),
};
