export function globalUpdates(){
 const room={total:10};
 const mark=extra=>{room.total+=extra;return room.total;};
 return [mark(2),mark(3),room.total];
}
export function freshCounters(){
 let total=10;
 return increase=>{total+=increase;return total;};
}
const countA=freshCounters(),countB=freshCounters();
const counters=[
 ['Aに2を足す',countA(2)],
 ['Bに2を足す',countB(2)],
 ['Bに3を足す',countB(3)],
 ['Aに0を足して読む',countA(0)],
];
const [onFirst,onSecond,afterGlobal]=globalUpdates();
const global={
 caption:'外の札を書き換えたあとの答えと、共用する値',
 columns:['呼び方','返された答え','最後の共有値'],
 rows:[['初めて 2 の札、次に 3 の札',[onFirst,onSecond].join(' ／ '),String(afterGlobal)],
  ['10から別々に試し直したとき','12 ／ 13','10から始めるたび独立']],
};
const nonlocal={
 caption:'外の同じ札を使うか、別々の札を持つか',
 columns:['操作','結果','見る場所'],
 rows:counters.map(([action,value],index)=>[
  action,String(value),[0,3].includes(index)?'Aの外側の変数':'Bの外側の変数',
 ]),
};
export function fromBaskets(shared){
 const a={count:10},b=shared?a:{...a};
 a.count+=2;
 return [String(a.count),String(b.count)];
}
const aliases={
 caption:'二枚の名前を付ける場合と、箱を複製する場合',
 columns:['二枚目の札','更新した一枚目から読む','二枚目から読む'],
 rows:[['同じ箱を指す',...fromBaskets(true)],['新しい箱の写しを作る',...fromBaskets(false)]],
};
export function calculate(total,extra){
 const next=total+extra;
 return {next,receipt:'合計 '+next};
}
const first=calculate(10,2),independent=calculate(10,3),sequential=calculate(first.next,3);
const remedy={
 caption:'変更する値を呼ぶ側から渡す',
 columns:['呼び方','入力','出力','次の呼び出しへの影響'],
 rows:[
  ['最初に計算する','10 と 2',first.receipt,'返す答えを受け取る'],
  ['同じ10から別に計算する','10 と 3',independent.receipt,'最初の呼び出しに左右されない'],
  ['呼ぶ側が次の状態に使う','12 と 3',sequential.receipt,'どの値を渡したかで依存を追える'],
 ],
};
function single(choices,answer,feedback,plot){
 return {choices,answer,run(selected){
  if(selected.length!==1||choices[selected[0]]===undefined)return {ok:false,lines:['一つ選んでから試しましょう。']};
  return {ok:selected[0]===answer,lines:[feedback[selected[0]]],plot};
 }};
}
export const workshopSharedLanternsTrials={
 global:single([
  '2と3を別々に渡すので、10から足した値12と13が返り、帳面は10のままです。',
  '頼むたびに工房の共用の札が変わり、12、15が返る。二度目は最初に書き換えた札を読む',
  '共有の名前を使うので、呼び出しの順に関係なく、両方15を返します。',
 ],1,[
  '最初の呼び出しが共有の値を12へ更新したので、二度目は12から足します。',
  '返す答えだけでなく、次の呼び出しが読む共有の値も変わりました。',
  '一度目が終わったときの値は12です。二度目で15になりました。',
 ],global),
 nonlocal:single([
  'AとBは別々に作ったので、Aの更新はAの外側の値を変え、Bの外側の値には届きません。',
  '同じ関数のしくみから作ったので、Aの値が変わるとBも同じ値になります。',
  '内側の関数から、外側にある値はどんな場合も書き換えられません。',
 ],0,[
  '外側を作り直すたび状態が別になります。AとBの呼び出しを交互に行うと確かめられます。',
  '名前はどちらも total ですが、外側の関数を呼んだ回数が異なり、別の値を持ちます。',
  '内側の仕事から、外側の机に置いた札を書き換えられます。',
 ],nonlocal),
 alias:single([
  '箱に札を付け替えただけなら、別の名前で共有の値を読むことはありません。',
  '箱を複製しても、片方に記録した数はもう片方にも必ず書かれます。',
  '名前を写して同じ箱を指すなら更新は両方から見えます。数を新しい箱へ写せば、この例の更新は片方だけです。',
 ],2,[
  '同じ箱を二枚の札で呼べば、どちらから見ても同じ数です。',
  '箱が二つなら、変更したのは一方の箱の数だけです。',
  '名前の数と、実際に変更される箱の数を区別できました。',
 ],aliases),
 repair:single([
  'どの値を使うか呼ぶ側で渡し、更新後の値を戻します。次もつなげるなら、戻ってきた値を呼ぶ側が渡します。',
  '工房の共用の札を、外側の作業台だけが使う同名の札へ移せば、気付かない書き換えはどこからも起きなくなる',
  '答えを返すときに工房の共用の札も変えれば、同じ数を渡すたび同じ答えが返る',
 ],0,[
  '何に依存するか、どの値を次へ渡すかを呼ぶ側の手順で見られます。',
  '外側の作業台にある札でも、何度も書き換えれば、前に頼んだ仕事の結果が次に残ることがあります。',
  '工房の共用の札を読み書きする方法では、同じ数を渡しても、読んだ札の値が変わることがあります。',
 ],remedy),
};
