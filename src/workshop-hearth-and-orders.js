import {createEmbeddedHearth,hearthAdvance,hearthPowerCycle,hearthSnapshot} from './embedded-hearth.js';
import {createInstructionTrial,tickInstruction} from './instruction-pipeline.js';
import {simtStats} from './simt-branches.js';
import {changingConditions,measurement,playEvents} from './workshop-measurements.js';

const hearthStart=()=>createEmbeddedHearth();
const hearthOps={fetch:'温室の手順書を開く',read:'温度の札を作業台へ置く',compare:'測った温度を目盛りと比べる',output:'炉へ合図を送る'};
function hearthNotes(s){
  const info=hearthSnapshot(s);
  return [['保存した手順書',info.firmware?'残っている':'なくなった'],['開いた手順書',info.loaded?'読んだ':'まだ開いていない'],
    ['台に置いた温度',info.ram===null?'まだない':info.ram+'度'],['20度より低いか',info.comparison===null?'まだ比べていない':info.comparison?'低い':'低くない'],
    ['炉','火を'+(info.heater?'入れた':'止めている')]];
}
function hearthAction(s,a){
  const next={...s,observed:[...s.observed]};
  if(a==='power'){
    hearthPowerCycle(next);
    return {...next,note:'見張りの灯りを消して、もう一度点けました。'};
  }
  const advanced=hearthAdvance(next,a);
  return {...next,note:advanced?hearthOps[a]+'ところまで進めました。':'棚と台の記録を見て、次の仕事を選びましょう。'};
}
const connect={
  prompt:'温室の見張り役は、手順書を読んだあとで温度を測り、20度より低ければ炉に火を入れます。一つずつ仕事を進めて、台と炉がいつ変わるか見よう。',
  controls:hearthOps,start:hearthStart,send:hearthAction,read:hearthNotes,
  checks:{'手順書を開いたあと':s=>s.stage===1,'温度を台に置いたあと':s=>s.stage===2,
    '20度と比べたあと':s=>s.stage===3,'炉に合図を送ったあと':s=>s.stage===4},
};
const hearthReturn={
  prompt:'低い温度で炉を動かした直後に、見張りの灯りを消して、また点けます。手順書、台に写した温度と炉がどうなるかを見て、温度を読み直そう。',
  controls:{...hearthOps,power:'見張りの灯りを消して点け直す'},
  start:()=>{
    const s=hearthStart();
    for(const op of Object.keys(hearthOps))hearthAdvance(s,op);
    return s;
  },
  send:hearthAction,read:hearthNotes,
  checks:{'点け直した直後に手順書が残っているか調べる':s=>s.stage===0&&s.observed.includes('reset'),
    '新しく測った温度で炉を動かす':s=>s.stage===4&&s.observed.includes('reset')},
};
const handles=measurement('番人が手順書と数を同じ刻に読みます。「同じ棚の口」「別の棚の口」「二つの手元の控え」を試し、同じ刻に手に取れるか見てね。手元の控えは元の棚から写しておきます。',
  [['layout','手順書と数の置き場所',{shared:'一つの棚と一つの口',split:'別の棚と別の口',local:'手元の控えは別で奥の棚は共用'}],['copies','手元の控え',{full:'両方ある',empty:'どちらも空'}]],
  ({layout,copies})=>{
    const separate=layout==='split'||(layout==='local'&&copies==='full');
    return [['読んだもの','温室の手順、温度の札'],['読むのにかかった時間',separate?'1刻':'2刻'],
      ['読んだ棚',layout==='local'&&copies==='full'?'手順も数も手元の別々の控え':layout==='split'?'手順と数で別':'手順と数で同じ']];
  },[{layout:'shared',copies:'full'},{layout:'split',copies:'full'},{layout:'local',copies:'full'},{layout:'local',copies:'empty'}]);
const thermostat=measurement('農園では20度より低いときだけ炉に火を入れたいそうです。20度を含むやり方も選べます。19度、20度、その上下の温度を試して、温室の決まりを守る方を見つけよう。',
  [['rule','炉の決まり',{below:'20度より低ければ火を入れる',through:'20度ちょうども火を入れる'}],['temp','温度の札',{16:'16度',19:'19度',20:'20度',24:'24度'}]],
  ({rule,temp})=>{
    const t=Number(temp),running=rule==='below'?t<20:t<=20;
    return [['炉',running?'火を入れた':'火を止めた'],['温室の決まりとの照合',running===(t<20)?'合っている':'20度で火を入れてしまった']];
  },[...['16','19','20','24'].map(temp=>({rule:'below',temp})),{rule:'through',temp:'20'}]);
const hearthEvents=playEvents([connect,hearthReturn]);
const hearthChecks=changingConditions([handles,thermostat]);
const hearthKind=i=>i===0||i===3?hearthEvents:hearthChecks;
const hearthIndex=i=>[0,0,1,1][i];

const applyJob={raise:value=>value+17,double:value=>value*2};
const flowing=measurement('数の札を届ける口と、指図を渡す口を、一つにするか二つにするか決めます。札は「2」と「5」、指図は「17を足す」と「倍にする」。一つの口は一種類だけ送り出します。四通りで誰がどの仕事を受けたか見よう。',
  [['orders','指図の口',{one:'一つ',two:'二つ'}],['inputs','数の札の口',{one:'一つ',two:'二つ'}]],({orders,inputs})=>{
    const tasks=orders==='one'?['raise','raise']:['raise','double'];
    const cards=inputs==='one'?[2,2]:[2,5];
    const stations=orders==='one'&&inputs==='one'?1:2;
    return [['受けて動いた係',stations+'人'],['答えの札',cards.slice(0,stations).map((card,i)=>applyJob[tasks[i]](card)).join('、')]];
  },['one','two'].flatMap(orders=>['one','two'].map(inputs=>({orders,inputs}))));
const lanes=measurement('数字の札が五枚来ました。前の四枚はまとめて処理できます。残りの札を置く場所を選び、端まで17を足し、となりの空き枠には書かないようにしよう。',
  [['tail','五枚目の扱い',{omit:'四枚だけ進める',extend:'空き枠にまで余分な印を置く',count:'五枚目だけ別に進める'}]],({tail})=>{
    const values=[1,2,3,4,5];
    const processed=tail==='omit'?values.slice(0,4):values;
    const answers=processed.map(applyJob.raise);
    return [['書けた答え',answers.join('、')],['となりの空き枠',tail==='extend'?'余分な印で汚れた':'空いたまま'],
      ['五枚目の札',answers.length===5?'答えを書いた':'残っている']];
  },['omit','extend','count'].map(tail=>({tail})));
const workers=measurement('色の係は一枚ごとに17を足し、在庫の係は三枚の数を合計します。係を一人ずつ呼んだ場合と、二人に同時に頼んだ場合に、返る答えを調べよう。',
  [['who','呼ぶ係',{colour:'色の係',stock:'在庫の係',both:'両方の係'}]],({who})=>{
    const colours=[1,2,3,4].map(applyJob.raise).join('、');
    const inventory=[5,7,11].reduce((sum,value)=>sum+value,0);
    return [['色の答え',who==='stock'?'まだない':colours],['在庫の答え',who==='colour'?'まだない':inventory]];
  },['colour','stock','both'].map(who=>({who})));
const teamTasks=measurement('四人ずつ二組の職人が、太陽の紋と月の紋を作ります。一組の中に両方の紋があれば、太陽を作る番と月を作る番が要ります。二通りに組み分け、品物の数と作業の回数を比べよう。',
  [['group','職人の組',{mixed:'同じ組に太陽と月がいる',matched:'太陽と月で組を分ける'}]],({group})=>{
    const results=simtStats(group==='mixed'?[...'ABCDEFGH']:[...'ABEFCDGH']);
    return [['二組で行った作業',results.passes+'回'],['手の空く時間',results.inactive+'人分'],['仕上げた品物',Object.values(results.outputs).length+'個']];
  },[{group:'mixed'},{group:'matched'}]);


const people={east:'東の係',west:'西の係'};
const privateState=()=>({position:0,scratch:null,written:false});
const tallyStart=()=>({total:4,workers:{east:privateState(),west:privateState()}});
function tallyAction(s,a){
  if(a==='reset')return {...tallyStart(),note:'帳面を4に戻しました。'};
  const [kind,id]=a.split(':');
  const worker=s.workers[id];
  if(worker.written)return {...s,note:people[id]+'の仕事は済んでいます。'};
  if(kind==='read')return {...s,workers:{...s.workers,[id]:{...worker,scratch:s.total,position:1}},note:people[id]+'が帳面から'+s.total+'を読みました。'};
  if(kind==='write'&&worker.scratch===null)return {...s,note:'先に帳面を読みましょう。'};
  const saved=(kind==='write'?worker.scratch:s.total)+1;
  return {...s,total:saved,workers:{...s.workers,[id]:{...worker,written:true,position:2}},note:people[id]+'が帳面へ'+saved+'と書きました。'};
}
const tallyView=s=>[['棚の帳面',s.total],...Object.keys(people).flatMap(id=>{
  const worker=s.workers[id];
  return [[people[id]+'の札',worker.scratch??'まだない'],[people[id]+'の仕事',['読む前','読み終わった','書き終わった'][worker.position]]];
})];
const allWritten=s=>Object.values(s.workers).every(worker=>worker.written);
const scratchPads={
  prompt:'東と西の係は、棚にある同じ帳面を読み、自分の札に控えます。片方だけ先に読み、どちらの札が変わるか確かめてから、もう一人にも頼もう。',
  controls:{'read:east':'東の係が帳面を読む','read:west':'西の係が帳面を読む'},
  start:tallyStart,send:tallyAction,read:tallyView,
  checks:{'東の係だけ読んだときの札':s=>s.workers.east.position===1&&!s.workers.west.position,
    '西の係だけ読んだときの札':s=>s.workers.west.position===1&&!s.workers.east.position},
};
const updating={
  prompt:'帳面に4と書いてあります。二人とも1を足します。各自が先に読んだ数を使って書く場合と、今の帳面にその場で1を足す場合を試してね。帳面を4へ戻してから次を試せます。',
  controls:{...Object.fromEntries(Object.keys(people).flatMap(id=>[
    ['read:'+id,people[id]+'が帳面を読む'],['write:'+id,people[id]+'が控えた数に1を足して書く'],
    ['add:'+id,people[id]+'が今の帳面にその場で1を足す'],
  ])),reset:'帳面を4に戻す'},
  start:tallyStart,send:tallyAction,read:tallyView,
  checks:{'二人とも最初の数を控えてから書く':s=>allWritten(s)&&s.total===5,
    '二人ともその場で帳面の数を増やす':s=>allWritten(s)&&s.total===6},
};
const counted=measurement('二人の係が五千個ずつ印を数えます。一人ずつ終わりを知らせると帳面が更新されます。途中で読んだときと、両方の知らせが来てから読んだときで、残った印の数を比べよう。',
  [['ready','終わりを知らせた係',{east:'東だけ',west:'西だけ',both:'東と西の両方'}]],({ready})=>{
    const finished=Object.keys(people).filter(id=>ready===id||ready==='both');
    const total=finished.reduce(sum=>sum+5000,0);
    return [['帳面に残った印',total.toLocaleString('ja-JP')],['終わった知らせ',finished.map(id=>people[id]).join('、')],['全体の控え',finished.length===2?'確かめ終えた':'まだ途中']];
  },['east','west','both'].map(ready=>({ready})));
const review=measurement('二人とも別々の色を四枚ずつ仕立てます。どの札にも17を足してから、ひとつの帳面に仕上がりの数を書きます。書く方法と、控えをいつ読むかを替えてみよう。',
  [['write','帳面を書く方法',{old:'先に控えた数を使う',each:'その場で一人ずつ足す'}],['read','控えを読む時',{first:'一人が終わったあと',both:'二人が終わったあと'}]],({write,read})=>{
    const east=[1,2,3,4].map(applyJob.raise),west=[5,6,7,8].map(applyJob.raise);
    const finished=read==='first'?[east]:[east,west];
    const total=write==='each'?finished.reduce((count,bundle)=>count+bundle.length,0):finished.at(-1).length;
    return [['色の札を置いた数',finished.flat().length],['帳面に書かれた数',total],['控えの確認',read==='first'?'次の係を待つ':total===east.length+west.length?'仕上がりと帳面がそろった':'係の一方が書いた数が消えた']];
  },[{write:'old',read:'both'},{write:'each',read:'first'},{write:'each',read:'both'}]);
const counterEvents=playEvents([{...scratchPads,controls:{...scratchPads.controls,reset:'自分の札を空に戻す'}},updating]);
const countingChecks=changingConditions([counted,review]);
const counterType=i=>i<2?counterEvents:countingChecks;
const counterIndex=i=>i%2;

const pipeDuration=measurement('五つの机を通る仕事が四件来ました。一件ずつ最後まで進める場合と、最初の机が空くたびに次の札を置く場合で、最初と最後の札が仕上がるまでを比べよう。',
  [['flow','机の使い方',{one:'一件ずつ五つの机を通る',stages:'五つの机で仕事を重ねる'}]],({flow})=>{
    const desks=5,jobs=4;
    const finish=Array.from({length:jobs},(_,i)=>desks+i*(flow==='one'?desks:1));
    return [['最初に仕上がった札',finish[0]+'刻'],['四枚が仕上がった時刻',finish.join('、')+'刻']];
  },[{flow:'one'},{flow:'stages'}]);
const pipeNumbers=measurement('一枚目が棚から数を取るまで、二枚目の足し算には前の数がありません。早く始めた場合、数が届くまで待った場合、受け皿まで書き戻すのを待った場合を見よう。',
  [['use','二枚目が足し算を始める条件',{early:'先にある古い数を使う',arrive:'棚から届いた数を受け取る',write:'受け皿に書き戻すまで待つ'}]],({use})=>{
    const mode={early:'unsafe',arrive:'forward',write:'stall'}[use];
    let bench=createInstructionTrial(mode);
    while(!bench.done)bench=tickInstruction(bench);
    const available=4,start={early:4,arrive:available+1,write:available+2}[use];
    return [['棚の数が届く時刻',available+'刻の終わり'],['足し算を始めた時刻',start+'刻'],['最後の青の数',bench.blue]];
  },['early','arrive','write'].map(use=>({use})));
const portUse=measurement('先に進んだ係が数を取り、次の係が指図の札を取ります。同じ刻に使える口は、棚によって一つか二つです。二人が同じ刻に頼んだときと一刻ずらしたときで、札を受け取る時刻を比べよう。',
  [['ports','棚の口',{one:'一つの口を共用',two:'別々の口を用意'}],['request','指図の札を頼む時刻',{same:'数と同じ4刻',later:'数の次の5刻'}]],({ports,request})=>{
    const data=4,requestTime=request==='same'?4:5;
    const instruction=ports==='one'&&requestTime===data?data+1:requestTime;
    return [['数を取った時刻',data+'刻'],['指図を取った時刻',instruction+'刻'],['指図のために待った時間',(instruction-requestTime)+'刻']];
  },[{ports:'one',request:'same'},{ports:'one',request:'later'},{ports:'two',request:'same'}]);
const routeGuess=measurement('台は3刻まで正しい行き先が分からないので、先に左へ二枚分の札を取りに行きました。実際の道が右だったとき、先に取った札で帳面に書く場合と、引き返して右の札を取る場合を比べよう。',
  [['actual','本当の行き先',{left:'左',right:'右'}],['action','行き先が分かったとき',{old:'先に取った札の数も書く',drop:'外れた道の札を捨てる'}]],({actual,action})=>{
    const guessed=['左の控え','左の品物'];
    const real=actual==='left'?guessed:['右の控え','右の品物'];
    const wrong=actual==='right';
    const marks=wrong&&action==='old'?[...guessed,...real]:real;
    return [['取り下げた左の札',wrong&&action==='drop'?guessed.length:0],['正しい道の札を取り始めた時刻',(wrong?4:2)+'刻'],
      ['最後に帳面へ書いた印',marks.join('、')],['行き先との照合',marks.length===real.length?'正しい道だけが残った':'左の札まで書いてしまった']];
  },[{actual:'left',action:'old'},{actual:'right',action:'old'},{actual:'right',action:'drop'}]);

export const workshopHearthAndOrders={
  'workshop-connect-the-hearth-controller':{
    prompts:[connect.prompt,handles.prompt,thermostat.prompt,hearthReturn.prompt],
    start:i=>hearthKind(i).start(hearthIndex(i)),
    controls:i=>hearthKind(i).controls(hearthIndex(i)),
    apply:(s,a,i)=>hearthKind(i).apply(s,a,hearthIndex(i)),
    view:(s,i)=>hearthKind(i).view(s,hearthIndex(i)),
    complete:(i,s)=>hearthKind(i).complete(hearthIndex(i),s),
    pending:(i,s)=>hearthKind(i).pending(hearthIndex(i),s),
  },
  'workshop-sort-the-orders-by-how-they-run':changingConditions([flowing,lanes,workers,teamTasks]),
  'workshop-keep-the-shared-count-correct':{
    prompts:[scratchPads.prompt,updating.prompt,counted.prompt,review.prompt],
    start:i=>counterType(i).start(counterIndex(i)),
    controls:i=>counterType(i).controls(counterIndex(i)),
    apply:(s,a,i)=>counterType(i).apply(s,a,counterIndex(i)),
    view:(s,i)=>counterType(i).view(s,counterIndex(i)),
    complete:(i,s)=>counterType(i).complete(counterIndex(i),s),
    pending:(i,s)=>counterType(i).pending(counterIndex(i),s),
  },
  'workshop-find-three-reasons-the-line-must-wait':changingConditions([pipeDuration,pipeNumbers,portUse,routeGuess]),
};
