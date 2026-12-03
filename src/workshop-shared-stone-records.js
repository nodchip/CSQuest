import {architectureHistoryPlace,architectureHistoryRecords,architectureHistorySequence} from './computing-history.js';
import {createMachine,machineStep} from './machine.js';
import {tileRun} from './instruction-tiles-workshop.js';
import {changingConditions,measurement,playEvents} from './workshop-measurements.js';

const benchPlans={scale:['double','add'],raise:['add','double']};
const benchMechanisms={wired:'つなぎ直して指示を変える台',stored:'棚の札を入れ替える台'};
const jobs={scale:'倍にして一つ足す帳面',raise:'一つ足してから倍にする帳面'};
const changeBench=measurement('二つの台に、3と書いた札を渡します。「倍にして一つ足す」と「一つ足してから倍にする」を試して、指図を変えるときに何を取り替えるか比べよう。',
  [['bench','指図する方法',benchMechanisms],['job','渡す帳面',jobs]],({bench,job})=>{
    const trace=tileRun('basic',benchPlans[job],3);
    return [['数字の札の変化',trace.join(' → ')],['帳面を替えるとき',bench==='wired'?'ひものつなぎ直しが必要':'ひもはそのままで、棚の札を取り替える']];
  },Object.keys(benchMechanisms).flatMap(bench=>Object.keys(jobs).map(job=>({bench,job}))));

const hex=number=>number.toString(16).toUpperCase().padStart(2,'0');
const wordBytes=0x00d00293;
const storedWord=word=>new Uint8Array([word&255,(word>>>8)&255,(word>>>16)&255,word>>>24]);
const fixedShelf=Uint32Array.of(wordBytes,0x00528313,0x00652023);
const decode=word=>{
  const kind=word&0x7f, source=(word>>>15)&31;
  if(kind===0x13)return {source,target:(word>>>7)&31,added:word>>20};
  return {source,load:(word>>>20)&31};
};
const benchBox=n=>({0:'空の受け皿',5:'左の受け皿',6:'右の受け皿',10:'置き先の札'})[n];
const ink=measurement('棚に四枚の石札を置きました。石札は同じまま、指図として読む口と、一つの数として読む口に切り替えてみよう。',
  [['mouth','石札を読む口',{tool:'仕事をさせる口',number:'数を読む口',look:'印を見せる口'}]],({mouth})=>{
    const bytes=storedWord(wordBytes);
    const number=new DataView(bytes.buffer).getUint32(0,true);
    const {source,target,added}=decode(number);
    const result={tool:benchBox(source)+'の数に'+added+'を足して'+benchBox(target)+'へ置く',number:number.toLocaleString('ja-JP'),look:'四つの印をそのまま並べた'}[mouth];
    return [['棚に並んだ印',Array.from(bytes,hex).join(' ')],['読み取ったもの',result]];
  },['tool','number','look'].map(mouth=>({mouth})));

const readSteps=()=>({next:0,last:null,left:0,right:0,record:null});
const takeSteps={
  prompt:'棚の目印が示す所から、四枚の石札をまとめて読みます。指図を一つ実行するごとに、目印、左右の受け皿、書き付けがどう変わるか見てね。',
  controls:{letter:'指図を一つ読む',peek:'書き付けを先に読む',reset:'目印を最初に戻す'},
  start:readSteps,
  send(s,a){
    if(a==='reset')return {...readSteps(),note:'棚の目印を0番に戻しました。'};
    if(a==='peek')return {...s,note:s.record===null?'まだ書き付けはありません。':'書き付けには'+s.record+'とあります。'};
    const word=fixedShelf[s.next/4];
    if(word===undefined)return {...s,note:'棚にある三つの指図を読み終えました。'};
    const values={0:0,5:s.left,6:s.right,10:24};
    const {source,target,added,load}=decode(word);
    const next={...s,last:s.next,next:s.next+4};
    if(target===5)next.left=values[source]+added;
    if(target===6)next.right=values[source]+added;
    if(load!==undefined)next.record=values[load];
    return {...next,note:load===undefined?benchBox(target)+'の数を変えました。':values[source]+'番の書き付けに'+next.record+'と書きました。'};
  },
  read:s=>[['最後に読んだ場所',s.last===null?'まだ読んでいない':s.last+'番'],['次に読む場所',s.next+'番'],
    ['左の受け皿',s.left],['右の受け皿',s.right],['24番の書き付け',s.record===null?'まだない':s.record]],
  checks:{'0番の指図を読む':s=>s.next===4,'4番の指図を読む':s=>s.next===8,'8番の指図で書き付ける':s=>s.next===12&&s.record===18},
};
const permissions=measurement('印が同じでも、数を見るだけの棚と、台への指図に使える棚があります。両方をそれぞれの口で読んで、何ができたか記そう。',
  [['shelf','石札を置いた棚',{data:'数を見る棚',script:'指図も置ける棚'}],['mouth','使う口',{number:'数を見る口',tool:'仕事をさせる口'}]],
  ({shelf,mouth})=>{
    const canRead=mouth==='number'||shelf==='script';
    return [['棚の石札',Array.from(storedWord(wordBytes),hex).join(' ')],
      ['台の返事',!canRead?'この棚からは指図できない':mouth==='number'?'数として読めた':'指図として受け取った']];
  },['data','script'].flatMap(shelf=>['number','tool'].map(mouth=>({shelf,mouth}))));

const drawers={one:'1枠',two:'2枠',four:'4枠'};
const drawerCounts={one:1,two:2,four:4};
const counting=measurement('四角い札には表か裏のどちらかを向けます。一枠に八枚入り、枠を並べると置ける印が増えます。1枠、2枠、4枠で札の枚数と模様の数を数えよう。',
  [['width','使う枠',drawers],['unit','数えるもの',{tiles:'札の枚数',patterns:'できる模様の数'}]],
  ({width,unit})=>{
    const total=8*drawerCounts[width];
    return [['使った枠',drawerCounts[width]],['数えたもの',unit==='tiles'?total+'枚':(2**total).toLocaleString('ja-JP')+'通り']];
  },Object.keys(drawers).flatMap(width=>['tiles','patterns'].map(unit=>({width,unit}))));

const fixedBytes=new Uint8Array([0x78,0x56,0x34,0x12]);
const orders={little:'手前を一番小さな位にする',big:'手前を一番大きな位にする'};
const readNumber=(bytes,width,order)=>{
  const view=new DataView(bytes.buffer,bytes.byteOffset,bytes.byteLength);
  return width===2?view.getUint16(0,order==='little'):view.getUint32(0,order==='little');
};
const readFrames=measurement('棚の手前から「78・56・34・12」の印が付いた枠を置きました。枠を並べ替えず、何枠使うかと手前から読む順番を変えてね。読み手が写す印を見比べよう。',
  [['width','使う枠',{four:'4枠',two:'手前の2枠'}],['order','数の読み方',orders]],({width,order})=>{
    const count=drawerCounts[width];
    const bytes=fixedBytes.subarray(0,count);
    const marks=Array.from(bytes,hex);
    const text=(order==='little'?[...marks].reverse():marks).join(' ');
    return [['棚にある印',Array.from(fixedBytes,hex).join(' ')],['大きい位から書いた印',text],
      ['数としての値',readNumber(bytes,count,order).toLocaleString('ja-JP')]];
  },['four','two'].flatMap(width=>['little','big'].map(order=>({width,order}))));

const tableLayouts={small:{lanes:4,marks:4,large:4,address:4},wide:{lanes:8,marks:4,large:8,address:8},compact:{lanes:8,marks:4,large:4,address:8}};
const tableNames={small:'川の四枠台',wide:'山の広い台',compact:'街の広い台'};
const labelShapes={marks:'いつもの数',large:'大きな数',address:'棚を指す印'};
const inspect=measurement('川、山、街に、荷の数を置く台があります。台に並ぶ枠と、載せる札がいくつの枠を使うかは別です。山と街の広い台では「大きな数」を置くときの違いも調べよう。',
  [['bench','調べる台',tableNames],['kind','台に載せる札',labelShapes]],({bench,kind})=>{
    const shape=tableLayouts[bench];
    return [['台に並ぶ枠',shape.lanes],['この札が使う枠',shape[kind]],['空き枠',shape.lanes-shape[kind]]];
  },[{bench:'small',kind:'marks'},{bench:'wide',kind:'large'},{bench:'compact',kind:'large'},{bench:'compact',kind:'address'}]);

const sendFrames=measurement('山の台から街の台へ、四枠を使う数を送ります。送り手は「手前が小さな位」の約束で置きました。届く枠が足りるか、読み手が逆に読んだら同じ数になるか、確かめよう。',
  [['width','届く枠',{two:'最初の2枠だけ',four:'4枠全部'}],['order','受け手が決めた読み方',orders]],({width,order})=>{
    const count=drawerCounts[width];
    const sent=fixedBytes.subarray(0,count);
    const received=readNumber(sent,count,order);
    const expected=readNumber(fixedBytes,4,'little');
    return [['届いた印',Array.from(sent,hex).join(' ')],['受け手の控え',received.toLocaleString('ja-JP')],
      ['送り手との照合',count!==4?'必要な四枠がそろっていない':received===expected?'同じ数を受け取った':'数が違う']];
  },[{width:'two',order:'little'},{width:'four',order:'big'},{width:'four',order:'little'}]);

const stores=changingConditions([changeBench,ink,permissions]);
const takes=playEvents([takeSteps]);
const readingType=i=>i===2?takes:stores;
const readingIndex=i=>[0,1,0,2][i];

const historyNames={eniac:'大広間の光る筒',mainframe:'同じ札を使う大小の台',microprocessor:'細かな仕掛けを収めた一枚の板',warehouse:'倉庫に並ぶ受付'};
const archiveOrder=[...architectureHistorySequence].reverse();
const timeline={
  prompt:'年代の札が付いた四つの巻物を、古い順に展示台へ置こう。書庫の暦で、機械を公開したときや本が出たときの年を書いてあります。',
  controls:{...Object.fromEntries(archiveOrder.map(id=>[id,historyNames[id]+'の巻物を置く'])),reset:'展示台から巻物を下ろす'},
  start:()=>({architectureOrder:[],architectureWrong:null}),
  send(s,a){
    if(a==='reset')return {...timeline.start(),note:'巻物を展示台から下ろしました。'};
    const next=architectureHistoryPlace(s,a);
    const wrong=next.architectureWrong===a;
    return {...next,note:wrong?'まだ古い巻物が残っています。年代札を見比べてね。':historyNames[a]+'の巻物を展示台に置きました。'};
  },
  read:s=>[['展示台の順番',s.architectureOrder.map(id=>historyNames[id]).join(' → ')||'まだ空いている'],
    ['年代の札',archiveOrder.map(id=>historyNames[id]+' '+(architectureHistoryRecords[id].year-1800)+'年').join('、')],
    ['最後に置けなかった巻物',historyNames[s.architectureWrong]??'なし']],
  checks:{'四つの巻物を古い順に置く':s=>s.architectureOrder.length===archiveOrder.length},
};
const equipment=measurement('同じ数の小さな仕掛けを三つの作り方で台に置きます。どのくらい台を使い、板どうしを何本つなぐか数えよう。速さは使った場所や本数からは決められません。',
  [['era','作り方',{tube:'大きな光る筒',chip:'小さな仕掛けを一つずつ取り付ける',board:'仕掛けを一枚の板にまとめる'}]],({era})=>{
    const pieces=6;
    const {slots,inside}={tube:{slots:4,inside:false},chip:{slots:1,inside:false},board:{slots:2,inside:true}}[era];
    const boards=inside?1:pieces;
    return [['使った台の枠',slots*boards],['板の外でつないだ所',boards-1],['置いた仕掛けの数',pieces]];
  },['tube','chip','board'].map(era=>({era})));
const groupSystems=measurement('二つの台で同じ指図の札を読める場合と、二つの受付が荷の控えを送り合う場合を試そう。二つの受付は、道を閉めたら同じ控えを持てますか？',
  [['plan','台の使い方',{compatible:'大小の台へ同じ指図を配る',coordinated:'二つの受付で控えを送り合う'}],['road','控えを運ぶ道',{open:'開けておく',blocked:'閉める'}]],({plan,road})=>{
    if(plan==='compatible'){
      const result=tileRun('basic',['double','add'],3).at(-1);
      return [['二つの台で得た数',[result,result].join('、')],['この仕事で控えを送るか','送らない']];
    }
    const west=[2,5];
    const east=road==='open'?[...west]:[2];
    return [['西の受付の控え',west.join('、')],['東の受付の控え',east.join('、')],['二つの受付の控え',east.length===west.length?'そろった':'そろっていない']];
  },[{plan:'compatible',road:'blocked'},{plan:'coordinated',road:'open'},{plan:'coordinated',road:'blocked'}]);
const archives=measurement('展示の説明を巻物と照らし合わせます。板にまとめる仕事、二つの受付の仕事、それまでの機械がすべて使われなくなった年について、手元の記録に書かれているか調べよう。',
  [['claim','展示に添える説明',{board:'細かな仕掛けを一枚の板に収めた例',hall:'倉庫のいくつもの受付が協力する例',replacement:'古い機械がすべて使われなくなった年'}]],({claim})=>{
    const examples={board:['microprocessor'],hall:['warehouse'],replacement:[]};
    return [['手元の巻物にある証拠',examples[claim].map(id=>historyNames[id]).join('、')||'書かれた巻物がない']];
  },['board','hall','replacement'].map(claim=>({claim})));
const chronology=playEvents([timeline]);
const archiveScenes=changingConditions([equipment,groupSystems,archives]);
const archiveType=i=>i===0?chronology:archiveScenes;
const afterFirst=i=>Math.max(0,i-1);

const opLabels={LOAD:'棚から数を読む',JZ:'数が零なら別の棚へ進む',ADD:'棚にある数を足す',STORE:'棚に書き戻す',HALT:'台を止める'};
const phaseLabels={fetch:'棚から札を取る前',decode:'札の印を読む前',execute:'札の仕事をする前',done:'仕事を終えた'};
const opCommands=['fetch','decode','execute'];
const machineObservations=s=>[['棚の目印',s.pc+'番'],['作業皿の数',s.reg],['取ってきた札',s.ir?opLabels[s.ir.op]:'まだ取っていない'],
  ['たどった棚',s.history.filter(action=>action.startsWith('fetch:')).map(action=>action.slice(6)).join(' → ')||'まだ取っていない'],
  ['6番の棚の数',s.cells[6]],['台の様子',phaseLabels[s.phase]]];
function takeMachineTurn(s,action){
  if(s.phase!==action)return s;
  if(action==='fetch')return machineStep(s,'fetch:'+s.pc);
  if(action==='decode')return machineStep(s,'decode:'+s.ir.op);
  const {op,arg}=s.ir;
  const effect={LOAD:s.cells[arg],JZ:s.reg===0?arg:s.pc,ADD:s.reg+s.cells[arg],STORE:s.reg,HALT:'stop'}[op];
  return machineStep(s,'exec:'+effect);
}
const machineScenario=(input,prompt,checks)=>{
  const start=()=>createMachine(input);
  return {
    prompt,
    controls:{fetch:'目印の棚から札を取る',decode:'取った札の印を読む',execute:'札の指図どおりに動かす',reset:'最初からやり直す'},
    start,
    send(s,a){
      if(a==='reset')return {...start(),note:'目印を最初の棚に戻しました。'};
      const next=takeMachineTurn(s,a);
      const note=next===s?'今は「'+phaseLabels[s.phase]+'」です。':phaseLabels[next.phase]+'。作業皿の数は'+next.reg+'です。';
      return {...next,note};
    },
    read:machineObservations,
    checks,
  };
};
function readBranch(input){
  return [...opCommands,...opCommands].reduce(takeMachineTurn,createMachine(input));
}
function runBench(input){
  let state=createMachine(input);
  while(state.phase!=='done')state=takeMachineTurn(state,state.phase);
  return state;
}
const firstSteps=machineScenario('three','6番の棚に三つと書いてあります。札を取り、印を読み、指図を実行するところまで一段ずつ進めて、作業皿の数が変わるときを記してね。',
  {'札を棚から取った直後':s=>s.history.length===1,'札の印を読んだ直後':s=>s.history.length===2,'棚の数を作業皿へ写した直後':s=>s.history.length===3&&s.reg===3});
const inputLabel={zero:'6番の棚に零と書く',three:'6番の棚に三と書く'};
const openBranch=measurement('一枚目で棚の数を読み、二枚目で「零なら4番へ」と指図します。6番の棚に置く数を変えて、二枚目を動かしたあとの目印を比べよう。',
  [['input','最初の数',inputLabel]],({input})=>machineObservations(readBranch(input)),[{input:'zero'},{input:'three'}]);
const allTheWay=measurement('6番の棚に零か三と書いて、台が止まるまで進めます。どの札を取り、6番の数をどう変えたか比べよう。',
  [['input','最初の数',inputLabel]],({input})=>machineObservations(runBench(input)),[{input:'zero'},{input:'three'}]);
const timing=measurement('取る・読む・動かすの三つの手順を、札三枚で数えます。机が一つの場合と、別々の机に分け、互いに待たない札の仕事を重ねる場合で比べよう。',
  [['bench','三枚の札を仕上げる台',{serial:'一つの机で順に作業する',overlap:'三つの机で仕事を重ねる'}]],({bench})=>{
    const cards=3,steps=opCommands.length;
    const ticks=bench==='serial'?cards*steps:cards+steps-1;
    return [['各札に行った手順',steps],['三枚が仕上がるまで',ticks+'刻']];
  },[{bench:'serial'},{bench:'overlap'}]);
const firstTrial=playEvents([firstSteps]);
const machineTrials=changingConditions([openBranch,allTheWay,timing]);
const machineType=i=>i?machineTrials:firstTrial;

export const workshopSharedStoneRecords={
  'workshop-read-the-same-tiles-as-number-or-command':{
    prompts:[changeBench.prompt,ink.prompt,takeSteps.prompt,permissions.prompt],
    start:i=>readingType(i).start(readingIndex(i)),
    controls:i=>readingType(i).controls(readingIndex(i)),
    apply:(s,a,i)=>readingType(i).apply(s,a,readingIndex(i)),
    view:(s,i)=>readingType(i).view(s,readingIndex(i)),
    complete:(i,s)=>readingType(i).complete(readingIndex(i),s),
    pending:(i,s)=>readingType(i).pending(readingIndex(i),s),
  },
  'workshop-match-the-bits-to-the-word-width':changingConditions([counting,readFrames,inspect,sendFrames]),
  'workshop-follow-the-machines-through-the-ages':{
    prompts:[timeline.prompt,equipment.prompt,groupSystems.prompt,archives.prompt],
    start:i=>archiveType(i).start(afterFirst(i)),
    controls:i=>archiveType(i).controls(afterFirst(i)),
    apply:(s,a,i)=>archiveType(i).apply(s,a,afterFirst(i)),
    view:(s,i)=>archiveType(i).view(s,afterFirst(i)),
    complete:(i,s)=>archiveType(i).complete(afterFirst(i),s),
    pending:(i,s)=>archiveType(i).pending(afterFirst(i),s),
  },
  'workshop-follow-an-instruction-through-the-bench':{
    prompts:[firstSteps.prompt,openBranch.prompt,allTheWay.prompt,timing.prompt],
    start:i=>machineType(i).start(afterFirst(i)),
    controls:i=>machineType(i).controls(afterFirst(i)),
    apply:(s,a,i)=>machineType(i).apply(s,a,afterFirst(i)),
    view:(s,i)=>machineType(i).view(s,afterFirst(i)),
    complete:(i,s)=>machineType(i).complete(afterFirst(i),s),
    pending:(i,s)=>machineType(i).pending(afterFirst(i),s),
  },
};
