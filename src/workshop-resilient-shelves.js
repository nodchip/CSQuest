import {raidValid,raidValues} from './raid-lab.js';
import {changingConditions,measurement,playEvents} from './workshop-measurements.js';

const copies=measurement('台帳にはもともと銅が四つとあり、その後八つに直しました。蔵が使えない場合と、間違った数を書いた場合に、どの控えなら読めるか比べよう。',
  [['plan','控え',{same:'同じ蔵のもう一枚',separate:'別の蔵に今の写し',prior:'別の蔵に前の版'}],
    ['fault','起きたこと',{shelf:'工房の蔵が使えない',mistake:'間違った数を書いた'}]],
  ({plan,fault})=>{
    const readable=plan==='prior'?'銅が四つ':fault==='mistake'?'間違った値':plan==='separate'?'銅が八つ':'なし';
    return [['読めた記録',readable]];
  },[{plan:'same',fault:'shelf'},{plan:'separate',fault:'shelf'},{plan:'separate',fault:'mistake'},{plan:'prior',fault:'mistake'}]);

const lost={loseA:['a'],loseSeal:['p'],loseBoth:['a','b']};
const names={a:'左札',b:'右札',p:'確認札'};
const label=bit=>bit?'印あり':'印なし';
const combinations=[0,1].flatMap(a=>[0,1].map(b=>({a,b,p:a^b})));
const startParity=(caseId='loseA')=>({caseId,guess:{a:0,b:0,p:0},tested:false});
function bitsOf(s){
  return Object.fromEntries(Object.entries(raidValues).map(([key,bit])=>[key,lost[s.caseId].includes(key)?s.guess[key]:bit]));
}
function valid(s){
  return s.tested&&raidValid(bitsOf(s));
}
const parity={
  prompt:'左札と右札のうち、印があるのがちょうど一枚なら、確認札にも印が付きます。左札、確認札、左右両方がなくなる場合で、空いた札の印を変えて照合しよう。左右両方なら、二通りの候補を記してね。',
  controls:{loseA:'左札をなくした場合',loseSeal:'確認札をなくした場合',loseBoth:'左右の札をなくした場合',
    flipA:'左札の候補の印を変える',flipB:'右札の候補の印を変える',flipP:'確認札の候補の印を変える',check:'残った札と照合する'},
  start:startParity,
  send(s,a){
    if(Object.hasOwn(lost,a))return {...startParity(a),note:'なくした札を替えました。'};
    if(a==='check'){
      const next={...s,tested:true};
      return {...next,note:valid(next)?'残った札の印に合います。':'印を照らし合わせると合いません。'};
    }
    const key={flipA:'a',flipB:'b',flipP:'p'}[a];
    if(!lost[s.caseId].includes(key))return {...s,note:'なくした札の候補だけを変えられます。'};
    return {...s,guess:{...s.guess,[key]:1-s.guess[key]},tested:false,note:'なくした札の候補を変えました。'};
  },
  read(s){
    const missing=lost[s.caseId];
    const remaining=Object.keys(names).filter(key=>!missing.includes(key));
    const count=combinations.filter(candidate=>remaining.every(key=>candidate[key]===raidValues[key])).length;
    return [['残った札',remaining.map(key=>names[key]+'は'+label(raidValues[key])).join('、')],
      ...missing.map(key=>['候補の'+names[key],label(s.guess[key])]),
      ['照合の結果',s.tested?(valid(s)?'合った':'合わない'):'まだ照合していない'],['分かる元の組',s.tested?count+'通り':'照合してから確認']];
  },
  checks:{'左札の印を戻した':s=>valid(s)&&s.caseId==='loseA','確認札の印を戻した':s=>valid(s)&&s.caseId==='loseSeal',
    '左に印がなく右に印がある候補':s=>valid(s)&&s.caseId==='loseBoth'&&s.guess.a===0,
    '左に印があり右に印がない候補':s=>valid(s)&&s.caseId==='loseBoth'&&s.guess.a===1},
};

const arrays=measurement('四つの棚に、各100の場所があります。二組の写し、一つの確認札、二つの確認札で置き場所を変え、なくなる棚を二つ選んで読み続けられるか比べよう。',
  [['mode','四つの棚の使い方',{mirrors:'二棚を一組にして写す',one:'確認札一つを分けて置く',two:'確認札二つを分けて置く'}],
    ['loss','なくなる棚',{same:'一組目の二つ',split:'別々の組から一つずつ'}]],({mode,loss})=>{
    const shelves=4;
    const reserved=mode==='one'?1:2;
    const failed=loss==='same'?[0,1]:[0,2];
    const survives=mode==='mirrors'?[[0,1],[2,3]].every(pair=>pair.some(slot=>!failed.includes(slot))):failed.length<=reserved;
    return [['記録に使える量',(shelves-reserved)*100],['読み続けられるか',survives?'読める':'読めない']];
  },[{mode:'mirrors',loss:'same'},{mode:'mirrors',loss:'split'},{mode:'one',loss:'split'},{mode:'two',loss:'split'}]);

const versions=measurement('同じ記録を二つの棚に置いたあと、間違った数を書きました。前の版を別に残さなかった場合と、残した場合で取れる記録を比べよう。',
  [['backup','前の版',{no:'残さなかった',yes:'別の蔵に残した'}]],({backup})=>{
    const saved=backup==='yes'?4:null;
    return [['二つの棚で読める数','どちらも間違った数'],['前の版を読み直す',saved===null?'読めない':'読める'],['戻せた数',saved??'なし']];
  },[{backup:'no'},{backup:'yes'}]);
const raidConditions=changingConditions([copies,arrays,versions]);
const raidEvents=playEvents([parity]);
const raidType=i=>i===1?raidEvents:raidConditions;
const raidIndex=i=>Math.max(0,i-1);

const routes=measurement('道が少しの間だけ閉じるときと、最初に頼んだ蔵そのものが止まるときで、待って送り直す場合と別の蔵へ頼む場合を試そう。',
  [['fault','起きたこと',{road:'道が少しの間だけ閉じた',locker:'最初の蔵が開かなくなった'}],
    ['plan','頼み方',{retry:'道が通れるまで待って送り直す',other:'別の蔵へ頼む'}]],
  ({fault,plan})=>[['注文が届いたか',fault==='road'||plan==='other'?'届いた':'届かなかった']],
  [{fault:'road',plan:'retry'},{fault:'locker',plan:'retry'},{fault:'locker',plan:'other'}]);

const none='まだ届いていない';
const startOrder=()=>({number:4,accepted:null,reply:none,missed:false});
const order={
  prompt:'注文七番で銅を二つ足すよう頼み、返事だけを止めて記そう。同じ札を送り直したら、数を確かめてね。最後に七番のまま足す数を八つに変えた札を送り、違う注文がどう扱われるか調べよう。',
  controls:{send:'注文七番で銅を二つ足す',lose:'返事だけを途中で止める',retry:'同じ注文七番を送り直す',alter:'注文七番で八つを足すと頼む',reset:'注文の前に戻す'},
  start:startOrder,
  send(s,a){
    if(a==='reset')return {...startOrder(),note:'注文の前に戻しました。'};
    if(a==='lose'){
      if(s.accepted===null)return {...s,note:'まだ止める返事がありません。'};
      return {...s,reply:none,missed:true,note:'注文は受付に届きましたが、送り手には返事が届きませんでした。'};
    }
    const amount=a==='alter'?8:2;
    if(s.accepted===null&&a!=='send')return {...s,note:'先に最初の注文を送りましょう。'};
    const reply=s.accepted===null?'注文を記録した':s.accepted===amount?'同じ注文は記録済み':'同じ番号でも中身が違う';
    return {...s,accepted:s.accepted??amount,number:s.accepted===null?s.number+amount:s.number,reply,note:reply+'。'};
  },
  read:s=>[['送り手に届いた返事',s.reply],['台帳の数',s.number]],
  checks:{'返事だけが届かなかった':s=>s.missed&&s.reply===none&&s.number===6,
    '送り直しても数は変わらなかった':s=>s.missed&&s.reply==='同じ注文は記録済み'&&s.number===6,
    '同じ番号で違う内容は拒否された':s=>s.reply==='同じ番号でも中身が違う'&&s.number===6},
};

const repairs=measurement('返事が遅れる、係が止まる、蔵の記録が失われる。困りごとに合う備えを試し、何が再開できるか比べよう。',
  [['fault','困りごと',{late:'返事が遅れている',stalled:'一人の係が止まった',lost:'蔵の記録がなくなった'}],
    ['plan','備え',{retry:'待って送り直す',restart:'止まった係だけ交代させる',backup:'別の蔵の控えを読む'}]],({fault,plan})=>{
    const options={late:{mode:'retry',answer:'返事が届いた'},stalled:{mode:'restart',answer:'止まった係だけ再開した'},lost:{mode:'backup',answer:'控えの時点から再開した'}};
    return [['仕事の返事',options[fault].mode===plan?options[fault].answer:'この備えでは、今の困りごとは残った']];
  },[{fault:'late',plan:'retry'},{fault:'stalled',plan:'restart'},{fault:'lost',plan:'backup'}]);

const costs=measurement('台帳の数は六から八に変わりました。直後に元の蔵が開かなくなったとき、毎回写した控え、送り直すだけの備え、六の時点で取った控えを比べよう。',
  [['plan','普段の備え',{mirror:'毎回別の蔵に写す',retry:'返事がなければ送り直す',backup:'決めた時刻に控えを取る'}]],({plan})=>{
    const options={mirror:{value:8,effort:'書くたびに別の蔵にも届ける'},retry:{value:null,effort:'返事を待ってからやり直す'},backup:{value:6,effort:'控えを取るたびに時間がかかる'}};
    const {value,effort}=options[plan];
    return [['再開時に読めた数',value??'読めない'],['普段から必要なこと',effort]];
  },['mirror','retry','backup'].map(plan=>({plan})));

const orderConditions=changingConditions([routes,repairs,costs]);
const orderEvents=playEvents([order]);
const orderType=i=>i===1?orderEvents:orderConditions;
const orderIndex=i=>Math.max(0,i-1);
export const workshopResilientShelves={
  'workshop-rebuild-one-missing-shelf':{
    prompts:[copies.prompt,parity.prompt,arrays.prompt,versions.prompt],
    start:i=>raidType(i).start(raidIndex(i)),
    controls:i=>raidType(i).controls(raidIndex(i)),
    apply:(s,a,i)=>raidType(i).apply(s,a,raidIndex(i)),
    view:(s,i)=>raidType(i).view(s,raidIndex(i)),
    complete:(i,s)=>raidType(i).complete(raidIndex(i),s),
    pending:(i,s)=>raidType(i).pending(raidIndex(i),s),
  },
  'workshop-send-the-same-order-without-doubling-it':{
    prompts:[routes.prompt,order.prompt,repairs.prompt,costs.prompt],
    start:i=>orderType(i).start(orderIndex(i)),
    controls:i=>orderType(i).controls(orderIndex(i)),
    apply:(s,a,i)=>orderType(i).apply(s,a,orderIndex(i)),
    view:(s,i)=>orderType(i).view(s,orderIndex(i)),
    complete:(i,s)=>orderType(i).complete(orderIndex(i),s),
    pending:(i,s)=>orderType(i).pending(orderIndex(i),s),
  },
};
