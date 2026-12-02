import {changingConditions, measurement, playEvents} from './workshop-measurements.js';

function sendTags(arrivals, size, limit=Infinity){
  let time=0;
  const deliveries=[];
  for(let first=0;first<arrivals.length;){
    const deadline=arrivals[first]+limit;
    let next=first+1;
    while(next<arrivals.length&&next-first<size&&arrivals[next]<=deadline)next++;
    const count=next-first;
    const ready=count===size||deadline===Infinity?arrivals[next-1]:deadline;
    time=Math.max(time,ready)+3+count;
    deliveries.push({count,time});
    first=next;
  }
  return deliveries;
}
const allTags=Array(256).fill(0);
const bundleField=['bundle','一束に入れる札',{'1':'1枚ずつ','16':'16枚ずつ'}];
const compareSizes=[{bundle:1},{bundle:16}];
function readDelivery(arrivals,size,limit){
  const deliveries=sendTags(arrivals, size, limit);
  const returned=deliveries.reduce((sum,batch)=>sum+batch.count,0);
  const last=deliveries.at(-1).time;
  return [['使いが出た回数',deliveries.length+'回'],['返事が届いた札',returned+'枚'],
    ['最初の返事',deliveries[0].time+'刻'],['最後の返事',last+'刻'],
    ['1刻あたりに届いた返事',(returned/last).toFixed(2)+'枚']];
}
const sending=[
  measurement('256枚の札はすべて手元にあります。1枚ずつと16枚ずつで使いを出し、何度の往復で全ての返事が届くか確かめよう。',
    [bundleField],({bundle})=>readDelivery(allTags,Number(bundle)),compareSizes),
  measurement('使いの往復は3刻、記録所で札を確かめるのには一枚1刻かかります。最初の返事が12刻以内、全部の返事が400刻以内に届く束の大きさを探そう。',
    [['bundle','一束に入れる札',{'4':'4枚ずつ','8':'8枚ずつ','16':'16枚ずつ'}]],
    ({bundle})=>{
      const deliveries=sendTags(allTags,Number(bundle));
      const first=deliveries[0].time, last=deliveries.at(-1).time;
      return [['最初の返事',first+'刻'],['最後の返事',last+'刻'],
        ['工房の希望',first<=12&&last<=400?'両方に間に合う':first>12?'最初の返事が遅い':'全部そろうのが遅い']];
    },[{bundle:4},{bundle:16},{bundle:8}]),
  measurement('札が一枚ずつ5刻おきに来ます。四枚がそろってから送る場合と、最初の札が届いて2刻たったら先に送る場合を比べよう。',
    [['rule','使いが出る時',{full:'四枚そろったら',deadline:'遅くとも、札を受け取って2刻たったら'}]],
    ({rule})=>readDelivery([0,5,10,15],4,rule==='deadline'?2:Infinity),[{rule:'full'},{rule:'deadline'}]),
];

const setupTime=4, checkTime=2, cleanupTime=1;
const orders=[7,8,9,10,11,12,13,14];
const prepare={
  prompt:'道具を棚から出し、作業台を支度しよう。台をそのまま使い、荷を二件調べよう。',
  controls:{setup:'台に道具を並べる',work:'次の荷を調べる',reset:'道具を棚に戻してやり直す'},
  start:()=>({ready:false,prepared:0,checked:[]}),
  send(s,action){
    if(action==='reset')return prepare.start();
    if(action==='setup')return s.ready?{...s,note:'道具はすでに出ている。'}:
      {...s,ready:true,prepared:s.prepared+1,note:'道具を並べた。'};
    if(!s.ready)return {...s,note:'荷を調べる前に台の支度をしよう。'};
    if(s.checked.length>=2)return {...s,note:'二件の荷を調べ終えた。'};
    const count=orders[s.checked.length];
    return {...s,checked:[...s.checked,count],note:count+'束と控えに書いた。'};
  },
  read:s=>[['支度をした回数',s.prepared+'回'],['調べ終えた荷',s.checked.length+'件'],
    ['控えた数',s.checked.join('、')||'まだない'],['今の様子',s.note??'道具は棚にある。']],
  checks:{'道具を一度そろえる':s=>s.prepared===1&&s.checked.length===0,
    '一度の支度で荷を二件調べる':s=>s.prepared===1&&s.checked.length===2},
};
const lifecycle={
  prompt:'支度は4刻、荷を一件調べるのは2刻、道具を戻すのは1刻です。一件ごとに片づける場合と、最後まで台を使い続ける場合を比べよう。',
  controls:{each:'一件ずつ支度して片づける',reuse:'同じ台を八件に使う',measure:'八件を調べて時間を測る'},
  start:()=>({plan:'each',result:null}),
  send(s,action){
    if(action!=='measure')return {plan:action,result:null,note:'台の使い方を変えた。'};
    const repeated=s.plan==='each', result={setup:0,work:0,cleanup:0,checked:[]};
    for(const [i,order] of orders.entries()){
      if(repeated||i===0)result.setup+=setupTime;
      result.work+=checkTime;
      result.checked.push(order);
      if(repeated||i===orders.length-1)result.cleanup+=cleanupTime;
    }
    return {...s,result,note:'八件を調べ、道具を棚に戻した。'};
  },
  read(s){
    const rows=[['台の使い方',s.plan==='each'?'一件ごとに支度':'八件に一度だけ支度']];
    if(!s.result)return [...rows,['かかった時間','未確認']];
    const {setup,work,cleanup,checked}=s.result;
    return [...rows,['道具の支度',setup+'刻'],['荷を確認',work+'刻'],['道具を棚に戻す',cleanup+'刻'],
      ['全体の時間',setup+work+cleanup+'刻'],['八件の控え',checked.join('、')]];
  },
  checks:{'一件ずつ支度する時の全体の時間を記す':s=>s.plan==='each'&&s.result!==null,
    '一度だけ支度する時の全体の時間を記す':s=>s.plan==='reuse'&&s.result!==null},
};
const clearBetween={
  prompt:'控えの札には、その台で数えた束が足されます。一件目は3束、二件目は5束です。前の数を残したまま調べた結果を記し、控えを消してから二件目をやり直そう。最後に、道具を棚へ戻そう。',
  controls:{first:'一件目の3束を数える',second:'二件目の5束を数える',clear:'控えの札の数を消す',
    returnTools:'道具を棚に返す',reset:'台を整えた所からやり直す'},
  start:()=>({number:0,first:false,second:null,ready:true,note:'道具を出してある。'}),
  send(s,action){
    if(action==='reset')return clearBetween.start();
    if(!s.ready)return {...s,note:'道具は棚へ返した。'};
    if(action==='returnTools')return {...s,ready:false,note:'道具を棚に返した。'};
    if(action==='clear')return {...s,number:0,second:null,note:'控えの札の数を消した。'};
    if(action==='first')return s.first?{...s,note:'一件目はもう数えた。'}:
      {...s,first:true,number:s.number+3,note:'一件目を数え、3束を足した。'};
    if(!s.first)return {...s,note:'一件目の荷を先に数えよう。'};
    if(s.second!==null)return {...s,note:'数え直す前に控えの札を消そう。'};
    const number=s.number+5;
    return {...s,number,second:number,note:'二件目を数え、控えに'+number+'束と書いた。'};
  },
  read:s=>[['二件目の控え',s.second===null?'まだない':s.second+'束'],
    ['道具の場所',s.ready?'作業台':'棚'],['今の様子',s.note]],
  checks:{'前の分を残すと二件目の数に混ざる':s=>s.second===8,
    '二件目の数を正しく控え、道具を返す':s=>s.second===5&&!s.ready},
};

export const workshopBundlesAndBenchesExperiments={
  'workshop-send-the-same-jobs-in-smaller-or-larger-bundles':changingConditions(sending),
  'workshop-reuse-a-workbench-instead-of-setting-it-up-for-each-order':playEvents([prepare,lifecycle,clearBetween]),
};
