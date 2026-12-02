import {playEvents} from './workshop-measurements.js';

const sealing={
  prompt:'旅の記録を案内所へ届けます。先に封だけをして預けようとし、それから、持っていく先の印を案内所から預かった控えと照らし合わせて届けましょう。',
  controls:{seal:'記録の封を閉じる',check:'受付の印を案内所の控えと照合する',send:'封書を受付へ預ける',reset:'最初から試す'},
  start:()=>({sealed:false,verified:false,result:null,note:''}),
  send(state,action){
    if(action==='reset')return sealing.start();
    if(action==='seal')return {...state,sealed:true,result:null,note:'道中で開かれたら分かるように、封をした。'};
    if(action==='check')return {...state,verified:true,result:null,note:'受付の印は案内所から預かった控えと合った。'};
    if(!state.verified)return {...state,result:'unverified',note:'送り先を確かめるまでは預けない。'};
    if(!state.sealed)return {...state,result:'open',note:'道中で開かれないよう、先に封をしよう。'};
    return {...state,result:'delivered',note:'案内所の印を確かめ、封をしたまま届けた。'};
  },
  read:({sealed,verified,note})=>[['封書',sealed?'封をした':'まだ閉じていない'],
    ['案内所の印',verified?'確認済み':'まだ確かめていない'],['今回の結果',note]],
  checks:{'封をしても印を見ていなければ渡せないことを記録する':s=>s.sealed&&s.result==='unverified',
    '印と封を確かめてから案内所へ預ける':s=>s.result==='delivered'},
};
const people={
  unknown:{name:'名前が確かめられない人',known:false,allowed:false},
  visitor:{name:'身元を確かめた見学者',known:true,allowed:false},
  guide:{name:'身元を確かめた案内係',known:true,allowed:true},
};
const access={
  prompt:'中身を読む許しがあるのは案内係です。名前が分からない人、見学者、案内係がそれぞれ記録を読みに来たら、何を渡せるか確かめましょう。',
  controls:{unknown:'名前が分からない人が読みに来る',visitor:'見学者が読みに来る',guide:'案内係が読みに来る'},
  start:()=>({person:null,result:null,note:''}),
  send(state,person){
    const {known,allowed}=people[person];
    if(!known)return {person,result:'unknown',note:'誰か分からないので渡さなかった。'};
    if(!allowed)return {person,result:'forbidden',note:'見学者には閲覧の許しがない。'};
    return {person,result:'allowed',note:'案内係だけが帳面を開けた。'};
  },
  read:({person,result,note})=>[['訪ねて来た人',person?people[person].name:'まだ来ていない'],
    ['帳面',result==='allowed'?'許しのある人が読める':'閉じている'],['今回の結果',note]],
  checks:{'名前が分からない人には渡さない':s=>s.result==='unknown','見学者には読む許しがないことを確かめる':s=>s.result==='forbidden',
    '案内係には帳面を開く':s=>s.result==='allowed'},
};
const storage={
  prompt:'案内係が読んだあとの帳面を、受付の机か鍵付きの棚に置けます。道中は同じように封で守ったものとして、置き場所を替えて受け取った後の扱いを確かめましょう。',
  controls:{desk:'受付の開いた机に帳面を置く',locker:'案内係の鍵付きの棚に帳面を戻す',inspect:'帳面を保管している場所を確かめる'},
  start:()=>({location:null,inspected:false,note:''}),
  send(state,action){
    if(action!=='inspect')return {location:action,inspected:false,note:'保管する場所を決めた。'};
    if(!state.location)return {...state,note:'先に置き場所を決めよう。'};
    return {...state,inspected:true,note:state.location==='desk'?'送り届けた後の帳面は開いた机の上。誰でも手に取れる。':'保管中は案内係が鍵を持つ。'};
  },
  read:({location,inspected,note})=>[['届ける間','印を確認した受付へ封をして運んだ'],
    ['保管場所',!inspected?'まだ確かめていない':location==='desk'?'受付の机':'鍵付きの棚'],['今回の結果',note]],
  checks:{'封で守っても、保管中に誰でも手に取れる場所を確かめる':s=>s.inspected&&s.location==='desk',
    '誰が鍵を持つ場所に保管するか確かめる':s=>s.inspected&&s.location==='locker'},
};

const duration=3;
function simulate(arrivals,capacity){
  const started=[];
  return arrivals.map((arrival,i)=>{
    const free=i===0?0:started[i-1]+duration;
    const accept=Math.max(arrival,capacity===0?free:started[i-capacity]??0);
    started.push(Math.max(accept,free));
    return {arrival,accept,finish:started[i]+duration};
  });
}
const day={
  prompt:'封書は0、1、2、3刻みに一通ずつ来ます。一人の係が、先に来た封書から3刻みずつかけて読みます。待つ封書を置ける棚がない場合と、二通置ける場合を比べましょう。',
  controls:{noShelf:'封書を置く棚なしで受け付ける',shelf:'二通置ける棚を使う',day:'四通が届く一日を進める'},
  start:()=>({capacity:null,rows:[],note:''}),
  send(state,action){
    if(action!=='day')return {capacity:action==='shelf'?2:0,rows:[],note:'窓口の置き場所を決めた。'};
    if(state.capacity===null)return {...state,note:'棚を使うか決めよう。'};
    const rows=simulate([0,1,2,3],state.capacity);
    return {...state,rows,note:'受付は'+rows.map(row=>row.accept).join('、')+'。最後は'+rows.at(-1).finish+'刻み。'};
  },
  read:({rows,note})=>[...rows.map((row,i)=>['封書'+(i+1),row.accept+'刻みに受付、'+row.finish+'刻みに読了']),['今回の結果',note]],
  checks:{'棚なしで四通を読み終える記録を取る':s=>s.capacity===0&&s.rows.length===4,
    '棚ありで受け付けが早まり、最後は同じ時刻になることを記録する':s=>s.capacity===2&&s.rows.length===4},
};
const full={
  prompt:'一通を読んでいて、棚の二つの場所にも封書があります。もう一通の大事な封書を断る場合と、使いが持ったまま待ち、場所が空いたら渡す場合を試しましょう。',
  controls:{refuse:'棚が一杯なら断り、別便は頼まない',hold:'棚が一杯なら使いが持ったまま待つ',offer:'使いが大事な封書を差し出す',work:'係が一通読み、次の封書を取る'},
  start:()=>({mode:null,queued:['二通目','三通目'],processing:'一通目',waited:false,result:null,note:''}),
  send(state,action){
    if(action==='hold'||action==='refuse')return {...full.start(),mode:action,note:'最初に棚が埋まっていた時から試す。'};
    if(action==='work'){
      const [processing,...queued]=state.queued;
      return {...state,processing:processing??null,queued,note:state.processing?'今読んでいた封書を終え、次に進んだ。':'読んでいる封書はない。'};
    }
    if(!state.mode)return {...state,note:'満員の時の扱いを決めよう。'};
    if(state.result==='refused'||state.result==='accepted')return {...state,note:'この封書の取り扱いはもう決まっている。'};
    if(state.queued.length===2&&state.processing)return state.mode==='hold'?
      {...state,waited:true,result:'waiting',note:'使いは大事な封書を持って待つ。'}:{...state,result:'refused',note:'棚が満員で、別便の記録もない。四通目はこのままでは届かない。'};
    const label='四通目';
    const receipt={...state,result:'accepted',note:'空いた棚に最後の封書が入った。'};
    return state.processing?{...receipt,queued:[...state.queued,label]}:{...receipt,processing:label,note:'係が最後の封書を受け取り、読み始めた。'};
  },
  read:({processing,queued,result,note})=>[['読んでいる封書',processing??'なし'],['窓口に置いた封書',queued.join('、')||'なし'],
    ['大事な封書',result==='waiting'?'使いが持ったまま':result==='accepted'?'受け付けた':result==='refused'?'受け付けなかった':'まだ'],['今回の結果',note]],
  checks:{'満員で断り、四通目が届かない場合を記録する':s=>s.result==='refused',
    '使いが待ち、空いた場所へ四通目を渡す':s=>s.mode==='hold'&&s.waited&&s.result==='accepted'},
};

const flow={
  prompt:'一通を読むのに3刻みかかります。大きな棚を用意して毎刻み一通を送る場合と、3刻みに一通を送る場合を、それぞれ十二通で試しましょう。',
  controls:{roomy:'棚を四通分に広げ、毎刻み一通ずつ送る',pace:'同じ棚で三刻みに一通ずつ送る',flow:'十二通が届くまで進める'},
  start:()=>({mode:null,rows:[],note:''}),
  send(state,action){
    if(action!=='flow')return {mode:action,rows:[],note:'棚と送り出す間隔を決めた。'};
    if(!state.mode)return {...state,note:'先に棚と送り出す間隔を決めよう。'};
    const interval=state.mode==='pace'?3:1;
    const rows=simulate(Array.from({length:12},(_,i)=>i*interval),4);
    const waiting=rows.filter(row=>row.accept>row.arrival).length;
    const note=waiting?'大きな棚も満員になった。待った使いは'+waiting+'人。':'読む間隔に合わせると待つ使いは0人。';
    return {...state,rows,waiting,note};
  },
  read:({rows,waiting,note})=>[['受け付けるまで待った使い',rows.length?waiting+'人':'まだ試していない'],
    ['最後に読み終えた時',rows.length?rows.at(-1).finish+'刻み':'まだ試していない'],['今回の結果',note]],
  checks:{'棚を広げても待つ使いがいることを記録する':s=>s.mode==='roomy'&&s.waiting>0,
    '読む間隔に合わせて、待つ使いがいないことを確かめる':s=>s.mode==='pace'&&s.waiting===0},
};

export const workshopGuideAndQueueExperiments={
  'workshop-let-only-the-authorized-guide-read-the-record':playEvents([sealing,access,storage]),
  'workshop-make-room-for-the-letters-the-clerk-cannot-read-yet':playEvents([day,full,flow]),
};
