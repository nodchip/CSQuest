const specifications=[{name:'double',factor:2},{name:'five',factor:5}];
export function makeRule({factor}){return value=>value*factor;}
const generated={
 caption:'指定した名前と数から、同じ形の処理を作る',
 columns:['ひな型に渡す札','生成する関数の形','3を渡した結果'],
 rows:specifications.map(spec=>[
  'make_scale!('+spec.name+', '+spec.factor+')',
  'fn '+spec.name+'(value: i32) -> i32 { value * '+spec.factor+' }',
  String(makeRule(spec)(3)),
 ]),
};
class Lamp{
 static kind='Lamp';
 double(value){return value*2;}
}
class Bright{
 static kind='Bright';
 double(value,extra){return value*2+extra;}
}
export function query(receiver){
 const prototype=Object.getPrototypeOf(receiver);
 const descriptor=Object.getOwnPropertyDescriptor(prototype,'double');
 return {type:prototype.constructor.kind,method:descriptor.value,arity:descriptor.value.length};
}
export const plain=new Lamp(),decorated=new Bright();
const info={
 caption:'渡された実物によって、使える操作の情報が変わる',
 columns:['種類','調べた操作','受け取る数はいくつか'],
 rows:[plain,decorated].map(receiver=>{
  const entry=query(receiver);
  return [entry.type,entry.method.name,String(entry.arity)];
 }),
};
export function call(receiver,entry,args){
 return args.length===entry.arity?String(entry.method.call(receiver,...args)):'渡す札の枚数を確かめる';
}
const revising={
 caption:'実物を交換したら、操作札も情報を取り直す',
 columns:['実物と使う札','最初に渡す数','始める前の確認と結果'],
 rows:[
  ['Lampの札とLamp',plain,[3]],
  ['Lampのときの一枚の渡す値札をBrightにも使う',decorated,[3]],
  ['Brightから情報を取り直した札',decorated,[3,1]],
 ].map(([label,receiver,args])=>[label,args.join('、'),call(receiver,query(receiver),args)]),
};
const phases={
 caption:'処理を作る情報と、実行する物から調べる情報',
 columns:['機能','いつ使うか','例'],
 rows:[
  ['別の手順を作ったり調べたりする仕事','プログラム自体を作ったり変えたりする','Rustのコンパイルで、ひな型から関数を二つ作る'],
  ['リフレクション','プログラムや物の種類・構造・操作の情報を調べる','Python の見本では、実物が持つ手順に何をいくつ渡すかを inspect.signature で調べる'],
  ['組み合わせ','得た情報から、その物に合う操作を用意する','渡す札の枚数に従って札を変え、足りないときは呼ぶ前に知らせる'],
 ],
};
function single(choices,answer,feedback,plot){
 return {choices,answer,run(selected){
  if(selected.length!==1||choices[selected[0]]===undefined)return {ok:false,lines:['一つ選んでから試しましょう。']};
  return {ok:selected[0]===answer,lines:[feedback[selected[0]]],plot};
 }};
}
export const workshopMoldAndMirrorTrials={
 generated:single([
  'ひな型を呼ぶと、渡す値の3が変わるたびに、関数の名前を毎回変えます。',
  '名前と数を渡すと、その形の関数を二つ作れます。作った関数を使ってから3で計算します。',
  '同じひな型を使うので、掛ける数は二つとも必ず2です。',
 ],1,[
  'ひな型に渡した名前で関数を生成し、その関数はあとから呼べます。',
  'ひな型で変える部分と、生成した関数を実行するときの値を分けました。',
  'ひな型の形は共有しますが、掛ける数の札を2と5に入れ替えています。',
 ],generated),
 info:single([
  '実行する物を調べ、doubleに必要な渡す札の枚数を得ます。同じ名前でもLampとBrightでは異なります。',
  '一度Lampを調べたら、違う物へ交換してもすべて同じ渡す札の枚数で呼べます。',
  'リフレクションでは、関数が実行して返した結果しか調べられません。',
 ],0,[
  '種類と公開の操作を調べ、動かす前に必要な値の数を確かめられました。',
  '実物を替えた場合は、その物の操作の情報を使います。',
  '種類、操作名、渡す値の情報など、結果とは別の情報を取得できる仕組みがあります。',
 ],info),
 revising:single([
  '追加の渡す値が必要でも、前の札が使えれば結果は必ず同じです。',
  '前の札で動かなければ、外から指定した文字をそのまま処理として実行します。',
  '実物が変わったら新しい情報を取り、必要な形の札を作ります。足りない渡す値は呼び出す前に伝えます。',
 ],2,[
  'Brightはこの例で値と追加分が必要です。古い一枚の札のままでは材料が足りません。',
  '用意した操作の情報を確認し、そこから決められた札だけを作ります。',
  '必要な渡す値がそろってから、登録済みの処理を呼べました。',
 ],revising),
 phases:single([
  'どちらも実行前に型を決めるだけの機能です。',
  'ひな型から作る処理と、実物から取る情報を区別します。調べた情報を元に操作を組むこともできます。',
  'プログラムを生成することと、関数を一回呼ぶことは同じです。',
 ],1,[
  '生成や検査を行う時点は言語の機構によって異なります。',
  '生成と調査を別の仕事にし、必要なら組み合わせて使えました。',
  '関数がする計算と、その関数を作ったり情報を調べたりする処理を別々に見ます。',
 ],phases),
};
