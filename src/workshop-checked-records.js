import {original} from './hamming.js';
import {overallCheck} from './secded.js';
import {scrubDiagnosis,scrubReplay,scrubStep} from './memory-scrub.js';
import {fsJournalRecover} from './fs-journal.js';
import {checkpointRecover} from './log-checkpoint.js';
import {changingConditions,measurement,playEvents} from './workshop-measurements.js';

const codes=measurement('見本の灯りのうち、一つか二つを反対にします。全体の確認札だけを使う場合と、位置ごとの確認札も使う場合を比べよう。',
  [['method','使う確認札',{parity:'全体の確認札だけ',secded:'場所ごとの札も使う'}],['error','変わった灯り',{one:'一つ',two:'二つ'}]],({method,error})=>{
    const bits=[...original,overallCheck];
    bits[2]^=1;
    if(error==='two')bits[4]^=1;
    const odd=bits.reduce((parity,bit)=>parity^bit,0);
    const status=scrubDiagnosis(bits);
    const parityResult=odd?'変化を見つけたが位置不明':'この確認札では変化に気づけない';
    const protectedResult=status.diagnosis==='double'?'二つ変わり、元には戻せない':'一つの印を戻せる';
    return [['使える判断',method==='parity'?parityResult:protectedResult]];
  },['parity','secded'].flatMap(method=>['one','two'].map(error=>({method,error}))));

const patrols={
  prompt:'まず、灯りを二つ変えてから読む場合を試そう。次に一つ変わった時点で点検し、二つ目が変わったあとで読みます。最後に二つ変わってから点検し、読めるか確かめてね。',
  controls:{'case:late':'点検しない場合','case:patrol':'変化の間に点検する場合','case:burst':'二つ変わってから点検する場合',
    flip3:'三番目の灯りを反対にする',flip5:'五番目の灯りを反対にする',scrub:'点検して直せるところを直す',read:'利用者が記録を読む'},
  start:()=>({id:'late',history:[]}),
  send(s,a){
    if(a.startsWith('case:'))return {id:a.slice(5),history:[],note:'最初の灯りに戻し、点検する場面を替えました。'};
    const observation=a==='scrub'||a==='read';
    let history=s.history;
    if(observation){
      const state=scrubReplay(s.id,history);
      if(!state.stopped){
        const kind=scrubDiagnosis(state.bits).diagnosis;
        const prediction=scrubStep(s.id,history,'predict:'+kind);
        if(prediction.ok)history=prediction.history;
      }
    }
    const next=scrubStep(s.id,history,a);
    if(!next.ok){
      const detail={late:'二つの灯りを反対にしてから読みましょう。',patrol:'三番目を反対にして点検し、五番目を反対にしてから読みましょう。',
        burst:'二つの灯りを反対にして点検し、それから読みましょう。'};
      return {...s,note:detail[s.id]};
    }
    const state=scrubReplay(s.id,next.history);
    const reply=!observation?'見本の灯りが一つ変わりました。':state.stopped?'元の印を決められないので、記録は渡せません。':
      a==='read'?'印を直し、正しい並びを渡しました。':'変わった印を直し、見本に戻しました。';
    return {...s,history:next.history,note:reply};
  },
  read(s){
    const state=scrubReplay(s.id,s.history);
    const detections=state.observations.map(row=>row.diagnosis==='double'?'二つ変わった':'一つ変わった');
    return [['灯り',state.bits.map(bit=>bit?'灯':'消').join('、')],['見つけた変化',detections.join('、')||'まだ調べていない'],
      ['使う人への答え',state.output==='delivered'?'正しい記録を渡した':state.output==='blocked'?'渡せない':'まだ渡していない']];
  },
  checks:Object.fromEntries([['late','点検しなかった結果'],['patrol','間に点検した結果'],['burst','二つ変わったあとで点検した結果']]
    .map(([id,label])=>[label,s=>s.id===id&&scrubReplay(id,s.history).output===(id==='patrol'?'delivered':'blocked')])),
};

const diagnosis=measurement('灯りの列が正しく作動するか調べます。仕事で使っている棚か、空いている見本かを選び、同じ試験を頼んでみよう。',
  [['place','調べる場所',{active:'仕事で使う棚',spare:'点検用の空いた見本'}]],({place})=>{
    if(place==='active')return [['調べた結果','作業中の印には触れなかった']];
    const written=[1,1,1,1];
    const read=written.map((bit,i)=>i===2?0:bit);
    return [['書いた印',written.join('、')],['読み戻した印',read.join('、')],['調べた結果','三番目の印が戻らなかった']];
  },[{place:'active'},{place:'spare'}]);

const recovery=measurement('点検帳で見つけた三つの状態を調べます。一度だけ直した場合、同じ棚で続く場合、もう直せない場合で、そのあとの仕事を見届けよう。',
  [['state','点検帳の記録',{once:'一つ直した',repeat:'同じ棚で何度も印が変わる',blocked:'元の印が分からない'}]],({state})=>{
    const choices={once:'点検記録を残した',repeat:'仕事を別の棚へ移した',blocked:'その値を渡さず、控えを開いた'};
    return [['今の棚の扱い',choices[state]]];
  },['once','repeat','blocked'].map(state=>({state})));

const memoryConditions=changingConditions([codes,diagnosis,recovery]);
const memoryEvents=playEvents([patrols]);
const memoryType=i=>i===1?memoryEvents:memoryConditions;
const memoryIndex=i=>Math.max(0,i-1);

const shelves=measurement('四つの棚を一つずつ調べて、台帳が指している先と空き棚の表を比べよう。同じ棚を二つの台帳で使わない決まりです。',
  [['shelf','調べる棚',{zero:'0番',one:'1番',two:'2番',three:'3番'}]],({shelf})=>{
    const number={zero:0,one:1,two:2,three:3}[shelf];
    const names=[[0,1,2],[2]];
    const references=names.filter(ledger=>ledger.includes(number)).length;
    const free=number===1;
    const answer=references>1?'二つの台帳が同じ棚を指す':free&&references===1?'台帳が使っているのに空き':
      !free&&references===0?'使用中だが持ち主がない':'一致';
    return [['台帳が指す回数',references],['空き棚の表',free?'空き':'使用中'],['棚の照合',answer]];
  },['zero','one','two','three'].map(shelf=>({shelf})));

const interruption=measurement('書庫の灯りを、空き棚の欄を直したあと、更新を書き留めたあと、確かに保存した印を付けたあとで消してみよう。戻した棚の状態が違うか比べてね。',
  [['mode','灯りが消えたとき',{plain:'控えを作らず空き棚の欄を直したあと',before:'更新を控えたが確かに保存した印はまだない',after:'確かに保存した印を付けたあと'}]],({mode})=>{
    const result=fsJournalRecover(mode==='plain'?'plain':'journal',mode==='after'?2:1);
    const names={partial:'途中の状態',old:'古い状態',new:'新しい状態'};
    return [['開いた状態',names[result.outcome]],['棚が台帳につながったか',result.linked?'つながった':'つながっていない']];
  },['plain','before','after'].map(mode=>({mode})));

const bookmark=measurement('しおりを移す前とあとで、開ける版を見よう。しおりを移したあとで、必要な行が欠けていた場合も調べてね。',
  [['marker','復旧のしおり',{old:'前の版のまま',new:'次の版に移した'}],['content','開いた本文',{whole:'必要な行がそろっている',changed:'必要な行が欠けている'}]],({marker,content})=>{
    const latest=checkpointRecover(marker==='old'?2:3)==='new';
    return [['しおりで開いた版',latest?'新しい版':'古い版'],['棚の表','合っている'],['本文の照合',content==='whole'?'必要な行を読めた':'必要な行がない']];
  },[{marker:'old',content:'whole'},{marker:'new',content:'whole'},{marker:'new',content:'changed'}]);

const startBooks=()=>({phase:0,last:null});
const reopening={
  prompt:'書庫を開き直します。最初に、書込みが続いている間に棚を照合しようとしてどうなるか記そう。そのあと書込みを止め、最後の正常な控えを別の机に戻し、棚と本文を確認して開館します。',
  controls:{freeze:'書込みをいったん止める',restore:'控えを別の机に戻す',check:'棚の表と台帳を照合する',
    read:'戻した台帳の本文を開く',reopen:'書庫を開く',reset:'調べる前の書庫に戻す'},
  start:startBooks,
  send(s,a){
    if(a==='reset')return {...startBooks(),note:'書庫を調べる前に戻しました。'};
    if(s.phase===0&&a==='check')return {...s,last:'先に書込みを止めよう',note:'照合中に棚が変わらないよう、先に書込みを止めよう。'};
    const order=['freeze','restore','check','read','reopen'];
    if(order[s.phase]!==a)return {...s,note:'書込みを止め、控えを戻してから棚と本文を順に確かめよう。'};
    const last=['書込みを止めた','控えを別の机へ戻した','棚の表が台帳と合った','必要な行を読めた','本文まで確かめたので書庫を開いた'][s.phase];
    return {phase:s.phase+1,last,note:last+'。'};
  },
  read:s=>[['書込み',s.phase===0?'続いている':s.phase===5?'再開した':'止めている'],['控え',s.phase>=2?'別の机に戻した':'棚に残している'],['返事',s.last??'まだ調べていない']],
  checks:{'書込み中には点検を始められない':s=>s.phase===0&&s.last==='先に書込みを止めよう',
    '棚と本文を確かめて再開した':s=>s.phase===5},
};

const catalogConditions=changingConditions([shelves,interruption,bookmark]);
const catalogEvents=playEvents([reopening]);
const catalogType=i=>i===3?catalogEvents:catalogConditions;
const catalogIndex=i=>i===3?0:i;
export const workshopCheckedRecords={
  'workshop-check-the-memory-before-the-next-error':{
    prompts:[codes.prompt,patrols.prompt,diagnosis.prompt,recovery.prompt],
    start:i=>memoryType(i).start(memoryIndex(i)),
    controls:i=>memoryType(i).controls(memoryIndex(i)),
    apply:(s,a,i)=>memoryType(i).apply(s,a,memoryIndex(i)),
    view:(s,i)=>memoryType(i).view(s,memoryIndex(i)),
    complete:(i,s)=>memoryType(i).complete(memoryIndex(i),s),
    pending:(i,s)=>memoryType(i).pending(memoryIndex(i),s),
  },
  'workshop-check-the-catalog-before-reopening':{
    prompts:[shelves.prompt,interruption.prompt,bookmark.prompt,reopening.prompt],
    start:i=>catalogType(i).start(catalogIndex(i)),
    controls:i=>catalogType(i).controls(catalogIndex(i)),
    apply:(s,a,i)=>catalogType(i).apply(s,a,catalogIndex(i)),
    view:(s,i)=>catalogType(i).view(s,catalogIndex(i)),
    complete:(i,s)=>catalogType(i).complete(catalogIndex(i),s),
    pending:(i,s)=>catalogType(i).pending(catalogIndex(i),s),
  },
};
