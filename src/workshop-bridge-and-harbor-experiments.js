import {changingConditions,measurement} from './workshop-measurements.js';
import {workshopCanvasPicture as picture} from './workshop-observation-charts-experiments.js';

function bridgeStatus(row){
  if(row.order==='unchecked')return '係の合図を確かめるまで待つ';
  if(row.gate==='open')return '通り道を閉じるまで待つ';
  if(row.reading==='old')return '片側の札が古いので待つ';
  if(row.reading==='missing')return '片側から札が来ないので待つ';
  if(row.reading==='disagree')return '二つの札が食い違うので待つ';
  return '橋を上げる';
}
const lift=measurement('模型の橋を上げるには、係が合図を確かめ、門を閉じ、両岸から新しい「道に人がいない」という札が届く必要があります。一つずつ条件を変えて、橋が動くか確かめよう。',
  [['order','係の合図',{checked:'確かめた',unchecked:'まだ見ていない'}],
    ['gate','通り道の門',{closed:'閉じた',open:'開いている'}],
    ['reading','両岸の見回り札',{fresh:'両方とも新しく「人はいない」',old:'片側の札が古い',missing:'片側の札が来ない',disagree:'片側は「人がいる」'}]],
  row=>[['模型の橋',bridgeStatus(row)]],
  [{order:'checked',gate:'closed',reading:'fresh'},{order:'checked',gate:'open',reading:'fresh'},
    {order:'checked',gate:'closed',reading:'old'},{order:'checked',gate:'closed',reading:'missing'},
    {order:'checked',gate:'closed',reading:'disagree'},{order:'unchecked',gate:'closed',reading:'fresh'}],
  row=>picture('模型の橋を上げられるかと、係が待つ理由',ctx=>{
    const status=bridgeStatus(row);
    ctx.fillStyle='#7aaba6';ctx.fillRect(26,43,268,70);
    ctx.fillStyle='#9a8867';ctx.fillRect(26,37,50,84);ctx.fillRect(244,37,50,84);
    ctx.strokeStyle='#785737';ctx.lineWidth=9;
    ctx.beginPath();ctx.moveTo(72,84);
    if(status==='橋を上げる')ctx.lineTo(185,35);else ctx.lineTo(248,84);
    ctx.stroke();
    ctx.fillStyle='#2a4c3f';ctx.textAlign='center';ctx.fillText(status,160,150,280);
  }));
const braking=measurement('橋を動かしている間に、片岸の札が来なくなりました。最後までにかかった時間を測ります。約束は200ミリ秒以内です。ふだんと札が重なったとき、停止の仕掛けが遅いときを試そう。',
  [['work','ほかの札',{quiet:'待たずに判断できる',busy:'判断の前に40ミリ秒待つ'}],
    ['halt','停止を確かめるまで',{plain:'40ミリ秒',edge:'75ミリ秒',slow:'80ミリ秒'}]],
  row=>{
    const read=50,judge=75,wait=row.work==='busy'?40:0;
    const stop={plain:40,edge:75,slow:80}[row.halt];
    const time=read+wait+judge+stop;
    return [['札が途切れたと分かるまで',read+'ミリ秒'],['ほかの札を待つ時間',wait+'ミリ秒'],['止めると決める時間',judge+'ミリ秒'],
      ['止まったと確かめる時間',stop+'ミリ秒'],['停止するまで',time+'ミリ秒'],['橋',time<=200?'約束までに停止した':'停止したが約束の時刻を過ぎた']];
  },
  [{work:'quiet',halt:'plain'},{work:'quiet',halt:'edge'},{work:'busy',halt:'plain'},{work:'quiet',halt:'slow'}]);
const bridge=changingConditions([lift,braking]);

const names=['石畳の道','川沿いの道'];
const rates={equal:[.2,.2],different:[.16,.32]};
function traffic(warning,roadRates){
  const visitors=warning===null?[100,100]:warning===0?[50,150]:[150,50];
  return visitors.map((count,i)=>({count,rate:roadRates[i],reports:count*roadRates[i]}));
}
const reportPairs=observations=>observations.map(({count,rate,reports},i)=>[names[i],count+'人、足を取られた報告 '+Number(reports.toFixed(2))+'件、'+Math.round(rate*100)+'％']);
const warning=measurement('港の二つの道で足を取られたという報告が来ます。昨日はどちらも100人が通り、20件の報告がありました。今日も同じ割合だとして、川沿いに注意札を出した場合の人数と報告数を見比べよう。',
  [['notice','港の掲示板',{none:'今のまま',river:'川沿いに注意札を出す'}]],
  row=>reportPairs(traffic(row.notice==='river'?1:null,rates.equal)),
  [{notice:'none'},{notice:'river'}],
  row=>picture('二つの道に来た人と、足を取られた報告の数',ctx=>{
    const observations=traffic(row.notice==='river'?1:null,rates.equal);
    for(const [i,entry] of observations.entries()){
      const x=33+i*140;
      ctx.fillStyle='#bed5c6';ctx.fillRect(x,33,entry.count*.72,26);
      ctx.fillStyle='#e8bd98';ctx.fillRect(x,68,entry.reports*2.7,24);
      ctx.fillStyle='#29483c';
      ctx.fillText(entry.count+'人',x+5,52);
      ctx.fillText(entry.reports+'件',x+5,86);
      ctx.fillText(names[i],x+5,131);
    }
  }));
const nextDay=measurement('川沿いには注意札が出ていて、通る人が減りました。二つの道で人数あたりに起きることを固定して、次はどちらに札を出すか決めてね。報告の件数、通った人あたりの割合、同じ人数が歩く別の見回りを比べます。',
  [['roads','二つの道の様子',{equal:'同じくらい足を取られる',different:'川沿いで足を取られやすい'}],
    ['policy','翌日の注意札を決める記録',{count:'港に届いた報告の件数',rate:'通った人あたりの割合',independent:'各道を同じ人数で見回った結果'}]],
  row=>{
    const roadRates=rates[row.roads];
    const first=traffic(1,roadRates);
    const evidence=row.policy==='count'?first.map(entry=>entry.reports):row.policy==='rate'?first.map(entry=>entry.rate):
      traffic(null,roadRates).map(entry=>entry.reports);
    const next=evidence[0]===evidence[1]?null:evidence[0]>evidence[1]?0:1;
    const following=traffic(next,roadRates);
    return [...reportPairs(first),['翌日に注意札を出す道',next===null?'どちらにも出さない':names[next]],
      ['翌日の通過人数と報告',following.map((entry,i)=>names[i]+' '+entry.count+'人・'+entry.reports+'件').join('、')]];
  },
  [{roads:'equal',policy:'count'},{roads:'equal',policy:'rate'},{roads:'different',policy:'count'},
    {roads:'different',policy:'rate'},{roads:'different',policy:'independent'}]);
const notices=changingConditions([warning,nextDay]);

export const workshopBridgeAndHarborExperiments={
  'workshop-choose-safe-guard-conditions-and-test-timing-in-a-model-drawbridge':bridge,
  'workshop-predict-how-a-warning-policy-changes-the-data-seen-next-day':notices,
};
