import {playEvents} from './workshop-measurements.js';

const market=[{occupied:true},{occupied:false},{occupied:true},{occupied:true}];
const retention={
  prompt:'荷車の前を何人かが通ります。まず人の姿を使って止め、その絵が残るか確かめよう。次に点検へ使う停車の数を控え、事故の控えだけを置く場合と、次の日に何が残るかを比べてね。',
  controls:{watch:'荷車が通るときに前の様子を見る',count:'顔の代わりに止まった回数を控える',incident:'事故の控えを係の戸棚に入れる',
    advance:'翌日の片づけをする',reset:'市場が開く前に戻す'},
  start:()=>({stops:null,recorded:null,day:0,expires:null,removed:false}),
  send(s,a){
    if(a==='reset')return retention.start();
    if(a==='watch'){
      const stops=market.reduce((total,sight)=>total+Number(sight.occupied),0);
      return {...s,stops,note:'前の様子を使って止まった。人の姿はその場で消した。'};
    }
    if(a==='count')return s.stops===null?{...s,note:'まず荷車を走らせ、何度止まるか見よう。'}:
      {...s,recorded:s.stops,note:'人の姿を写さず、点検に要る回数だけ記した。'};
    if(a==='incident')return {...s,expires:s.day+1,removed:false,note:'事故を調べるために、係だけが読める戸棚へ一日分の控えを置いた。'};
    const day=s.day+1,expires=s.expires!==null&&s.expires<=day?null:s.expires;
    return {...s,day,expires,removed:s.removed||(s.expires!==null&&expires===null),note:'翌日になった。期限を過ぎた控えは戸棚から外した。'};
  },
  read:s=>[['普段の絵',s.stops===null?'未確認':'停車に使い、その場で消した'],
    ['点検の帳面',s.recorded===null?'まだない':'停車した数だけ'+s.recorded+'回'],
    ['事故の控え',s.removed?'期限を過ぎて消した':s.expires!==null?'係の戸棚に一日だけ':'まだない']],
  checks:{'人の姿は停車に使い、保存しない':s=>s.stops!==null,
    '点検に使う回数だけを帳面に記す':s=>s.recorded===3,
    '必要な事故の控えに一日の期限を付ける':s=>s.expires===s.day+1,
    '期限を過ぎた事故の控えを消す':s=>s.removed},
};

const transfer={
  prompt:'市場の外の人から記録を求められました。最初は店の呼び込みに使う頼みです。そのあと荷車を点検する係に替え、誰に、いつまで渡すかを確かめてね。',
  controls:{request:'店の呼び込みに使うため頼む',checks:'荷車の点検のために頼む',recipient:'点検する係を宛先に書く',
    period:'今度の点検が済むまでと決める',ask:'頼みへの返事を出す',reset:'頼みを受けたところに戻す'},
  start:()=>({purpose:null,recipient:false,period:false,reply:null}),
  send(s,a){
    if(a==='reset')return transfer.start();
    if(a==='request')return {purpose:'market',recipient:false,period:false,reply:'新しい目的のため保留した',
      note:'最初に伝えた点検とは別の頼みなので、記録を渡さなかった。'};
    if(a==='checks')return {purpose:'review',recipient:false,period:false,reply:null,note:'荷車を点検したいという頼みに替えた。'};
    if(a==='recipient'||a==='period')return {...s,[a]:true,reply:null,note:'渡す相手か、使える期間を決めた。'};
    const reply=s.purpose==='review'?
      (s.recipient&&s.period?'停車の数だけを渡した':'渡す相手と期間が決まるまで保留した'):'新しい目的のため保留した';
    return {...s,reply,note:'目的と、誰がいつまで使うかを確認して返事した。'};
  },
  read:s=>[['頼みの目的',s.purpose==='review'?'荷車の点検':s.purpose==='market'?'店の呼び込み':'未確認'],
    ['相手',s.recipient?'点検する係':'決めていない'],['期間',s.period?'点検が済むまで':'決めていない'],['返事',s.reply??'未確認']],
  checks:{'別の目的への頼みを保留する':s=>s.purpose==='market'&&s.reply==='新しい目的のため保留した',
    '点検用でも、渡す先や期限が決まっていない間は保留する':s=>s.reply==='渡す相手と期間が決まるまで保留した',
    '相手と期間を確認して、点検に使う数だけを渡す':s=>s.reply==='停車の数だけを渡した'},
};

const originals={west:'09:35',east:null};
const draft={west:'09:35',east:'09:50'};
const revise={
  prompt:'西と東の船を一つずつ、補助役の下書きと運航の原本で照らし合わせよう。それから、原本で確かめられた内容で知らせを直してね。',
  controls:{west:'西の船の時刻を原本で確かめる',east:'東の船の時刻を原本で確かめる',
    revise:'照らし合わせた内容で下書きを直す',reset:'見直す前の下書きに戻す'},
  start:()=>({seen:{},revised:null}),
  send(s,a){
    if(a==='reset')return revise.start();
    if(a==='revise'){
      if(!Object.hasOwn(s.seen,'west')||!Object.hasOwn(s.seen,'east'))return {...s,note:'西と東の原本を両方確かめよう。'};
      return {...s,revised:{west:s.seen.west??'調整中',east:s.seen.east??'調整中'},note:'根拠のある時刻だけを確定とし、東は調整中と書いた。'};
    }
    return {...s,seen:{...s.seen,[a]:originals[a]},note:'下書きの時刻を、運航の原本と照らし合わせた。'};
  },
  read(s){
    const review=place=>!Object.hasOwn(s.seen,place)?'未確認':s.seen[place]===draft[place]?'原本と同じ'+draft[place]:draft[place]+'の裏付けがない';
    return [['下書き','西'+draft.west+'、東'+draft.east],['西の見直し',review('west')],['東の見直し',review('east')],
      ['出す知らせ',s.revised?'西'+s.revised.west+'、東は'+s.revised.east:'まだ直していない']];
  },
  checks:{'西の時刻は原本と同じだと確かめる':s=>s.seen.west==='09:35',
    '東には、下書きにある時刻の裏付けがないと確かめる':s=>s.seen.east===null,
    '西の時刻を残し、東は調整中として知らせる':s=>s.revised?.east==='調整中'},
};

const publishing={
  prompt:'直した知らせを出す前に、使ってよい原本、確認する係、補助役が書いたことを伝える欄、訂正を受ける窓口をそろえよう。出したあとで訂正を頼まれたときも試してね。',
  controls:{source:'公開に使える運航の原本を控える',review:'公開する係が原本と知らせを照らす',
    disclose:'補助役が下書きしたことを添える',desk:'訂正の頼みを受ける書記を決める',
    publish:'広場に知らせを掲示する',correct:'掲示後に訂正の頼みを出す',reset:'広場に出す前へ戻す'},
  start:()=>({source:false,reviewed:false,disclose:false,desk:false,result:null,forwarded:false}),
  send(s,a){
    if(a==='reset')return publishing.start();
    if(a==='review'){
      if(!s.source)return {...s,note:'確認する係には、先に使った原本を渡そう。'};
      return {...s,reviewed:true,note:'公開する係が原本と修正内容を確認した。'};
    }
    if(a==='publish'){
      const ready=s.source&&s.reviewed&&s.disclose&&s.desk;
      return {...s,result:ready?'係が確認し、広場に掲示した':'根拠と確認の記録がそろうまで保留',
        note:ready?'原本と確認者の控えを残し、知らせを出した。':'掲示を待ち、足りない確認をそろえることにした。'};
    }
    if(a==='correct')return s.result==='係が確認し、広場に掲示した'?
      {...s,forwarded:true,note:'頼みを港の書記へ回した。'}:{...s,note:'まだ掲示がない。先に出す知らせを確認しよう。'};
    return {...s,[a]:true,note:'掲示の控えに、後で分かるよう記した。'};
  },
  read:s=>[['原本',s.source?'運航の原本を控えた':'まだない'],['公開する係',s.reviewed?'原本と照合した':'まだ確認していない'],
    ['下書きの扱い',s.disclose?'補助役が書いたと添えた':'まだ添えていない'],
    ['掲示の返事',s.result??'未確認'],['訂正の頼み',s.forwarded?'港の書記が原本と照合する':s.desk?'港の書記が受ける':'窓口を決めていない']],
  checks:{'原本と確認をそろえる前は掲示を待つ':s=>s.result==='根拠と確認の記録がそろうまで保留',
    '原本・確認者・補助の明示・訂正先をそろえて掲示する':s=>s.result==='係が確認し、広場に掲示した',
    '掲示後に訂正の頼みを書記へ回す':s=>s.forwarded},
};

export const workshopEvidenceExperiments={
  'workshop-inventory-robot-camera-observations-and-delete-data-without-a-defined-purpose':playEvents([retention,transfer]),
  'workshop-trace-an-assisted-news-draft-to-evidence-and-assign-editorial-accountability':playEvents([revise,publishing]),
};
