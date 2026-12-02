import {divide,parcels,sum,workers} from './workshop-packet-load.js';
import {h,start,z} from './workshop-compute-places.js';
import {changingConditions,measurement} from './workshop-measurements.js';

const sizes={one:1,two:2,four:4,eight:8};
const descriptions=keys=>Object.fromEntries(keys.map(key=>[key,sizes[key]+'件ずつ']));
const delivery=[['size','一便に載せる件数',descriptions(['one','four','eight'])]];
function crossing(size){
  const groups=divide(parcels,sizes[size]),times=groups.map(group=>3+group.length);
  return {trips:groups.length,first:times[0],last:sum(times),items:groups.flat()};
}
const deliveries=measurement('向こう岸に八件の知らせを届けます。一便を出す準備に3刻、積んだ知らせ一件につきさらに1刻かかります。便に載せる数を替えて、何便で全部届くか調べよう。',
  delivery,({size})=>{
    const result=crossing(size);
    return [['出した便',result.trips+'便'],['便を出す準備',result.trips*3+'刻'],['届いた知らせ',result.items.length+'件']];
  },[{size:'one'},{size:'eight'}]);
const arrival=measurement('先に着いた便の知らせから読めます。便に載せる数を替え、最初の知らせが届く時点と、全件が着く時点を見よう。',
  delivery,({size})=>{
    const result=crossing(size);
    return [['最初の知らせ',result.first+'刻目'],['八件全部',result.last+'刻目']];
  },[{size:'one'},{size:'eight'},{size:'four'}]);
const teams=measurement('仕事をひとまとめにして、先に手が空く係へ順に渡します。初めの二件に6刻ずつ、残りの六件に1刻ずつかかり、各組の準備には2刻が必要です。二人への分け方を比べよう。',
  [['size','一組に入れる仕事',descriptions(Object.keys(sizes))]],
  ({size})=>{
    const [west,east]=workers(sizes[size]);
    return [['西の係が終わる時点',west+'刻目'],['東の係が終わる時点',east?east+'刻目':'担当なし'],['全員が終わる時点',Math.max(west,east)+'刻目']];
  },Object.keys(sizes).map(size=>({size})));
const deadlines={quick:{first:4,last:35},all:{first:11,last:11},both:{first:7,last:15}};
const decide=measurement('届け先ごとに締切が違います。最初の知らせを4刻目までに読む届け先、全部を11刻目までに受け取る届け先、最初を7刻目、全部を15刻目までに受け取る届け先に合う便を一つずつ出そう。',
  [['need','届け先の締切',{quick:'最初を4刻目までに',all:'全部を11刻目までに',both:'最初を7刻目・全部を15刻目までに'}],...delivery],
  ({size,need})=>{
    const result=crossing(size),limit=deadlines[need];
    return [['最初の知らせ',result.first+'刻目'],['八件全部',result.last+'刻目'],
      ['締切に間に合ったか',result.first<=limit.first&&result.last<=limit.last?'間に合った':'間に合わなかった']];
  },[{size:'eight',need:'quick'},{size:'one',need:'quick'},{size:'eight',need:'all'},{size:'four',need:'both'}]);

const tools={hall:'係を増やせる受付所',studios:'隣り合う二つの工房',mirror:'揺れを重ね合わせる鏡',lantern:'明るさを測る道の灯り'};
const jobs={counter:'混み具合が変わる受け付け',compute:'両方の結果を合わせる測量',
  phase:'揺れの向きが最後の印を変える仕事',road:'離れた所と話せない間も灯す道'};
const capabilities={hall:'係を増やす',studios:'結果を合わせる',mirror:'揺れを重ねる',lantern:'現地で灯す'};
const needs={counter:'係を増やす',compute:'結果を合わせる',phase:'揺れを重ねる',road:'現地で灯す'};
const stations=measurement('旅の支度には、受け付け、二人で行う測量、鏡の実験、道の灯りがあります。仕事をどこへ任せるか決め、必要なことができるか試そう。',
  [['job','引き受ける仕事',jobs],['station','任せる場所',tools]],
  ({job,station})=>[['その場所でできること',capabilities[station]],['仕事に要ること',needs[job]],
    ['仕事を引き受けられるか',capabilities[station]===needs[job]?'引き受けられる':'この場所では必要な仕事ができない']],
  [{job:'road',station:'hall'},{job:'counter',station:'hall'},{job:'compute',station:'studios'},
    {job:'phase',station:'mirror'},{job:'road',station:'lantern'}]);

const loads={four:4,seven:7,two:2},staff={one:1,two:2,three:3};
const counter=measurement('受け付けの係は一人で3件ずつ扱います。届いた数を替え、待つ人を残さず、必要以上に係を呼ばない人数を試そう。この受付所ではすぐに係を呼べます。',
  [['load','届いた仕事',{four:'4件',seven:'7件',two:'2件'}],['staff','呼ぶ係',{one:'1人',two:'2人',three:'3人'}]],
  ({load,staff:count})=>{
    const needed=Math.ceil(loads[load]/3),size=staff[count];
    return [['まだ待っている仕事',Math.max(0,loads[load]-size*3)+'件'],
      ['追加で呼ぶ係',Math.max(0,needed-size)+'人'],['戻せる係',Math.max(0,size-needed)+'人']];
  },[{load:'four',staff:'one'},{load:'four',staff:'two'},{load:'seven',staff:'three'},{load:'two',staff:'three'},{load:'two',staff:'one'}]);

const teamsCount={one:1,two:2},connectCost={near:2,far:5};
const links=measurement('測量は、共通の準備に4刻、測る仕事に8刻かかります。二人なら測る仕事を半分にできますが、最後に控えを合わせます。一人と、近くや遠くの工房で二人が測る場合の終了を比べよう。',
  [['people','測る人数',{one:'一人',two:'二人'}],['place','仕事場の距離',{near:'近い工房',far:'遠い工房'}]],
  ({people,place})=>{
    const workers=teamsCount[people],prep=4,measure=8/workers,joining=workers===1?0:connectCost[place];
    return [['共通の準備',prep+'刻'],['それぞれの測量',measure+'刻'],['控えを合わせる時間',joining+'刻'],['全体が終わる時点',prep+measure+joining+'刻目']];
  },[{people:'one'},{people:'two',place:'near'},{people:'two',place:'far'}]);

const manipulations={first:[h],again:[h,h],turn:[h,z,h]};
const mirror=measurement('鏡に最初は丸の印が出ています。「分ける」を一回、二回、二回の間に「片方の揺れを反対にする」を挟む場合を試そう。揺れを合わせてから丸と角のどちらが出やすいか調べます。',
  [['way','鏡に渡す手順',{first:'分ける',again:'分ける → 分ける',turn:'分ける → 片方の揺れを反対にする → 分ける'}]],
  ({way})=>{
    const [round,point]=manipulations[way].reduce((state,apply)=>apply(state),start);
    return [['丸の印',Math.round(round*round*100)+'%'],['角の印',Math.round(point*point*100)+'%']];
  },Object.keys(manipulations).map(way=>({way})));

const conditions={live:[true,true,true],outage:[true,false,false],restored:[true,false,true]};
const road=measurement('道の灯りは暗くなるとともり、点灯した回数だけを離れた受付へ知らせます。離れた受付につながらない間も、その場で決める場合と、返事を待つ場合の違いを調べよう。',
  [['rule','どこで灯りをともすか',{remote:'離れた受付の指示を待つ',nearby:'道のそばで明るさを見て決める'}],
    ['link','受付へのつながり',{live:'三回ともつながる',outage:'二回目からつながらない',restored:'二回目で切れ、三回目に戻る'}]],
  ({rule,link})=>{
    let local=0,pending=0,shared=0;
    const trail=conditions[link].map((online,index)=>{
      const lit=online||rule==='nearby';
      if(lit){
        local++;
        pending++;
      }
      if(online){shared+=pending;pending=0;}
      return [String(index+1)+'回目',lit?'灯りがともった':'指示が来ず点灯できない'];
    });
    return [...trail,['点灯した回数',local+'回'],['知らせた回数',shared+'回'],['まだ知らせていない回数',pending+'回']];
  },[{rule:'remote',link:'outage'},{rule:'nearby',link:'outage'},{rule:'nearby',link:'restored'}]);

export const workshopCapacityAndDelivery={
  'workshop-packet-load':changingConditions([deliveries,arrival,teams,decide]),
  'workshop-compute-places':changingConditions([stations,counter,links,mirror,road]),
};
