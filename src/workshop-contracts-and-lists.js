import {changingConditions,measurement} from './workshop-measurements.js';

const coinCases={rift:[1,3,4],plain:[1,2,4]};
const amounts={six:'六枚ぶん',eight:'八枚ぶん'};
function coinPlan(denoms,target,rule){
  if(rule==='largest'){
    const coins=[];
    for(const coin of [...denoms].reverse())while(target>=coin){
      target-=coin;coins.push(coin);
    }
    return coins;
  }
  const best=[[]];
  for(let value=1;value<=target;value++){
    const next=denoms.filter(denom=>denom<=value).map(denom=>[denom,...best[value-denom]]);
    best.push(next.reduce((prior,item)=>prior.length<=item.length?prior:item));
  }
  return best[target];
}
const spendCoins=measurement('1、3、4の札を使って、六枚ぶんを渡します。大きい札から使う場合と、少ない枚数を探した場合で、合計と枚数を照合してね。',
  [['money','札にある数',{rift:'1と3と4',plain:'1と2と4'}],['total','用意する量',amounts],['rule','札を選ぶ規則',{largest:'大きい札から使う',fewest:'少ない枚数を調べる'}]],({money,total,rule})=>{
    const goal=total==='six'?6:8,coins=coinPlan(coinCases[money],goal,rule);
    return [['選んだ札',coins.join('、')],['選んだ枚数',coins.length],['札の数を足したもの',coins.reduce((a,b)=>a+b,0)]];
  },[{money:'rift',total:'six',rule:'largest'},{money:'rift',total:'six',rule:'fewest'},{money:'plain',total:'six',rule:'largest'},
    {money:'plain',total:'six',rule:'fewest'}]);
const hours={A:[1,4],B:[2,3],C:[3,5],D:[5,6]};
function findShifts(method){
  const entries=Object.entries(hours);
  const ordered=entries.sort(([,a],[,b])=>method==='start'?a[0]-b[0]:method==='long'?(b[1]-b[0])-(a[1]-a[0]):a[1]-b[1]);
  let end=0;
  const hired=[];
  for(const [name,[a,b]] of ordered){
    if(a<end)continue;
    hired.push(name);
    end=b;
  }
  return hired;
}
const shifts=measurement('仕事が重ならないようにしながら、できるだけ多く引き受けます。早く始まる札、長い札、早く終わる札のどれから取るかを替えよう。',
  [['method','初めに取る仕事',{start:'始まるのが早い',long:'時間が長い',end:'終わるのが早い'}]],({method})=>{
    const hired=findShifts(method);
    return [['引き受けた仕事',hired.join('、')],['引き受けた件数',hired.length]];
  },['start','long','end'].map(method=>({method})));
const exchangeFirst=measurement('B、C、Dの三つを引き受けました。最初のBをAへ替えたときと、Bを使い続けたときに、後のCとDがそのまま入るか確かめよう。',
  [['first','最初に入れる札',{B:'仕事B、2から3',A:'仕事A、1から4'}]],({first})=>{
    let end=0;
    const kept=[];
    for(const id of [first,'C','D']){
      const [start,finish]=hours[id];
      if(start>=end){
        kept.push(id);
        end=finish;
      }
    }
    return [['そのまま引き受けられた仕事',kept.join('、')],['予定が重なった仕事',kept.includes('C')?'なし':'C']];
  },[{first:'B'},{first:'A'}]);

const originalCards=[7,3,9,3,2];
const cartPairs={original:'元の順で全ての二枚を照合する',organized:'小さい順に並べて隣だけ照合する',wrong:'元の順のまま隣だけ照合する'};
function countDuplicates(method){
  const data=[...originalCards];
  let repairs=0;
  if(method==='organized')data.sort((a,b)=>{repairs++;return a-b;});
  let readings=0;
  const overlaps=new Set();
  for(let i=0;i<data.length-1;i++){
    for(let j=i+1;j<(method==='original'?data.length:i+2);j++){
      readings++;
      if(data[i]===data[j])overlaps.add(data[i]);
    }
  }
  return {data,repairs,readings,overlaps:[...overlaps]};
}
const checkTwins=measurement('同じ番号を書いた札が離れて置かれています。元の順、隣を見ただけの場合、小さい順に並べた場合の三つを試し、同じ札を見つけてね。',
  [['method','札の見かた',cartPairs]],({method})=>{
    const found=countDuplicates(method);
    return [['札の順',found.data.join('、')],['同じ番号',found.overlaps.join('、')||'見つからなかった'],['照合した組',found.readings],
      ['並べる時に比べた回数',found.repairs]];
  },Object.keys(cartPairs).map(method=>({method})));
function arrangeShelf(list){
  const shelf=[], swaps=[];
  for(const number of list){
    let child=shelf.length;
    shelf.push(number);
    while(child){
      const parent=Math.floor((child-1)/2);
      if(shelf[parent]<=shelf[child])break;
      swaps.push([shelf[parent],shelf[child]]);
      [shelf[parent],shelf[child]]=[shelf[child],shelf[parent]];
      child=parent;
    }
  }
  return {shelf,swaps};
}
const smallShelf=measurement('小さい番号の札をすぐ渡せるように、上の段には下の段より大きい番号を置かない棚を作ります。番号1を足した場合も、いちばん上を調べてね。',
  [['method','札の置き方',{row:'空いている順に置く',shelf:'小さい札を上に動かす'}],['add','あとで来た札',{none:'追加なし',one:'番号1を足す'}]],({method,add})=>{
    const list=add==='none'?originalCards:[...originalCards,1];
    const model=method==='row'?{shelf:list,swaps:[]}:arrangeShelf(list);
    return [['札が並ぶ順',model.shelf.join('、')],['いちばん上にある数',model.shelf[0]],['札を交換した回数',model.swaps.length],
      ['最も小さい数と照合',model.shelf[0]===Math.min(...list)?'同じ':'違う']];
  },[{method:'row',add:'none'},{method:'shelf',add:'none'},{method:'shelf',add:'one'}]);
const shelfFee=measurement('同じ札の山について、最も小さい数を一度だけ聞かれる日と、何度も聞かれる日があるよ。棚を作る時の仕事と聞かれた時の仕事を合わせて比べよう。',
  [['method','札の置き方',{row:'並びを変えない',shelf:'小さい札を上へ動かす'}],['asks','同じ山の一番小さい数を聞く回数',{'1':'一回','6':'六回'}]],({method,asks})=>{
    // In this model, count each placement and swap, then count how many cards are read.
    const plan=arrangeShelf(originalCards);
    const preparation=method==='shelf'?plan.shelf.length+plan.swaps.length:0;
    return [['並べる仕事',preparation],['一回読む仕事',method==='shelf'?1:originalCards.length],
      ['すべての仕事',preparation+Number(asks)*(method==='shelf'?1:originalCards.length)]];
  },['row','shelf'].flatMap(method=>[1,6].map(asks=>({method,asks}))));

function common(a,b){
  while(b)[a,b]=[b,a%b];
  return a;
}
const lanternPeriods={a:[12,18],b:[8,12]};
const together=measurement('二つの鐘が同じ刻に鳴る最初の時を知りたいよ。両方の刻を割れる数を求め、掛け合わせたとき重ねて数えた分を取り除こう。',
  [['pair','鐘の二つの間隔',{a:'12刻と18刻',b:'8刻と12刻'}]],({pair})=>{
    const [a,b]=lanternPeriods[pair],gcd=common(a,b);
    return [['両方を割れる最大の数',gcd],['両方が鳴る最初の刻',a/gcd*b]];
  },[{pair:'a'},{pair:'b'}]);
const vertices=['A','B','C','D'];
const trailChoices={a:['B','D'],b:['B','C'],c:['A','D'],d:['A','C']};
const trailLabels={a:'BとDに目印',b:'BとCに目印',c:'AとDに目印',d:'AとCに目印'};
const edges=[['A','B'],['B','C'],['C','D']];
function trailCheck(selected){
  const open=edges.filter(edge=>edge.every(vertex=>!selected.includes(vertex)));
  const free=vertices.filter(vertex=>!selected.includes(vertex));
  return {free,open};
}
const setTrails=measurement('AからDまで三本の道があります。どちらかの端に目印がある道は見張れます。反対に、目印を置かなかった所だけを残して、道がつながるか見てね。',
  [['trial','目印を置くところ',trailLabels]],({trial})=>{
    const state=trailCheck(trailChoices[trial]);
    return [['目印がないところ',state.free.join('、')],['見張れなかった道',state.open.map(edge=>edge.join('と')).join('、')||'なし']];
  },Object.keys(trailChoices).map(trial=>({trial})));
const fromLeftOut=measurement('道がつながらない場所の組から、目印を置く場所を決め直します。残った場所の組が約束に合う場合も合わない場合も、元の道を実際に調べてね。',
  [['mark','目印を残さない場所',{ac:'AとC',bc:'BとC',bd:'BとD'}]],({mark})=>{
    const left=[...mark.toUpperCase()],selected=vertices.filter(vertex=>!left.includes(vertex));
    const state=trailCheck(selected);
    return [['目印を置き直した所',selected.join('、')],['元の三本の道',state.open.length?'見張れない道がある':'すべて見張れた']];
  },['ac','bc','bd'].map(mark=>({mark})));

const shipment=[3,2,4,1,6];
function buildTotals(items){
  const totals=[0];
  for(const item of items)totals.push(totals.at(-1)+item);
  return totals;
}
const selectedRange={middle:[2,4],late:[3,5],first:[1,2]};
const rangeNames={middle:'二日目から四日目',late:'三日目から五日目',first:'一日目から二日目'};
const oldTotals=measurement('毎日届いた荷を数えます。一日目から積み上げた合計の札を二つ開き、知りたい日だけを求めて、直接足した数と照合しよう。',
  [['range','数える日',rangeNames]],({range})=>{
    const [from,until]=selectedRange[range],totals=buildTotals(shipment);
    return [['使った二つの合計の札',totals[until]+'と'+totals[from-1]],['その日だけの合計',totals[until]-totals[from-1]],
      ['その日を直接足した数',shipment.slice(from-1,until).reduce((a,b)=>a+b,0)]];
  },Object.keys(rangeNames).map(range=>({range})));
const storedCost=measurement('五日分のうち三日間の荷を何度も聞かれます。毎回その日だけ足す方法と、先に合計の帳面を作る方法で、見る札の数と作る手間を比べよう。',
  [['method','帳面',{row:'荷の数だけ書く',totals:'日ごとの合計も書く'}],['order','同じ三日間を聞かれた回数',{'1':'一回','8':'八回'}]],({method,order})=>{
    const before=method==='row'?0:shipment.length;
    const space=method==='row'?0:buildTotals(shipment).length;
    const per=method==='row'?3:2;
    return [['書き足した欄',space],['帳面の支度の仕事',before],['支度と読む仕事の合計',before+Number(order)*per]];
  },['row','totals'].flatMap(method=>[1,8].map(order=>({method,order}))));
const changeShipment=measurement('三日目の荷が、実は四つではなく七つだと分かりました。合計の札をそのまま使った場合と、必要なところを書き直した場合で、二日目から四日目の答えを比べよう。',
  [['state','帳面の直し方',{old:'三日目の荷だけを書き換えた',new:'合計に三日目を含む欄も書き換えた'}]],({state})=>{
    const stock=shipment.map((value,i)=>i===2?7:value);
    const old=buildTotals(shipment),newTotals=buildTotals(stock);
    const answer=state==='old'?old:newTotals;
    return [['書き直した合計の欄',old.filter((value,i)=>value!==answer[i]).length],
      ['帳面で出した合計',answer[4]-answer[1]],['現在の荷と照合',answer[4]-answer[1]===stock.slice(1,4).reduce((a,b)=>a+b,0)?'同じ':'古い値']];
  },[{state:'old'},{state:'new'}]);

export const workshopContractsAndLists={
  'workshop-check-whether-the-first-best-choice-stays-best':changingConditions([spendCoins,shifts,exchangeFirst]),
  'workshop-rearrange-the-list-before-looking-for-matches':changingConditions([checkTwins,smallShelf,shelfFee]),
  'workshop-use-a-known-solution-to-answer-a-different-question':changingConditions([together,setTrails,fromLeftOut]),
  'workshop-keep-running-totals-only-when-the-frequent-questions-pay-for-them':changingConditions([oldTotals,storedCost,changeShipment]),
};
