import {changingConditions,measurement} from './workshop-measurements.js';
import {workshopCanvasPicture as picture} from './workshop-observation-charts-experiments.js';

const roads=[['門','手当て所',9],['門','川橋',2],['川橋','手当て所',3],['門','峠',2],['峠','谷',2],['谷','手当て所',3]];
const routeNames={direct:'門 → 手当て所',bridge:'門 → 川橋 → 手当て所',ridge:'門 → 峠 → 谷 → 手当て所'};
const route=['route','通る道',routeNames];
const assessRoute=name=>{
  const towns=routeNames[name].split(' → ');
  const legs=towns.slice(1).map((end,i)=>roads.find(([start,finish])=>start===towns[i]&&finish===end));
  return {legs,total:legs.reduce((sum,leg)=>sum+leg[2],0)};
};
const compareRoads=measurement('手当て所に包帯を届けます。荷車が通る道を三つ試して、道の本数と着くまでの時間を比べよう。',
  [route],
  ({route:name})=>{
    const {legs,total}=assessRoute(name);
    return [['通った道',legs.length+'本'],['手当て所に着くまで',total+'分']];
  },
  [{route:'direct'},{route:'bridge'},{route:'ridge'}],
  ({route:name})=>picture('門から手当て所までの三つの道',ctx=>{
    const locations={'門':[45,86],'川橋':[180,39],'峠':[117,121],'谷':[231,121],'手当て所':[313,86]};
    const {legs}=assessRoute(name);
    for(const leg of roads){
      const [from,to]=leg;
      ctx.strokeStyle=legs.includes(leg)?'#9c6539':'#a8b9ac';
      ctx.beginPath();ctx.moveTo(...locations[from]);ctx.lineTo(...locations[to]);ctx.stroke();
    }
    for(const [place,[x,y]] of Object.entries(locations)){
      ctx.fillStyle='#29483a';ctx.fillRect(x-3,y-3,6,6);ctx.fillText(place,x-17,y+19);
    }
  }));

function findFastest(useTime,closed){
  const pending=[{place:'門',time:0,path:['門']}],seen=new Set(),order=[];
  while(pending.length){
    if(useTime)pending.sort((a,b)=>a.time-b.time);
    const current=pending.shift();
    if(seen.has(current.place))continue;
    seen.add(current.place);order.push(current.place);
    if(current.place==='手当て所')return {...current,order};
    for(const [from,to,time] of roads){
      if(from===current.place&&!(closed&&to==='川橋'))pending.push({place:to,time:current.time+time,path:[...current.path,to]});
    }
  }
}
const dispatch=measurement('門の帳面には、隣へ進む道と時間が書いてあります。先に帳面に載った行き先から見ていく場合と、今分かっている到着時刻が早い行き先から確かめる場合を動かそう。',
  [['mode','確かめる順',{queue:'帳面で先に見つけた順',time:'早く着ける場所から'}]],
  ({mode})=>{
    const found=findFastest(mode==='time',false);
    return [['調べた場所の順',found.order.join(' → ')],['見つけた道',found.path.join(' → ')],['到着まで',found.time+'分']];
  },
  [{mode:'queue'},{mode:'time'}]);
const report=measurement('川橋へ入る道が雨で閉じました。雨の前の道を使えるか確認したあと、通れる道だけで時間を調べ直そう。',
  [['report','案内に使う知らせ',{earlier:'雨の前の案内',check:'雨の後に道を調べ直す'}]],
  ({report})=>{
    const old=findFastest(true,false);
    const selected=report==='earlier'?old:findFastest(true,true);
    return [['荷車が向かう道',selected.path.join(' → ')],['雨の後に通れるか',selected.path.includes('川橋')?'橋の手前で止まる':'道は開いている'],
      ['案内する所要時間',selected.path.includes('川橋')?'到着できない':selected.time+'分']];
  },
  [{report:'earlier'},{report:'check'}]);

const share=['rule','荷を渡す順',{arrival:'受付順',share:'地区の対象者に合わせて分ける'}];
const applicants=Array(64).fill('north').concat(Array(20).fill('south'),Array(16).fill('north'),Array(20).fill('south'));
function distribute(rule){
  if(rule==='arrival')return applicants.slice(0,84);
  const quotas=Object.fromEntries(['north','south'].map(district=>[district,84*applicants.filter(value=>value===district).length/applicants.length]));
  return applicants.filter(district=>quotas[district]-- >0);
}
const allocation=measurement('北には受け取りの条件を満たす人が80人、南には40人います。届けられる荷は84個です。受付順で渡す場合と、地区ごとの対象者の割合に合わせて分ける場合を比べよう。',
  [share],
  ({rule})=>{
    const recipients=distribute(rule),north=recipients.filter(person=>person==='north').length,south=recipients.length-north;
    return [['北で受け取れた人',north+'人／80人（'+(north*100/80)+'%）'],
      ['南で受け取れた人',south+'人／40人（'+(south*100/40)+'%）'],['届けた荷',recipients.length+'個']];
  },
  [{rule:'arrival'},{rule:'share'}],
  ({rule})=>picture('北と南に渡した荷の数',ctx=>{
    const people=distribute(rule);
    for(const [i,district] of ['north','south'].entries()){
      const received=people.filter(value=>value===district).length,y=35+55*i;
      ctx.fillStyle=i?'#a1bfae':'#cfaa75';ctx.fillRect(59,y,received*3,29);
      ctx.fillStyle='#274337';ctx.fillText((i?'南':'北')+' '+received+'人',67,y+19);
    }
  }));
const appeal=measurement('南の住民から、帳面で地区が違っていて荷を受け取れないと申し出がありました。理由を知る方法と、帳面に載る名前がどこまで見えるかを調べよう。',
  [['view','誤った地区が載っていた原票',{notice:'掲示台に貼る',owner:'本人と担当に見せる'}],
    ['desk','訂正を受け付ける係',{yes:'担当に相談できる',no:'掲示を見るだけ'}]],
  ({view,desk})=>{
    const viewers=view==='notice'?['本人','担当','通行人']:['本人','担当'];
    const log={district:'北'};
    if(desk==='yes')log.district='南';
    return [['原票を読める人',viewers.join('・')],['相談のあとの地区',log.district],['訂正の記録',desk==='yes'?'担当が地区の誤りを直した':'誤りは帳面に残った']];
  },
  [{view:'notice',desk:'yes'},{view:'owner',desk:'no'},{view:'owner',desk:'yes'}]);
const delivery=measurement('申し込みに来られなかった人が何人いたか、見回りの係に調べてもらえます。北への配達は荷一個につき一里、南へは三里です。荷の配り方と、調べる範囲を替えよう。',
  [share,['count','見回りの記録',{known:'受け付けた人だけ',reach:'申込窓口に来られなかった人も'}]],
  ({rule,count})=>{
    const distance=distribute(rule).reduce((sum,person)=>sum+(person==='north'?1:3),0);
    return [['運ぶ距離の合計',distance+'里'],['申込窓口に来られなかった人',count==='reach'?'北4人・南12人':'受付の帳面からは不明']];
  },
  [{rule:'arrival',count:'known'},{rule:'share',count:'known'},{rule:'share',count:'reach'}]);

const methods={shelves:{speed:48,time:45},index:{speed:72,time:15}};
const method=['method','仕分け方',{shelves:'棚を一つずつ見る',index:'棚の見取り図を使う'}];
const energyFor=methodName=>methods[methodName].speed*methods[methodName].time/3600;
const work=measurement('水車小屋で、同じ千個の荷を二つの手順で仕分けます。使う力の大きさを時計に合わせて測り、終わるまでに使った動力を比べよう。',
  [method],
  ({method})=>[['動かしている間の力',methods[method].speed+'目盛り'],['動かした時間',methods[method].time+'秒'],['終わるまでに使った動力',energyFor(method).toFixed(2)+'単位']],
  [{method:'shelves'},{method:'index'}],
  ({method})=>picture('力の大きさと、仕分けにかかった時間',ctx=>{
    const {speed,time}=methods[method];
    ctx.fillStyle='#a3c2af';ctx.fillRect(38,115-speed,time*5,speed);
    ctx.fillStyle='#274337';ctx.fillText('力 '+speed+'目盛り',38,31);
    ctx.fillText('時間 '+time+'秒',38,137);
  }));
const monthly=measurement('同じ千個分を何度も仕分けます。一月に動かす回数を替えて、仕分けをしている間に使う動力を見積もろう。',
  [method,['repeat','一月に動かす回数',{1000:'千回',3000:'三千回'}]],
  ({method,repeat})=>[['仕分け中に使う動力の月合計',(energyFor(method)*Number(repeat)).toFixed(0)+'単位']],
  [{method:'shelves',repeat:3000},{method:'index',repeat:3000},{method:'index',repeat:1000}]);
const whole=measurement('仕分け以外の仕事にも動力を使います。見取り図の手入れが短い日と長い日で、同じ荷を仕分けたときの合計を比べよう。',
  [method,['upkeep','見取り図の手入れ',{short:'短い日',long:'長い日'}]],
  ({method,upkeep})=>{
    const extra=method==='shelves'?0.05:upkeep==='short'?0.10:0.50;
    return [['仕分け以外で使った動力',extra.toFixed(2)+'単位'],['同じ千個を仕分けする仕事全体',(energyFor(method)+extra).toFixed(2)+'単位']];
  },
  [{method:'shelves',upkeep:'short'},{method:'index',upkeep:'short'},{method:'index',upkeep:'long'}]);

export const workshopReliefAndSortingExperiments={
  'workshop-dispatch-a-supply-cart-using-times-and-open-roads':changingConditions([compareRoads,dispatch,report]),
  'workshop-check-who-can-receive-supplies-and-challenge-a-decision':changingConditions([allocation,appeal,delivery]),
  'workshop-compare-the-energy-of-two-ways-to-sort-the-same-parcels':changingConditions([work,monthly,whole]),
};
