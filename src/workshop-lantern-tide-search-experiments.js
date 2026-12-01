import {changingConditions,measurement} from './workshop-measurements.js';
import {colorGrid} from './workshop-graphics-experiments.js';

const dark=[39,50,64],blue=[113,171,222],gold=[224,179,99];
const desired='1011';
const parents={A:'1001',B:'0111',C:'1101'};
const show=pattern=>[...pattern].map(bit=>bit==='1'?'灯':'消').join('・');
const score=pattern=>[...pattern].filter((bit,index)=>bit===desired[index]).length;
const patternReading=pattern=>show(pattern)+'（'+score(pattern)+'点）';
function combine(left,right,cut) {
  return left.slice(0,cut)+right.slice(cut);
}
function flip(pattern,index) {
  return pattern.slice(0,index)+(pattern[index]==='1'?'0':'1')+pattern.slice(index+1);
}
const designs={A:'甲の札',B:'乙の札',C:'丙の札'};
const patternPictures=patterns=>colorGrid(patterns.flatMap(pattern=>[...pattern].map(bit=>bit==='1'?gold:dark)),4,
  '上が祭りでそろえたい灯り、下が試した札。どの灯りが合ったかは下の記録でも分かります。',22);
function samplePatterns(method,start) {
  if(method==='all'){
    return Array.from({length:16},(_,value)=>value.toString(2).padStart(4,'0'));
  }
  const [first,second]=start==='AB'?[parents.A,parents.B]:[parents.A,parents.C];
  return [first,second,combine(first,second,2),combine(second,first,2)];
}
const lantern=changingConditions([
  measurement('祭りの灯りを、左から「灯す、消す、灯す、灯す」にそろえたいそうです。三人が持ってきた札を灯りに写し、同じ場所が何か所あるか数えます。',[
    ['card','台に置く札',designs],
  ],({card})=>[['灯りの並び',patternReading(parents[card])],['違う場所',[...parents[card]].flatMap((bit,i)=>bit!==desired[i]?[i+1]:[]).join('、')+'番目']],
  [{card:'A'},{card:'B'},{card:'C'}],({card})=>patternPictures([desired,parents[card]])),
  measurement('甲と乙の札を真ん中で切って、左右をつなぎ替えます。どちらを左に置くか変えて点を数えましょう。甲の札の灯りを一つ裏返した場合も試します。',[
    ['edit','札に加える手入れ',{combineA:'甲の左と乙の右をつなぐ',combineB:'乙の左と甲の右をつなぐ',flip3:'甲の三番目を裏返す',flip1:'甲の一番目を裏返す'}],
  ],({edit})=>{
    const result=edit==='combineA'?combine(parents.A,parents.B,2):edit==='combineB'?combine(parents.B,parents.A,2):
      flip(parents.A,edit==='flip3'?2:0);
    return [['できた札',patternReading(result)]];
  },[{edit:'combineA'},{edit:'combineB'},{edit:'flip3'},{edit:'flip1'}]),
  measurement('全部の並びを点検すると札は十六枚あります。もとの二枚とつなぎ替えた二枚に絞る場合は、どの二枚から始めるかでも結果が変わります。点検した枚数と、一番よかった点を比べましょう。',[
    ['method','点検する札',{all:'すべての並び',sample:'もとの二枚とつなぎ替えた二枚'}],
    ['start','最初に選んだ二枚',{AB:'甲と乙',AC:'甲と丙'}],
  ],({method,start})=>{
    const tested=samplePatterns(method,start);
    const winner=tested.reduce((best,pattern)=>score(pattern)>score(best)?pattern:best);
    return [['点検した枚数',tested.length+'枚'],['点検した中で一番の札',patternReading(winner)]];
  },[{method:'all',start:'AB'},{method:'sample',start:'AB'},{method:'sample',start:'AC'}]),
]);

const accept=(change,temperature)=>change<=0?1:Math.exp(-change/temperature);
function crossRidge(temperatures,draws) {
  const names=['今いる谷','尾根の途中','向こうの谷','向こうの谷の先'];
  const effort=[2,4,0,3];
  let position=0,best=effort[0];
  const steps=[];
  for(const [step,temperature] of temperatures.entries()){
    const next=Math.min(position+1,effort.length-1);
    if(draws[step]<accept(effort[next]-effort[position],temperature))position=next;
    best=Math.min(best,effort[position]);
    steps.push(names[position]);
  }
  return {steps,current:effort[position],best};
}
const schedules={cold:[1,1,1],cooling:[4,2,1],warm:[4,4,4]};
const schedule=['schedule','歩く前に決める温度',{cold:'初めから温度1',cooling:'温度4、2、1と下げる',warm:'温度4のまま'}];
const dice=[[0.4,0.5,0.35],[0.7,0.5,0.35],[0.12,0.6,0.07]];
const ridge=changingConditions([
  measurement('どの道を試すか、工房の温度の目盛りとくじを使って決めます。荷の負担が2増える一歩を考えます。くじに当たる値は同じままで、最初の温度だけを変えて比べましょう。',[
    ['temperature','温度',{4:'高い温度4',1:'低い温度1'}],['draw','くじで出た数',{0.4:'0.40',0.1:'0.10'}],
  ],({temperature,draw})=>{
    const chance=accept(2,Number(temperature));
    return [['進む確率',(chance*100).toFixed(1)+'％'],['くじの結果',Number(draw)<chance?'尾根の途中へ進んだ':'谷にとどまった']];
  },[{temperature:4,draw:0.4},{temperature:1,draw:0.4},{temperature:1,draw:0.1}],({temperature,draw})=>
    colorGrid([blue,Number(draw)<accept(2,Number(temperature))?gold:dark],2,'左は今いる谷、右は尾根の途中。くじで進めたかは下に表示します。',25)),
  measurement('今いる谷から尾根へ上がると、負担は2から4へ増えます。その先には負担0の谷があります。温度の下げ方を変え、同じくじを三回引いて、どこで止まるか試しましょう。',[
    schedule,
  ],({schedule})=>{
    const result=crossRidge(schedules[schedule],dice[0]);
    return [['くじを引くたびにいた場所',result.steps.join(' → ')],['最後の負担',result.current],['見つけた一番小さい負担',result.best]];
  },[{schedule:'cold'},{schedule:'cooling'},{schedule:'warm'}]),
  measurement('最初のくじだけでは、たまたま尾根を越えたか分かりません。違う三組のくじを使い、どの温度の決め方でも同じ回数だけ歩いて比べましょう。',[
    schedule,
  ],({schedule})=>{
    const reports=dice.map(draws=>crossRidge(schedules[schedule],draws));
    return [['試した回数',reports.length*3+'歩分'],['くじごとに最後の負担',reports.map(report=>report.current).join('、')],
      ['くじごとに見つけた一番小さい負担',reports.map(report=>report.best).join('、')]];
  },[{schedule:'cooling'},{schedule:'warm'},{schedule:'cold'}]),
]);

const sailing={calm:8,rough:0};
const weighted=(calm,rough,ratio)=>(calm*ratio+rough*(4-ratio))/4;
const odds=['odds','潮の見込み',{3:'四日のうち三日は穏やか',2:'四日のうち二日は穏やか'}];
const waitCart={calm:4,rough:5};
function deliveryPlan(trips,tide,cart) {
  if(trips===0)return {amount:0,next:'終了'};
  const later=available=>weighted(deliveryPlan(trips-1,'calm',available).amount,deliveryPlan(trips-1,'rough',available).amount,3);
  const sail=sailing[tide]+later(cart);
  const roll=cart?waitCart[tide]+later(false):-Infinity;
  return roll>sail?{amount:roll,next:'荷車を使う'}:{amount:sail,next:tide==='calm'?'船を出す':'今回は船を出せない'};
}
const tide=changingConditions([
  measurement('潮が穏やかなら船で荷を八つ運べます。荒れたら船は出ません。先に荷車を頼むといつも五つ運べます。潮の見込みを変え、どちらが平均で多く運ぶか確かめます。',[
    odds,['mode','先に頼むもの',{ship:'船',cart:'荷車'}],
  ],({odds,mode})=>{
    const [calm,rough]=mode==='ship'?[sailing.calm,sailing.rough]:[5,5];
    return [['穏やかな日',calm+'個'],['荒れた日',rough+'個'],['一日あたりの平均',weighted(calm,rough,Number(odds))+'個']];
  },[{odds:3,mode:'ship'},{odds:3,mode:'cart'},{odds:2,mode:'ship'},{odds:2,mode:'cart'}],({odds,mode})=>{
    const units=Array.from({length:4},(_,i)=>mode==='cart'?5:i<Number(odds)?sailing.calm:sailing.rough);
    return colorGrid(units.flatMap(amount=>Array.from({length:8},(_,i)=>i<amount?gold:dark)),8,
      '一段は一日、一枠は荷一つ。四日分の平均は下に表示します。',16);
  }),
  measurement('港には先に七つ分を予約できる便があります。潮を見てから選ぶと、船は穏やかなとき八つ、荷車は荒れたとき五つ運べます。潮の見込みを変え、待つほうがよい日を調べましょう。',[
    odds,['mode','便を選ぶ時刻',{wait:'潮を見てから、その日に多く運べる方を選ぶ',book:'先に七つ分の便を予約する'}],
  ],({odds,mode})=>{
    const [calm,rough]=mode==='book'?[7,7]:[Math.max(sailing.calm,waitCart.calm),Math.max(sailing.rough,waitCart.rough)];
    return [['穏やかな日',calm+'個'],['荒れた日',rough+'個'],['一日あたりの平均',weighted(calm,rough,Number(odds))+'個']];
  },[{odds:3,mode:'wait'},{odds:3,mode:'book'},{odds:2,mode:'wait'}]),
  measurement('船を使える機会はあと一回か二回です。荷車は今日一度しか使えません。いまの潮は分かり、次の潮は改めて四分の三で穏やかになります。残りの回数と荷車を使い終えたかを変え、運べる量を比べましょう。',[
    ['trips','残っている機会',{1:'一回',2:'二回'}],
    ['tide','いまの潮',{calm:'穏やか',rough:'荒れている'}],
    ['cart','荷車',{ready:'まだ使える',spent:'もう使った'}],
  ],({trips,tide,cart})=>{
    const {amount,next}=deliveryPlan(Number(trips),tide,cart==='ready');
    return [['いま取る手',next],['先の潮も見込んだ荷の平均',amount+'個']];
  },
  [{trips:1,tide:'rough',cart:'ready'},{trips:2,tide:'rough',cart:'ready'},
    {trips:2,tide:'calm',cart:'ready'},{trips:2,tide:'calm',cart:'spent'}]),
]);

export const workshopLanternTideSearchExperiments={
  'workshop-test-a-new-lantern-pattern-from-two-parent-patterns':lantern,
  'workshop-let-a-warmer-search-cross-the-ridge-before-cooling':ridge,
  'workshop-choose-a-plan-after-the-tide-can-change-it':tide,
};
