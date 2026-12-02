import {playEvents} from './workshop-measurements.js';

const cargo=[4,1,7,2,8,3,5];
const groups={a:[0,1,2],b:[3,4],bOverlap:[2,3,4],c:[5,6]};
const staff=['甲','乙','丙'];
const sum=values=>values.reduce((total,n)=>total+n,0);
const assigned={
  prompt:'札1から札7までを、甲・乙・丙の台へ渡します。まず乙にも札3を渡してから数え、次に乙へ札4と5だけを渡して数え直しましょう。',
  controls:{a:'甲に札1から3を渡す',bOverlap:'乙に札3から5を渡す',b:'乙に札4と5を渡す',c:'丙に札6と7を渡す',
    count:'三人の台にある札の重さを足す'},
  start:()=>({tables:[[],[],[]],result:null,note:''}),
  send(state,action){
    if(action!=='count'){
      const index=action==='a'?0:action==='c'?2:1;
      return {tables:state.tables.map((pile,i)=>i===index?groups[action]:pile),result:null,note:staff[index]+'の台へ札を渡し直した。'};
    }
    const indexes=state.tables.flat();
    const missed=cargo.filter((_,index)=>!indexes.includes(index)).length;
    const repeated=indexes.filter((index,i)=>indexes.indexOf(index)!==i);
    const total=sum(indexes.map(index=>cargo[index]));
    return {...state,result:{missed,repeated,total},note:missed?'まだ'+missed+'枚に担当がいない。今の合計は'+total+'。':
      repeated.length?'札'+repeated.map(index=>index+1).join('、')+'を二度数えて合計'+total+'。':'七枚を一度ずつ数えて合計'+total+'。'};
  },
  read:({tables,result,note})=>[
    ...tables.map((pile,i)=>[staff[i]+'の台',pile.map(index=>'札'+(index+1)+'（重さ'+cargo[index]+'）').join('、')||'まだない']),
    ['合計',result===null?'まだ数えていない':String(result.total)],['今回の結果',note],
  ],
  checks:{
    '割り当てが重なり、札3を二度数えるところを記録する':s=>s.result?.missed===0&&s.result?.repeated.includes(2)&&s.result.total===37,
    '乙の札を直し、七枚を一度ずつ数える':s=>s.result?.missed===0&&s.result?.repeated.length===0&&s.result.total===30,
  },
};
const delivery={
  prompt:'甲が受け持つ荷札と、三人に伝える新しい数え方があります。先に甲の荷札を全員へ送るとどうなるか試し、宛先を直してから両方の知らせを届けましょう。',
  controls:{one:'宛先を甲だけにする',group:'宛先を甲・乙・丙の三人にする',card:'甲が受け持つ荷札を渡す',rule:'新しい数え方を伝える'},
  start:()=>({to:null,card:[],rule:[],note:''}),
  send(state,action){
    if(action==='one'||action==='group')return {...state,to:action==='one'?staff.slice(0,1):staff,note:'届ける相手を選んだ。'};
    if(state.to===null)return {...state,note:'先に届ける相手を決めよう。'};
    const name=action==='card'?'甲の荷札':'数え方の知らせ';
    return {...state,[action]:state.to,note:name+'が'+(state.to.length===3?'三人':'甲')+'に届いた。'};
  },
  read:({to,card,rule,note})=>[['今の宛先',to?.join('、')??'まだ選んでいない'],['直近の荷札を受け取った人',card.join('、')||'なし'],
    ['直近の数え方を聞いた人',rule.join('、')||'なし'],['今回の結果',note]],
  checks:{'甲の荷札が三人に届くところを確かめる':s=>s.card.length===3,
    '甲の荷札は甲へ、数え方は三人へ届ける':s=>s.card.length===1&&s.card[0]==='甲'&&s.rule.length===3},
};
const reports={
  prompt:'三人が正しく分けた範囲から小計を出しました。甲の返事だけ来たところで記録し、残り二人を取り込んだら合計を記録します。',
  controls:{receiveA:'甲の小計札を取り込む',receiveB:'乙の小計札を取り込む',receiveC:'丙の小計札を取り込む',reset:'返事を受け取る前から試す'},
  start:()=>({received:{},note:''}),
  send(state,action){
    if(action==='reset')return reports.start();
    const group=action.at(-1).toLowerCase();
    const received={...state.received,[group]:sum(groups[group].map(index=>cargo[index]))};
    const values=Object.values(received);
    const note=values.length===3?'三人の小計を足すと'+sum(values)+'。':
      values.length===1&&received.a?'甲だけの小計'+received.a+'。乙と丙の返事はまだ。':'届いた分は'+sum(values)+'。まだ全部はそろっていない。';
    return {received,note};
  },
  read:({received,note})=>[['甲',received.a??'未着'],['乙',received.b??'未着'],['丙',received.c??'未着'],['今回の結果',note]],
  checks:{'甲からの小計だけを受け取った時点を記録する':s=>s.received.a===12&&Object.keys(s.received).length===1,
    '三人全員の小計から合計を出す':s=>Object.keys(s.received).length===3&&sum(Object.values(s.received))===30},
};

const routes={west:{duration:2,amount:7},east:{duration:5,amount:11}};
const labels={west:'西',east:'東'};
const itinerary={
  prompt:'西への使いは2刻み、東は5刻みで戻ります。見出しを書くには1刻みです。西の返事を待ってから東へ出す場合と、二人をすぐ出す場合で、帳面がそろう時を比べましょう。',
  controls:{west:'西の倉へ使いを出す',east:'東の倉へ使いを出す',heading:'待つ間に帳面の見出しを書く',tick:'次の返事が届くまで待つ',reset:'同じ朝から試す'},
  start:()=>({time:0,departed:{},heading:false,note:''}),
  send(state,action){
    if(action==='reset')return itinerary.start();
    const {time,departed,heading}=state;
    if(action==='west'||action==='east'){
      if(Object.hasOwn(departed,action))return {...state,note:labels[action]+'にはすでに使いを出した。'};
      return {...state,departed:{...departed,[action]:time},note:labels[action]+'へ使いを出した。'};
    }
    const deadlines=Object.entries(departed).map(([side,start])=>start+routes[side].duration);
    const pending=deadlines.filter(due=>due>time);
    const nextTime=action==='heading'?time+Number(!heading):pending.length?Math.min(...pending):time;
    const prepared=heading||action==='heading';
    const done=prepared&&deadlines.length===2&&deadlines.every(due=>due<=nextTime);
    return {...state,time:nextTime,heading:prepared,done,note:done?'帳面が'+nextTime+'刻みでそろった。':
      action==='tick'&&!pending.length?'待っている使いはいない。':'帳面や使いの様子を確かめた。'};
  },
  read({time,departed,heading,note}){
    const result=side=>!Object.hasOwn(departed,side)?'まだ出していない':time>=departed[side]+routes[side].duration?routes[side].amount+'と報告':'返事待ち';
    return [['経過',time+'刻み'],['西の倉',result('west')],['東の倉',result('east')],['帳面の見出し',heading?'記入済み':'まだ'],['今回の結果',note]];
  },
  checks:{
    '西を待ってから東へ出し、見出しも書いて帳面をそろえる':s=>s.done&&s.departed.west===0&&s.departed.east===2&&s.time===7,
    '二人を同時に出し、待つ間に見出しを書いて帳面をそろえる':s=>s.done&&s.departed.west===0&&s.departed.east===0&&s.time===5,
  },
};
const loads={
  prompt:'合図の往復には0.1刻みかかり、そのあと伝言口で札を運びます。1枚と20枚の場合、運び口を増やして一度に通る枚数を倍にした場合を試しましょう。',
  controls:{small:'札1枚を運ぶ',large:'札20枚を運ぶ',fast:'同じ札20枚を倍の速さで運ぶ',trip:'合図を交わし、札を送る'},
  start:()=>({load:null,rate:null,elapsed:null,note:''}),
  send(state,action){
    if(action!=='trip')return {load:action==='small'?1:20,rate:action==='fast'?20:10,elapsed:null,note:'送る札と運び口を用意した。'};
    if(state.load===null)return {...state,note:'先に送る札を決めよう。'};
    const elapsed=(0.1+state.load/state.rate).toFixed(1);
    return {...state,elapsed,note:'かかった時間は'+elapsed+'刻み。'};
  },
  read:({load,rate,elapsed,note})=>[['合図の往復','0.1刻み'],['送る札',load===null?'まだ決めていない':load+'枚'],
    ['1刻みに運べる札',rate===null?'まだ決めていない':rate+'枚'],
    ['札を運ぶ分',elapsed===null?'まだ送っていない':(load/rate).toFixed(1)+'刻み'],['今回の結果',note]],
  checks:{'一枚でかかった時間を確かめる':s=>s.load===1&&s.elapsed!==null,
    '二十枚を元の速さで送ってかかった時間を確かめる':s=>s.load===20&&s.rate===10&&s.elapsed!==null,
    '二十枚を倍の速さで送ってかかった時間を確かめる':s=>s.load===20&&s.rate===20&&s.elapsed!==null},
};
const late={
  prompt:'元の使いは両方の倉へ出ています。期限に達したら未着の倉を帳面に残し、東へ同じ印で問い合わせ直しましょう。返事が二通になっても、東の分は一度だけ数えます。',
  controls:{wait:'知らせを出す期限まで待つ',partial:'今分かっている荷の数を帳面に書く',retry:'同じ印のまま東へもう一度たずねる',
    take:'東から届く返事を次の一通だけ読む',reset:'最初から試す'},
  start:()=>({time:0,received:{},partial:false,retryAt:null,eastReplies:0,note:''}),
  send(state,action){
    if(action==='reset')return late.start();
    if(action==='wait'){
      if(state.time>=routes.west.duration)return {...state,note:'知らせを出す期限は過ぎている。'};
      return {...state,time:routes.west.duration,received:{west:routes.west.amount},note:'期限に西の報告だけが届いた。'};
    }
    if(action==='partial'){
      if(!Object.hasOwn(state.received,'west'))return {...state,note:'西の返事がまだない。'};
      if(Object.hasOwn(state.received,'east'))return {...state,note:'もう両方の報告が届いている。'};
      return {...state,partial:true,note:'確認済みは西'+state.received.west+'。東は未着。'};
    }
    if(action==='retry'){
      if(state.time===0||Object.hasOwn(state.received,'east'))return {...state,note:'まず期限まで待ち、届いた報告を確かめよう。'};
      return {...state,retryAt:state.time,note:'東へ同じ鳥印で聞き直した。'};
    }
    if(state.retryAt===null||state.eastReplies===2)return {...state,note:state.retryAt!==null?'鳥印の返事は読み終えた。':'期限を確かめ、東の報告を聞き直そう。'};
    const duplicate=Object.hasOwn(state.received,'east');
    const received=duplicate?state.received:{...state.received,east:routes.east.amount};
    const total=sum(Object.values(received));
    return {...state,time:duplicate?state.retryAt+routes.east.duration:routes.east.duration,received,eastReplies:state.eastReplies+1,note:duplicate?
      '同じ印の返事は足さず、合計は'+total+'。':'東'+received.east+'が届き、合計は'+total+'。'};
  },
  read:({time,received,partial,eastReplies,note})=>[['経過',time+'刻み'],['西の報告',received.west??'未着'],['東の報告',received.east??'未着'],
    ['期限時の帳面',partial?'西7、東は未着':'まだ書いていない'],['東から読んだ返事',eastReplies+'通'],['今回の結果',note]],
  checks:{'期限に西の分だけが確認できたと記録する':s=>s.partial&&!Object.hasOwn(s.received,'east'),
    '東からの一通目を足す':s=>s.eastReplies===1&&sum(Object.values(s.received))===18,
    '同じ印が二度届いても合計18を保つ':s=>s.eastReplies===2&&sum(Object.values(s.received))===18},
};

export const workshopCargoAndDepotExperiments={
  'workshop-send-separate-tag-piles-and-sum-the-replies':playEvents([assigned,delivery,reports]),
  'workshop-collect-two-depots-reports-without-waiting-in-line':playEvents([itinerary,loads,late]),
};
