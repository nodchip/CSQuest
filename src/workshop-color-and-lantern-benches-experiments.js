import {changingConditions,measurement,playEvents} from './workshop-measurements.js';

const tiles={few:10,many:400};
function timings(size){
  const work=tiles[size];
  return {alone:work/10,pass:work===10?8:12,paint:4,back:8};
}
const duration=value=>(value/10).toFixed(1)+'拍';
const compare={
  prompt:'色札を十枚と四百枚で染め直します。ひとりで作業する時間と、横に並べた台へ札を渡して受け取るまでの時間を、両方の枚数で記そう。',
  controls:{few:'色札を十枚置く',many:'色札を四百枚置く'},
  start:()=>({size:null,note:''}),
  send:(state,size)=>({size,note:tiles[size]+'枚の色札を置いた。'}),
  read({size}){
    if(size===null)return [['色札','まだ置いていない']];
    const {alone,pass,paint,back}=timings(size),shared=pass+paint+back;
    return [['色札',tiles[size]+'枚'],['ひとりで染める',duration(alone)],['並んだ台に渡す',duration(pass)],
      ['並んだ台で染める',duration(paint)],['染めた札を戻す',duration(back)],
      ['並んだ台へ渡して戻るまで',duration(shared)],['早く手元に戻るのは',alone<shared?'ひとりで染める台':'横に並んだ台']];
  },
  checks:{'十枚で両方の時間を記す':s=>s.size==='few','四百枚で両方の時間を記す':s=>s.size==='many'},
};

const handoff={
  prompt:'並んだ台へ色札を預けます。先に受け取り皿を置き、預けた直後と、染めた札が戻ってから皿の中を確かめよう。',
  controls:{tray:'受け取り皿を置く',send:'色札を預ける',wait:'札が戻るまで待つ',read:'皿の中を見る',reset:'片づけてやり直す'},
  start:()=>({tray:false,phase:'desk',saw:'',note:''}),
  send(state,action){
    const {tray,phase}=state;
    switch(action){
      case 'reset':return {...handoff.start(),note:'皿と色札を片づけた。'};
      case 'tray':return {...state,tray:true,note:'染め終わった札を置く皿を用意した。'};
      case 'send':
        if(!tray)return {...state,note:'受け取り皿がないので札を預けられない。'};
        if(phase==='desk')return {...state,phase:'busy',saw:'',note:'札を預けた。'};
        return {...state,note:'次の束は片づけてから預けよう。'};
      case 'wait':return phase==='busy'?{...state,phase:'back',note:'染めた札が皿に戻った。'}:{...state,note:'戻りを待っている札はない。'};
      case 'read':return {...state,saw:phase,note:phase==='back'?'皿に染めた札がある。':'皿に染めた札はまだない。'};
    }
  },
  read:({tray,phase,note})=>[['受け取り皿',tray?'置いた':'まだ置いていない'],
    ['色札',{desk:'手元にある',busy:'染めている途中',back:'染めた札が戻った'}[phase]],['したこと',note]],
  checks:{'預けた直後に空の皿を確かめる':s=>s.saw==='busy','染めた札が戻ってから皿を確かめる':s=>s.saw==='back'},
};

function exits(line,count){
  const spacing=line==='stages'?1:4;
  return Array.from({length:Number(count)},(_,index)=>4+index*spacing);
}
const pipeline=measurement('灯りの札を四つの持ち場へ順に通します。各持ち場は一拍で済みます。一枚ずつ全部終えてから次を入れる場合と、空いた持ち場へ続けて入れる場合で、戻る時刻を見比べよう。',
  [['line','札の流し方',{single:'一枚戻るごとに次を入れる',stages:'空いた持ち場へ次の札を入れる'}],
   ['count','札の枚数',{1:'一枚',4:'四枚'}]],
  ({line,count})=>{
    const times=exits(line,count);
    return [['札が戻った時刻',times.join('・')+'拍目'],['最初の札',times[0]+'拍目'],
      ['札が続けて戻る間隔',times.length<2?'札が一枚なので間隔はない':(times[1]-times[0])+'拍']];
  },
  [{line:'single',count:4},{line:'stages',count:1},{line:'stages',count:4}]);

const receipts={current:{number:6,mark:253},old:{number:5,mark:7},missing:null};
const bridge=measurement('今待っているのは六番の札です。灯り番の決まりでは、128以上の印は256を引いて読んでください。届いた札の番号と印を見て、同じ決まりで受け取れるか試そう。',
  [['receipt','届いた札',{current:'六番・印253',old:'五番・印7',missing:'まだ届かない'}],
   ['decode','印の読み方',{direct:'書かれた数をそのまま読む',signed:'灯り番の決まりで読む'}]],
  ({receipt,decode})=>{
    const item=receipts[receipt];
    if(!item)return [['受け取った値','まだない'],['灯り番','知らせを待つ']];
    if(item.number!==6)return [['受け取った札',item.number+'番'],['灯り番','古い札なので今回の値には使わない']];
    const value=decode==='signed'&&item.mark>=128?item.mark-256:item.mark;
    return [['受け取った値',value],['灯り番',value===-3?'灯りを三目盛り弱める':'決まりと違う値なので灯りを変えない']];
  },
  [{receipt:'current',decode:'direct'},{receipt:'current',decode:'signed'},{receipt:'old',decode:'signed'},{receipt:'missing',decode:'signed'}]);

export const workshopColorAndLanternBenchesExperiments={
  'workshop-choose-when-offloading-many-independent-operations-to-a-gpu-is-worth-the-copy':playEvents([compare,handoff]),
  'workshop-choose-between-an-fpga-pipeline-and-software-and-specify-the-bridge':changingConditions([pipeline,bridge]),
};
