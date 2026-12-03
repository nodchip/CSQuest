import {changingConditions,measurement,playEvents} from './workshop-measurements.js';

function permission(role,act){
  if(role==='visitor')return '台帳を読む許しがありません';
  if(act==='read')return '台帳の写しを渡しました';
  return role==='intake'?'注文を台帳に記しました':'書き込みは受付だけです';
}

const ledger=measurement('受付の係、集計の係、来訪者が台帳の窓口へ来ます。受付が注文を書く場合、集計が読んだり書こうとしたりする場合、来訪者が読む場合を試してね。',
  [['role','来た人',{intake:'受付の係',tally:'集計の係',visitor:'来訪者'}],
    ['act','頼み',{write:'注文の書き込み',read:'台帳の写し'}]],
  ({role,act})=>{
    const reply=permission(role,act);
    return [['返事',reply],['記した注文',(role==='intake'&&act==='write'?1:0)+'件']];
  },[{role:'intake',act:'write'},{role:'tally',act:'write'},{role:'tally',act:'read'},{role:'visitor',act:'read'}]);

const capacity={time:{total:5,need:1,unit:'刻'},cards:{total:6,need:2,unit:'枚'},shelf:{total:8,need:3,unit:'段'}};
function divide(total,demand,reserved){
  const tally=Math.min(demand,total-reserved);
  return {tally,free:total-tally};
}

const allocation=measurement('集計は、空いていれば作業台を五刻、手元の札を六枚、保管棚を八段使います。受付には一刻、札二枚、棚三段が要ります。足りないところごとに、集計が全部使う日と受付の分を先に残す日を比べよう。',
  [['resource','調べるもの',{time:'作業台の時間',cards:'手元の札',shelf:'保管棚'}],
    ['plan','割り振り',{open:'集計に空き全部を使わせる',reserve:'受付に必要な分を残す'}]],
  ({resource,plan})=>{
    const {total,need,unit}=capacity[resource];
    const {tally,free}=divide(total,total,plan==='reserve'?need:0);
    return [['集計が使う分',tally+unit],['受付の空き',free+unit],['受付の仕事',free>=need?'進めた':'待ち']];
  },Object.keys(capacity).flatMap(resource=>['open','reserve'].map(plan=>({resource,plan}))));

const cap={
  prompt:'工房の五刻のうち、集計の係が使えるのは一刻までと書いてください。上限だけが書かれた状態をいったん記します。次に集計がない日と、五刻分の集計がある日を回して、使った時間をそれぞれ記しましょう。',
  controls:{set:'五刻のうち一刻までと書く',light:'集計がない日を回す',full:'五刻分の集計がある日を回す',reset:'記録を空にする'},
  start:()=>({limit:null,used:null,report:null}),
  send(s,a){
    if(a==='reset')return {limit:null,used:null,report:null,note:'記録を空に戻しました。'};
    if(a==='set')return {...s,limit:1,used:null,report:null,note:'集計全体の上限を台帳に記しました。'};
    if(s.limit===null)return {...s,note:'まず上限を台帳に記しましょう。'};
    const report=a==='light'?0:5;
    return {...s,report,used:Math.min(s.limit,report),note:'一日の作業台を回して、集計の利用時間を記録しました。'};
  },
  read:s=>[['記した上限',s.limit===null?'まだ書いていない':'集計全体で'+s.limit+'刻'],
    ['集計に使った時間',s.used===null?'まだ回していない':s.used+'刻']],
  checks:{'上限を書いても利用時間はまだ分からない':s=>s.limit===1&&s.used===null,
    '集計がなければ一刻も使わない':s=>s.report===0&&s.used===0,
    '五刻分の集計があっても一刻まで':s=>s.report===5&&s.used===1},
};

const review={
  prompt:'受付の係に新しい注文を預け、集計の係にも変更を頼んでもらいます。台を一日回し、集計で時間を使い切ったときの台帳を記しましょう。次は受付の一刻を残し、台帳を書き換えられる人は変えずに仕事を進めます。',
  controls:{submit:'受付が新しい注文を預かる',deny:'集計の係からの変更を受け付けるか確かめる',
    reserve:'受付の一刻を取っておく',tick:'工房の一日を進める',reset:'注文がない朝に戻す'},
  start:()=>({reserved:false,order:'empty',checked:false,denied:0,written:0,tally:null}),
  send(s,a){
    if(a==='reset')return {...review.start(),note:'注文の入る前へ戻しました。'};
    if(a==='submit'&&s.order==='empty')return {...s,order:'waiting',note:'新しい注文を預かりました。受付の台が空くまで待ちます。'};
    if(a==='deny'){
      if(s.denied)return {...s,note:'先ほど差し戻したことを控えに記しています。'};
      const reply=permission('tally','write');
      return {...s,denied:1,note:reply+'。集計は写しを読めます。'};
    }
    if(a==='reserve')return {...s,reserved:true,note:'受付が使う一刻を取っておきます。'};
    if(a==='tick'){
      const {free,tally}=divide(5,5,s.reserved?1:0);
      const write=s.order==='waiting'&&free>0;
      return {...s,checked:true,tally,order:write?'written':s.order,written:s.written+Number(write),
        note:write?'受付の係が注文を台帳に記しました。':s.order==='waiting'?'台が空かず、受付の注文が残りました。':'工房の一日を回しました。'};
    }
    return {...s,note:'受付には、すでに注文が預けられています。'};
  },
  read:s=>[['受付の注文',s.order==='written'?'記入済み':s.order==='waiting'?'待ち':'まだ届いていない'],
    ['集計が使った時間',s.tally===null?'まだ回していない':s.tally+'刻'],['差し戻しの記録',s.denied+'件'],['台帳への記入',s.written+'件']],
  checks:{'記入の許しを守っても時間がなければ注文は待つ':s=>s.checked&&!s.reserved&&s.denied===1&&s.order==='waiting',
    '受付の時間を残すと台帳に正しい一件だけが入る':s=>s.reserved&&s.denied===1&&s.written===1&&s.tally===4},
};

const conditions=changingConditions([ledger,allocation]);
const events=playEvents([cap,review]);
const at=i=>i<2?conditions:events;
const pos=i=>i%2;
export const workshopProtectedIntake={
  'workshop-keep-the-access-paths-safe':{
    prompts:[...conditions.prompts,...events.prompts],
    start:i=>at(i).start(pos(i)),
    controls:i=>at(i).controls(pos(i)),
    apply:(s,a,i)=>at(i).apply(s,a,pos(i)),
    view:(s,i)=>at(i).view(s,pos(i)),
    complete:(i,s)=>at(i).complete(pos(i),s),
    pending:(i,s)=>at(i).pending(pos(i),s),
  },
};
