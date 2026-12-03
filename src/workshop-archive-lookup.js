import {directoryLookupDirs,directoryLookupNames,directoryLookupResult} from './directory-lookup.js';
import {changingConditions,measurement,playEvents} from './workshop-measurements.js';

const rooms=measurement('北と南で「薬草」を、北・南・共有の書庫で「地図」を探そう。同じ名前でも番号が違う場合と、違う書庫でも番号が同じ場合を記してね。',
  [['room','書庫',Object.fromEntries(Object.entries(directoryLookupDirs).map(([id,room])=>[id,room.name]))],
    ['name','名札',directoryLookupNames]],({room,name})=>[['台帳の番号',directoryLookupResult(room,name)??'見つからない']],
  ['north','south','shared'].flatMap(room=>(room==='shared'?['map']:['herb','map']).map(name=>({room,name}))));

const ledgers=Array.from({length:32},(_,i)=>'台帳'+String(i).padStart(2,'0'));
function search(method,target){
  const trace=[];
  let left=0,right=ledgers.length-1;
  while(left<=right){
    const index=method==='line'?left:Math.floor((left+right)/2);
    trace.push(ledgers[index]);
    if(index===target)break;
    if(index<target)left=index+1;
    else right=index-1;
  }
  return trace;
}
const indices=measurement('台帳00から台帳31まで、名札が順に並んでいます。台帳29と台帳00を、それぞれ先頭から見る方法と、真ん中を見て範囲を半分ずつ絞る方法で探してね。',
  [['target','探す台帳',{late:'台帳29',early:'台帳00'}],['method','探し方',{line:'先頭から順に見る',half:'真ん中から範囲を絞る'}]],
  ({target,method})=>{
    const trace=search(method,target==='late'?29:0);
    return [['名札を調べた回数',trace.length+'回'],['最初に見た名札',trace[0]],['見つけた名札',trace.at(-1)]];
  },['late','early'].flatMap(target=>['line','half'].map(method=>({target,method}))));

const findSeal=()=>({shelf:false,result:null});
const seals={
  prompt:'「月の地図」を探します。名札のはじめの一文字と同じ印の棚を開き、棚にある札を照合してね。まず「月の暦」の札を見て、印だけでは区別できないことを記そう。',
  controls:{mark:'「月」の印の棚を開く',wrong:'「月の暦」の札を照合する',right:'「月の地図」の札を照合する'},
  start:findSeal,
  send(s,a){
    if(a==='mark')return {shelf:true,result:null,note:'「月」の印が付いた二枚の札がありました。'};
    if(!s.shelf)return {...s,note:'先に名札の印の棚を開きましょう。'};
    const result=a==='right'?'目当ての台帳を開いた':'同じ印でも名前が違う';
    return {...s,result,note:result+'。'};
  },
  read:s=>[['棚で見つけた札',s.shelf?'月の暦、月の地図':'まだ開いていない'],['返事',s.result??'まだ照合していない']],
  checks:{'同じ印の別の名札を見た':s=>s.result==='同じ印でも名前が違う','目当ての名前で開いた':s=>s.result==='目当ての台帳を開いた'},
};
const updates={
  prompt:'「秋の荷」の名札をたどり、控えを作ろう。名札を「冬の荷」に替えてから、古い名前でも見つかるか確かめてね。次に台帳を8番の棚へ移し、冬の荷の名札からもう一度探そう。',
  controls:{lookup:'今の名札から台帳を探し、控える',rename:'名札を「冬の荷」に替える',old:'「秋の荷」の名前で探す',move:'台帳を8番の棚に移す',reset:'名札を替える前に戻す'},
  start:()=>({name:'秋の荷',shelf:2,memo:null,last:null,old:null}),
  send(s,a){
    if(a==='reset')return {...updates.start(),note:'名札を替える前に戻しました。'};
    if(a==='rename')return {...s,name:'冬の荷',memo:null,last:null,old:null,note:'名札を替え、古い名前の控えを片づけました。'};
    if(a==='old'){
      const old=s.name==='秋の荷'?'読める':'見つからない';
      return {...s,old,note:'「秋の荷」の名札を探した結果は「'+old+'」でした。'};
    }
    if(a==='move')return {...s,shelf:8,last:null,note:'番号31の台帳を8番の棚へ移しました。'};
    return {...s,memo:s.name,last:s.shelf,note:s.name+'の名札から番号31の台帳を見つけました。'};
  },
  read:s=>[['覚えている名前',s.memo??'なし'],['台帳の番号',31],['前の名前から探す',s.old??'まだ探していない'],
    ['本文がある棚',s.last===null?'まだ探していない':s.last+'番']],
  checks:{'最初の名札を控えた':s=>s.memo==='秋の荷','前の名前が見つからない':s=>s.old==='見つからない',
    '新しい棚でも同じ台帳を開いた':s=>s.memo==='冬の荷'&&s.last===8},
};
const lookupConditions=changingConditions([rooms,indices]);
const lookupEvents=playEvents([seals,updates]);
const lookupType=i=>i<2?lookupConditions:lookupEvents;
const lookupIndex=i=>i%2;

const original='木麦蜜薪';
const changed=original[0]+'茶塩'+original.at(-1);
const sections=measurement('台帳の二つ目の節は、左端に太い線があり、「木麦蜜薪」と記してあります。太い線より一文字手前から開く場合と、太い線から開く場合を比べよう。',
  [['start','広げる位置',{middle:'太い線の一文字手前',boundary:'太い線のところ'}]],({start})=>
    start==='boundary'?[['開いて読めた印',original]]:[['返事','節の途中からは開けない']],
  [{start:'middle'},{start:'boundary'}]);

const startView=()=>({mode:'private',working:original,ledger:original,written:false});
const views={
  prompt:'まず手元の写しの真ん中の二文字を直し、原本も変わるか記そう。次に原本とつながった頁を開き直し、同じ直しを書き戻してから比べてね。',
  controls:{shared:'原本とつながった頁を開く',private:'手元の写しを開く',write:'真ん中の二文字を「茶塩」に直す',flush:'直しを原本へ書き戻す',reset:'本を直す前に戻す'},
  start:startView,
  send(s,a){
    if(a==='reset')return {...startView(),note:'本を直す前に戻しました。'};
    if(a==='private'||a==='shared')return {...s,mode:a,working:s.ledger,written:false,note:'今の原本から頁を開きました。'};
    if(a==='write')return {...s,working:changed,ledger:s.mode==='shared'?changed:s.ledger,written:false,note:'手元の二文字を直しました。'};
    if(s.mode==='private')return {...s,note:'手元の写しは原本に書き戻せません。'};
    return {...s,written:true,note:'原本の直しを書き戻しました。'};
  },
  read:s=>[['手元の頁',s.working],['原本',s.ledger],['開いている頁',s.mode==='private'?'手元の写し':'原本とつながっている']],
  checks:{'写しだけ変わった':s=>s.mode==='private'&&s.working===changed&&s.ledger===original,
    '書き戻したあと原本も変わった':s=>s.mode==='shared'&&s.written&&s.ledger===changed},
};

const displays=measurement('織り場の様子、工房の道具、あとで片づける目印を、どこで確かめられるか見よう。',
  [['place','見る場所',{work:'作業の掲示板',devices:'道具の一覧',bench:'机の仮置き場'}]],({place})=>
    [['読めたこと',{work:'織り場が作業中',devices:'道具が二つある',bench:'作業中の目印'}[place]]],
  ['work','devices','bench'].map(place=>({place})));

const storage=measurement('「冬には布を二枚使う」という控えを書きます。机の仮置き場と、明日も開く蔵に置いた場合で、片づけのあとに何が読めるか見よう。',
  [['keep','控えを置く場所',{bench:'机の仮置き場',archive:'明日も開く蔵'}]],({keep})=>{
    const record='冬には布を二枚使う';
    const tomorrow=keep==='archive'?record:null;
    return [['今読めたこと',record],['明日読めるか',tomorrow?'読める':'読めない'],['明日の控え',tomorrow??'なし']];
  },[{keep:'bench'},{keep:'archive'}]);

const viewConditions=changingConditions([sections,displays,storage]);
const viewEvents=playEvents([views]);
const viewType=i=>i===1?viewEvents:viewConditions;
const viewIndex=i=>[0,0,1,2][i];

export const workshopArchiveLookup={
  'workshop-follow-a-name-to-the-right-ledger':{
    prompts:[rooms.prompt,indices.prompt,seals.prompt,updates.prompt],
    start:i=>lookupType(i).start(lookupIndex(i)),
    controls:i=>lookupType(i).controls(lookupIndex(i)),
    apply:(s,a,i)=>lookupType(i).apply(s,a,lookupIndex(i)),
    view:(s,i)=>lookupType(i).view(s,lookupIndex(i)),
    complete:(i,s)=>lookupType(i).complete(lookupIndex(i),s),
    pending:(i,s)=>lookupType(i).pending(lookupIndex(i),s),
  },
  'workshop-use-the-right-view-of-a-file':{
    prompts:[sections.prompt,views.prompt,displays.prompt,storage.prompt],
    start:i=>viewType(i).start(viewIndex(i)),
    controls:i=>viewType(i).controls(viewIndex(i)),
    apply:(s,a,i)=>viewType(i).apply(s,a,viewIndex(i)),
    view:(s,i)=>viewType(i).view(s,viewIndex(i)),
    complete:(i,s)=>viewType(i).complete(viewIndex(i),s),
    pending:(i,s)=>viewType(i).pending(viewIndex(i),s),
  },
};
