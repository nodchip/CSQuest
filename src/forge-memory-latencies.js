import {blockAccess,blockPatterns,createBlockTrial} from './cache-blocks.js';
import {lightNanoseconds} from './light-delay.js';
import {ramState,ramTypes} from './memory-cells.js';

export function deliveryTimes({kilometres=300,queue=0,linkGbps=1}={}){
 const propagation=kilometres*1000/200000000*1000;
 const serialization=200000/(linkGbps*1e9)*1000;
 const processing=.1;
 return {
  propagation,serialization,processing,queue,
  network:2*(propagation+serialization)+processing+queue,
  disk:4+2+1,
  memory:50/1e6,
 };
}

const fixed=value=>value.toFixed(2);
function pathLines({propagation,serialization,processing,queue,network,disk,memory}){
 return [
  '塔へは片道 '+fixed(propagation)+' ms の伝搬と '+fixed(serialization)+' ms の送出時間。往復と塔での処理 '+fixed(processing)+
   ' ms、待ち行列 '+fixed(queue)+' ms を足して '+fixed(network)+' ms です。',
  '手元の回転ディスクは移動 4 ms、回転待ち 2 ms、転送 1 ms の計 '+disk+' ms。手元の主記憶は '+Math.round(memory*1e6)+' ns です。',
 ];
}

export function compareForgeBlocks(pattern,size){
 let state=createBlockTrial(pattern,size);
 for(const address of blockPatterns[pattern].requests){
  const base=Math.floor(address/size)*size;
  state=blockAccess(state,state.cache.includes(base)?'hit':'miss');
 }
 return {
  hits:state.hits,misses:state.index-state.hits,time:state.total,
  trace:state.history.map(({page,hit})=>page+(hit?' 命中':' ミス')),
 };
}

export function meanMemoryTime(lookup,miss,rest){
 return lookup+miss*rest;
}

const workbenches=[
 {name:'小',capacity:4,lookup:2,miss:.35},
 {name:'中',capacity:16,lookup:4,miss:.1},
 {name:'大',capacity:64,lookup:8,miss:.02},
];
const nextLevelPenalty=24;
export const hierarchyAnswer=[1,4,0,3,2];

export const hierarchySteps=[
 '計算役の中にある広めの控え L2',
 'レジスター',
 'SSD の記録',
 '主記憶（DRAM）',
 '計算役の中で最も近い控え L1',
];

export function orderForgeHierarchy(selection){
 const order=selection.map(index=>hierarchySteps[index]).filter(Boolean);
 return {
  ok:selection.length===hierarchyAnswer.length&&selection.every((index,position)=>index===hierarchyAnswer[position]),
  lines:[
   '選んだ順。'+(order.join(' → ')||'まだ選ばれていません。'),
   '計算役は手元の小棚に値を置いて使います。番地を指定して記憶を読むときは、いちばん近い L1 の控え、次に広い L2 の控え、大もとの記憶の順に探します。',
   'SSD は電源を切っても残る記録装置です。必要なページが主記憶になければ、OS が記録装置から読み込む場合があります。',
  ],
 };
}

function select(choices,answer,describe){
 return {
  choices,answer,
  run(selection){
   if(selection.length!==1||choices[selection[0]]===undefined){
    return {ok:false,lines:['試す札を１枚選びましょう。']};
   }
   return {ok:selection[0]===answer,lines:describe(selection[0])};
  },
 };
}

export const forgeLatencyTrials={
 signal:select([
  '約１ ns。クロックが２倍の速さになると、信号も２倍の速さで進む',
  '約10 ns。１ GHz で約10周期、２ GHz では同じ時間に約20周期に当たる',
  '約10 ns。何 GHz で動いても10周期と数えられる',
 ],1,()=>[
  '３ m を真空中の光が片道で進む時間は約 '+fixed(lightNanoseconds(3))+' ns です。',
  '１ GHz なら１周期は１ ns、２ GHz なら 0.5 ns。同じ道で掛かる時間を周期で数えると約 '+fixed(lightNanoseconds(3))+
  ' 周期と '+fixed(lightNanoseconds(3)*2)+' 周期です。',
  'これは伝搬の下限を考える比較です。配線や光ファイバー中の信号は、真空中の光より遅くなる場合があります。',
 ]),
 routes:select([
  '塔の読取りが短いので、待ち行列があっても常に遠隔の方が速い',
  '距離があるので、待ち行列がなくても常にディスクの方が速い',
  '空いていると塔の方が速い。４ ms 待たされるとディスクの方が速い',
 ],2,()=>[
  ...pathLines(deliveryTimes()),
  '塔で４ ms 待つ条件では往復と処理を含めて '+fixed(deliveryTimes({queue:4}).network)+' ms。手元のディスクは同じ７ ms です。',
  '小さな読取りであっても、距離、送出、処理、順番待ちを合わせて比べます。',
 ]),
 link:select([
  '信号の伝搬時間は同じで、同じビット列を送り出す時間が片道 0.20 ms から 0.10 ms に減る',
  '信号は同じ道を半分の時間で進み、送り出す時間は変わらない',
  '容量が２倍になるので、伝搬、待ち、読み取りもすべて半分の時間で済む',
 ],0,()=>[
  ...pathLines(deliveryTimes({linkGbps:2})),
  'データを送り出す速さと、先頭の信号が先に着くまでの時間を分けます。ここでは距離と媒質が変わらないので伝搬時間は同じです。',
 ]),
 cells:select([
  '両方とも電源を切っても残る。速い棚にも大きい倉にも SRAM を使えば同じ費用',
  '速い棚には SRAM、大きな主記憶には DRAM を使い、主記憶は電源が入っている間も定期的にリフレッシュする',
  'DRAM は電源があれば一度書くだけでよい。主記憶を残すために電源を切る',
 ],1,index=>{
  const types=[['sram','sram'],['sram','dram'],['dram','dram']][index];
  const fast=ramTypes[types[0]],large=ramTypes[types[1]];
  return [
   '手元の４枠を '+fast.name+'、大きな倉の12枠を '+large.name+' にすると、費用は '+(4*fast.cost+12*large.cost)+
    '、手元の読取りは '+fast.latency+' 刻です。予算は30、手元の上限は１刻です。',
   'SRAM は電源がある間は定期的なリフレッシュが不要です。DRAM は電荷が減るため、定期的に値を保つ動作が必要です。',
   'この模型の４刻後。リフレッシュなしの DRAM は元の値を'+(ramState('dram','none',4).known?'保てます':'保証できません')+
    '。２刻ごとなら元の値を保てます。どちらも電源断では元の値を保持しません。',
  ];
 }),
 locality:select([
  '同じ番地がもう一度使われるなら、間にどれだけ別の番地を読んでも棚に残る',
  '２頁を一緒に取ると、読む番地の並びや棚の大きさに関係なくミスは少なくなる',
  '続けて隣を読む場合はまとめて運ぶと有利。飛ばして読む場合は、入るまとまりが減ってかえって不利になることがある',
 ],2,()=>[
  ...['sequential','stride'].map(pattern=>{
   const narrow=compareForgeBlocks(pattern,1),wide=compareForgeBlocks(pattern,2);
   return blockPatterns[pattern].name+'、全８回で、１頁ずつはミス '+narrow.misses+' 回・'+narrow.time+
    ' 刻、２頁ずつはミス '+wide.misses+' 回・'+wide.time+' 刻。２頁ずつの記録は '+wide.trace.join(' → ')+' です。';
  }),
  '入る頁は全体で４頁です。１頁ずつなら４組、２頁ずつなら２組。近くの頁を続けて読むと同じ組を使えます。同じ頁を少し後に読み直す場合も、控えが残っていれば使えます。',
 ]),
 mean:select(
  ['小さい棚（容量4・確認2 ns・ミス35%）','中くらいの棚（容量16・確認4 ns・ミス10%）','大きい棚（容量64・確認8 ns・ミス2%）'],
  1,index=>[
   ...workbenches.map(({name,lookup,miss})=>name+'は '+lookup+' ns ＋ '+Math.round(miss*100)+'% × '+nextLevelPenalty+
    ' ns ＝ '+fixed(meanMemoryTime(lookup,miss,nextLevelPenalty))+' ns。'),
   '選んだ構成の平均は '+fixed(meanMemoryTime(workbenches[index].lookup,workbenches[index].miss,nextLevelPenalty))+' ns です。',
   '空きが多くなるとミスを減らせる場合があります。ただし、どのアクセスにも費やす確認時間が増えると、全体が速くなるとは限りません。',
  ],
 ),
 twolevels:select(['3 ns','5 ns','13 ns'],1,()=>[
  'L1 を毎回 1 ns で確認します。L1 を外すのは20%です。',
  'L1 を外したとき、L2 の確認に 5 ns。L2 にもない割合は、そのうちの30%なので、その場合だけ主記憶の 50 ns を足します。',
  '平均は 1 ＋ 0.20 ×（5 ＋ 0.30 × 50）＝ '+meanMemoryTime(1,.2,meanMemoryTime(5,.3,50))+
   ' ns。すべての要求から見ると、主記憶まで進むのは６%です。',
 ]),
};
