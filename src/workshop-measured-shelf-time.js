import { changingConditions, measurement } from './workshop-measurements.js';

const readings = {
 steady: { wallStart:120, wallEnd:126, elapsed:6 },
 moved: { wallStart:120, wallEnd:116, elapsed:6 },
};
const clockField=['clock','控えに使う時計',{wall:'広場に時刻を知らせる時計',duration:'始めてから過ぎた時を測る時計'}];
const movement = measurement('棚を探す間、広場の時計が10刻戻された日がありました。同じ作業の長さを二つの時計で読んで、どの数字が欲しいか確かめよう。',
 [clockField,['adjust','広場の時計',{steady:'いつもどおり進んだ',moved:'探している間に10刻戻された'}]],
 ({clock,adjust})=>{
  const {wallStart,wallEnd,elapsed}=readings[adjust];
  const start=clock==='wall'?wallStart:0;
  const finish=clock==='wall'?wallEnd:elapsed;
  return [['始めに読んだ数',start+'刻'],['終わりに読んだ数',finish+'刻'],
   ['前後の差',finish-start+'刻']];
 },[{clock:'wall',adjust:'steady'},{clock:'wall',adjust:'moved'},{clock:'duration',adjust:'moved'}]);

const bench = {
 single:{label:'一枚ずつ測る', repetitions:1},
 batch:{label:'一度に2048枚を探す',repetitions:2048},
};

function timingFigure({method,phase}){
 return {
  caption:'この端末で、同じ棚を五回調べられます。',
  render(document){
   const area=document.createElement('div');
   const measure=document.createElement('button');
   measure.type='button';
   measure.textContent='この端末で、札を探す時間を測る';
   const outcome=document.createElement('p');
   outcome.setAttribute('role','status');
   measure.addEventListener('click',()=>{
    const clock=document.defaultView.performance;
    const count=bench[method].repetitions;
    const records=Array.from({length:1024},(_,i)=>i*2);
    const requests=Array.from({length:count},(_,i)=>(i*13)%2048);
    const makeShelf=()=>new Set(records);
    const lookup=shelf=>requests.reduce((total,key)=>total+Number(shelf.has(key)),0);
    const prepared=phase==='separate'?makeShelf():undefined;
    if(prepared)lookup(prepared);
    const observations=[];
    let matching=0;
    for(let n=0;n<5;n++){
     const start=clock.now();
     matching=lookup(prepared??makeShelf());
     observations.push(clock.now()-start);
    }
    const sorted=observations.toSorted((a,b)=>a-b);
    const middle=sorted[2];
    const phaseText=prepared?'棚をそろえてから測った':'棚をそろえる時間も測った';
    outcome.textContent=count+'枚を5回。各回 '+matching+'枚が見つかった。'+phaseText+
      '。測った長さは '+observations.map(time=>time.toFixed(3)).join('、')+'ミリ秒。'+
      '真ん中の長さは '+middle.toFixed(3)+'ミリ秒。'+
      'その一回を枚数で割ると一枚あたり '+(middle/count).toFixed(6)+'ミリ秒。';
   });
   area.append(measure,outcome);
   return area;
  },
 };
}
const repetition = measurement('一枚の札を探す時間は、時計に差が出ないことがあります。札をまとめて探すことと、棚をそろえる時間を入れるかを選び、測る範囲を変えよう。',
 [['method','測る札の枚数',Object.fromEntries(Object.entries(bench).map(([name,{label}])=>[name,label]))],
  ['phase','棚を用意する時間',{include:'棚をそろえ始めてから測る',separate:'棚をそろえた後に計る'}]],
 ({method,phase})=>[
  ['一回に探す札',bench[method].repetitions+'枚'],
  ['測る範囲',phase==='separate'?'棚を用意した後に、札を探し終わるまで':'棚を用意し始めて、札を探し終わるまで'],
  ['一枚あたりの目安','一回の長さを、その回に探した枚数で割る'],
 ],[{method:'single',phase:'include'},{method:'batch',phase:'include'},{method:'batch',phase:'separate'}],timingFigure);

export const measuredShelfTime={
 'workshop-measure-elapsed-time-with-a-monotonic-clock-and-repeat-small-operations':changingConditions([movement,repetition]),
};
