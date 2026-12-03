import {firmwareLayersState} from './firmware-layers.js';
import {deviceGuardEvaluate} from './device-guards.js';
import {changingConditions,measurement,playEvents} from './workshop-measurements.js';

const boot={
  prompt:'まず帳面だけに問題がある道具で、帳面を入れ直して起こし、様子を調べよう。次に目覚めの仕掛けにも問題がある道具で同じことを試し、仕掛けも直してからもう一度起こします。',
  controls:{'case:disk':'帳面だけに問題がある道具を見る','case:base':'目覚めの仕掛けにも問題がある道具を見る',
    install:'仕事の帳面を入れ直す',boot:'道具を起こす',inspect:'起きた道具を見てみる',recover:'目覚めの仕掛けを正常な見本に戻す'},
  start:()=>({id:'disk',history:[]}),
  send(s,a){
    if(a.startsWith('case:'))return {id:a==='case:disk'?'disk':'firmware',history:[],note:'調べる道具を替えました。'};
    const history=[...s.history,a==='install'?'reinstall':a];
    try {
      firmwareLayersState(s.id,history);
    }catch(error){
      if(!(error instanceof RangeError))throw error;
      return {...s,note:'帳面を入れ直して道具を起こし、問題が残った場合は仕掛けを点検しましょう。'};
    }
    const message={install:'仕事の帳面を入れ直しました。',boot:'道具が起きました。',inspect:'道具の返事を見ました。',recover:'目覚めの仕掛けを正常な見本へ戻しました。'};
    return {...s,history,note:message[a]};
  },
  read(s){
    const state=firmwareLayersState(s.id,s.history);
    return [['起きた道具の返事',!state.checkedBoot?'まだ見ていない':state.osBad?'問題が残った':'試しの仕事ができた']];
  },
  checks:{'帳面だけを戻して直った':s=>s.id==='disk'&&firmwareLayersState(s.id,s.history).done,
    '仕掛けに問題が残った':s=>s.id==='firmware'&&firmwareLayersState(s.id,s.history).witness&&!firmwareLayersState(s.id,s.history).recovered,
    '仕掛けから戻すと直った':s=>s.id==='firmware'&&firmwareLayersState(s.id,s.history).done},
};
const layers=measurement('借りた部屋で仕事をします。計算台、仕事の台帳、札を運ぶ道具を使うときに、誰が行き先を決めるか一つずつ調べよう。',
  [['need','借りるもの',{bench:'計算台',books:'仕事の台帳',tools:'札を運ぶ道具'}]],({need})=>{
    const roles={bench:'工房を貸す係',books:'使ってよい記録を決める係',tools:'道具が届く棚を決める係'};
    return [['頼む先',roles[need]]];
  },['bench','books','tools'].map(need=>({need})));

const guards=measurement('窓口で係の許しを確かめる仕掛けと、道具を決めた棚までに制限する案内があります。両方の確認を切り替え、頼みと道具の行き先を比べよう。',
  [['gate','窓口の許し',{open:'確かめず受け付ける',checked:'許しを確かめる'}],['map','道具の案内',{wide:'棚の範囲を決めていない',limited:'使う棚の範囲を決める'}]],
  ({gate,map})=>{
    const mask=(gate==='checked'?1:0)+(map==='limited'?2:0);
    const {own,other,rogue}=deviceGuardEvaluate(mask);
    return [['自分の頼み',own?'通った':'止めた'],['他の係の頼み',other?'通った':'止めた'],['道具の範囲外',rogue?'通った':'止めた']];
  },['open','checked'].flatMap(gate=>['wide','limited'].map(map=>({gate,map}))));
const costs=measurement('仕事はどちらも1000刻です。別の仕事に切り替えるたび、境目で守りを確かめるのに4刻かかります。切り替えが少ない場合と多い場合で時間を測ろう。',
  [['work','仕事の運び方',{few:'二度切り替える',many:'二十度切り替える'}]],({work})=>{
    const checks=work==='few'?2:20;
    return [['切り替えの確認',checks+'回'],['余分に使った時間',checks*4+'刻'],['全部にかかる時間',1000+checks*4+'刻']];
  },[{work:'few'},{work:'many'}]);
const bootConditions=changingConditions([layers,guards,costs]);
const bootEvents=playEvents([boot]);
const bootType=i=>i===0?bootEvents:bootConditions;
const bootIndex=i=>Math.max(0,i-1);

const directions=measurement('仕分け所で台帳を開くか、道具を使うか選びます。自分の台帳、隣の台帳、道具へ直接頼む場合、窓口を通す場合で何ができるか試そう。',
  [['task','試す操作',{own:'自分の台帳を開く',other:'隣の台帳を開く',direct:'道具へ直接指図する',desk:'窓口で道具を頼む'}]],({task})=>{
    const replies={own:'自分の台帳を読めた',other:'隣の台帳を開けない',direct:'道具への直接の指図は通らない',desk:'窓口が頼みを受け付けた'};
    return [['返事',replies[task]]];
  },['own','other','direct','desk'].map(task=>({task})));
const speed=measurement('三件の台帳を読み、照合します。読むのに3刻、照合に1刻かかります。一件ずつ終える場合と、読む係と照合する係で分担する場合で仕上がる時刻を測ろう。',
  [['work','進め方',{serial:'一件ずつ読み、照合する',overlap:'読む係と照合する係で重ねる'}]],({work})=>{
    let readAt=0,doneAt=0;
    const times=Array.from({length:3},()=>{
      readAt=(work==='serial'?doneAt:readAt)+3;
      doneAt=Math.max(doneAt,readAt)+1;
      return doneAt;
    });
    return [['三件が終わる時刻',times.join('、')+'刻']];
  },[{work:'serial'},{work:'overlap'}]);
const roles=measurement('二つの地区の荷を仕分けます。置く棚を分けられるか、照合係だけが最後の札を押せるか確かめ、三件を進めましょう。',
  [['store','棚の使い方',{shared:'二つの地区で一つの棚',split:'地区ごとに棚を分ける'}],['stamp','確定の札を渡す人',{all:'誰でも押せる',assigned:'照合係だけ'}]],({store,stamp})=>{
    const canProceed=store==='split'&&stamp==='assigned';
    const reply=store==='shared'?'棚の分担を決めるまで保留':stamp==='all'?'照合係に札を渡すまで保留':'三件を確認して進めた';
    return [['荷が進めるか',reply],['終えた仕事',canProceed?'三件':'なし']];
  },[{store:'shared',stamp:'all'},{store:'split',stamp:'all'},{store:'split',stamp:'assigned'}]);
export const workshopSafeBoundaries={
  'workshop-protect-the-layer-under-the-system':{
    prompts:[boot.prompt,layers.prompt,guards.prompt,costs.prompt],
    start:i=>bootType(i).start(bootIndex(i)),
    controls:i=>bootType(i).controls(bootIndex(i)),
    apply:(s,a,i)=>bootType(i).apply(s,a,bootIndex(i)),
    view:(s,i)=>bootType(i).view(s,bootIndex(i)),
    complete:(i,s)=>bootType(i).complete(bootIndex(i),s),
    pending:(i,s)=>bootType(i).pending(bootIndex(i),s),
  },
  'workshop-guard-the-tools-and-their-maps':changingConditions([directions,guards,speed,roles]),
};
