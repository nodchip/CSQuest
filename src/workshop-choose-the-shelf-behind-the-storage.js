import {storageCreate,storageNext,storageStep} from './storage-scheduling.js';
import {virtualBlockMap} from './virtual-block-devices.js';
import {flashCreate,flashStep} from './flash-translation.js';

function countDiskCost(id){
 const trial=storageCreate().trials[id];
 for(let next=storageNext(id,trial);next!==null;next=storageNext(id,trial))storageStep(id,trial,next);
 return `${trial.cost}刻`;
}

const flash=flashCreate();
for(const action of [['write','A',2],['write','B',3],['move','A',4],['erase','',0]])flashStep(flash,...action);

function step(choices,answer,feedback,plot){
 return {choices,answer,reference:plot,run(selected){
  if(selected.length!==1||choices[selected[0]]===undefined)return {ok:false,lines:['一つ選んでから試しましょう。']};
  return {ok:selected[0]===answer,lines:[feedback[selected[0]]],plot};
 }};
}
export const workshopChooseTheShelfBehindTheStorageTrials={
 history:step([
  "磁気ディスクもSSDも、どの番地でも必ず同じ時間で読み出します。",
  "フラッシュを使う装置も、磁気ディスクと同じように読み取り部を動かします。",
  "磁気ディスクの移動とフラッシュの消去では、時間がかかる理由が異なります。",
 ],2,[
  "磁気では読み取り部の移動や回転を待ち、フラッシュでは別の管理が必要です。",
  "電子的なアクセスでは機械の位置を変えません。",
  "保存する仕組みと、それぞれの時間の理由を区別しました。",
 ],{
  caption:"装置が変わると、記録を取るための時間も変わる",
  columns:["記録する道具","読みたい所に届く方法","管理で考えること"],
  rows:[
   ["順番に送る記録媒体","目的の所まで順に送る","順に読む記録を続けて置く"],
   ["1956年のIBM 305 RAMACに用いられた磁気ディスク","回転する板の近くへ読み取り部を移動する","短い移動で複数の場所を読める順を考える"],
   ["フラッシュメモリを使うSSD","電子回路で記録を選ぶ","記録の上書き、消去の単位、使い方による消耗を管理する"],
  ],
 }),
 order:step([
  "位置を動く費用を入れた磁気の模型では、今の位置に近い順に読むと時間を減らせます。",
  "近い番号から選ぶだけで、どの装置でも144刻で終わります。",
  "フラッシュの模型では、番号が離れるほど物理的な移動に余計な時間がかかります。",
 ],0,[
  "同じ四つの依頼でも、使う装置の費用に合った順序を選べました。",
  "磁気の模型とフラッシュの模型は異なる費用で計算します。",
  "このフラッシュの模型には読み取り部を動かす時間がありません。",
 ],{
  caption:"同じ四件を読むとき、装置によって順序を選ぶ",
  columns:["装置","到着順","今の位置に近い順"],
  rows:[
   ['磁気ディスクの模型',countDiskCost('diskFifo'),countDiskCost('diskNear')],
   ['フラッシュを使う装置の模型',countDiskCost('flashFifo'),countDiskCost('flashNear')],
  ],
 }),
 flash:step([
  "一ページずつ書けるなら、いつも同じ場所の内容をそのまま書き換えます。",
  "今使っている記録の場所を別に示し、残る有効なページを移してから古い区画を消します。",
  "先に古い区画全体を消してから、そこにあった有効な記録を写します。",
 ],1,[
  "フラッシュの模型では、空きへ書き、後で区画を単位として消します。",
  "新しい記録を残しながら、古い区画を使い直せました。",
  "まだ有効なページを移してから、古い区画を消します。",
 ],{
  caption:"現在の札を残したまま、古い記録の場所を空ける",
  columns:["処理","対応と作業"],
  rows:[
   ["AとBを更新","新しい空きページへ書き、現在の記録への対応を変える"],
   ["消去したい場所にまだ有効な記録がある","有効な一ページを別の場所へ写す"],
   ["消去する区画に有効な記録がなくなる","区画をまとめて消去し、空きに戻す"],
   ['模型で書いた回数',`依頼${flash.hostWrites}回、装置内の複製${flash.copies}回`],
  ],
 }),
 virtual:step([
  "AとBには別の四区画を見せられますが、元の装置が使えなくなると両方に影響します。",
  "AとBを別々に見せたので、読み取りの元の装置も必ず別々です。",
  "Aの4もBの0と同じ番号として、Aからいつでも書き換えられます。",
 ],0,[
  "アプリに見せる番地と、元の装置の範囲を分けました。",
  "元の区画を持つ装置を二つが使う構成もあります。",
  "同じ元の装置を使う場合でも、仮想装置ごとに範囲が決まります。",
 ],{
  caption:"一つの元の記録装置を、二つの装置として見せる",
  columns:["仮想装置の番地","元の区画","扱い"],
  rows:[
   ...[
    ['A',0,'Aに割り当てた先頭'],['B',0,'Bに割り当てた先頭'],['A',4,'Aに割り当てた0〜3には入らない'],
   ].map(([view,index,description])=>[`${view}の${index}`,String(virtualBlockMap(view,index)??'範囲外'),description]),
   ['元の装置が使えない','AとBの両方','同じ装置の故障が影響する'],
  ],
 }),
};
