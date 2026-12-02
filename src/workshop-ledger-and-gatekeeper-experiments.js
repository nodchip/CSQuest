import {changingConditions,measurement} from './workshop-measurements.js';
import {workshopCanvasPicture as picture} from './workshop-observation-charts-experiments.js';

const shops=['北','南','東'];
const resources={work:[6,3,1],pledge:[2,3,5]};
const selection=['method','記録係の決め方',{work:'試せる印の数で決める',pledge:'預けた札の数で決める'}];
const pool=weights=>shops.flatMap((shop,i)=>Array(weights[i]).fill(shop));
const chooseKeeper=measurement('三つの工房が台帳の次の記録を書きます。試せる印の数で選ぶときと、預けた札の数で選ぶときで、十枚のくじに工房の名が何枚ずつ入るか調べよう。',
  [selection],
  ({method})=>{
    const candidates=pool(resources[method]);
    return shops.map(shop=>[shop+'の工房',candidates.filter(value=>value===shop).length+'枚／'+candidates.length+'枚']);
  },
  [{method:'work'},{method:'pledge'}],
  ({method})=>picture('記録係を決めるくじの内訳',ctx=>{
    const colors=['#ca9f73','#9fbfaf','#9eb8cf'];
    for(const [i,weight] of resources[method].entries()){
      const y=27+i*41;
      ctx.fillStyle=colors[i];ctx.fillRect(49,y,weight*32,25);
      ctx.fillStyle='#274337';ctx.fillText(shops[i]+' '+weight+'枚',54,y+17);
    }
  }));

const workload=measurement('同じ台帳一枚を届けます。印を試す場合、見本では合うものが四回目に出ます。札を預ける場合は、工房を一つ選んで仕事を頼みます。どちらも最後に別の係が記録を確かめます。',
  [selection],
  ({method})=>{
    const marks=['星','波','葉','月'];
    const attempts=method==='work'?marks.findIndex(mark=>mark==='月')+1:0;
    const dispatched=attempts>0?attempts:1;
    return [['記録を任せるまでに動かした回数',dispatched+'回'],['別の係が記録を確かめた回数','1回'],
      ['動かして使った力',(dispatched+1)+'目盛り'],['預けたままの札',method==='pledge'?'十枚':'なし']];
  },
  [{method:'work'},{method:'pledge'}]);

const misconduct=measurement('組合が二枚の記録を照らし合わせると、東が同じ日の荷を違う数で届け出ていました。預け札を一枚取り上げる決まりを使う場合と、その場で記録だけ差し戻す場合を試そう。',
  [['rule','誤りが確認されたとき',{return:'記録を差し戻す',loss:'記録を差し戻し、預け札を一枚引く'}]],
  ({rule})=>{
    const first=12,second=13;
    const mismatch=first!==second;
    const weights=resources.pledge.map((count,i)=>count-(mismatch&&rule==='loss'&&i===2?1:0));
    return [['照らし合わせた荷',first+'個と'+second+'個'],['記録',mismatch?'差し戻した':'受け取った'],
      ['次のくじで東の工房が入る枚数',weights.at(-1)+'枚／'+pool(weights).length+'枚']];
  },
  [{rule:'return'},{rule:'loss'}]);

const devices=['tool','門の道具',{lamp:'灯り',guide:'案内人形',board:'昨日の案内板'}];
const reaction=measurement('旅人を門の前に立たせたり、遠くで待ってもらったりします。灯り、案内人形、昨日の案内板が、旅人にどう応じるか試そう。',
  [devices,['person','旅人の位置',{near:'門の前',far:'遠く'}]],
  ({tool,person})=>{
    const near=person==='near';
    const action={lamp:near?'灯った':'消えたまま',guide:near?'宿へ向かう道を示した':'動かなかった',board:'昨日の案内を掲げたまま'}[tool];
    return [['門で起きたこと',action]];
  },
  [{tool:'lamp',person:'near'},{tool:'lamp',person:'far'},{tool:'guide',person:'near'},{tool:'board',person:'near'}],
  ({tool,person})=>picture('門で旅人を待つ道具',ctx=>{
    ctx.fillStyle='#a2c1ad';ctx.fillRect(155,51,102,76);
    ctx.fillStyle=tool==='lamp'&&person==='near'?'#eac575':'#7f8e83';ctx.fillRect(185,64,40,35);
    ctx.fillStyle='#274337';ctx.fillText(devices[2][tool],174,116);
    ctx.fillText('旅人',person==='near'?102:31,111);
  }));

const purposes=['goal','案内で優先すること',{fast:'着くまでの平均を短くする',usual:'前に多く選ばれた道を示す',deadline:'遅い日でも10分以内に着く'}];
const travel=['boat','road'];
const labels={boat:'渡し船',road:'遠回りの道'};
const waits={boat:[2,2,2,18],road:[7,7,7,7]};
const preference={boat:2,road:8};
const average=values=>values.reduce((sum,value)=>sum+value,0)/values.length;
const chooseRoute=(goal,times)=>travel.reduce((best,candidate)=>{
  const score=route=>goal==='usual'?preference[route]:goal==='deadline'?-Math.max(...times[route]):-average(times[route]);
  return score(candidate)>score(best)?candidate:best;
});
const policies=measurement('宿へ向かう案内人形に、笛に反応する決まり、宿に着ける道を選ぶ決まり、時間まで比べる決まりを渡します。門が開いている日も閉じている日も試そう。',
  [['rule','人形に渡す決まり',{signal:'笛が聞こえたら道を空ける',reach:'宿へ着ける開いた道を一つ選ぶ',time:'宿へ着ける道の時間も比べる'}],
    ['gate','門の知らせ',{open:'門が開いている',closed:'門が閉じたので笛が鳴った'}]],
  ({rule,gate})=>{
    const paths=[{name:'広い道',time:7},...(gate==='open'?[{name:'門を抜ける道',time:4}]:[])];
    if(rule==='signal')return [['人形の動き',gate==='closed'?'道を空けた':'その場で待った']];
    const selected=rule==='time'?paths.reduce((best,path)=>path.time<best.time?path:best):paths[0];
    return [['人形の動き',selected.name+'へ向かった'],['宿まで',selected.time+'分']];
  },
  [{rule:'signal',gate:'closed'},{rule:'reach',gate:'open'},{rule:'time',gate:'open'},{rule:'time',gate:'closed'}]);
const ferry=measurement('渡し船は四回に三回が二分、残り一回は十八分。遠回りはいつも七分です。以前の旅人十人のうち八人は遠回りを選びました。案内の目的を替えて、選ぶ道を比べよう。',
  [purposes],
  ({goal})=>{
    const selected=chooseRoute(goal,waits);
    return [['渡し船にかかる平均',average(waits.boat)+'分'],['遠回りにかかる平均',average(waits.road)+'分'],['選んだ道',labels[selected]]];
  },
  [{goal:'fast'},{goal:'usual'},{goal:'deadline'}]);
const confirm=measurement('あと10分で宿の門が閉じます。船の係に聞けば一分で、今日は二分で着く便か、十八分かかる便かが分かります。聞いてから出る場合と、すぐ出る場合を試そう。',
  [['mode','船の様子',{none:'聞かずに案内する',early:'聞くと短い便だと分かる',late:'聞くと遅い便だと分かる'}]],
  ({mode})=>{
    const queried=mode!=='none';
    const times={boat:queried?[mode==='early'?2:18]:waits.boat,road:waits.road};
    const selected=chooseRoute('deadline',times);
    const total=Math.max(...times[selected])+Number(queried);
    return [['案内した道',labels[selected]],['確認の時間を含めて',(total)+'分'],['10分以内',total<=10?'間に合う':'間に合わない']];
  },
  [{mode:'none'},{mode:'early'},{mode:'late'}]);

export const workshopLedgerAndGatekeeperExperiments={
  'workshop-compare-work-and-stake-before-adopting-a-shared-ledger':changingConditions([chooseKeeper,workload,misconduct]),
  'workshop-choose-the-gatekeepers-next-action-and-explain-its-goal':changingConditions([reaction,policies,ferry,confirm]),
};
