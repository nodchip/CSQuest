import {playEvents} from './workshop-measurements.js';
import {workshopCanvasPicture} from './workshop-observation-charts-experiments.js';

function counter(outage){
  return {
    prompt:outage?'東では一席の予約が入っています。連絡を止めて、西で今の台帳を開こう。西に置いてある控えなら読めるか、つながり直したら何が変わるかも調べてね。':
      '最初は両方とも空き二席でした。東で一席予約して、西から台帳を読もう。それから、西に置きっぱなしだった控えを読み、取り直した場合と比べてね。',
    controls:{shared:'西で共有台帳を使う',local:'西に置いた控えを使う',
      ...(outage?{disconnect:'東西の連絡を止める',connect:'東西の連絡をつなぎ直す'}:{reserve:'東で一席予約する'}),
      copy:'東から西へ今の控えを渡す',reset:'窓口を最初の状態に戻す',read:'西の窓口で空きを読む'},
    start:()=>({seats:outage?1:2,copy:2,mode:'shared',connected:true,read:null}),
    send(s,a){
      if(a==='reset')return counter(outage).start();
      if(a==='read'){
        const text=s.mode==='shared'?
          (s.connected?'空き'+s.seats+'席、今の台帳':'台帳を開けない'):
          '空き'+s.copy+'席、'+(s.copy===2?'前の控え':'取り直した控え');
        return {...s,read:text,note:'西の窓口で読めるものを確かめた。'};
      }
      if(a==='copy'){
        if(!s.connected)return {...s,read:null,note:'連絡できないので、置いてある控えをそのまま使う。'};
        return {...s,copy:s.seats,read:null,note:'東の台帳から新しい控えを取り直した。'};
      }
      if(a==='reserve')return {...s,seats:1,read:null,note:s.seats===2?'東の台帳に一件の予約が入った。':'東ではすでに一席を取り置いている。'};
      const settings={shared:{mode:'shared'},local:{mode:'local'},connect:{connected:true},disconnect:{connected:false}};
      return {...s,...settings[a],read:null,note:'西の窓口で使う道具か、東西の連絡を替えた。'};
    },
    read:s=>[['東の台帳','空き'+s.seats+'席'],['東西の連絡',s.connected?'つながっている':'途絶えている'],
      ['西で使うもの',s.mode==='shared'?'共有台帳':'置いてある控え'],['西の窓口',s.read??'未確認']],
    checks:outage?{
      '連絡を止め、今の台帳が開けないと確かめる':s=>!s.connected&&s.mode==='shared'&&s.read!==null,
      'つながらない間に、西に残っている前の控えを読む':s=>!s.connected&&s.mode==='local'&&s.read!==null&&s.copy===2,
      'つながり直して控えを取り、新しい席数を読む':s=>s.connected&&s.mode==='local'&&s.read!==null&&s.copy===1,
    }:{
      '予約のあと、共有台帳で新しい空きが読めると確かめる':s=>s.seats===1&&s.mode==='shared'&&s.read!==null,
      '同じ予約のあと、西の控えが古いままだと確かめる':s=>s.seats===1&&s.mode==='local'&&s.read!==null&&s.copy===2,
      '今の控えを取り直してから読む':s=>s.copy===1&&s.mode==='local'&&s.read!==null,
    },
  };
}

const timetable='船は09:10';
const unavailable='入口が閉じて届かない';
const routes={
  prompt:'今は、時刻を聞いても予約の係を通ります。その係を休ませ、時刻と予約の返事を調べよう。それから時刻だけは別の道を通し、共通の入口を閉じたときも確かめてね。',
  controls:{linked:'時刻の問いも予約の係を通す',independent:'時刻の係へ直接通す',
    halt:'予約の係を休ませる',resume:'予約の係に戻ってもらう',gate:'共通の入口を閉じる',reopen:'共通の入口を開ける',ask:'時刻と予約を尋ねる'},
  start:()=>({direct:false,active:true,gate:true,reply:null}),
  send(s,a){
    if(a==='ask'){
      const time=!s.gate?unavailable:s.direct||s.active?timetable:'予約の係を待って止まった';
      const booking=!s.gate?unavailable:s.active?'予約できる':'予約の係は休み';
      return {...s,reply:{time,booking},note:'二つの頼みを入口から渡し、返事を別々に控えた。'};
    }
    const settings={linked:{direct:false},independent:{direct:true},halt:{active:false},resume:{active:true},gate:{gate:false},reopen:{gate:true}};
    return {...s,...settings[a],reply:null,note:'頼みを通す道か、係の置き方を替えた。'};
  },
  read:s=>[['時刻の問い',s.direct?'時刻の係へ直接':'予約の係を先に通る'],['予約の係',s.active?'いる':'休み'],
    ['共通の入口',s.gate?'開いている':'閉じている'],
    ['時刻の返事',s.reply?.time??'未確認'],['予約の返事',s.reply?.booking??'未確認']],
  draw:s=>s.reply?workshopCanvasPicture('左は共通の入口。右上が時刻、右下が予約。破線は頼みが届かなかった道です。',ctx=>{
    const entrance=[60,89],booking=[246,130],time=[246,46];
    const top=s.direct?[entrance,time]:[entrance,booking,time];
    const drawRoute=(points,broken)=>{
      ctx.strokeStyle=broken?'#98472d':'#315a50';
      ctx.lineWidth=3;
      ctx.setLineDash(broken?[7,6]:[]);
      ctx.beginPath();
      ctx.moveTo(...points[0]);
      for(const point of points.slice(1))ctx.lineTo(...point);
      ctx.stroke();
      ctx.setLineDash([]);
    };
    drawRoute([entrance,booking],!s.gate||!s.active);
    drawRoute(top,s.reply.time!==timetable);
    ctx.fillStyle='#263f4a';
    for(const [point,caption] of [[entrance,'入口'],[time,'時刻'],[booking,'予約']]){
      const [x,y]=point;
      ctx.fillRect(x-6,y-6,12,12);
      ctx.fillText(caption,x-14,y-13);
    }
  }):undefined,
  checks:{'予約の係が休みだと時刻まで読めなくなる構成を試す':s=>s.gate&&!s.active&&!s.direct&&s.reply!==null,
    '時刻の係へ直接通し、予約の停止中にも時刻を読めることを確かめる':s=>s.gate&&!s.active&&s.direct&&s.reply?.time===timetable,
    '共通の入口が閉じると両方の頼みが届かないことを確かめる':s=>s.direct&&s.reply?.time===unavailable&&s.reply?.booking===unavailable},
};

const notices={
  prompt:'時刻と予約の頼みを分けました。予約の係がまだ休みの間に、時刻を読み、予約も頼んでみよう。二つの返事を旅人に伝え、係が戻ったら予約を取り直してね。',
  controls:{read:'時刻を尋ねて表示する',book:'予約を一件頼んで返事を表示する',
    resume:'予約の係に戻ってもらう',halt:'予約の係を休ませる',reset:'係が休んでいたときに戻す'},
  start:()=>({read:false,active:false,booked:false,notice:null,compared:false}),
  send(s,a){
    if(a==='reset')return notices.start();
    if(a==='read')return {...s,read:true,note:'時刻の係から届いた返事を掲示した。'};
    if(a==='book'){
      const booked=s.booked||s.active;
      return {...s,booked,notice:s.active?'予約を受け付けた':'予約の係は休み。受付できない',
        compared:s.compared||(s.read&&!s.active&&!s.booked),
        note:s.active?'台帳の予約の有無を確かめて返事を出した。':'時刻の掲示はそのままにして、予約の結果を別に伝えた。'};
    }
    return {...s,active:a==='resume',note:'予約の係の予定を替えた。'};
  },
  read:s=>[['旅人への時刻案内',s.read?timetable:'未確認'],['旅人への予約案内',s.notice??'まだ頼んでいない'],
    ['予約の控え',s.booked?'1件':'なし']],
  checks:{'予約の係が休みの間に時刻を表示する':s=>s.read&&!s.active,
    '時刻を読めても予約は受け付けられないと伝える':s=>s.compared&&!s.booked,
    '係が戻ったら予約を頼み、控えを一件残す':s=>s.compared&&s.booked},
};

export const workshopHarborServiceExperiments={
  'workshop-choose-between-a-shared-software-service-and-an-installed-counter-tool':playEvents([counter(false),counter(true)]),
  'workshop-compose-independent-timetable-and-booking-services-and-check-failure-isolation':playEvents([routes,notices]),
};
