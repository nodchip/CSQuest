import {branchSeries,createPredictorTrial,predictorGuess} from './branch-predictor.js';
import {changingConditions,measurement,playEvents} from './workshop-measurements.js';
import {workshopCanvasPicture} from './workshop-observation-charts-experiments.js';

const predictorStart=()=>({type:'early',pass:createPredictorTrial('earlyAdaptive')});
const guessLabels={right:'右へ行くと思う',left:'左へ行くと思う'};
const guessStrength=['強く左を選ぶ','弱く左を選ぶ','弱く右を選ぶ','強く右を選ぶ'];
const guessing={
  prompt:'同じ分かれ道を六回通ります。右へ行ったら右に、左へ行ったら左に目盛りを一つだけ動かします。いまの目盛りが示す方を選び、何回外れると反対側を選ぶか見よう。',
  controls:{...guessLabels,reset:'予想の目盛りを戻す'},
  start:predictorStart,
  send(s,a){
    if(a==='reset')return {...predictorStart(),note:'目盛りを「弱く右を選ぶ」に戻しました。'};
    if(s.pass.index===branchSeries[s.type].length)return {...s,note:'六回の予想を終えました。'};
    const next=predictorGuess(s.pass,a==='right');
    if(next.index===s.pass.index)return {...s,note:'いまの目盛りが示している道を選ぼう。'};
    const actual=branchSeries[s.type][s.pass.index]?'右':'左';
    return {...s,pass:next,last:actual,note:'実際に進んだ道は'+actual+'でした。'};
  },
  read:s=>[['進んだ回数',s.pass.index],['いまの目盛り',guessStrength[s.pass.counter]],['当たった回数',s.pass.correct],['先ほど進んだ道',s.last??'まだ進んでいない']],
  checks:{'一回目に進んだあとの目盛り':s=>s.pass.index===1,'外れて目盛りが反対を指したところ':s=>s.pass.index===4&&s.pass.counter===1,
    '六回進んで当たった回数を調べる':s=>s.pass.index===6&&s.pass.correct===4},
};
const earlyStart=()=>({turn:null,draft:null,saved:0,actual:null,checked:false});
const guesses={
  prompt:'道が右だと思い、先に数5の札を用意しました。実際の行き先を確かめるとき、先に書いた数で続ける場合と、仮の数を捨てて正しい道からやり直す場合を試してね。',
  controls:{guess:'右の札を仮に用意する',read:'実際の道を確かめる',undo:'右の仮の札を捨てる',left:'左の札を用意する',
    write:'用意した数を記録する',reset:'道を予想する前に戻す'},
  start:earlyStart,
  send(s,a){
    if(a==='reset')return {...earlyStart(),note:'予想する前に戻りました。'};
    if(a==='guess')return {...s,turn:'右',draft:5,note:'右の仮の札に五と書きました。'};
    if(a==='read'&&s.turn==='右')return {...s,actual:'左',checked:true,note:'実際の道は左と分かりました。'};
    if(a==='undo'&&s.checked)return {...s,draft:null,note:'右の仮の札を捨て、記録には残さずにすみました。'};
    if(a==='left'&&s.checked)return {...s,turn:'左',draft:2,note:'左の仮の札に二と書きました。'};
    if(a==='write'&&s.draft!==null)return {...s,saved:s.draft,note:'用意した札の数を記録へ書きました。'};
    return {...s,note:'仮の札と実際の道を確認してから進めましょう。'};
  },
  read:s=>[['用意した札',s.draft??'なし'],['実際の道',s.actual??'まだ不明'],['最後の記録',s.saved]],
  checks:{'道を確かめずに記した数':s=>s.checked&&s.saved===5,
    '右の札を捨て、記録を残さずに保つ':s=>s.checked&&s.draft===null&&s.saved===0,
    '左へ進んで二だけを記す':s=>s.checked&&s.saved===2},
};
const tags=measurement('三つの仕事のうち、二つ目は最初の仕事の答えに1を足します。三つ目の9が先に出たときと、最初の6が届いたときで、二つ目が使える数を確かめよう。',
  [['arrived','知らせが届いた札',{later:'三つ目の札だけ',first:'一つ目の札が届いた'}],['rules','札の見分け方',{same:'同じ棚の新しい札を使う',verify:'一つ目の仕事の札を待つ'}]],({arrived,rules})=>{
    const wrong=arrived==='later'&&rules==='same';
    const usable=arrived==='first'?6:wrong?9:null;
    return [['二つ目が使った数字',usable??'まだ待っている'],['二つ目が出した答え',usable===null?'まだない':usable+1]];
  },['later','first'].flatMap(arrived=>['same','verify'].map(rules=>({arrived,rules}))));
const records=measurement('三つ目の9が先に出来上がり、一つ目の6がそのあとで届きます。二つ目が待つ札と、最後に棚へ書く順を変え、どの数が手元に見えるか確かめよう。',
  [['plan','棚に書く前にすること',{direct:'届いた順にそのまま書く',verified:'必要な札を待ち、頼んだ順に書く'}]],({plan})=>{
    const computed={3:9,1:6,2:6+1};
    const finalOrder=plan==='direct'?[3,1,2]:[1,2,3];
    return [['台で計算を終えた順','三つ目、一つ目、二つ目'],['頼まれて棚を書いた順',finalOrder.join('、')],
      ['同じ名前の棚に残った数',computed[finalOrder.filter(n=>n!==2).at(-1)]],['二つ目の答え',computed[2]]];
  },[{plan:'direct'},{plan:'verified'}]);
const guessEvents=playEvents([guessing,guesses]);
const guessMeasures=changingConditions([tags,records]);
const guessType=i=>i<2?guessEvents:guessMeasures;
const guessIndex=i=>i%2;

const groupLayouts={row:'隣の札を続けて読む',skip:'離れた札を順に読む'};
const groupCounts={small:'一組が少人数',large:'一組が大人数'};
const boardJobs={rowSmall:['0.1024',[91.7,98.0]],rowLarge:['0.1024',[86.5,90.5]],skipLarge:['2.4330',[102.7,103.8]]};
const keyFor=(layout,size)=>layout+(size==='small'?'Small':'Large');
const testAccess=measurement('同じ三十二枚を足します。近くの札を順に取る仕事と、離れた札を取って最後に元の番号へ置く仕事で、結果が同じか見よう。組を分けて、各組が寄った棚の場所を比べてね。',
  [['layout','札を取る順',groupLayouts],['size','組の人数',groupCounts]],({layout,size})=>{
    const values=Array.from({length:32},(_,i)=>i);
    const order=layout==='row'?values:[...values.filter(i=>i%2===0),...values.filter(i=>i%2!==0)];
    const cards=size==='small'?4:8;
    const answer=Array(32).fill(null);
    for(const index of order)answer[index]=values[index]+2;
    let places=0;
    for(let start=0;start<order.length;start+=cards)places+=new Set(order.slice(start,start+cards).map(index=>Math.floor(index/cards))).size;
    return [['すべての札の答え',answer.every((value,i)=>value===i+2)?'元の番号に正しく置いた':'札の答えが違った'],['組ごとに開けた棚ののべ数',places],['処理できた札',answer.length]];
  },['row','skip'].flatMap(layout=>['small','large'].map(size=>({layout,size}))));
const profileNames={rowSmall:'隣り合う札・小さい組',rowLarge:'隣り合う札・大きい組',skipLarge:'離れた札・大きい組'};
const trials={first:'一回目',second:'二回目'};
const readEvidence=({profile,which})=>{
  const [time,powers]=boardJobs[profile];
  const power=powers[which==='first'?0:1];
  return [['仕事の長さ',time+'目盛り'],['その間に使った平均の力',power.toFixed(1)+'目盛り']];
};
const compareBoards=measurement('見本の台で同じ札を処理した報告が届きました。取る順と組の人数を選び、二回の記録から仕事の長さと、その間に台が使った力を読もう。',
  [['profile','読んだ札の並び',profileNames],['which','報告の回',trials]],readEvidence,
  Object.keys(profileNames).flatMap(profile=>Object.keys(trials).map(which=>({profile,which}))));
const evidencePlot=measurement('見本の報告を、仕事の長さを横、台が使った平均の力を縦にして置きます。並びと回を替え、どの点が移動するか確かめよう。',
  [['profile','読んだ札の並び',profileNames],['which','報告の回',trials]],readEvidence,
  [{profile:'rowSmall',which:'first'},{profile:'rowSmall',which:'second'},{profile:'rowLarge',which:'second'},{profile:'skipLarge',which:'first'}],
  ({profile,which})=>workshopCanvasPicture('横は仕事の長さ、縦はその間に台が使った平均の力',ctx=>{
    const [duration,powers]=boardJobs[profile];
    ctx.strokeStyle='#345148';
    ctx.beginPath();ctx.moveTo(35,125);ctx.lineTo(35,25);ctx.moveTo(35,125);ctx.lineTo(310,125);ctx.stroke();
    ctx.fillStyle='#345148';
    ctx.fillText('長さ',250,150);ctx.fillText('平均の力',42,25);
    ctx.fillStyle='#94372a';
    const power=powers[which==='first'?0:1];
    ctx.beginPath();ctx.arc(35+Number(duration)/2.5*260,125-(power-80)/25*93,6,0,Math.PI*2);ctx.fill();
  }));
const readScope=measurement('届いた報告は、作業台そのものを調べたものです。台の外で待った時間や使った力まで合計したいとき、今の報告から何が分かるか確かめよう。',
  [['profile','見本の報告',profileNames],['scope','見に行く所',{board:'札を処理した台',all:'台と、その外の道具も全部'}]],({profile,scope})=>{
    const [time,powers]=boardJobs[profile];
    return [['見つけた記録',scope==='all'?'台の外については記録がない':profileNames[profile]],
      ['読める平均の力',scope==='all'?'台以外は分からない':powers.map(x=>x.toFixed(1)).join('、')+'目盛り'],
      ['台で仕事をした長さ',time+'目盛り']];
  },[{profile:'rowLarge',scope:'board'},{profile:'skipLarge',scope:'board'},{profile:'skipLarge',scope:'all'}]);

const leftRibbons=[2,5,7,4],rightRibbons=[3,1,2,6];
const ribbonAnswers=measurement('二列の札は、同じ位置の二枚を足して、となりの空の列の同じ位置へ書きます。一番前の札と、もう一つの位置を取り違えたときで、空の列に何が残るか見よう。',
  [['assignment','足す札を選ぶ決まり',{each:'自分の番号の二枚を使う',same:'全員が最初の二枚を使う'}]],({assignment})=>{
    const output=leftRibbons.map((value,i)=>assignment==='each'?value+rightRibbons[i]:leftRibbons[0]+rightRibbons[0]);
    return [['答えの列',output.join('、')],['見本と合った札',output.filter((value,i)=>value===leftRibbons[i]+rightRibbons[i]).length]];
  },[{assignment:'each'},{assignment:'same'}]);
const requested=10003,crew=128;
const countOptions={few:'余った組を作らない',wide:'最後の組も全員働く',guard:'最後は札がある人だけ働く'};
function addAll(mode){
  const groups=(mode==='few'?Math.floor:Math.ceil)(requested/crew);
  const people=groups*crew;
  const reserve=Math.ceil(requested/crew)*crew-requested;
  const first=Int32Array.from({length:requested},(_,i)=>i%19-9);
  const second=Int32Array.from({length:requested},(_,i)=>i%13-6);
  const tab=new Int32Array(requested+reserve).fill(-1000);
  let done=0;
  for(let i=0;i<people;i++){
    if(i<requested){
      tab[i]=first[i]+second[i];
      done++;
    }else if(mode==='wide')tab[i]=0;
  }
  const ok=first.every((value,i)=>tab[i]===value+second[i]);
  const touched=tab.subarray(requested).filter(value=>value!==-1000).length;
  return {groups,people,done,spared:people-done,touched,ok};
}
const groupRibbons=measurement('一組は百二十八人です。一万三枚の札を渡すと、最後の組に札を受け取らない人がいます。働き方を変え、足し終えた札と空いている枠を調べよう。',
  [['plan','最後の組に伝えること',countOptions]],({plan})=>{
    const {groups,people,done,spared}=addAll(plan);
    return [['集めた組',groups],['並んだ人数',people.toLocaleString('ja-JP')],['足せた札',done.toLocaleString('ja-JP')],['札がなかった人',spared]];
  },['few','wide','guard'].map(plan=>({plan})));
const inspectRibbons=measurement('一万三枚の答えと、続く百九個の空き枠を全部見ます。空き枠には印を付けてあるので、足した札と空き枠のどちらも、依頼どおりか確かめよう。',
  [['plan','最後の組に伝えること',countOptions]],({plan})=>{
    const {done,ok,touched}=addAll(plan);
    return [['足せた札',done.toLocaleString('ja-JP')],['見本との照合',ok?'全部合った':'答えのない札が残った'],
      ['書き換えた空き枠',touched]];
  },['few','wide','guard'].map(plan=>({plan})));
const ribbonStart=()=>({stage:0,early:false});
const ribbonRun={
  prompt:'二列の札を渡し、足すよう頼み、答えの札を持ち帰ってから見本と照らします。頼んだ直後に答えを読もうとした場合も試してね。',
  controls:{deliver:'二列の札を渡す',order:'札を足すよう頼む',receive:'答えの札を受け取る',compare:'見本と答えを照らす'},
  start:ribbonStart,
  send(s,a){
    if(a==='compare'&&s.stage<3)return {...s,early:true,note:'答えの札がまだ戻っていません。'};
    const next=['deliver','order','receive','compare'][s.stage];
    if(a!==next)return {...s,note:'札を渡してから作業を頼み、答えが帰るまで待ちましょう。'};
    return {...s,stage:s.stage+1,note:['二列を渡しました。','札を足すよう頼みました。','答えの列が返りました。','見本と置き場の印を確かめました。'][s.stage]};
  },
  read:s=>[['作業の進み',s.stage<2?'答えをまだ頼んでいない':s.stage===2?'答えを待っている':'答えを受け取った'],
    ['照らし合わせた札',s.stage===4?addAll('guard').done.toLocaleString('ja-JP'):'まだ照らしていない']],
  checks:{'頼んだ時点で答えを読めるか確かめる':s=>s.early,'札を読み戻してから見本と照合する':s=>s.stage===4},
};
const ribbonTrials=changingConditions([ribbonAnswers,groupRibbons,inspectRibbons]);
const ribbonEvents=playEvents([ribbonRun]);
const ribbonType=i=>i===3?ribbonEvents:ribbonTrials;
const ribbonIndex=i=>i===3?0:i;

const ledgerPlans={race:'二人とも先に同じ数を読む',atomic:'今の帳面にその場で一つ足す',separate:'二人が自分の印を一つずつ数える'};
const ledgerRace=measurement('帳面には4と書いてあります。二人とも一つずつ増やす仕事です。同じ4を読んでから書く、その場で足す、別々に数えて後で合わせる、の三つを試そう。',
  [['plan','帳面の使い方',ledgerPlans]],({plan})=>{
    const start=4,updates=[1,1];
    let total=start;
    if(plan==='race')for(const delta of updates)total=start+delta;
    else if(plan==='atomic')for(const delta of updates)total+=delta;
    else total=start+updates.reduce((sum,delta)=>sum+delta,0);
    return [['帳面を読み返した数',total],['二人の分が残ったか',total===6?'二つ残った':'一つ消えた']];
  },['race','atomic','separate'].map(plan=>({plan})));
const ledgerStart=()=>({owner:null,total:4,done:[],blocked:false});
const borrowLedger={
  prompt:'一人だけ使う帳面に、東と西が来ました。「空いていたら借りる」という一つの約束で借り、使い終えてから相手へ渡します。待っている人が書こうとした結果も確かめよう。',
  controls:{'get:east':'東の係が空いている帳面を借りる','get:west':'西の係が空いている帳面を借りる','write:east':'東の係が一つ足す','write:west':'西の係が一つ足す',
    'free:east':'東の係が帳面を返す','free:west':'西の係が帳面を返す','reset':'借りる前に戻す'},
  start:ledgerStart,
  send(s,a){
    if(a==='reset')return {...ledgerStart(),note:'帳面に四を残して最初に戻しました。'};
    const [verb,who]=a.split(':');
    if(verb==='get'&&s.owner===null)return {...s,owner:who,note:'空いていた帳面を借りました。'};
    if(verb==='get'||s.owner!==who)return {...s,blocked:true,note:'帳面を使う許しがないのでこの操作はできません。'};
    if(verb==='write'&&!s.done.includes(who))return {...s,total:s.total+1,done:[...s.done,who],note:'帳面に一つ足しました。'};
    if(verb==='free')return {...s,owner:null,note:'帳面を返し、次の係も借りられるようにしました。'};
    return {...s,note:'この係の分は書き終わっています。'};
  },
  read:s=>[['帳面を借りている人',s.owner==='east'?'東の係':s.owner==='west'?'西の係':'いない'],['帳面の数',s.total],['書いた係の数',s.done.length]],
  checks:{'ほかの係が帳面を使っている間は止まる':s=>s.blocked,
    '二人が一度ずつ加え、帳面が空く':s=>!s.owner&&s.total===6},
};
const ledgerCount=measurement('一人が一万回ずつ数を増やします。何人で作業するかを決め、数を一度ずつ足す場合と、帳面を借りて一度ずつ書く場合で、全部終わったあとの数を比べよう。',
  [['workers','数を足す係',{2:'二人',4:'四人'}],['plan','足すたびにすること',{atomic:'現在の数に一つ足す',lock:'帳面を借り、一つ足して返す'}]],({workers,plan})=>{
    const count=Number(workers);
    let total=0,loans=0;
    for(let w=0;w<count;w++)for(let i=0;i<10000;i++){
      total++;
      if(plan==='lock')loans++;
    }
    return [['帳面に残った数',total.toLocaleString('ja-JP')],['借りた回数',loans.toLocaleString('ja-JP')],['先に借りる人の順','この数からは分からない']];
  },[2,4].flatMap(workers=>['atomic','lock'].map(plan=>({workers,plan}))));
const retain=measurement('二人とも次の仕事をしたいそうです。帳面を使う間だけ借りる場合、ほかの仕事をする間も借りたままにする場合、手元で数えて後でまとめる場合で、ほかの係が次に進める時刻を比べよう。',
  [['plan','帳面を借りる間の仕事',{short:'数字を書いたら返す',long:'数字と別の仕事を終えてから返す',separate:'別に数えて後で合わせる'}]],({plan})=>{
    const waits={short:1,long:5,separate:0};
    return [['相手が記録するまで',waits[plan]+'刻'],['二人分を読む方法',plan==='separate'?'二つの帳面を合わせてから読む':'帳面に双方の数が入ってから読む']];
  },['short','long','separate'].map(plan=>({plan})));
const ledgerMeasures=changingConditions([ledgerRace,ledgerCount,retain]);
const ledgerEvents=playEvents([borrowLedger]);
const ledgerType=i=>i===1?ledgerEvents:ledgerMeasures;
const ledgerIndex=i=>[0,0,1,2][i];

function connect(prompts,type,index){
  return {prompts,start:i=>type(i).start(index(i)),controls:i=>type(i).controls(index(i)),
    apply:(s,a,i)=>type(i).apply(s,a,index(i)),view:(s,i)=>type(i).view(s,index(i)),
    complete:(i,s)=>type(i).complete(index(i),s),pending:(i,s)=>type(i).pending(index(i),s)};
}
export const workshopGuessesAndMemory={
  'workshop-keep-the-right-result-after-a-guess':connect([guessing.prompt,guesses.prompt,tags.prompt,records.prompt],guessType,guessIndex),
  'workshop-measure-how-the-many-tiles-move':changingConditions([testAccess,compareBoards,evidencePlot,readScope]),
  'workshop-add-each-pair-without-touching-extra-slots':connect([ribbonAnswers.prompt,groupRibbons.prompt,inspectRibbons.prompt,ribbonRun.prompt],ribbonType,ribbonIndex),
  'workshop-keep-the-ledger-while-just-one-worker-holds-it':connect([ledgerRace.prompt,borrowLedger.prompt,ledgerCount.prompt,retain.prompt],ledgerType,ledgerIndex),
};
