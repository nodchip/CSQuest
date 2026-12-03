import { changingConditions, measurement } from './workshop-measurements.js';
import { gcCases, gcReachable } from './garbage-collection.js';
import { createRefTrial, refCounts, refStep } from './reference-counting.js';

const arrows=measurement('入口から矢印でつながる箱があります。枝分かれと輪の二つの棚で、入口から矢印の向きに届く箱を探そう。',
 [['shelf','片付ける棚',{chain:'枝分かれする棚',cycle:'奥に輪のある棚'}]],
 ({shelf})=>{
  const {edges}=gcCases[shelf],live=gcReachable(shelf);
  return [['目印の向き',Object.entries(edges).flatMap(([from,tos])=>tos.map(to=>from+' → '+to)).join('、')],
   ['入口から届く箱',live.join('、')],['入口から届かない箱',Object.keys(edges).filter(box=>!live.includes(box)).join('、')]];
 },[{shelf:'chain'},{shelf:'cycle'}]);

const choiceMethod=measurement('奥にBとCが互いに指し合う箱があります。入口へのひもを外し、Aを片付けてから、入口から見る時と目印の数を見る時を比べよう。',
 [['step','棚を見る時点',{early:'入口へひもがつながっている',loose:'入口のひもを外し、箱Aも片付ける'}],
  ['sort','見る目印',{counts:'箱に入る目印を数える',path:'入口から出る目印をたどる'}]],
 ({step,sort})=>{
  const initial=createRefTrial('cycle');
  const state=step==='early'?initial:refStep(refStep(initial,'release'),'A');
  if(sort==='counts'){
   const count=Object.entries(refCounts(state)).map(([box,n])=>box+'に'+n+'本');
   return [['数えた目印',count.join('、')],['輪の二箱','BとCに目印が残る']];
  }
  return [['入口から届く箱',state.root?'A、B、C':'ない'],['輪の二箱',state.root?'入口から届く':'入口から届かない']];
 },[{step:'early',sort:'counts'},{step:'loose',sort:'counts'},{step:'loose',sort:'path'}]);
const bins=measurement('五つの箱を確かめ、入口から届く二つの箱に印を付けます。作業を止める回数と、一回の長さを見比べよう。',
 [['batch','一度に調べる数',{all:'全部まとめる',two:'二つずつ',four:'四つずつ'}]],
 ({batch})=>{
  const total=gcReachable('cycle').length+Object.keys(gcCases.cycle.edges).length;
  const size={all:total,two:2,four:4}[batch];
  const work=Array.from({length:Math.ceil(total/size)},(_,i)=>Math.min(size,total-i*size));
  return [['仕事の合計',total+'手'],['止めるたびに行う仕事',work.join('、')+'手']];
 },[{batch:'all'},{batch:'two'},{batch:'four'}]);
const finish=measurement('次の係が今、作業台を使いたいそうです。棚の片付けを待つ場合と、手が空いた係が台を閉じて渡す場合を試そう。',
 [['policy','引き継ぐ時にすること',{wait:'箱を片付ける時まで台を開けたままにする',close:'今の仕事が終わった時に台を閉じる'}]],
 ({policy})=>[['次の係は今使えるか',policy==='wait'?'片付ける時まで待つ':'台が空き、引き継げる'],
  ['棚の中の箱','もう使わない箱でも、入口から目印が続く間は残る']],
 [{policy:'wait'},{policy:'close'}]);

export const workshopCollectionPlay={
 'workshop-collection-tradeoffs':changingConditions([arrows,choiceMethod,bins,finish]),
};
