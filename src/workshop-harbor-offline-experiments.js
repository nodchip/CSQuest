import {playEvents} from './workshop-measurements.js';

const latest='今朝の時刻 09:10';
const yesterday='昨日の写し 08:50、今の時刻は未確認';
const noCopy='控えがなく、今の時刻は未確認';
const board={
  prompt:'連絡がつながったまま時刻札を開こう。次に連絡を止め、昨日の写しがあるときと、まだ写しを持っていないときの案内を比べてね。',
  controls:{open:'港の時刻札を開く',cut:'港からの連絡を止める',restore:'港からの連絡を戻す',
    empty:'写しがない旅人の手帳に替える',copy:'昨日の写しのある手帳に戻す'},
  start:()=>({connected:true,copy:true,last:null}),
  send(s,a){
    if(a==='open'){
      const last=s.connected?latest:s.copy?yesterday:noCopy;
      return {...s,last,note:'旅人の手帳で、時刻札が何を伝えるか確かめた。'};
    }
    const settings={cut:{connected:false},restore:{connected:true},empty:{copy:false},copy:{copy:true}};
    return {...s,...settings[a],last:null,note:'連絡の状態か、旅人が読む手帳を替えた。'};
  },
  read:s=>[['港との連絡',s.connected?'つながっている':'途絶えている'],
    ['手帳',s.copy?'昨日の写しがある':'写しがない'],['案内',s.last??'未確認']],
  checks:{'連絡ありで、時刻と更新時点を読む':s=>s.last===latest,
    '連絡がなくても、昨日の写しだと分かることを確かめる':s=>s.last===yesterday,
    '写しもない場合に、現在の時刻が不明と表示する':s=>s.last===noCopy},
};

const reservation={
  prompt:'時刻札は誰でも読めます。予約の控えは持ち主のものです。まず別の旅人に控えを渡せるか確かめ、便の変更を頼まれたら台帳も確かめよう。最後に持ち主からの頼みで変更してね。台帳の欄は、旅人の案内とは別に検査用の控えを表示します。',
  controls:{guest:'別の旅人として窓口に立つ',owner:'控えの持ち主として窓口に立つ',
    present:'時刻と予約の控えを尋ねる',change:'予約を昼の便に変更したいと伝える',reset:'朝の便の予約に戻す'},
  start:()=>({owner:false,booking:'朝',step:null}),
  send(s,a){
    if(a==='reset')return reservation.start();
    if(a==='present')return {...s,step:'look',note:'公開の時刻と、本人の控えを分けて確かめた。'};
    if(a==='change')return {...s,booking:s.owner?'昼':s.booking,step:'change',
      note:s.owner?'持ち主からの頼みなので、台帳の便を変更した。':'持ち主からの頼みではないため、台帳には手を加えなかった。'};
    return {...s,owner:a==='owner',step:null,note:'窓口に来た旅人を替えた。'};
  },
  read:s=>[['窓口に来た人',s.owner?'控えの持ち主':'別の旅人'],['公開の時刻',s.step?'09:10、12:20':'未確認'],
    ['予約の案内',!s.step?'未確認':s.owner?s.booking+'の便':s.step==='look'?'この旅人には見せられない':'この旅人からは変更できない'],
    ['台帳',s.step==='change'?(s.booking==='朝'?'朝の便のまま':'昼の便に変更した'):'未確認']],
  checks:{'別の旅人が、時刻だけを読めることを確かめる':s=>!s.owner&&s.step==='look',
    '持ち主以外からの変更を断り、台帳が変わらないと確かめる':s=>!s.owner&&s.step==='change'&&s.booking==='朝',
    '持ち主からの依頼で昼の便に変更する':s=>s.owner&&s.step==='change'&&s.booking==='昼'},
};

const timetable={east:['09:10','11:30','14:40'],outer:[]};
const pages={
  prompt:'東の港の時刻は一度に二件まで頼めます。続きがあれば次の札を読み、今日は便がない沖の港と、そもそも返事が届かない場合を比べよう。連絡が戻ったら東の時刻を読み直してね。',
  controls:{east:'東の港を選ぶ',outer:'沖の港を選ぶ',read:'時刻表の最初を二件まで取り寄せる',next:'続きの手がかりを使って取り寄せる',
    cut:'港との連絡を止める',restore:'港との連絡を戻す'},
  start:()=>({area:'east',connected:true,result:null,lost:false,reopened:false}),
  send(s,a){
    if(a==='east'||a==='outer')return {...s,area:a,result:null,note:'時刻を尋ねる港を替えた。'};
    if(a==='cut'||a==='restore')return {...s,connected:a==='restore',result:null,reopened:a==='restore'&&s.lost,note:'港との連絡の状態を替えた。'};
    if(a==='next'&&s.result?.next==null)return {...s,note:'続きの手がかりがまだない。最初の返事を確かめよう。'};
    if(!s.connected)return {...s,lost:true,result:{lost:true},note:'連絡が途絶え、便があるかどうかは分からない。'};
    const start=a==='next'?s.result.next:0;
    const all=timetable[s.area];
    const batch=all.slice(start,start+2);
    const next=start+2<all.length?start+2:null;
    return {...s,result:{batch,next,start,lost:false},note:'選んだ港から、今の位置の時刻と続きの札を受け取った。'};
  },
  read:s=>[['港',s.area==='east'?'東の港':'沖の港'],['返事',!s.result?'未確認':s.result.lost?'連絡が途中で途切れた':s.result.batch.length?'時刻と更新時点が届いた':'今回の便はない'],
    ['届いた便',s.result?.batch?s.result.batch.length+'件':'未確認'],['受け取った時刻',s.result?.batch?.join('、')||'—'],
    ['更新時点',s.result?.batch?'今朝':'未確認'],['続きの札',s.result?.next==null?'なし':'あり']],
  checks:{'東の港の最初の二件だけを取り寄せる':s=>s.area==='east'&&s.result?.start===0&&s.result.next===2,
    '続きの札で残りの一件を読む':s=>s.area==='east'&&s.result?.start===2&&s.result.batch.length===1,
    '便がないという返事を確かめる':s=>s.area==='outer'&&s.result?.batch?.length===0,
    '連絡が途絶え、便があるか分からないと確かめる':s=>s.result?.lost===true,
    '連絡を戻して、東の港から時刻を読み直す':s=>s.reopened&&s.area==='east'&&s.result?.batch?.length===2},
};

const requestNumber='波-17';
const ticket={
  prompt:'同じ予約には「波-17」の札を使います。まず申し込みを送り、返事だけが途中で途切れる様子を試そう。連絡を戻して番号を照会し、同じ札でもう一度送ったら台帳に何件残るか確かめてね。',
  controls:{send:'札「波-17」で予約を送る',restore:'返事が届くように連絡を戻す',cut:'受付からの返事を途中で止める',
    check:'札「波-17」の予約があるか照会する',reset:'申し込む前に戻す'},
  start:()=>({replyChannel:false,record:null,view:null,uncertain:false,checked:false,repeated:false}),
  send(s,a){
    if(a==='reset')return ticket.start();
    if(a==='restore'||a==='cut')return {...s,replyChannel:a==='restore',view:null,note:'受付から返事が届く条件を変えた。'};
    if(a==='check'){
      const view=!s.replyChannel?'まだ照会の返事が来ない':s.record===requestNumber?'同じ番号の予約が見つかった':'この番号の予約はまだない';
      return {...s,checked:s.replyChannel&&s.record===requestNumber,repeated:false,view,note:'同じ札の番号で、台帳の記録を尋ねた。'};
    }
    const repeated=s.record===requestNumber;
    const view=!s.replyChannel?'途中で途切れ、結果は分からない':repeated?'同じ番号の受付済みの控えが届いた':'予約を受け付けた';
    return {...s,record:requestNumber,view,uncertain:s.uncertain||!s.replyChannel,repeated,
      note:s.replyChannel?'申し込みに受付から返事が届いた。':'申し込みは送ったが、返事は途中で途切れた。'};
  },
  read:s=>[['予約の札',requestNumber],['予約の返事',s.view??'未確認'],
    ['台帳に残った予約',s.replyChannel&&s.view?(s.record?'1件':'0件'):'未確認']],
  checks:{'返事が途切れた段階で、予約が確定したと決めつけない':s=>s.uncertain&&!s.replyChannel,
    '連絡を戻し、最初の札の番号で受付済みと確かめる':s=>s.checked&&s.uncertain,
    '同じ札でもう一度送り、台帳に一件だけ残ると確かめる':s=>s.repeated&&s.checked&&s.replyChannel},
};

export const workshopHarborOfflineExperiments={
  'workshop-turn-online-and-offline-traveler-needs-into-testable-web-requirements':playEvents([board,reservation]),
  'workshop-request-a-bounded-page-of-ferry-times-and-handle-an-interrupted-mobile-connection':playEvents([pages,ticket]),
};
