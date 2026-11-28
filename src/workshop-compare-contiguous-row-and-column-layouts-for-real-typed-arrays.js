function step(choices,answer,feedback,plot){
 return {choices,answer,reference:plot,run(selected){
  if(selected.length!==1||choices[selected[0]]===undefined)return {ok:false,lines:['一つ選んでから試しましょう。']};
  return {ok:selected[0]===answer,lines:[feedback[selected[0]]],plot};
 }};
}

export const compareRowAndColumnStorageLayouts={
 observe:step(["全員の３番目は行が３区画、列が１区画。最初の人の全項目は行が１、列が３区画","全員の３番目は両方とも必ず４区画にある","一人の全項目を読むときも、列の並びが必ず１区画で有利"],0,["位置を４で割って切り捨てると一緒に読む区画を数えられます。この例では目的によって触る区画数が逆になります。","位置と区画の数は別です。同じ区画に入る値もあります。","列の並びでは一人の別項目を別の場所から読みます。"],{caption:"Uint16Arrayに同じデータを置いた例",columns:["仕事","行の並び：読む位置（０始まり）","列の並び：読む位置"],rows:[["全員の３番目の値","2、5、8、11","8、9、10、11"],["最初の人のすべての値","0、1、2","0、4、8"],["４値ずつの区画","0〜3、4〜7、8〜11","両方で同じ仮の区画"]]}),
 review:step(["使う仕事に関係なく、列に並べる方法が正しいと判断する","よく使う処理で何を読むか調べ、動作と装置上の結果を別に確認して配置を選ぶ","区画数だけで実際の時間が何倍速いかも確定する"],1,["設計は代表となる作業と条件から選びます。","データの利用方法と配置を一緒に考える設計では、アクセスのしかたと変更の費用を比べます。仮の区画数は実機の性能ではありません。","動いた装置とコンパイラー、使用条件で性能は変わります。"],{caption:"並べ方を選ぶ根拠",columns:["仕事","注目すること"],rows:[["同じ項目を集計","読む値が連続するか"],["一人の値をまとめて読む","一件に属する値が近いか"],["保存・変更","読みやすさと更新、作り直す費用を比較"]]}),
};
import {drawNoticeLogicTable} from './garden-notice-logic.js';

const entries=[[11,21,31],[12,22,32],[13,23,33],[14,24,34]];
const rowLayout=new Uint16Array(entries.flat());
const columnLayout=new Uint16Array([0,1,2].flatMap(column=>entries.map(entry=>entry[column])));

export function drawTypedArrayLayout(container,plot){
 drawNoticeLogicTable(container,plot);
 const figure=document.createElement('figure');
 figure.className='garden-output-example';
 const caption=document.createElement('figcaption');
 caption.textContent='並び方と読む仕事を変え、実際の並びと、４値ごとの区画を見ます。';
 const controls=document.createElement('div');
 controls.className='actions';
 const grid=document.createElement('div');
 const status=document.createElement('p');
 status.setAttribute('role','status');
 let useRows=true;
 let readQuantity=true;
 function display(){
  const values=useRows?rowLayout:columnLayout;
  const indices=readQuantity
   ? entries.map((_,i)=>useRows?3*i+2:8+i)
   : [0,1,2].map(i=>useRows?i:4*i);
  const groups=new Set(indices.map(i=>Math.floor(i/4)));
  const rows=[0,1,2].map(k=>{
   const cells=[0,1,2,3].map(offset=>{
    const i=4*k+offset;
    return indices.includes(i)?values[i]+'（読む）':String(values[i]);
   });
   return [String(k),...cells];
  });
  grid.replaceChildren();
  drawNoticeLogicTable(grid,{caption:useRows?'一人ごとの並び':'項目ごとの並び',columns:['区画','１つ目','２つ目','３つ目','４つ目'],rows});
  status.textContent='読む値：'+indices.map(i=>values[i]).join('、')+'。読む区画は '+groups.size+'個。';
 }
 for(const [label,change] of [
  ['一人ごとに並べる',()=>{useRows=true;}],
  ['項目ごとに並べる',()=>{useRows=false;}],
  ['全員の３番目を読む',()=>{readQuantity=true;}],
  ['最初の人のすべてを読む',()=>{readQuantity=false;}]
 ]){
  const b=document.createElement('button');
  b.type='button';
  b.textContent=label;
  b.addEventListener('click',()=>{change();display();});
  controls.append(b);
 }
 figure.append(caption,controls,grid,status);
 container.append(figure);
 display();
}
