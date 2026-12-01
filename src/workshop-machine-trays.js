import {runtimeInitial,runtimeExpected,runtimeExecute,runtimeActions} from './runtime-regions.js';

const code={
 allocate:0,call:1,increment:2,return:3,free:4,'judge:dangling':5,clear:6,
};
function trace(){
 const state=runtimeInitial(),rows=[];
 for(let action=runtimeExpected(state);action;action=runtimeExpected(state)){
  runtimeExecute(state,action);
  const heap=state.heap;
  rows.push({
   action,
   row:[String(code[action]),runtimeActions[action],state.frames.map(frame=>frame.n).join(' → ')||'空',
    state.global??'なし',heap.alive?String(heap.value):'解放済み'],
  });
 }
 return rows;
}
const rows=trace();
const execute={
 caption:'命令を読む領域と、命令が変える三つの領域',
 columns:['命令位置','行った命令','呼出しの枠','大域の参照','別に場所を取った箱の値'],
 rows:rows.map(item=>item.row),
};
const call={
 caption:'呼び出した仕事が終わるまで枠を保つ',
 columns:['命令位置','行った命令','残る枠','大域の参照','別に場所を取った箱の値'],
 rows:rows.filter(item=>['call','return'].includes(item.action)).map(item=>item.row),
};
const areas={
 caption:'何を取り出すかによって読む領域が違う',
 columns:['目的','領域','読む内容'],
 rows:[
  ['次の命令を選ぶ','コード','呼出し、戻り、確保、解放'],
  ['誰が終わったら戻るかを確かめる','呼出しスタック','仕事ごとの引数と戻り先'],
  ['複数の仕事が同じ記録を使う','大域','別に場所を取った箱を指す札'],
  ['別に確保した箱の値を読む','必要に応じて場所を取る箱','二つの仕事で増やした数2'],
 ],
};
const lifetimes={
 caption:'最後の呼出しから戻った後と、確保した箱を片付けた後',
 columns:['段階','呼出しの枠','大域の参照','別に場所を取った箱の値'],
 rows:[
  ['本部に戻った',...rows.filter(item=>item.action==='return').at(-1).row.slice(2)],
  ['箱を解放した',...rows.find(item=>item.action==='free').row.slice(2)],
  ['大域の参照も外した',...rows.at(-1).row.slice(2)],
 ],
};
function step(choices,answer,feedback,plot){
 return {choices,answer,reference:plot,run(selected){
  if(selected.length!==1||choices[selected[0]]===undefined)return {ok:false,lines:['一つ選んでから試しましょう。']};
  return {ok:selected[0]===answer,lines:[feedback[selected[0]]],plot};
 }};
}
export const workshopMachineTraysTrials={
 areas:step([
  '使うものは全部、命令と同じコード領域に置きます。',
  '指図は手順書、仕事を頼むたびに必要な情報は枠、別に場所を取ったものは箱に置きます。箱を指す札は外からも読める所に置きます。',
  '大域の参照と、それが示す箱の中身は同じ一つの領域です。',
 ],1,[
  '命令と、命令を実行するために使う値を別々に考えます。',
  '処理を読む場所と、三種類の情報を置く場所を分けました。',
  '参照が入っている場所と、その先で確保した箱の場所が違います。',
 ],areas),
 call:step([
  '呼ぶたびに引数2、1、0の枠を積みます。0の仕事から逆順で戻り、終わった枠を外します。',
  '再帰では前の引数を書き換え、仕事が戻るまで枠は一つしか持ちません。',
  '2の呼出しが最初に戻り、0の呼出しが最後に戻ります。',
 ],0,[
  '最も後で呼んだ仕事から戻り、呼出しごとの局所データを使い終えます。',
  'この模型では新しい呼出しごとに、自分の引数と戻り先を持ちます。',
  '内側の0が終わると、呼んだ1の中へ戻ります。',
 ],call),
 execution:step([
  '最初の指図を読むと箱の値が2になり、同じ仕事を内側で頼む回数には左右されません。',
  '箱の値を増やすたび、仕事を頼んだ記録の枠も二つ減ります。',
  '確保した箱は0から始まり、引数2と1の二つの仕事で増えます。引数0は増やさず戻ります。',
 ],2,[
  '箱は確保すると0です。0になる前の二つの仕事で増えます。',
  '箱を変更する命令と、枠を外す命令は別に実行します。',
  '頼まれたときに受け取った値を使い、同じ箱の値を二回増やしました。',
 ],execute),
 lifetime:step([
  'いちばん外の枠を片付けた時点で、別に場所を取った箱も自動で片付きます。',
  '枠が空でも、大域の札から箱を読めます。この箱は手動で解放し、もう使えない参照を外します。',
  '大域の札を残しておけば、解放後の箱もいつでも安全に読めます。',
 ],1,[
  '仕事の枠に置いた値を使える期間と、別に場所を取った箱を使える期間を分けます。',
  '枠の値がいつ消えるかと、別に場所を取った箱をいつ片付けるかを確かめられました。',
  '解放した箱は安全に読み直せません。参照も片付けます。',
 ],lifetimes),
};
