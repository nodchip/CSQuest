import {changingConditions,measurement,playEvents} from './workshop-measurements.js';
import {workshopCanvasPicture} from './workshop-observation-charts-experiments.js';

const workScopes={town:'人形を置いた町と他の町を比べる',all:'町同士の品物の行き来も数える'};
const wages={town:[-.39,-.77],all:[-.20,-.42]};
const simple=x=>Number(x.toFixed(4));
const openEmployment=measurement('よその土地の帳面を借りました。仕事に就いている人の割合がどう変わったかと、仕事の代金がどう変わったかは、調べた範囲ごとに別の欄にあります。',
  [['scope','読む帳面の範囲',workScopes],['what','帳面の欄',{jobs:'仕事に就いている人の割合',pay:'仕事の代金'}]],({scope,what})=>{
    const [rate,pay]=wages[scope];
    return what==='jobs'?[['割合の差',rate+'ポイント'],['記録した人','調べた範囲全体']]:
      [['代金の変わった割合',pay+'%'],['記録した人','調べた範囲全体']];
  },['town','all'].flatMap(scope=>['jobs','pay'].map(what=>({scope,what}))));
const changePlans={fast:'明日から一気に仕事を替える',taught:'教わる時間を勤務の中に入れて替える',pilot:'一つの仕事から試し、要望を聞く'};
const teamList=Array.from({length:12},(_,i)=>({job:i<8?'sort':'wrap',available:i%3!==0}));
const testEmployment=measurement('台の数が増えると品物は早くそろいますが、仕事が変わる人もいます。手順を覚える時間と、要望を伝える道を用意した場合に、何人が教わる時間を取れるか比べよう。',
  [['plan','粉ひき場での進め方',changePlans]],({plan})=>{
    const affected=teamList.filter(worker=>worker.job==='sort').slice(0,plan==='pilot'?3:8);
    const access=affected.filter(worker=>plan==='taught'||plan==='pilot'||worker.available);
    return [['仕事が変わる人',affected.length],['教わる時間が取れる人',access.length],
      ['困ったときに話す場所',plan==='fast'?'作業を替えたあとで聞く':'変更に関わる人と先に話せる']];
  },Object.keys(changePlans).map(plan=>({plan})));
const recordScope={spacing:'通路が混んだ時間だけ記す',map:'足跡が残る地図を取る',portrait:'通った人の姿を写す'};
const recording=measurement('人形が通れる場所を調べるため、どこを記録するか選びます。通った人を名前で調べたいと言われたときにも、同じ帳面をそのまま渡せるかな。',
  [['read','どんな記録を作るか',recordScope],['request','使う目的',{path:'通りやすい時間を決める',score:'一人ずつ仕事を見たことにする'}]],({read,request})=>{
    const disclosure={spacing:'混んだ時間だけ',map:'足跡から人の居場所が分かる場合がある',portrait:'通った人の姿が残る'}[read];
    return [['記録に残ること',disclosure],['控えの扱い',request==='score'?'新しい目的なので本人と確かめ直す':read==='spacing'?'必要な分だけ残す':'残す範囲と期間を短くする']];
  },[{read:'spacing',request:'path'},{read:'map',request:'path'},{read:'portrait',request:'path'},{read:'map',request:'score'}]);

const sources={cart:'荷台の目の記録',keeper:'見守る人の帳面',guild:'粉ひき場の決め事の帳面'};
const reported={
  cart:['歩いてくる人と置いてある荷を取り違えた','荷台の目の見え方を調べる'],
  keeper:['仕事が重なり、道を見続けられなかった','見守る人の負担と手順を調べる'],
  guild:['新しい道に出る前の点検がそろっていなかった','粉ひき場の係が行う点検を調べる'],
};
const inspectIncident=measurement('荷台が止まるのが遅れた日について、三つの帳面を照合します。どの道具や人が何を見ていたか調べ、同じ出来事でも証拠の役目を分けよう。',
  [['paper','開く帳面',sources]],({paper})=>{
    const [found,plan]=reported[paper];
    return [['帳面に残ったこと',found],['次に確かめること',plan]];
  },Object.keys(sources).map(paper=>({paper})));
function oversightState(){
  return {alert:false,stopped:false,rechecked:false,resumed:false};
}
const reviewCart={
  prompt:'荷台に道が空いている知らせと、人がいる知らせが同時に来たよ。見守る人が止めて、道を確かめ直してから動かす流れを試そう。',
  controls:{conflict:'知らせが食い違う',halt:'荷台を止める',inspect:'道を確かめ直す',resume:'人の合図で動かす'},
  start:oversightState,
  send(state,action){
    if(action==='conflict')return {...oversightState(),alert:true,note:'道の状態がまだ分からない。'};
    if(action==='halt')return {...state,stopped:true,note:'荷台は止まった。'};
    if(action==='inspect'&&state.stopped)return {...state,rechecked:true,note:'見守る人が新しい道の状態を確かめた。'};
    if(action==='resume'&&state.stopped&&state.rechecked)return {...state,stopped:false,resumed:true,note:'新しい合図で動き始めた。'};
    return {...state,note:'いったん止め、新しい状態を確かめよう。'};
  },
  read:s=>[['二つの知らせ',s.alert?'食い違いを記録した':'一致している'],['荷台',s.resumed?'合図が届き、動き直した':s.stopped?'止まっている':'確認が要る'],
    ['新しい状態',s.rechecked?'確かめた':'まだ確かめていない']],
  checks:{'知らせが食い違ったとき止める':s=>s.alert&&s.stopped,'新しい状態を見て動かし直す':s=>s.alert&&s.rechecked&&s.resumed},
};
const authority=measurement('話し合いの場から、仕掛けが一人で選び続けよいかという案が届きました。使う人に影響が分かるか、起動したあとにも一つずつ確認できるかを比べよう。',
  [['rule','仕掛けを使う決まり',{auto:'最初に任せて、そのあとは仕掛けに任せる',review:'大事な判断の前に人が見る',never:'影響が分からない場合は仕掛けに任せない'}]],({rule})=>{
    const response={auto:'動き出したあとに人の確認がない',review:'判断のたびに人が確かめて進める',never:'新しい判断は保留する'};
    return [['話し合いで出た案',response[rule]],['この札の扱い','工房で話し合うための案']];
  },['auto','review','never'].map(rule=>({rule})));
const reportOnce=changingConditions([inspectIncident,authority]);
const reportEvents=playEvents([reviewCart]);
function reportPart(stage){return stage===1?[reportEvents,0]:[reportOnce,stage===0?0:1];}
const watchReports={
  prompts:[inspectIncident.prompt,reviewCart.prompt,authority.prompt],
  start(stage){const [part,i]=reportPart(stage);return part.start(i);},
  controls(stage){const [part,i]=reportPart(stage);return part.controls(i);},
  apply(state,action,stage){const [part,i]=reportPart(stage);return part.apply(state,action,i);},
  view(state,stage){const [part,i]=reportPart(stage);return part.view(state,i);},
  complete(stage,state){const [part,i]=reportPart(stage);return part.complete(i,state);},
  pending(stage,state){const [part,i]=reportPart(stage);return part.pending(i,state);},
};

const inkTop=[0,0,7,15,13,1,0,0];
const lightStyles={bright:'明るい所で読む',dim:'暗い所で読む'};
function shadeRow(width,exposure){
  const dim=exposure==='dim'?.5:1;
  const raw=inkTop.map(value=>Math.round(value*dim));
  if(width==='fine')return raw;
  return Array.from({length:4},(_,i)=>Math.round((raw[2*i]+raw[2*i+1])/2));
}
const drawInk=({width,exposure})=>workshopCanvasPicture('札の上の列に残った濃さ',ctx=>{
  const row=shadeRow(width,exposure);
  const step=300/row.length;
  row.forEach((value,i)=>{
    const brightness=255-Math.round(value/16*190);
    ctx.fillStyle='rgb('+brightness+','+brightness+','+brightness+')';
    ctx.fillRect(25+step*i,33,step-1,38);
    ctx.strokeStyle='#536859';
    ctx.strokeRect(25+step*i,33,step-1,38);
    ctx.fillStyle='#2b3a31';ctx.font='12px sans-serif';ctx.fillText(String(value),30+step*i,87);
  });
});
const pickInk=measurement('数字の札を読む道具が、上の一列を濃さの数に変えました。明るさを変え、細かく写す場合と、二つずつまとめて写す場合で、残った数を見よう。',
  [['width','札を分ける幅',{fine:'小さい枠で写す',coarse:'隣を二つずつまとめる'}],['exposure','札の明るさ',lightStyles]],({width,exposure})=>{
    const row=shadeRow(width,exposure);
    return [['残った濃さ',row.join('、')],['いくつに写したか',row.length]];
  },['fine','coarse'].flatMap(width=>['bright','dim'].map(exposure=>({width,exposure}))),drawInk);
const thresholdInk=measurement('数字の上の一列を見ます。濃さの強いところではなく、隣との変化が大きい境目に印を付けてね。境目とする差を替えて比べよう。',
  [['min','印を付ける差',{5:'5以上',8:'8以上',13:'13以上'}]],({min})=>{
    const differences=inkTop.slice(1).map((v,i)=>Math.abs(v-inkTop[i]));
    const marks=differences.flatMap((v,i)=>v>=Number(min)?[(i+1)+'と'+(i+2)+'の間']:[]);
    return [['隣との差',differences.join('、')],['印をつけたところ',marks.join('、')||'なし']];
  },[5,8,13].map(min=>({min})));
const pictureJob={number:'封書に書いた番号を読む',flaw:'割れたところを探す',count:'小さい石の位置と数を探す'};
const pictureResult=measurement('同じ絵の札から欲しい答えは、書いた番号、割れた場所、石の数のどれかです。受け取った答えが、その仕事に使える情報か見よう。',
  [['job','頼む仕事',pictureJob],['mode','届いた答え',{number:'数字の候補だけ',place:'場所の印を添えた答え'}]],({job,mode})=>{
    const places=['左の下','真ん中'];
    const recognized=job==='number'||mode==='place';
    const output=job==='number'?'数字の候補3':job==='flaw'?places[0]:'石は'+places.length+'つ。'+places.join('と');
    return [['受け取る情報',recognized?output:'必要な場所が分からなかった']];
  },[{job:'number',mode:'number'},{job:'flaw',mode:'number'},{job:'flaw',mode:'place'},{job:'count',mode:'place'}]);

const lightRows={even:[1,2,8,9,8,2],shadow:[1,2,3,4,8,2]};
const brightMask=measurement('白い札と背景を、明るさで分けます。影がかかった札では、同じ境目を使ったときに白い札のうち何か所が残るか確かめよう。',
  [['scene','札を照らす光',{even:'全体が照らされる',shadow:'札の左に影がある'}],['limit','札とする明るさ',{3:'3以上',5:'5以上'}]],({scene,limit})=>{
    const row=lightRows[scene];
    const chosen=row.flatMap((v,i)=>v>=Number(limit)?[i+1]:[]);
    const marks=[3,4,5];
    const misses=marks.filter(i=>!chosen.includes(i));
    return [['札として選んだ場所',chosen.join('、')],['札の中で見落とした場所',misses.join('、')||'なし']];
  },[{scene:'even',limit:5},{scene:'shadow',limit:5},{scene:'shadow',limit:3}]);
const edgeScenes={strong:[1,1,7,8,7,1],shadow:[1,2,4,8,9,2],texture:[1,2,8,3,8,2]};
const traceEdge=measurement('紙の縁を、隣との明るさの差で探します。途中に影や模様が入ると、縁が欠けたり真ん中にも印が付いたりするかな。',
  [['scene','見る紙',{strong:'縁がはっきりした紙',shadow:'影がある紙',texture:'模様のある紙'}]],({scene})=>{
    const row=edgeScenes[scene];
    const borders=row.slice(1).flatMap((value,i)=>Math.abs(value-row[i])>=4?[(i+1)+'と'+(i+2)+'の間']:[]);
    return [['付いた境目の印',borders.join('、')||'なし'],['全部の境目の数',borders.length]];
  },Object.keys(edgeScenes).map(scene=>({scene})));
const strip=[2,8,9,2,8,9];
const fillFrom=measurement('同じ明るさの札が、暗いところを挟んで二つ離れています。最初に置く印と、明るさがいくつ違う場所まで進めるかを替えてみよう。',
  [['seed','最初に印を置く場所',{2:'左から二番目',5:'左から五番目'}],['difference','隣まで広げる差',{1:'違いが1まで',6:'違いが6まで'}]],({seed,difference})=>{
    const index=Number(seed)-1,accepted=new Set([index]),queue=[index];
    while(queue.length){
      const p=queue.shift();
      for(const i of [p-1,p+1]){
        if(i<0||i>=strip.length||accepted.has(i)||Math.abs(strip[i]-strip[index])>Number(difference))continue;
        accepted.add(i);queue.push(i);
      }
    }
    return [['続けて印を付けた場所',[...accepted].sort((a,b)=>a-b).map(i=>i+1).join('、')]];
  },[{seed:2,difference:1},{seed:5,difference:1},{seed:2,difference:6}]);

export const workshopReportsAndInk={
  'workshop-read-robot-employment-research-and-choose-rights-for-workers':changingConditions([openEmployment,testEmployment,recording]),
  'workshop-keep-human-oversight-and-read-where-responsibility-lies':watchReports,
  'workshop-read-real-ink-samples-and-find-edges-with-neighbor-differences':changingConditions([pickInk,thresholdInk,pictureResult]),
  'workshop-split-pictures-by-brightness-boundaries-and-connected-regions':changingConditions([brightMask,traceEdge,fillFrom]),
};
