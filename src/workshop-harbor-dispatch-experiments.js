import {playEvents} from './workshop-measurements.js';

const sheets={
  prompt:'案内の下に同じ言葉を添えます。一枚の時刻表で手入れする場所を数えよう。次に三つの受付で言葉を替え、書式を共有したときと比べてね。',
  controls:{public:'一枚の時刻表を広場に置く',counters:'三つの受付に別々の札を置く',reuse:'三つの受付で一つの書式を使う',
    check:'案内の言葉を替え、手入れの箇所を数える'},
  start:()=>({mode:'public',edits:null}),
  send(s,a){
    if(a!=='check')return {mode:a,edits:null,note:'案内の出し方を替えた。'};
    const names=s.mode==='public'?['広場']:['東の便','西の便','夜の便'];
    const forms=names.map(name=>s.mode==='reuse'?'共通の札':name);
    return {...s,edits:new Set(forms).size,note:'同じ言葉を使うため、見直す書式を数えた。'};
  },
  read:s=>[['案内の出し方',({public:'広場の時刻表',counters:'便ごとに書式を持つ',reuse:'受付の書式を共用'})[s.mode]],
    ['見直す書式',s.edits===null?'未確認':s.edits+'枚分']],
  checks:{'一枚だけ出す時刻表の手入れを試す':s=>s.mode==='public'&&s.edits===1,
    '三つの受付を別々に手入れする箇所を数える':s=>s.mode==='counters'&&s.edits===3,
    '同じ書式で三つの受付に案内を出す':s=>s.mode==='reuse'&&s.edits===1},
};

const site={
  prompt:'広場には誰でも読める時刻表を置けました。受付には便ごとの申し込みを受ける場所も要ります。棚だけの場合、処理の場所を足した場合、予約の控えと見る人を決めた場合を順に試そう。',
  controls:{work:'申し込みを扱う部屋を借りる',store:'予約の控えを置く戸棚を借りる',
    roles:'港の受付係だけが控えを開けるように決める',test:'時刻表を読み、受付係が申し込む',reset:'広場の棚だけの状態に戻す'},
  start:()=>({work:false,store:false,roles:false,result:null}),
  send(s,a){
    if(a==='reset')return site.start();
    if(a==='test'){
      const office=!s.work?'動かない':!s.store?'動く、控えはまだ残らない':'動く';
      const record=!s.work||!s.store?'残せない':s.roles?'記録できる':'見る人が決まるまで保留';
      return {...s,result:{office,record},note:'広場で時刻表を読み、受付から予約の控えを残せるか確かめた。'};
    }
    return {...s,[a]:true,result:null,note:'借りる設備か、控えを見る人を決めた。'};
  },
  read:s=>[['広場で読めるもの','発表済みの時刻表'],['受け付ける部屋',s.work?'借りた':'なし'],
    ['控えを見る人',s.roles?'港の受付係':'決めていない'],['受付の処理',s.result?.office??'未確認'],['予約の控え',s.result?.record??'未確認']],
  checks:{'時刻表を置く棚だけでは受付が動かないと確かめる':s=>!s.work&&s.result!==null,
    '申し込みを扱う場所を借り、控えが残らないと確かめる':s=>s.work&&!s.store&&s.result!==null,
    '予約を保管する場所と、控えを見る人を決める':s=>s.result?.record==='記録できる'},
};

const messenger={
  prompt:'旅人には聞かれた時刻をその場で返します。欠航の知らせは預かり、使いが出るときに届けます。同じ番号の知らせを二通預け、配った控えを照らし合わせないときと、照らし合わせるときで比べよう。',
  controls:{ask:'時刻の問いにその場で答える',receive:'欠航の知らせ「い」を預かる',repeat:'同じ番号の知らせをもう一度預かる',
    ledger:'配った知らせの控えを使う',dispatch:'預かった知らせを届ける',reset:'使いの控えを最初から試す'},
  start:()=>({time:false,pending:[],delivered:[],duplicateChecked:false,last:null}),
  send(s,a){
    if(a==='reset')return {...messenger.start(),time:s.time};
    if(a==='ask')return {...s,time:true,last:'ask',note:'旅人の問いにその場で返事を渡した。'};
    if(a==='ledger')return {...s,duplicateChecked:true,last:null,note:'使いが配った知らせの控えを参照できるようにした。'};
    if(a==='receive'||a==='repeat')return {...s,pending:[...s.pending,'い'],last:null,note:'知らせを預かった。使いはまだ出ていない。'};
    const delivered=[...s.delivered];
    for(const id of s.pending){
      if(!s.duplicateChecked||!delivered.includes(id))delivered.push(id);
    }
    return {...s,pending:[],delivered,last:'dispatch',note:'預かった知らせを調べ、必要な分を使いに渡した。'};
  },
  read:s=>[['時刻の問い',s.time?'09:10、その場で返した':'未確認'],['預かった知らせ',s.pending.length+'通'],
    ['届けた知らせ',s.delivered.length+'通'],['配った控えとの照合',s.duplicateChecked?'使う':'使わない']],
  checks:{'旅人の時刻の問いに、その場で答える':s=>s.last==='ask'&&s.time,
    '照合せずに同じ知らせを二通配ってしまう場合を試す':s=>s.last==='dispatch'&&!s.duplicateChecked&&s.delivered.length===2,
    '照合すると同じ知らせは一通だけになると確かめる':s=>s.last==='dispatch'&&s.duplicateChecked&&s.delivered.length===1},
};

const borrowed={
  prompt:['知らせを受けてから4拍以内に掲示したい。仕掛けを先に準備する場合と、知らせを受けてから準備する場合では、時間と費用にどんな違いが出ますか？','準備に3拍、知らせを出す仕事に2拍かかります。仕掛けを使う費用は、1拍につき銅貨1枚です。','別の場所で同じ知らせを出さないように、控えを置く戸棚も試します。戸棚は銅貨1枚で借りられます。','最後に、4拍では終わらない長い仕事を頼んだときの結果を確かめます。'],
  controls:{start:'知らせを配る仕掛けを動かす',prepare:'仕掛けを先に準備して待つ',store:'引き継げる戸棚を借りる',
    move:'別の場所の仕掛けに引き継ぐ',many:'一度に五拍かかる大仕事を頼む',reset:'新しい知らせでもう一度試す'},
  start:()=>({warm:false,external:false,local:false,stored:false,moved:false,deliveries:0,work:2,fee:0,last:null}),
  send(s,a){
    if(a==='reset')return borrowed.start();
    if(a==='prepare')return {...s,warm:true,fee:s.fee+(s.warm?0:3),last:null,note:'知らせを待つ間に仕掛けを準備した。'};
    if(a==='store')return {...s,external:true,fee:s.fee+(s.external?0:1),last:null,note:'別の場所からも開ける控えの戸棚を借りた。'};
    if(a==='move')return {...s,moved:true,warm:false,local:false,last:null,note:'別の場所に移った。最初の作業机にあった控えは読めない。'};
    if(a==='many')return {...s,work:5,last:null,note:'一通ずつ配る場合より長い仕事を用意した。'};
    const seen=s.local||s.stored;
    const tooLong=!seen&&s.work>4;
    const time=(s.warm?0:3)+(seen?0:Math.min(s.work,4));
    const sent=!seen&&!tooLong;
    const last={time,sent,tooLong,afterMove:s.moved,foundOutside:s.stored&&!s.local};
    return {...s,warm:true,local:seen||sent,stored:s.stored||(sent&&s.external),deliveries:s.deliveries+Number(sent),fee:s.fee+time,last,
      note:tooLong?'仕掛けが動ける長さを超え、使いは出なかった。':seen?'控えで確認できたので、もう一度は配らなかった。':'仕掛けを動かして、使いに知らせを渡した。'};
  },
  read:s=>[['かかった時間',s.last?s.last.time+'拍':'未確認'],['四拍の約束',s.last?s.last.tooLong?'配れなかった':s.last.time<=4?'間に合った':'遅れた':'未確認'],
    ['処理の返事',!s.last?'未確認':s.last.tooLong?'長すぎて途中で止まった':s.last.sent?'使いに渡した':'配り済み'],
    ['帳面につけた費用',s.fee+'枚'],['配った通数',s.deliveries+'通'],['控えの置き場所',s.external?'引き継げる戸棚':'今の作業机'],
    ['引き継いだ結果',!s.last?.afterMove?'未確認':s.last.foundOutside?'記録を読んで配らなかった':s.last.sent?'記録がなく、もう一度配った':'すでに配ったと分かった']],
  checks:{'先に準備せず動かして、知らせが遅れたことを記す':s=>s.last?.time===5&&!s.last.afterMove,
    '先に準備し、約束までに知らせを配る':s=>s.last?.time===2&&!s.last.afterMove,
    '引き継げる控えを使い、別の仕掛けからは重ねて配らない':s=>s.last?.afterMove&&s.last.foundOutside&&s.deliveries===1,
    '一度にできる長さを超えると、使いが出ないと確かめる':s=>s.last?.tooLong&&s.deliveries===0},
};

export const workshopHarborDispatchExperiments={
  'workshop-select-a-web-framework-and-hosting-boundary-for-two-notice-services':playEvents([sheets,site]),
  'workshop-choose-between-resource-requests-events-and-on-demand-processing-for-harbor-work':playEvents([messenger,borrowed]),
};
