import {playEvents} from './workshop-measurements.js';

function placeOrder(stock,log,order){
  const prior=log[order.mark];
  if(prior)return prior.count===order.count?
    {stock,log,reply:'前と同じ控えを返した。',status:'repeat'}:
    {stock,log,reply:'同じ印なのに個数が違う。取り置く前に注文を聞き直す。',status:'conflict'};
  const accepted=order.count<=stock;
  const reply=accepted?order.count+'個を取り置いた。':'荷が足りないので取り置かなかった。';
  return {stock:accepted?stock-order.count:stock,log:{...log,[order.mark]:{count:order.count,accepted}},
    reply,status:accepted?'reserved':'unavailable'};
}
function orderRows(s){
  return [['倉に残った荷',s.stock+'個'],['取り置きの控え',
    Object.entries(s.log).filter(([,order])=>order.accepted).map(([label,order])=>label+' '+order.count+'個').join('、')||'なし'],
    ['返事',s.reply??'まだ受け付けていない。']];
}
const retry={
  prompt:'西で麦の印の注文を受け付けよう。返事を待った使いが東にも同じ札を届けます。最後に、麦の印は同じまま、4個の注文が届いたらどう応じるか見よう。',
  controls:{west:'西で麦の札の2個を受け付ける',east:'東に麦の札の2個が再び届く',changed:'東に麦の札の4個が届く',reset:'倉に五つある時に戻る'},
  start:()=>({stock:5,log:{},status:null}),
  send(s,a){
    if(a==='reset')return retry.start();
    return placeOrder(s.stock,s.log,{mark:'麦',count:a==='changed'?4:2});
  },
  read:orderRows,
  checks:{'麦の札の2個を取り置き、倉に3個残ることを記す':s=>s.status==='reserved'&&s.stock===3,
    '同じ札が届いても前の控えを返し、倉の数が変わらないことを記す':s=>s.status==='repeat'&&s.stock===3,
    '印が同じで個数が異なる注文を保留する':s=>s.status==='conflict'&&s.stock===3},
};
const confirm={
  prompt:'倉には3個あります。星の札は4個を求めています。在庫と控えを一緒に確認しよう。次は、月の札で残り3個を取り置こう。',
  controls:{over:'星の札で4個を頼む',fits:'月の札で3個を頼む',confirm:'受け取った札と倉の数を照らし合わせる',reset:'倉に3個ある時に戻る'},
  start:()=>({stock:3,log:{},pending:null,status:null}),
  send(s,a){
    if(a==='reset')return confirm.start();
    if(a!=='confirm')return {...s,pending:a,status:null,reply:'受け取った札を確認台に置いた。'};
    if(!s.pending)return {...s,reply:'先に注文札を受け取ろう。'};
    const order=s.pending==='over'?{mark:'星',count:4}:{mark:'月',count:3};
    return {...placeOrder(s.stock,s.log,order),pending:null};
  },
  read:s=>[...orderRows(s),['確認台の札',s.pending==='over'?'星の札 4個':s.pending==='fits'?'月の札 3個':'なし']],
  checks:{'星の札は荷が足りず、倉に3個残ることを記す':s=>s.status==='unavailable'&&s.stock===3&&s.log['星']?.accepted===false,
    '月の札の3個を取り置き、倉の数と控えが合う':s=>s.status==='reserved'&&s.stock===0&&s.log['月']?.accepted===true},
};
const fair={
  prompt:'祭りの模型で銀貨を二度払おう。袋に3枚、支払いは一回2枚です。その後、閉じている城門を通る場合と、先に開けた場合を試そう。',
  controls:{pay:'道具屋に銀貨を2枚払う',payAgain:'次の店にも銀貨を2枚払う',open:'城門を開ける',cross:'城門を通る',reset:'祭りの始めに戻る'},
  start:()=>({coins:3,short:false,open:false,crossed:false,report:'まだ通っていない。',note:''}),
  send(s,a){
    if(a==='reset')return fair.start();
    if(a==='open')return {...s,open:true,note:'門を開けた。'};
    if(a==='cross')return {...s,crossed:s.open,report:s.open?'門を通った。':'門は閉まっていて通れない。'};
    if(s.coins<2)return {...s,short:true,note:'残り1枚では払えない。'};
    return {...s,coins:s.coins-2,note:'2枚を払った。'};
  },
  read:s=>[['袋に残った銀貨',s.coins+'枚'],['店の返事',s.note],['門の様子',s.open?'開いている':'閉まっている'],['通った結果',s.report]],
  checks:{'残りが足りない店では銀貨を引かない':s=>s.short&&s.coins===1,
    '門が閉まっているうちは通れない':s=>!s.open&&s.report==='門は閉まっていて通れない。',
    '門を開けてから通る':s=>s.open&&s.crossed},
};

const values=[2,6,10];
const courier={
  prompt:'荷の数を書いた札を一枚ずつ届け、数える係に読んでもらいます。一枚だけ読んだ時に平均を出せるか試し、残りの札も渡そう。',
  controls:{deliver:'次の札を用意して届ける',receive:'届いた札を一枚読んで合計に足す',average:'三枚の平均を出す',reset:'札が届く前に戻る'},
  start:()=>({delivered:0,queue:[],count:0,total:0,average:null,early:false}),
  send(s,a){
    if(a==='reset')return courier.start();
    if(a==='deliver')return s.delivered<values.length?{...s,delivered:s.delivered+1,queue:[...s.queue,values[s.delivered]],
      note:'荷の数を書いた札を届けた。'}:{...s,note:'すべての札を届けた。'};
    if(a==='receive'){
      if(!s.queue.length)return {...s,note:'まだ読める札は届いていない。'};
      return {...s,queue:s.queue.slice(1),count:s.count+1,total:s.total+s.queue[0],early:false,note:'届いた札を読み、合計に足した。'};
    }
    return s.count===values.length?{...s,average:s.total/s.count,note:'三枚そろったので平均を出した。'}:
      {...s,early:true,note:'三枚そろうまで平均を出さない。'};
  },
  read:s=>[['読んでいない札',s.queue.length+'枚'],['数えた札',s.count+'枚'],['合計',String(s.total)],
    ['確定した平均',String(s.average??'未確定')],['今の様子',s.note??'まだ札を受け取っていない。']],
  checks:{'一枚だけ読んだ時は平均を確定できない':s=>s.count===1&&s.early,
    '札を三枚数えて合計18と平均6を出す':s=>s.count===3&&s.total===18&&s.average===6},
};
const base=2n**55n;
const baseLabel='3京 6028兆 7970億 1896万 3968';
const bigValues=values.map(value=>base+BigInt(value));
const accuracy={
  prompt:'三枚に同じ大きな基準より2、6、10だけ大きい数を書きました。端の桁が丸まる道具と、最後の桁まで残せる道具で、平均が基準よりどれだけ増えるか調べよう。',
  controls:{ordinary:'端の桁が丸まる道具を使う',exact:'最後の桁まで残せる道具を使う',measure:'三枚を足して平均を出す'},
  start:()=>({tool:'ordinary',result:null}),
  send(s,a){
    if(a!=='measure')return {tool:a,result:null,note:'計算する道具を替えた。'};
    const exact=s.tool==='exact';
    const recorded=exact?bigValues:bigValues.map(value=>Number(value));
    const mean=exact?recorded.reduce((sum,value)=>sum+value,0n)/BigInt(recorded.length):
      BigInt(recorded.reduce((sum,value)=>sum+value,0)/recorded.length);
    return {...s,result:{offsets:recorded.map(value=>String(BigInt(value)-base)),offset:String(mean-base)},note:'道具に残った数を足して、三枚で割った。'};
  },
  read:s=>[['共通の基準',baseLabel],['札に書いた差',values.join('、')],
    ['道具に残った差',s.result?.offsets.join('、')??'未確認'],['基準からの増え方',s.result?.offset??'未確認']],
  checks:{'端の桁が落ちた道具の平均を記す':s=>s.tool==='ordinary'&&s.result?.offset==='0',
    '最後の桁まで残すと平均が基準より6大きいことを記す':s=>s.tool==='exact'&&s.result?.offset==='6'},
};
const timing={
  prompt:'札を作る、運ぶ、集計する時間を見ます。一人で続ける時と、札を一枚ずつ運んで二人で分ける時を、数の小さい札と大きい札でそれぞれ比べよう。',
  controls:{small:'数の小さい札を使う',large:'数の大きい札を使う',local:'同じ場所で一人が受け持つ',split:'二人に分けて札を運ぶ',measure:'三枚を集め終えるまでの時間を測る'},
  start:()=>({size:'small',style:'local',result:null}),
  send(s,a){
    if(a!=='measure')return {...s,[a==='small'||a==='large'?'size':'style']:a,result:null,note:'集め方か札を替えた。'};
    const [create,carry,collect]=s.size==='small'?[1,3,1]:[3,5,4];
    let ready=0,delivered=0,done=0;
    for(let card=0;card<values.length;card++){
      if(s.style==='local'){
        done+=create+collect;
        continue;
      }
      ready+=create;
      delivered=Math.max(ready,delivered)+carry;
      done=Math.max(delivered,done)+collect;
    }
    return {...s,result:{time:done,create,carry:s.style==='split'?carry:0,collect},
      note:'三枚を用意して集計した。'};
  },
  read:s=>[['札の数',s.size==='small'?'小さい数':'大きい数'],['集め方',s.style==='local'?'一人':'二人'],
    ...(s.result?[['一枚にかかる刻','用意 '+s.result.create+'、運び '+s.result.carry+'、集計 '+s.result.collect],
      ['全部で',s.result.time+'刻']]:[['全部で','未確認']])],
  checks:{'小さい数を一人で集計した時の時間を記す':s=>s.size==='small'&&s.style==='local'&&s.result!==null,
    '小さい数を二人で集計した時の時間を記す':s=>s.size==='small'&&s.style==='split'&&s.result!==null,
    '大きい数を一人で集計した時の時間を記す':s=>s.size==='large'&&s.style==='local'&&s.result!==null,
    '大きい数を二人で集計した時の時間を記す':s=>s.size==='large'&&s.style==='split'&&s.result!==null},
};

export const workshopOrdersAndMeansExperiments={
  'workshop-accept-each-warehouse-order-only-once':playEvents([retry,confirm,fair]),
  'workshop-average-deliveries-of-small-and-very-large-values':playEvents([courier,accuracy,timing]),
};
