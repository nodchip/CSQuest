import {changingConditions,measurement,playEvents} from './workshop-measurements.js';

const resources={
  job:['作業台で仕事を始める','道具ごとの作業の続き'],
  address:['道具ごとの引き出しを使う','道具ごとの記録の位置'],
  book:['棚の帳面を開く','しおりと帳面'],
  mail:['便りを出す口を借りる','便りの行き先'],
};
const compare=changingConditions([
  measurement('工房の係に、作業台、引き出し、棚の帳面、便りを出す口を頼みます。係は、道具がまた使えるように何を預かるかな。',
    [['resource','道具が頼むこと',Object.fromEntries(Object.entries(resources).map(([key,[label]])=>[key,label]))]],
    ({resource})=>[['係が預かるもの',resources[resource][1]]],Object.keys(resources).map(resource=>({resource}))),
  measurement('手元の二つの数を足す仕事、棚から別の帳面を借りる仕事、新しい道具を出す仕事を試そう。どの仕事に窓口が必要かな。',
    [['task','頼む仕事',{sum:'手元にある2と4を足す',book:'棚の別の帳面を借りる',start:'集計する道具を出す'}]],
    ({task})=>{
      if(task==='sum')return [['仕事の結果','合計'+(2+4)],['窓口','使わない']];
      return [['仕事の結果',task==='book'?'窓口から帳面を受け取った':'窓口が別の道具を用意した'],['窓口','使う']];
    },['sum','book','start'].map(task=>({task}))),
]);

const startWork=()=>({ledger:0,report:0,waiting:false,received:false});
const startReading=()=>({handles:{first:0,shared:null,separate:null},positions:[0,0],observed:[],last:null});
const rowLabels={first:'元の札',shared:'写した札',separate:'別の札'};
const play=playEvents([
  {
    prompt:'帳面係は一手進めたあと、棚から次の帳面を待ちます。待つあいだに集計係へ台を渡して記録し、帳面が届いたら帳面係の続きを進めよう。',
    controls:{read:'帳面係を一手進める',wait:'帳面が届くまで待つ',work:'集計係を一手進める',arrive:'待っていた帳面を届ける',reset:'仕事の初めに戻す'},
    start:startWork,
    send(s,a){
      if(a==='reset')return {...startWork(),note:'工房の初めの状態に戻った。'};
      if(a==='wait')return s.ledger===1&&!s.received?{...s,waiting:true,note:'帳面係が台を空けて待っている。'}:{...s,note:'帳面係の一手目を先に済ませよう。'};
      if(a==='work')return s.waiting?{...s,report:s.report+1,note:'空いた台で集計係が仕事を進めた。'}:{...s,note:'台は帳面係が使っている。'};
      if(a==='arrive')return s.waiting?{...s,waiting:false,received:true,note:'次の帳面が届いた。'}:{...s,note:'いまは帳面を待っていない。'};
      if(s.ledger>=1&&!s.received)return {...s,note:'次の帳面が届いてから続けよう。'};
      return {...s,ledger:Math.min(2,s.ledger+1),note:'帳面係が作業を進めた。'};
    },
    read:s=>[['帳面係の進み',s.ledger+'手'],['集計係の進み',s.report+'手'],['帳面係',s.waiting?'次の帳面を待っている':'台を使える']],
    checks:{'帳面係が待つ間に集計係を動かす':s=>s.waiting&&s.report>=1,'届いた帳面で次の仕事を進める':s=>s.received&&s.ledger===2},
  },
  {
    prompt:'帳面の四行にはA、B、C、Dの印がついています。元の札でAを読み、札を写して続きを読んでね。別の札を開いて先頭を読み、元の札の続きも確かめよう。最後に元の札を返し、写した札で最後の行を読もう。',
    controls:{first:'元の札で一行読む',copy:'元の札を写す',shared:'写した札で一行読む',
      open:'帳面を別に開き、別の札を受け取る',separate:'別の札で一行読む',close:'元の札を窓口へ返す',reset:'初めのしおりに戻す'},
    start:startReading,
    send(s,a){
      if(a==='reset')return {...startReading(),note:'最初の札に戻った。'};
      if(a==='copy')return s.handles.first===null?{...s,note:'元の札は返している。'}:
        {...s,handles:{...s.handles,shared:s.handles.first},note:'元の札と同じしおりを使う。'};
      if(a==='open')return {...s,handles:{...s.handles,separate:1},positions:[s.positions[0],0],note:'先頭から読む別のしおりを用意した。'};
      if(a==='close')return {...s,handles:{...s.handles,first:null},note:'元の札だけ窓口へ返した。'};
      const slot=s.handles[a];
      if(slot===null)return {...s,note:'その札は手元にない。'};
      const index=s.positions[slot],value='ABCD'[index];
      if(value===undefined)return {...s,note:'この札で最後まで読んでいる。'};
      const positions=[...s.positions];
      positions[slot]++;
      const last={card:a,value,afterReturn:s.handles.first===null};
      return {...s,positions,last,observed:[...s.observed,last],note:'しおりを一行進めた。'};
    },
    read:s=>[
      ['元の札',s.handles.first===null?'返した':'手元にある'],
      ['元と写しで使うしおり',s.positions[0]+'行を読み終えた'],
      ['別の札のしおり',s.handles.separate===null?'まだない':s.positions[1]+'行を読み終えた'],
      ['最後に使った札',s.last?rowLabels[s.last.card]+'で読んだ行 '+s.last.value:'まだ読んでいない'],
    ],
    checks:{
      '元の札で先頭のAを読む':s=>s.observed.some(x=>x.card==='first'&&x.value==='A'),
      '写した札で続きのBを読む':s=>s.observed.some(x=>x.card==='shared'&&x.value==='B'),
      '別の札で先頭のAを読む':s=>s.observed.some(x=>x.card==='separate'&&x.value==='A'),
      '元の札で続きのCを読む':s=>s.observed.some(x=>x.card==='first'&&x.value==='C'),
      '元の札を返しても写した札でDを読む':s=>s.observed.some(x=>x.afterReturn&&x.card==='shared'&&x.value==='D'),
    },
  },
]);

const at=i=>i===1||i===2?play:compare;
const pos=i=>[0,0,1,1][i];
export const workshopSharedReading={
  'workshop-refer-to-a-shared-resource':{
    prompts:[compare.prompts[0],...play.prompts,compare.prompts[1]],
    start:i=>at(i).start(pos(i)),controls:i=>at(i).controls(pos(i)),
    apply:(s,a,i)=>at(i).apply(s,a,pos(i)),view:(s,i)=>at(i).view(s,pos(i)),
    complete:(i,s)=>at(i).complete(pos(i),s),pending:(i,s)=>at(i).pending(pos(i),s),
  },
};
