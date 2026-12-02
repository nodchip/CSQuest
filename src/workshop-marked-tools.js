export const operations=[
 {name:'write',marked:true},
 {name:'repair',marked:true},
 {name:'read',marked:false},
];
export function run(operation,wrapped){
 const history=[];
 if(wrapped&&operation.marked)history.push('記録:'+operation.name);
 history.push('本体:'+operation.name);
 return history.join(' → ');
}
const marks={
 caption:'目印がある方法を直接呼ぶ場合と、読む係を通して呼ぶ場合',
 columns:['操作','@Trace','直接呼ぶ','目印を読んでから呼ぶ'],
 rows:operations.map(op=>[op.name,op.marked?'あり':'なし',run(op,false),run(op,true)]),
};
const alternatives={
 caption:'記録をまとめる場所と、処理が実行される条件',
 columns:['方法','記録の使い方','変更したときにすること'],
 rows:[
  ['明示した共通の関数','対象の箇所から直接呼ぶ','追加した箇所の呼出しを確認'],
  ['注釈を読む共通の処理','入口で目印を読み、対象で記録','対象が共通の入口を通ることを確認'],
  ['手順を整える作業台の道具','重複した本体を関数にまとめ、呼出しへ置き換える','変更前に対象を確認し、結果をテスト'],
 ],
};
const changes={
 caption:'修理に記録を加え、読む処理には付けない',
 columns:['対象','手作業または IDE で明示','注釈を読む場合'],
 rows:operations.map(op=>[
  op.name,op.marked?'共通の記録を先に呼ぶ':'変えない',op.marked?'@Trace を入口で読む':'記録なし',
 ]),
};
function step(choices,answer,feedback,plot){
 return {choices,answer,reference:plot,run(selected){
  if(selected.length!==1||choices[selected[0]]===undefined)return {ok:false,lines:['一つ選んでから試しましょう。']};
  return {ok:selected[0]===answer,lines:[feedback[selected[0]]],plot};
 }};
}
export const workshopMarkedToolsTrials={
 marks:step([
  '注釈があれば、書くメソッドを普通に呼んでも必ず記録します。',
  '注釈だけでは動きは変わりません。目印を調べる共通処理を通すと、書く作業と修理に記録が付きます。',
  '読む作業に目印を付けなくても、読む係は全ての処理へ記録を付けます。',
 ],1,[
  '目印を読むコードを実際に通るか確かめます。',
  '注釈があることと、使う側で意味を与えることを分けました。',
  'この例では目印のある操作にだけ記録します。',
 ],marks),
 alternatives:step([
  '共通関数の呼出しを明示するか、目印を読む処理へ通せます。IDE で同じ記録を一つの処理へまとめる方法もあります。',
  '同じ記録をまとめるには、どの場合でもアスペクトを織り込む必要があります。',
  'IDE が関数を作ったら、実行時にどこから呼ばれるかを気にしなくてよいです。',
 ],0,[
  '記録する規則を織込み以外で使う方式を比べられました。',
  '明示した関数や、目印を調べる共通処理でも記録できます。',
  '変換で選ばれた呼出し箇所を確認します。',
 ],alternatives),
 changes:step([
  '修理へ付け足すなら、読むメソッドの本体も必ず同じ記録へ変えます。',
  '修理に注釈を付けたら、それを読む入口を通るかは確認しません。',
  '修理にだけ記録を加えます。明示する案は呼出し箇所、注釈の案は目印を読む入口を通るかを検査します。',
 ],2,[
  '今回は読む処理には記録を増やしません。',
  '目印を調べる入口を通らない場合は、記録が付きません。',
  '変更した箇所と、記録を使う条件を方式ごとに確かめられました。',
 ],changes),
};
