import {playEvents} from './workshop-measurements.js';

const ferries={
  west:{name:'西の灯台の港',first:'09:35',later:'11:10'},
  east:{name:'東の石橋の港',first:'10:10',later:'12:15'},
};
const portControls={west:'西の灯台の港を選ぶ',east:'東の石橋の港を選ぶ'};
const tripControls={...portControls,first:'朝の便を選ぶ',later:'次の便を選ぶ',confirm:'選んだ便の時刻を確かめる',back:'港の一覧へ戻る'};
const tripStart=()=>({port:null,boat:null,confirmed:false,returned:false,note:''});
function chooseTrip(state,action){
  if(action==='back')return {...tripStart(),returned:state.returned||state.confirmed,note:'港の一覧へ戻った。'};
  if(Object.hasOwn(ferries,action))return {...state,port:action,boat:null,confirmed:false,note:'港を選んだ。'};
  if(!state.port)return {...state,note:'先に港を選ぼう。'};
  if(action==='first'||action==='later')return {...state,boat:action,confirmed:false,note:'調べる便を選んだ。'};
  if(!state.boat)return {...state,note:'先に便を選ぼう。'};
  const port=ferries[state.port];
  return {...state,confirmed:true,note:port.name+'。出航は'+port[state.boat]+'です。'};
}
const daily={
  prompt:'西の灯台の港から朝の便で出ます。港と便を選んで時刻を確かめたあと、予定を変えて東の石橋の港の次の便を探します。前の時刻が混じらないよう、港の一覧へ戻って選び直そう。',
  controls:tripControls,start:tripStart,send:chooseTrip,
  read:({port,boat,confirmed,note})=>[['選んだ港',ferries[port]?.name??'まだない'],
    ['選んだ便',boat==='first'?'朝の便':boat==='later'?'次の便':'まだない'],
    ['確かめた時刻',confirmed?ferries[port][boat]:'まだ確かめていない'],['したこと',note]],
  checks:{
    '西の港の朝の便を確かめて記す':s=>s.port==='west'&&s.boat==='first'&&s.confirmed,
    '一覧へ戻り、東の港の次の便を確かめて記す':s=>s.port==='east'&&s.boat==='later'&&s.returned&&s.confirmed,
  },
};

const service={
  prompt:'西の朝の便を調べます。光の道が細くなると時刻が出るまで三拍かかります。待っている表示を確かめ、光の道が切れたときは、港と便を選び直さず掲示板で同じ内容を読もう。',
  controls:{slow:'光の道が細い村で調べる',broken:'光の道が切れた村で調べる',request:'西の朝の出航時刻を尋ねる',
    beat:'一拍待つ',paper:'同じ便を掲示板で確かめる'},
  start:()=>({connection:'slow',phase:'idle',elapsed:0,stamp:null,note:''}),
  send(state,action){
    if(action==='slow'||action==='broken')return {...service.start(),connection:action,note:'調べる村を替えた。'};
    if(action==='request')return {...state,phase:'waiting',elapsed:0,stamp:null,note:'西の朝の便の時刻を尋ねた。'};
    if(action==='paper')return state.phase==='failed'?
      {...state,phase:'paper',stamp:ferries.west.first,note:'西の朝の便を港の掲示板で読んだ。'}:
      {...state,note:'まず光の道で時刻を取り寄せてみよう。'};
    if(state.phase!=='waiting')return {...state,note:'返事を待っている案内はない。'};
    const elapsed=state.elapsed+1;
    if(elapsed<3)return {...state,elapsed,note:'西の朝の便の時刻を待っている。'};
    if(state.connection==='broken')return {...state,elapsed,phase:'failed',note:'光の道が通じない。港の掲示板で確かめられる。'};
    return {...state,elapsed,phase:'arrived',stamp:ferries.west.first,note:'携帯札に西の朝の便が届いた。'};
  },
  read:({phase,elapsed,stamp,note})=>[['調べている便','西の灯台の港・朝の便'],
    ['返事',{idle:'まだ尋ねていない',waiting:elapsed+'拍待った。時刻はまだ出ていない',failed:'受け取れなかった',arrived:'携帯札に届いた',paper:'掲示板で確かめた'}[phase]],
    ['出航の時刻',stamp??'まだ分からない'],['したこと',note]],
  checks:{
    '光の道が細い村で待っている表示を記す':s=>s.connection==='slow'&&s.phase==='waiting'&&s.elapsed===1,
    '三拍待つと西の朝の時刻が届くことを記す':s=>s.phase==='arrived',
    '光の道が切れた村で受け取れなかったことを記す':s=>s.phase==='failed',
    '掲示板でも同じ便の時刻を確かめて記す':s=>s.phase==='paper',
  },
};

const updated={number:7,at:'今朝八時',message:'西の朝の便は欠航'};
const old={number:6,at:'昨日夕方',message:'西の朝の便は運航予定'};
const notices={
  prompt:'港の運航を読むだけなら、旅人の名前も居場所も必要ありません。まず掲示を読み、次に知らせを届ける便と届け先だけを登録します。解除したあとにも掲示が読めるか確かめよう。',
  controls:{public:'名前も居場所も渡さず、公開の掲示を読む',register:'西の朝の便を宿の箱へ知らせるよう登録する',
    deliver:'現在の変更を届ける',remove:'宿の箱への知らせを解除する'},
  start:()=>({subscription:null,removed:false,seen:null,delivery:null,note:''}),
  send(state,action){
    switch(action){
      case 'public':return {...state,seen:updated,note:'登録なしで公開の掲示を読んだ。'};
      case 'register':return {...state,subscription:{boat:'西の朝の便',mailbox:'宿の箱'},removed:false,delivery:null,note:'便と届け先だけを控えた。'};
      case 'deliver':return {...state,delivery:state.subscription?.mailbox??null,note:state.subscription?'宿の箱へ欠航を送った。':'登録がないので個別には送らない。'};
      case 'remove':return {...state,removed:state.removed||state.subscription!==null,subscription:null,seen:null,delivery:null,note:'便と届け先の控えを消した。'};
    }
  },
  read:({subscription,seen,delivery,note})=>[['掲示の内容',seen?seen.number+'番・'+seen.at+'・'+seen.message:'まだ読んでいない'],
    ['個別の知らせの控え',subscription?subscription.boat+' → '+subscription.mailbox:'なし'],
    ['個別に送った先',delivery??'なし'],['したこと',note]],
  checks:{
    '登録なしで公開の掲示を読んで記す':s=>s.seen!==null&&!s.subscription&&!s.removed,
    '便と届け先だけで個別に届いたことを記す':s=>s.delivery==='宿の箱'&&s.subscription!==null,
    '登録を消したあとに公開の掲示を読んで記す':s=>s.removed&&s.seen!==null&&s.subscription===null,
  },
};

const channels={
  prompt:'新しい欠航の原本は七番です。昨日の写しを残したままの札と、原本を写し直した掲示板を比べよう。係にも同じ原本を渡し、携帯札を持たない旅人でも七番を確かめられるようにします。',
  controls:{tablet:'携帯札の写しを読む',paper:'港の掲示板を読む',desk:'港の係に尋ねる',
    sync:'七番の原本を携帯札と係にも渡す',noTablet:'携帯札を持たない旅人で試す',reset:'更新する前の試し台に戻す'},
  start:()=>({tablet:true,updated:false,kind:null,seen:null,note:''}),
  send(state,action){
    if(action==='reset')return {...channels.start(),note:'更新する前の試し台に戻した。'};
    if(action==='sync')return {...state,updated:true,kind:null,seen:null,note:'携帯札と係にも七番の原本を渡した。'};
    if(action==='noTablet')return {...state,tablet:false,kind:null,seen:null,note:'携帯札を持たずに案内を探す。'};
    if(action==='tablet'&&!state.tablet)return {...state,kind:action,seen:null,note:'携帯札を持っていないので読めなかった。'};
    const read=state.updated||action==='paper'?updated:old;
    return {...state,kind:action,seen:read,note:read.number===updated.number?'七番の欠航を受け取った。':'六番は昨日の写しなので今の予定は確認できない。'};
  },
  read:({kind,seen,note})=>[['案内を受けた場所',{tablet:'携帯札',paper:'掲示板',desk:'係'}[kind]??'まだ使っていない'],
    ['読めた知らせ',seen?seen.number+'番・'+seen.at+'・'+seen.message:'なし'],['したこと',note]],
  checks:{
    '携帯札に昨日の写しが残ることを記す':s=>s.kind==='tablet'&&s.seen===old,
    '携帯札を持たず掲示板で七番を読んで記す':s=>!s.tablet&&s.kind==='paper'&&s.seen===updated,
    '係にも原本を渡し、同じ七番を聞いて記す':s=>s.updated&&s.kind==='desk'&&s.seen===updated,
  },
};

export const workshopDailyFerryAndPublicNoticesExperiments={
  'workshop-make-a-daily-web-ferry-task-completable-with-different-inputs':playEvents([daily,service]),
  'workshop-keep-public-route-notices-readable-without-personal-tracking':playEvents([notices,channels]),
};
