import {runJoinedDefinitions} from './workshop-joined-definitions.js';
import {intervalCreate,intervalStep,intervalContains,intervalSound,intervalNonnegative} from './interval-widening.js';
import {measurement,changingConditions} from './workshop-measurements.js';

const places={start:'出発所',east:'東の小屋',west:'西の小屋',bridge:'橋'};
const road=['path','通る道',{east:'東へ向かう',west:'西へ向かう'}];
const route=path=>[places.start,places[path],places.bridge];
const joined=changingConditions([
  measurement('東の道から橋へ荷車を通そう。小屋から橋へ向かう道をつながない場合と、つなぐ場合を試し、西の道からも橋に着くか確かめてね。',
    [road,['join','小屋の先',{open:'橋へつなぐ',closed:'小屋で道を止める'}]],({path,join})=>{
      const stops=route(path);
      if(join==='closed')stops.pop();
      return [['通った場所',stops.join(' → ')],['橋への到着',stops.at(-1)===places.bridge?'着いた':'まだ']];
    },[{path:'east',join:'closed'},{path:'east',join:'open'},{path:'west',join:'open'}]),
  measurement('西から荷車が着きます。橋番の受け取り先が東の小屋のままでも札を読めるか試そう。着いた荷車の札を受け取るように変え、東から来た日も試してね。',
    [['path','通る道',{west:road[2].west,east:road[2].east}],
      ['pickup','受け取る札',{east:'東の小屋の札を待つ',arrived:'着いた荷車の札を受け取る'}]],({path,pickup})=>{
      const [, , ,cargo]=runJoinedDefinitions(path==='east',3);
      const accepted=pickup==='arrived'||path===pickup;
      return [['橋に着いた道',places[path]],['受け取った札',accepted?places[path]+'の札':'届いていない'],
        ['札に書かれた荷物',accepted?cargo:'まだ読めない']];
    },[{path:'west',pickup:'east'},{path:'west',pickup:'arrived'},{path:'east',pickup:'arrived'}]),
  measurement('橋番は、着いた札の荷物の数に、出発所で控えた数を足します。出発前に三つ積む日と何も積まない日に、東と西を通って比べよう。',
    [road,['cargo','出発前に積む数',{three:'三つ',none:'積まない'}]],({path,cargo})=>{
      const start=cargo==='three'?3:0;
      const [, , ,delivered,total]=runJoinedDefinitions(path==='east',start);
      return [['受け取った札',places[path]+'の札'],['札に書かれた荷物',delivered],
        ['出発前の控え',start],['橋で書いた合計',total]];
    },[{path:'east',cargo:'three'},{path:'west',cargo:'three'},{path:'east',cargo:'none'},{path:'west',cargo:'none'}]),
  measurement('東の道を使う日に、荷車が次に進む場所と、控えに書いた数字が使われる場所を調べます。出発所の数字は小屋でも橋でも使います。橋と直接つながるのはどの矢印かな。',
    [['origin','出発点',{start:places.start,east:places.east}],
      ['track','たどるもの',{road:'荷車の次の行き先',amount:'数字を使う場所'}]],({origin,track})=>{
      const edges=track==='road'?{start:[places.east],east:[places.bridge]}:
        {start:[places.east,places.bridge],east:[places.bridge]};
      const destinations=edges[origin];
      return [['矢印が指す場所',destinations.join('、')],['橋と直接つながる',destinations.includes(places.bridge)?'はい':'いいえ']];
    },[{origin:'start',track:'road'},{origin:'start',track:'amount'},{origin:'east',track:'road'}]),
]);

const claims=['claim','帳面の範囲',{bounded:'0から3まで',widened:'0以上で、上限なし',all:'下限も上限もなし'}];
const yesNo=value=>value?'はい':'いいえ';
function workUntil(task,budget){
  const duration=task==='once'?2:Infinity;
  let steps=0;
  while(steps<budget&&steps<duration)steps++;
  return {steps,finished:steps===duration};
}
const tally=changingConditions([
  measurement('工房の道具は、引き受けた作業が終わると合図の札を出します。二手で終わる作業に一手だけ時間を与えたあと、四手まで待とう。同じ動きを繰り返す作業でも四手試してね。',
    [['task','任せる作業',{once:'二手で仕上げる',repeat:'同じ動きを繰り返す'}],
      ['budget','待つ長さ',{one:'一手まで',four:'四手まで'}]],({task,budget})=>{
      const {steps,finished}=workUntil(task,budget==='one'?1:4);
      return [['道具が動いた回数',steps],['合図の札',finished?'届いた':'まだ届かない']];
    },[{task:'once',budget:'one'},{task:'once',budget:'four'},{task:'repeat',budget:'four'}]),
  measurement('玉を0粒から一粒ずつ四回足します。三粒までと書いた帳面に四粒は入るかな。上限なしに変え、下限まで外すと負の数が紛れ込むかも確かめよう。',
    [claims],({claim})=>{
      let count=0;
      for(let i=0;i<4;i++)count++;
      return [['足したあとの玉',count+'粒'],['玉4粒は範囲に入る',yesNo(intervalContains(claim,count))],
        ['数字−1も範囲に入る',yesNo(intervalContains(claim,-1))]];
    },[{claim:'bounded'},{claim:'widened'},{claim:'all'}]),
  measurement('玉を三粒まで見たところで、帳面の上限を一回ずつ更新するか、上限なしと書くかを選ぼう。もう一粒増える場合を調べて、帳面がまた変わるか比べてね。',
    [['mode','上限の書き方',{grow:'次に見た上限を書き足す',widen:'上限なしと書く'}]],({mode})=>{
      const state=intervalCreate();
      for(let i=0;i<3;i++)intervalStep(state,'expand');
      if(mode==='widen')intervalStep(state,'widen');
      const before=state.wide?'上限なし':state.round;
      intervalStep(state,state.wide?'verify':'expand');
      return [['書いてある上限',before],['次の上限',state.wide?'上限なし':state.round],
        ['次も同じ範囲',yesNo(state.stable)]];
    },[{mode:'grow'},{mode:'widen'}]),
  measurement('帳面から玉の数が0以上と言えるか調べます。負の数が範囲に入るかと、何粒でも増やせる道具の結果を含むかを別々に確かめてね。',
    [claims],({claim})=>{
      const includes=intervalSound(claim);
      return [['増やし続けても範囲に入る',yesNo(includes)],
        ['玉の数が0以上と分かる',includes&&intervalNonnegative(claim)?'はい':'この範囲からは言えない']];
    },[{claim:'bounded'},{claim:'widened'},{claim:'all'}]),
]);

export const workshopBridgesAndTally={
  'workshop-joined-definitions':joined,
  'workshop-bounded-claims':tally,
};
