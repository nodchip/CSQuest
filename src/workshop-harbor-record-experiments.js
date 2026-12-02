import {playEvents} from './workshop-measurements.js';

const privateRoutes={
  prompt:'広場の棚には、誰でも読める時刻だけを置きます。受付で予約の控えを頼むときは、宛先が港の窓口か、控えが訪れた人のものかを別々に確かめよう。',
  controls:{public:'広場の棚から時刻を読む',owner:'控えの持ち主として窓口に行く',guest:'別の旅人として窓口に行く',
    seal:'港の窓口の印を確かめ、封をする',plain:'窓口の印をまだ確かめていない場面に戻る',book:'予約の控えを受け取れるか尋ねる'},
  start:()=>({publicRead:false,owner:false,sealed:false,answer:null}),
  send(s,a){
    if(a==='public')return {...s,publicRead:true,note:'広場に渡した時刻表を開いた。'};
    if(a==='book'){
      const answer=!s.sealed?'宛先の確認が済むまで渡せない':s.owner?'本人に控えを渡した':'持ち主にだけ渡す';
      return {...s,answer,note:'窓口の印と、控えを受け取る人の両方を点検した。'};
    }
    const settings={owner:{owner:true},guest:{owner:false},seal:{sealed:true},plain:{sealed:false}};
    return {...s,...settings[a],answer:null,note:'窓口に来た人か、書状を届ける前の確認を変えた。'};
  },
  read:s=>[['広場の案内',s.publicRead?'出航09:10':'未確認'],['広場の棚にあるもの','時刻表だけ'],
    ['窓口に来た人',s.owner?'控えの持ち主':'別の旅人'],['窓口の印と封',s.sealed?'確認済み':'未確認'],['受付の返事',s.answer??'未確認']],
  checks:{'広場の棚で公開の時刻を読む':s=>s.publicRead,
    '控えの持ち主でも、宛先を確かめるまでは控えを渡さない':s=>s.owner&&!s.sealed&&s.answer!==null,
    '封をしても、別の旅人には控えを渡さない':s=>!s.owner&&s.sealed&&s.answer!==null,
    '窓口を確かめ、持ち主にだけ控えを渡す':s=>s.owner&&s.sealed&&s.answer!==null},
};

const lifecycle={
  prompt:'受付の印は今日一日有効です。今日の印を確かめ、取り消した場合と、明日まで持っていた場合を比べよう。点検に使う控えは番号と時刻だけを残し、明日には消します。',
  controls:{check:'受付の印と控えの状態を確かめる',cancel:'今日の印を取り消す',
    minimal:'番号と時刻だけを控えるように決める',log:'点検に使う控えを残す',next:'翌日に進める',reset:'今日の初めの状態に戻す'},
  start:()=>({day:0,cancelled:false,minimal:false,logged:null,cleared:false,checked:false}),
  send(s,a){
    if(a==='reset')return lifecycle.start();
    if(a==='check')return {...s,checked:true,note:'受付の印の期限と、点検用の控えを確かめた。'};
    if(a==='cancel')return {...s,cancelled:true,checked:false,note:'渡した印を取り消した。'};
    if(a==='minimal')return {...s,minimal:true,note:'何を点検するか決め、必要な項目だけにした。'};
    if(a==='log')return s.minimal?{...s,logged:s.day,cleared:false,note:'書状の番号と受け取った時刻を記した。'}:
      {...s,note:'点検に必要な内容を決めてから控えを取ろう。'};
    const expired=s.logged!==null&&s.day+1>s.logged;
    return {...s,day:s.day+1,logged:expired?null:s.logged,cleared:s.cleared||expired,checked:false,
      note:expired?'点検に使った控えを、期限が来たので消した。':'翌日になった。'};
  },
  read:s=>[['受付の印',!s.checked?'未確認':s.cancelled?'取り消し済み':s.day>0?'期限切れ':'有効'],
    ['点検の控え',s.logged!==null?'番号と時刻だけ':s.cleared?'期限を過ぎて消した':'まだない']],
  checks:{'今日の印が有効か確かめる':s=>s.checked&&!s.cancelled&&s.day===0,
    '期限より早く取り消すと使えなくなると確かめる':s=>s.checked&&s.cancelled&&s.day===0,
    '点検に要る番号と時刻だけを残す':s=>s.logged!==null,
    '点検の控えが翌日には消えると確かめる':s=>s.checked&&s.cleared,
    '取り消さなくても翌日は印が期限切れだと確かめる':s=>s.checked&&!s.cancelled&&s.day>0},
};

const shelves={
  local:['港の現用台帳','港','港の受付係が窓口の戸棚を開ける'],
  backup:['山の保管庫の写し','山の保管庫','復元を担当する係だけが読む'],
  public:['時刻だけの掲示','広場','どの旅人も読む'],
  desk:['受付の手元の写し','西の窓口','港の受付係が手元の写しを読む'],
};
const inventory={
  prompt:'台帳の写しは、置いてある場所も、読める人も一つとは限りません。港の台帳、山の保管庫、広場の掲示、西の窓口の手元を順に見て回ろう。',
  controls:{local:'港の現用台帳を調べる',backup:'山の保管庫を調べる',public:'広場の掲示を調べる',desk:'受付の手元の写しを調べる'},
  start:()=>({place:null}),
  send:(_,place)=>({place,note:'何が置いてあり、どこで誰が読めるかを控えた。'}),
  read(s){
    const [title,site,reader]=shelves[s.place]??['未確認','未確認','未確認'];
    return [['置いてある物',title],['保管先',site],['閲覧の経路',reader]];
  },
  checks:{'港で使う台帳と、読む人を調べる':s=>s.place==='local',
    '復元の写しが置いてある別の場所と、読む人を調べる':s=>s.place==='backup',
    '広場には予約を置かず時刻だけを掲示する':s=>s.place==='public',
    '受付の手元にも写しがあることを調べる':s=>s.place==='desk'},
};

const morning={name:'朝',expires:1},noon={name:'昼',expires:5};
const stored=[morning,noon];
const live=s=>s.filter(record=>record.expires>1);
const copies={
  prompt:'今日は、朝の予約の期限を過ぎました。現用台帳と手元の写しを点検し、山から台帳を戻すときは期限を照らし合わせよう。山の写し自体の預かり期限も確かめてね。',
  controls:{delete:'現用台帳から期限切れを外す',clean:'手元の写しと索引も片づける',filter:'復元前に予約ごとの期限を照らし合わせる',
    restore:'山の写しから台帳を戻す',age:'山の写しの預かり期限まで待つ',reset:'点検を最初から始める'},
  start:()=>({ledger:stored,desk:stored,index:stored,backup:stored,filter:false,result:null,last:null}),
  send(s,a){
    if(a==='reset')return copies.start();
    if(a==='delete')return {...s,ledger:live(s.ledger),last:'delete',note:'現用台帳から期限を過ぎた予約を外した。'};
    if(a==='clean')return {...s,desk:live(s.desk),index:live(s.index),last:'clean',note:'手元の写しと索引から、期限を過ぎた予約を外した。'};
    if(a==='age')return {...s,backup:[],last:'age',note:'保管の期限を過ぎた山の写しを消した。'};
    if(a==='filter')return {...s,filter:true,note:'復元する前にも、今の期限を照らし合わせることにした。'};
    if(s.backup.length===0)return {...s,result:'山に写しがない',last:'restore',note:'山に写しがないので、台帳はそのまま。'};
    if(!s.filter)return {...s,result:'期限を照合していないので保留',last:'restore',note:'今も使ってよい予約か確かめるまで、台帳に戻さなかった。'};
    const ledger=live(s.backup);
    return {...s,ledger,result:'照合して戻した',last:'restore',note:'期限内の予約だけを台帳に戻した。'};
  },
  read(s){
    const remaining=records=>records.some(record=>record.expires<=1)?'期限切れが1件残る':'期限切れなし';
    return [['現用台帳',remaining(s.ledger)],['手元の写し',remaining(s.desk)],['索引',remaining(s.index)],
      ['山の写し',s.backup.length?'復元に使うまで保護':'保管期限を過ぎて消した'],['復元の返事',s.result??'まだ試していない'],
      ['復元後の台帳',s.result==='照合して戻した'?'有効な予約だけ'+s.ledger.length+'件':'未確認']];
  },
  checks:{'現用台帳から外しても、手元に残ると確かめる':s=>s.last==='delete'&&s.ledger.length===1&&s.desk.length===2,
    '手元の写しと索引からも外す':s=>s.last==='clean'&&s.desk.length===1&&s.index.length===1,
    '期限を照らし合わせるまでは復元を待つ':s=>s.last==='restore'&&s.result==='期限を照合していないので保留',
    '期限内の予約だけを台帳に戻す':s=>s.last==='restore'&&s.result==='照合して戻した'&&s.ledger.length===1,
    '山の写しも別に定めた日までに消す':s=>s.last==='age'&&s.backup.length===0},
};

export const workshopHarborRecordExperiments={
  'workshop-keep-public-schedules-separate-from-private-web-booking-records':playEvents([privateRoutes,lifecycle]),
  'workshop-trace-data-residency-access-and-deletion-through-web-service-copies':playEvents([inventory,copies]),
};
