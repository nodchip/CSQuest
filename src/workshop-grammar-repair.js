import {parserTrace,recursionTrace as priorTrace} from './left-recursion.js';
import {createPredictionTable,predictTrace} from './workshop-ll-table.js';

const transformed={E:[['num','R']],R:[['-','num','R'],[]]};
const leftRecursive={E:[['E','-','num'],['num']]};
export const before=createPredictionTable(leftRecursive,'E'),after=createPredictionTable(transformed,'E');
const generation={
 caption:'変換の前後で同じ長さの巻物を作る',
 columns:['数字の回数','左から同じ決まりを繰り返す列（aを数字の位置に置く）','変換後の並び'],
 rows:[1,2,3].map(count=>[
  String(count),priorTrace('left',[...Array(count-1).fill('grow'),'base']).map(word=>word.replaceAll('+','-')).join(' ⇒ '),
  priorTrace('right',['begin',...Array(count-1).fill('add'),'end']).map(word=>word.replaceAll('+','-')).join(' ⇒ '),
 ]),
};
const stuck=parserTrace('left',6);
const parser={
 caption:'左から同じ仕事を頼む決まりを組み替え、次の札で進み方を決める',
 columns:['状態','左から同じ仕事を頼む E → E - num | num','組み直した決まり。E は num R、R は - num R を置くか何も置かない'],
 rows:[
  ['E の先読みが num',String(before.E.get('num').length)+'候補が衝突','E → num R を使う'],
  ['次に見る札で進めるか','6回展開しても残る入力は '+stuck.input.replace('+','-')+' のまま',
   'num を読み、R では - があれば次の組を読む。巻物の終わりでは何も置かずに進む'],
  ['num - num - num',predictTrace(before,'E',['num','-','num','-','num']).rows.at(-1)[2],
   predictTrace(after,'E',['num','-','num','-','num']).ok?'受理':'拒否'],
  ['num -','同じ変換前の表では衝突','最後の num がないので'+(predictTrace(after,'E',['num','-']).ok?'受理':'拒否')],
 ],
};
export const numbers=[8,3,2];
export const left=([first,...rest])=>rest.reduce((total,next)=>total-next,first);
export function right(sequence){
 const [first,...rest]=sequence;
 return rest.length?first-right(rest):first;
}
const association={
 caption:'文字の並びを保ち、式を計算する木も確かめる',
 columns:['同じ巻物','木を作る規則','値'],
 rows:[
  ['8-3-2','右側から枝を組み、8 - (3 - 2)',String(right(numbers))],
  ['8-3-2','左の結果に次の数をつなぎ、(8 - 3) - 2',String(left(numbers))],
 ],
};
function single(choices,answer,feedback,plot){
 return {choices,answer,run(selected){
  if(selected.length!==1||choices[selected[0]]===undefined)return {ok:false,lines:['一つ選んでから試しましょう。']};
  return {ok:selected[0]===answer,lines:[feedback[selected[0]]],plot};
 }};
}
export const workshopGrammarRepairTrials={
 language:single([
  '先頭の E へ戻る規則を消し、E → num の一つだけにします。',
  'E では最初に num を一つ置く。続く R では - num の組をいくつでもつなぎ、何も置かず終えられる',
  'E では R だけを置く。R は - num の組をつなぐか、何も置かない。何も書かない巻物を通しても、通る並びは変わらない',
 ],1,[
  '数字一つだけになり、8-3 の列を作れません。',
  '変換前は E を広げて減算の組を置き、最後に先頭の数を確定します。変換後は先頭の数字を先に置きます。同じ並びを作れます。',
  '8 のほか、最初に数字を置く列が必要です。空を受理すると言語が変わります。',
 ],generation),
 parse:single([
  '先に num を照合してから R へ進みます。次が - なら組を読み、入力末尾なら R を空にします。',
  'R が残っていれば、次が - のときにもまず空にします。',
  '先頭がまた E になる決まりに戻し、次の札が num でも E → E - num を使う',
 ],0,[
  '同じ印に戻り続ける決まりを組み替えると、最初の数字を読んでから後の進み方を選べます。',
  'まだ - が残っています。組を読まずに空にすると、正しい列も末尾まで読めません。',
  'E を広げるたび先頭が E のままで、入力を読まずに同じ選択が続きます。',
 ],parser),
 meaning:single([
  '同じ文字列なら、木の形や値も常に同じです。',
  '右の枝を一つずつ計算してから左の数を引けば、元の左結合と同じになります。',
  '展開の並びと計算する木は別です。左結合を保つには、最初の値に後ろの項を左から一つずつつなぎます。',
 ],2,[
  '右から組んだ木と左から組んだ木で、8-3-2 の値は変わります。',
  '右の差を先に求めると7、左から引いていくと3です。',
  '通る巻物の並びを保ったうえで、最初の数に後ろの数をつないで木を作れば、左から引く順を守れます。',
 ],association),
};
