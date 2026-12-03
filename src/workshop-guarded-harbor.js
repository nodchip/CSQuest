import {availabilitySummary,missionOutcome} from './availability.js';
import {changingConditions,measurement,playEvents} from './workshop-measurements.js';

const boundary=measurement('工房の使い方を替えます。土台を共用する場合、部屋ごとに土台を置く場合、管理室と受付だけを共用する場合で、当番が手入れする所を確認しよう。',
  [['room','作り方',{shared:'土台を共用する部屋',separate:'別々の土台を持つ部屋',office:'管理室と受付を共用する部屋'}]],({room})=>{
    const care={shared:'共用の土台',separate:'台と道具を貸す仕掛け',office:'管理と受付の通り道'};
    return [['当番が手入れする所',care[room]]];
  },['shared','separate','office'].map(room=>({room})));

const rights=measurement('注文の台帳を読む鍵と、荷を受け取る鍵があります。それぞれを使い、台帳を読む、台帳を直す、荷を受け取る仕事を確かめよう。',
  [['key','渡す鍵',{ledger:'台帳を読む鍵',intake:'荷を受け取る鍵'}],
    ['task','試す仕事',{read:'注文を読む',edit:'台帳を書き替える',deliver:'荷を受け取る'}]],
  ({key,task})=>{
    const allowed={ledger:'read',intake:'deliver'}[key]===task;
    const success={read:'注文を読めた',deliver:'荷を受け取れた'};
    const denied={read:'注文を読む鍵がない',edit:'台帳を書き替える鍵がない',deliver:'荷を受け取る鍵がない'};
    return [['返事',allowed?success[task]:denied[task]]];
  },[{key:'ledger',task:'read'},{key:'ledger',task:'edit'},{key:'ledger',task:'deliver'},{key:'intake',task:'deliver'}]);

const startInspection=()=>({keys:['office','neighbor','read'],tested:{}});
const inspection={
  prompt:'渡す予定の鍵束で、管理室が開くか確かめて記そう。余分な鍵を外したら、管理室と隣の工房が開かず、注文の台帳は読めることを一つずつ確かめてね。',
  controls:{office:'管理室の鍵を確認する',neighbor:'隣の工房の鍵を確認する',read:'注文の台帳を読む',restrict:'注文の台帳の鍵だけ残す',reset:'最初の鍵束に戻す'},
  start:startInspection,
  send(s,a){
    if(a==='reset')return {...startInspection(),note:'最初の鍵束に戻しました。'};
    if(a==='restrict')return {keys:['read'],tested:{},note:'管理室と隣の工房の鍵を外しました。'};
    const allowed=s.keys.includes(a);
    const tested={...s.tested,[a]:allowed};
    return {...s,tested,note:allowed?'この鍵で確かめられました。':'この鍵束からは開けません。'};
  },
  read:s=>[['管理室',s.tested.office===undefined?'未確認':s.tested.office?'開けた':'開けない'],
    ['隣の工房',s.tested.neighbor===undefined?'未確認':s.tested.neighbor?'開けた':'開けない'],
    ['注文の台帳',s.tested.read===undefined?'未確認':s.tested.read?'読めた':'読めない']],
  checks:{'はじめの鍵では管理室も開いた':s=>s.tested.office===true,
    '台帳だけ読めることを確かめた':s=>s.tested.office===false&&s.tested.neighbor===false&&s.tested.read===true},
};
const tools=measurement('道具には仕事用の棚だけを貸せます。貸した棚と隣の棚を試した後、貸す範囲を広げた場合は届く棚がどう変わるか調べてね。',
  [['grant','道具に貸す棚',{work:'仕事用の棚だけ',both:'隣の棚も貸す'}],['shelf','道具を向ける棚',{work:'仕事用の棚',other:'隣の棚'}]],({grant,shelf})=>{
    const allowed=shelf==='work'||grant==='both';
    return [[shelf==='work'?'用意した棚':'隣の棚',allowed?(shelf==='work'?'動く':'道具が届いた'):'道具を動かせない']];
  },[{grant:'work',shelf:'work'},{grant:'work',shelf:'other'},{grant:'both',shelf:'other'}]);

const guardConditions=changingConditions([boundary,rights,tools]);
const guardEvents=playEvents([inspection]);
const guardType=i=>i===2?guardEvents:guardConditions;
const guardIndex=i=>[0,1,0,2][i];

const voyages=measurement('四刻の航海です。1刻目と4刻目に出発を試し、二つの灯りが途中で消えるか、それとも出発できないか確かめよう。',
  [['tower','港で使う灯り',{frequent:'短い停止が続く灯り',long:'最後にまとめて止まる灯り'}],['start','出発の時刻',{one:'1刻目',four:'4刻目'}]],({tower,start})=>{
    const {window,outcome}=missionOutcome(tower,start==='one'?1:4);
    const summary=availabilitySummary(tower);
    const result={success:'四刻灯った',interrupted:'途中で消えた',unavailable:'出発できなかった'}[outcome];
    return [['十二刻のうち灯った時間',summary.uptime+'刻'],['四刻の灯り',window.map(bit=>bit?'灯':'消').join('、')],['航海の結果',result]];
  },['frequent','long'].flatMap(tower=>['one','four'].map(start=>({tower,start}))));

const repair=measurement('元の灯りは止まると直すのに10刻かかります。早く直す、手入れして次までの時間を延ばす、予備に切り替える場合を試して、港が止まる時間と元の灯りの修理時間を比べよう。',
  [['plan','港の備え',{normal:'いつもの修理をする',fast:'修理を早める',prevent:'次に止まるまでの手入れを増やす',spare:'予備の灯りに切り替える'}]],({plan})=>{
    const fix=plan==='fast'?1:10;
    const interval=plan==='prevent'?24:12;
    return [['次に止まるまで',interval+'刻'],['港が使えない時間',(plan==='spare'?0:fix)+'刻'],['元の灯りの修理',fix+'刻']];
  },['normal','fast','prevent','spare'].map(plan=>({plan})));

const numbers=measurement('窓口が一時間閉まります。注文が少ない時間と、注文が多い時間で止まると、使えた時間と受けられた注文がどう変わるか見よう。',
  [['stop','閉める時刻',{quiet:'注文が少ない時刻',busy:'注文が多い時刻'}]],({stop})=>{
    const arrivals=Array(24).fill(40);
    arrivals[3]=30;
    arrivals[17]=90;
    const closedHour=stop==='quiet'?3:17;
    const total=arrivals.reduce((sum,n)=>sum+n,0);
    return [['窓口が開いた時間',(arrivals.length-1)+'／'+arrivals.length+'時間'],['受けられた注文',(total-arrivals[closedHour])+'／'+total+'件']];
  },[{stop:'quiet'},{stop:'busy'}]);

const startLight=()=>({step:0,last:null});
const lights={
  prompt:'まず灯りの返事を調べ、東が応えないことを記そう。東を切り離して予備を使い、保存した航路の案内を読んでから窓口を開けてね。',
  controls:{detect:'東の灯りの返事を調べる',isolate:'東を切り離して予備を使う',recover:'保存した航路の案内を開く',reopen:'港の案内を再開する',reset:'灯りを調べる前に戻す'},
  start:startLight,
  send(s,a){
    if(a==='reset')return {...startLight(),note:'港の灯りを調べる前に戻しました。'};
    const steps=['detect','isolate','recover','reopen'];
    if(steps[s.step]!==a)return {...s,note:'灯りの確認、切替え、案内の読取り、再開の順に進めよう。'};
    const last=['東の灯りが応えない','東を切り離して予備に替えた','保存した航路の案内を読めた','港の案内を再開した'][s.step];
    return {step:s.step+1,last,note:last+'。'};
  },
  read:s=>[['港が使う灯り',s.step<2?'東の灯り':'予備の灯り'],['返事',s.last??'まだ確認していない']],
  checks:{'返事がない灯りを見つけた':s=>s.step===1,'案内を取り戻して再開した':s=>s.step===4},
};

const lightConditions=changingConditions([voyages,repair,numbers]);
const lightEvents=playEvents([lights]);
const lightType=i=>i===3?lightEvents:lightConditions;
const lightIndex=i=>i===3?0:i;
export const workshopGuardedHarbor={
  'workshop-keep-the-host-and-each-guest-protected':{
    prompts:[boundary.prompt,rights.prompt,inspection.prompt,tools.prompt],
    start:i=>guardType(i).start(guardIndex(i)),
    controls:i=>guardType(i).controls(guardIndex(i)),
    apply:(s,a,i)=>guardType(i).apply(s,a,guardIndex(i)),
    view:(s,i)=>guardType(i).view(s,guardIndex(i)),
    complete:(i,s)=>guardType(i).complete(guardIndex(i),s),
    pending:(i,s)=>guardType(i).pending(guardIndex(i),s),
  },
  'workshop-keep-the-harbor-lights-available':{
    prompts:[voyages.prompt,repair.prompt,numbers.prompt,lights.prompt],
    start:i=>lightType(i).start(lightIndex(i)),
    controls:i=>lightType(i).controls(lightIndex(i)),
    apply:(s,a,i)=>lightType(i).apply(s,a,lightIndex(i)),
    view:(s,i)=>lightType(i).view(s,lightIndex(i)),
    complete:(i,s)=>lightType(i).complete(lightIndex(i),s),
    pending:(i,s)=>lightType(i).pending(lightIndex(i),s),
  },
};
