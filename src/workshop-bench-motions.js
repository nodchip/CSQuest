import {controlExpected,controlState} from './control-unit.js';
import {datapathRun} from './datapath-design.js';
import {changingConditions,measurement,playEvents} from './workshop-measurements.js';

const plans={single:'一刻で札を取って動かす台',double:'札を取る刻と動かす刻を分けた台'};
const numbers={low:'棚に6を置く',high:'棚に13を置く'};
const orderLabels=['棚の数を皿へ写す','皿の数に3を足す','零なら書き付けを飛ばす','結果の棚に皿の数を書く','台を止める'];
const benchStart=(source,step)=>({source,step,pc:0,value:0,shelf:0,tick:0,loading:false,stopped:false,last:null});
function benchStep(state){
  if(state.stopped)return state;
  const next={...state,tick:state.tick+1};
  if(state.step===2&&!state.loading)return {...next,loading:true,last:'次に読む札は「'+orderLabels[state.pc]+'」'};
  next.loading=false;
  next.last=orderLabels[state.pc];
  next.pc=state.pc+1;
  if(state.pc===0)next.value=state.source;
  if(state.pc===1)next.value=(state.value+3)%16;
  if(state.pc===2&&!state.value)next.pc=4;
  if(state.pc===3)next.shelf=state.value;
  if(state.pc===4)next.stopped=true;
  return next;
}
const wireBench={
  prompt:'棚に6を置きました。台の仕事を一刻ずつ進め、皿の数を変えたときに、結果の棚はどうなったか見よう。零かどうかを調べてから棚へ書きます。',
  controls:{tick:'台を一刻進める',reset:'札の先頭から動かす'},
  start:()=>benchStart(6,1),
  send(s,a){
    if(a==='reset')return {...benchStart(6,1),note:'札の先頭に戻りました。'};
    const next=benchStep(s);
    return {...next,note:next===s?'台は止まっています。':next.last+'ところまで進めました。'};
  },
  read:s=>[['作業皿の数',s.value],['結果の棚の数',s.shelf],['進めた刻',s.tick],['最後にした仕事',s.last??'まだ動かしていない']],
  checks:{'棚から6を写した時の数':s=>s.pc===1,'皿で足し算をした時の数':s=>s.pc===2,
    '書き付けの前に道を確かめた時の数':s=>s.pc===3,'棚に結果を書いて止める':s=>s.stopped&&s.shelf===9},
};
function runBench(source,n){
  let state=benchStart(source,n);
  while(!state.stopped)state=benchStep(state);
  return state;
}
const takeSteps=measurement('一刻で札を読み仕事をする台と、札を読む刻と仕事をする刻が別の台を使います。最初の棚に6と13を置き替え、使った刻の数と棚に残った数を比べよう。',
  [['bench','動かす台',plans],['source','最初の棚',numbers]],({bench,source})=>{
    const s=runBench(source==='low'?6:13,bench==='single'?1:2);
    return [['進めた刻',s.tick],['作業皿の数',s.value],['結果の棚の数',s.shelf]];
  },Object.keys(plans).flatMap(bench=>Object.keys(numbers).map(source=>({bench,source}))));
const perTick={single:'一刻に6目盛りの台',slower:'二刻に分け、一刻に3.5目盛りの台',faster:'二刻に分け、一刻に2目盛りの台'};
const timing=measurement('一刻がどれだけ続くかで、同じ仕事を終える時間は変わります。最初の棚を6にそろえ、三つの台で一刻の長さも含めて測ろう。',
  [['bench','動かす台',perTick]],({bench})=>{
    const step=bench==='single'?1:2;
    const time={single:6,slower:3.5,faster:2}[bench];
    const s=runBench(6,step);
    return [['一刻の長さ',time+'目盛り'],['進めた刻',s.tick],['終わるまでの長さ',s.tick*time+'目盛り']];
  },Object.keys(perTick).map(bench=>({bench})));
const overlap=measurement('二つの仕事を並べると、同じ道具が二つ必要になったり、先の数を待つことがあります。各札を二刻ずつ順に動かす場合と重ねて動かす場合を比べよう。',
  [['bench','仕事の動かし方',{serial:'一つを終えてから次へ',overlap:'札を読む仕事を重ねる'}],
   ['job','二枚目が使う数',{own:'二枚目の棚にある数',carry:'一枚目の答え'}]],({bench,job})=>{
    const ready=2;
    const firstResult=6+3;
    const second=bench==='serial'?3:2;
    const before=job==='carry'&&second<=ready;
    const begin=before?ready+1:second;
    return [['二枚目が仕事を始めた刻',begin+'刻'],['先の札の数を待ったか',before?'一刻待った':'別の札の数を待たなかった'],
      ['二枚目の答え',(job==='carry'?firstResult:7)+1]];
  },[{bench:'serial',job:'carry'},{bench:'overlap',job:'own'},{bench:'overlap',job:'carry'}]);
const benchEvents=playEvents([wireBench]);
const benchMeasures=changingConditions([takeSteps,timing,overlap]);
const benchType=i=>i?benchMeasures:benchEvents;
const benchIndex=i=>Math.max(0,i-1);

const signalWords=[0x42,0x43,0x57,0x49,0x60,0,0,0];
const commands={'0':'二つの皿を足す札','1':'決めた数を足す札','2':'棚を読む札','3':'棚に書く札','4':'零なら別の棚へ行く札','5':'決まりがない五番','6':'決まりがない六番','7':'決まりがない七番'};
const signals=measurement('台が札の番号を受け取ると、読む口や書く口へ合図を出します。番号を替えて、どの合図が実際に出たか確かめよう。',
  [['command','台へ渡す札',commands]],({command})=>{
    const word=signalWords[Number(command)];
    const lights=word.toString(2).padStart(7,'0').split('').map(bit=>bit==='1'?'灯':'消').join('、');
    return [['並んだ七つの合図',lights],['皿へ数を書けるか',word&2?'書ける':'書けない'],['棚へ数を書けるか',word&8?'書ける':'書けない']];
  },Object.keys(commands).map(command=>({command})));
const parts=measurement('皿の三に二を足すと、どの札でも計算した数は五です。棚を読む札、棚に書く札、皿に書く札を渡して、同じ五をどのように使うか確かめよう。',
  [['job','渡す札',{load:'五番の棚を読む',store:'五番の棚へ数を書く',addi:'五を皿に置く'}]],({job})=>{
    const s=datapathRun({selected:job,source:'immediate',writeback:job==='load'?'memory':'alu',regWrite:job!=='store',memWrite:job==='store'});
    return [['計算した数',s.alu],['答えを置く皿',s.r2],['五番の棚の数',s.mem[5]]];
  },['load','store','addi'].map(job=>({job})));
const branches=measurement('零かどうかで別の棚へ行く札と、道を変えない札を比べます。作業皿の数を零と九に替え、次にどこへ進むか確かめよう。',
  [['order','台の仕事',{normal:'道は変えない仕事',branch:'零なら道を変える仕事'}],['value','作業皿にある数',{0:'零',9:'九'}]],({order,value})=>{
    const changed=order==='branch'&&Number(value)===0;
    return [['次に読む札',changed?'道の先の8番':'となりの4番']];
  },['normal','branch'].flatMap(order=>[0,9].map(value=>({order,value}))));
const invalid=measurement('皿は4、五番の棚は9のまま残しています。書き込みの札と、決まりのない番号を渡した場合で、どの数が変わるか見よう。',
  [['order','渡す札',{3:'決まりがある書込みの札',5:'決まりがない五番',7:'決まりがない七番'}]],({order})=>{
    const word=signalWords[Number(order)];
    return [['札の扱い',word?'決まりに従った':'できる仕事がない'],['皿の数',4],['五番の棚の数',word&8?4:9]];
  },[3,5,7].map(order=>({order})));


const opNames={add:'7に3を足す',sub:'7から3を引く'};
const saveSignals={add:'足し算',sub:'引き算',latch:'途中の石に残す',write:'答えの石に残す'};
const signalSearch=measurement('二つの仕事を、札を読む刻と答えを書く刻とに分けよう。二つ目の刻へ進めるまでは、どの石に数が残るか比べてね。',
  [['op','頼む算段',opNames],['phase','どこまで進めるか',{first:'一刻目まで',second:'二刻目まで'}]],({op,phase})=>{
    const first=controlExpected('micro',op,0);
    const record=phase==='first'?[first]:[first,controlExpected('micro',op,1)];
    const {temp,result,done}=controlState('micro',op,record);
    return [['途中の石',temp],['答えの石',done?result:'まだ書いていない'],['最後に出した合図',record.at(-1).map(a=>saveSignals[a]).join('、')]];
  },Object.keys(opNames).flatMap(op=>['first','second'].map(phase=>({op,phase}))));
const makeCards=()=>({op:'add',history:[],misread:false});
const controlCard={
  prompt:'足し算なら0番の札、引き算なら2番の札から始めます。使う札を一枚ずつ読み、二刻目まで進めて答えを確かめよう。',
  controls:{add:'足し算を頼む',sub:'引き算を頼む',zero:'0番の札を読む',one:'1番の札を読む',two:'2番の札を読む',three:'3番の札を読む'},
  start:makeCards,
  send(s,a){
    if(a==='add'||a==='sub')return {...makeCards(),op:a,note:opNames[a]+'仕事を始めました。'};
    const number={zero:0,one:1,two:2,three:3}[a];
    const expected=(s.op==='add'?0:2)+s.history.length;
    if(s.history.length===2||number!==expected)return {...s,misread:true,note:'今の仕事と刻に合わない札です。石の数は変わりません。'};
    const picked=controlExpected('micro',s.op,s.history.length);
    return {...s,history:[...s.history,picked],note:number+'番の札で合図を出しました。'};
  },
  read:s=>{
    const {temp,result,done,step}=controlState('micro',s.op,s.history);
    return [['途中の石',temp??'まだない'],['答えの石',done?result:'まだ書いていない'],['進めた刻',step],['違う札を読もうとしたか',s.misread?'読まなかった':'試していない']];
  },
  checks:{'足し算の答えを石へ書く':s=>s.op==='add'&&s.history.length===2,'引き算の答えを石へ書く':s=>s.op==='sub'&&s.history.length===2,
    '違う札を読むときは石が変わらないことを確認する':s=>s.misread},
};
const controlsMatch=measurement('仕掛けの形を直接変える台、刻ごとに札を読む台を使います。足す、引く、受け付けない指図で、どんな順に合図を出して答えを書いたか比べよう。',
  [['kind','台の仕掛け',{hard:'つないだ仕掛けで合図を出す',micro:'刻ごとに札を読んで合図を出す'}],
   ['op','頼む仕事',{...opNames,invalid:'何の仕事か分からない札'}]],({kind,op})=>{
    if(op==='invalid')return [['二刻の合図','どこにも出さない'],['答えの石','変わらない']];
    const sequence=[0,1].map(stage=>controlExpected(kind,op,stage));
    return [['二刻の合図',sequence.map(word=>word.map(a=>saveSignals[a]).join('、')).join(' → ')],
      ['答えの石',controlState(kind,op,sequence).result]];
  },['hard','micro'].flatMap(kind=>['add','sub','invalid'].map(op=>({kind,op}))));
const substitute=measurement('引き算の札を作り直します。足し算と同じ最初の札を使ったとき、二刻目に書かなかったとき、引き算をして答えを書くときで、石がどう変わるか試そう。',
  [['rule','引き算に使う札',{add:'最初に足して、次で書く',skip:'引くが、次で書かない',correct:'最初に引いて、次で書く'}]],({rule})=>{
    const op=rule==='add'?'add':'sub';
    const history=[controlExpected('micro',op,0)];
    if(rule!=='skip')history.push(controlExpected('micro',op,1));
    const outcome=controlState('micro',op,history);
    return [['途中の石',outcome.temp],['答えを書いた石',outcome.done?outcome.result:'書かなかった'],['引き算の答えとして使えるか',outcome.done&&outcome.result===4?'使える':'使えない']];
  },['add','skip','correct'].map(rule=>({rule})));
const cardEvents=playEvents([controlCard]);
const cardMeasures=changingConditions([signalSearch,controlsMatch,substitute]);
const cardType=i=>i===1?cardEvents:cardMeasures;
const cardIndex=i=>[0,0,1,2][i];

const pipeLayouts={four:{name:'四つの机',stages:4,length:1.6,miss:2},six:{name:'六つの机',stages:6,length:1.1,miss:4}};
const pipeNames=Object.fromEntries(Object.entries(pipeLayouts).map(([id,item])=>[id,item.name]));
const pipeNumber=(layout,num,errors,waiting=0)=>{
  const {stages,length,miss}=pipeLayouts[layout];
  const ticks=stages+num-1+errors*miss+waiting;
  return [['終了までに進めた刻',ticks],['時計で測った長さ',Number((ticks*length).toFixed(2))+'目盛り']];
};
const manyDesks=measurement('札が八枚あります。仕事に待ちがないとき、四つの机と六つの机で、一枚目と最後の札がいつ仕上がるか比べよう。',
  [['layout','机の数',pipeNames]],({layout})=>[
    ['一枚目が仕上がる時刻',pipeLayouts[layout].stages+'刻'],...pipeNumber(layout,8,0)],Object.keys(pipeNames).map(layout=>({layout})));
const misses=measurement('全部で八枚の札を動かす途中、道の予想が三回外れます。先に取った札は脇へよけ、正しい道からやり直します。四つと六つの机で余分に待つ刻を測ろう。',
  [['layout','机の数',pipeNames],['errors','道の予想が外れた回数',{0:'外れなかった',3:'三回外れた'}]],({layout,errors})=>{
    const wrong=Number(errors);
    return [['余分に待った刻',pipeLayouts[layout].miss*wrong],...pipeNumber(layout,8,wrong)];
  },Object.keys(pipeNames).flatMap(layout=>[0,3].map(errors=>({layout,errors}))));
const jobsTest=measurement('札Aの数は4刻の終わりに届きます。Bはその数を待ち、Cは別の数だけを使います。4刻と5刻で、いまどの仕事を始められるか一つずつ確かめよう。',
  [['time','机の時計',{4:'4刻の初め',5:'5刻の初め'}],['job','先に始めたい仕事',{dependent:'Aの数で足し算をするB',free:'別の数を比べるC'}]],({time,job})=>{
    const stalled=job==='dependent'&&Number(time)<=4;
    return [['いまの仕事',stalled?'Aの数を待つ':'始められる'],['仕事が使う数',job==='free'?'別の棚の数':stalled?'まだ届いていない':'届いたAの数']];
  },[4,5].flatMap(time=>['dependent','free'].map(job=>({time,job}))));
const finalPipe=measurement('よく来る注文に合わせて台を選びます。八枚が別の仕事をする場合と、道が三回変わり、同じ机が一刻だけふさがる場合で、時計と仕上がった札を照合しよう。',
  [['layout','机の数',pipeNames],['tasks','仕上げる札',{easy:'待たずに進められる八枚',busy:'三回やり直し、一刻だけ机を待つ八枚'}]],({layout,tasks})=>{
    const other=tasks==='busy';
    return [...pipeNumber(layout,8,other?3:0,other?1:0),['仕上がった札','道をたどって仕上げた八枚']];
  },Object.keys(pipeNames).flatMap(layout=>['easy','busy'].map(tasks=>({layout,tasks}))));

export const workshopBenchMotions={
  'workshop-compare-one-long-step-with-two-short-ones':{
    prompts:[wireBench.prompt,takeSteps.prompt,timing.prompt,overlap.prompt],
    start:i=>benchType(i).start(benchIndex(i)),
    controls:i=>benchType(i).controls(benchIndex(i)),
    apply:(s,a,i)=>benchType(i).apply(s,a,benchIndex(i)),
    view:(s,i)=>benchType(i).view(s,benchIndex(i)),
    complete:(i,s)=>benchType(i).complete(benchIndex(i),s),
    pending:(i,s)=>benchType(i).pending(benchIndex(i),s),
  },
  'workshop-wire-the-signals-for-each-command':changingConditions([signals,parts,branches,invalid]),
  'workshop-read-a-control-card-at-each-step':{
    prompts:[signalSearch.prompt,controlCard.prompt,controlsMatch.prompt,substitute.prompt],
    start:i=>cardType(i).start(cardIndex(i)),
    controls:i=>cardType(i).controls(cardIndex(i)),
    apply:(s,a,i)=>cardType(i).apply(s,a,cardIndex(i)),
    view:(s,i)=>cardType(i).view(s,cardIndex(i)),
    complete:(i,s)=>cardType(i).complete(cardIndex(i),s),
    pending:(i,s)=>cardType(i).pending(cardIndex(i),s),
  },
  'workshop-choose-how-deep-the-calculation-line-goes':changingConditions([manyDesks,misses,jobsTest,finalPipe]),
};
