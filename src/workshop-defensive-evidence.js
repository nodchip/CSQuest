import {changingConditions,measurement,playEvents} from './workshop-measurements.js';

const warnings={
 paper:{observed:'別の巻物に付いたときに動いた',kind:'巻物に付いて動く印'},
 independent:{observed:'別の台にも、巻物と別に現れた',kind:'台から台へ別々に広がった記録'},
 borrowed:{observed:'便利な道具として貸し出され、使ったあと異常が出た',kind:'別の道具のふりをした記録'},
 blocked:{observed:'突然、預けた帳面を開けなくなった',kind:'帳面を使えなくした結果の記録'},
};
const reports=measurement('港でいくつか異常が見つかり、点検係から控えが届きました。届く前の推測を足さず、点検係が実際に何を見たか一枚ずつ開こう。',
 [['record','点検係が残した控え',{paper:'巻物を開いた時の記録',independent:'離れた台にも出た記録',borrowed:'借りた道具についての記録',blocked:'帳面を開けなくなった記録'}]],({record})=>[
   ['点検係が見たこと',warnings[record].observed],
   ['知らせを残すときの見出し',warnings[record].kind],
 ],Object.keys(warnings).map(record=>({record})));

const restoreSteps={
 move:'異常な掲示を離し、紙の案内に戻す',
 keep:'点検で分かったことを控える',
 restore:'確認した別の資料から新しい掲示を作る',
 validate:'新しい掲示でいつもの案内が読めるか確認する',
};
const restoration={
 prompt:'港の掲示に異常が残っています。旅人へ紙の案内を出し、何が分かったか残してから、新しい掲示で普段の仕事を試そう。',
 controls:restoreSteps,
 start:()=>({steps:[],note:''}),
 send(state,action){
  const next=Object.keys(restoreSteps)[state.steps.length];
  if(next!==action)return {...state,note:'点検と案内を続けるため、まだ先にすることがある。'};
  return {steps:[...state.steps,action],note:restoreSteps[action]+'。'};
 },
 read({steps}){
  return [['旅人への案内',steps.includes('move')?'普段の案内は紙で読める':'異常な掲示がまだ残っている'],
   ['点検に使えるもの',steps.includes('keep')?'異常が起きた場所と時刻の控え':'控えを残していない'],
   ['新しい掲示の動き',steps.includes('validate')?'新しい掲示でも普段の案内を読めた':'まだ検査を終えていない']];
 },
 checks:{'紙で案内を続け、控えを残し、復旧後の動きを確かめる':state=>state.steps.length===4},
};

const integers=Array.from({length:12},(_,i)=>i-1);
const other=['4',2.5,null,[],NaN,Infinity,{}];
const sampleSets={edges:[0,1,8,9],integer:integers,other,all:[...integers,...other]};
const validCount=value=>Number.isInteger(value)&&value>=1&&value<=8;
const inputs=measurement('港は一度に1人から8人までを受け付けます。境目の札、もっと広い数の札、文字や空の札を出し、受け付けた時だけ台帳に一件増えるか数えよう。',
 [['set','受け付け台に渡す札',{edges:'0・1・8・9の札',integer:'−1から10までの整数の札',
  other:'文字、小数、何もない札など七枚',all:'数の札とほかの形の札を全部合わせる'}]],({set})=>{
   const samples=sampleSets[set], added=samples.filter(validCount).length;
   return [['渡した札',samples.length+'枚'],['台帳に足した申し込み',added+'件'],
    ['台帳を変えずに返した申し込み',(samples.length-added)+'件']];
 },Object.keys(sampleSets).map(set=>({set})));

const limits=measurement('控えには今回試した札の全部を書きました。試した範囲が増えた時に、何が言えて、何がまだ言えないか比べよう。',
 [['plan','次の係へ載せる報告',{tested:'使った札、受け付けた条件、まだ試していない範囲',
  sweeping:'どんな札でも正しく扱えるとだけ書く'}]],({plan})=>[
   ['次の係が確かめられること',plan==='tested'?'同じ十九枚で確かめ直せる':'どの札をどんな条件で試したか分からない'],
   ['考え直す余地','旅人が使う本当の札が変われば、また試す'],
 ],[{plan:'tested'},{plan:'sweeping'}]);

const inspect=measurement('伝票の字数を数える道具に、読まれない控えが一枚残っていました。控えを読むだけの場合と、伝票を入れて実際に字数を数える場合を比べよう。',
 [['mode','工房の確認',{read:'仕掛けを動かさず指示の控えを調べる',run:'伝票を入れて仕掛けを動かす'}],
  ['people','頼んだ人数',{one:'1人',eight:'8人',nine:'9人'}]],({mode,people})=>{
   const count={one:1,eight:8,nine:9}[people];
   return [['点検で分かったこと',mode==='read'?'最初に作った控えを後で使う所がない':
      validCount(count)?(4+count*8)+'字を使う':'人数が範囲を越えたので伝票を書かない'],
    ['仕掛けを実際に動かしたか',mode==='run'?'この人数の札を入れた':'まだ人数の札は入れていない']];
 },[{mode:'read',people:'one'},{mode:'run',people:'one'},{mode:'run',people:'eight'},{mode:'run',people:'nine'}]);

const removeUnused=measurement('何にも使わない控えを外しました。点検では控えが消えたこと、伝票を入れる試しでは字数の決まりが変わらないことを確かめよう。',
 [['plan','控えを外した後の確かめ方',{read:'仕掛けが読む控えだけを調べる',run:'読まない控えがなくなったあと、1人・8人・9人を試す'}]],({plan})=>[
   ['指示の控えの見直し','読まれない控えはなくなった'],
   ['伝票に必要な字数',plan==='run'?[1,8,9].map(count=>validCount(count)?4+count*8:0).join('・')+'字':'動かした結果はまだ調べていない'],
 ],[{plan:'read'},{plan:'run'}]);

const shelves=[4,9,2];
const testNumbers={
 valid:[[1,5],[2,2]],
 positions:[[-1,1],[3,1]],
 counts:[[0,0],[0,5]],
};
const take=(form,place,amount)=>{
 const stock=place<0?undefined:form==='new'?shelves.at(place):shelves[place];
 if(stock===undefined||amount<1||amount>stock)return null;
 return stock-amount;
};
const versions=measurement('工房で棚の場所の読み方を手直ししました。前の道具と、新しく整理した道具に、同じ棚番号と個数を入れ、返事に違いがないか確かめよう。',
 [['set','窓口に渡す二枚の札',{valid:'1番から5個、2番から2個',positions:'−1番と3番から1個ずつ',counts:'0番から0個、0番から5個'}]],({set})=>{
  const results=testNumbers[set].map(([place,amount])=>[take('old',place,amount),take('new',place,amount)]);
  const teacher=value=>value===null?'断る':value+'個残る';
  return [['前の返事',results.map(([old])=>teacher(old)).join('、')],['新しい返事',results.map(([,next])=>teacher(next)).join('、')],
    ['二枚分の返事',results.every(([old,next])=>old===next)?'すべて前と同じ':'前と新しい返事が違う']];
 },Object.keys(testNumbers).map(set=>({set})));

const guarantee=measurement('工房の控えには、前と新しい道具に同じ六枚を渡した結果があります。新しい道具が速くなったかも知りたい人に、今回試したことをどう伝えるか決めよう。',
 [['record','持っていく控え',{all:'どんな札でも合うし、仕事も速くなると書く',
  tested:'試した六枚の返事と、速さは計っていないことを書く'}]],({record})=>[
   ['次の人が確認できること',record==='tested'?'六枚の返事が一致したと確認できる':'速さや他の札まで確かめた根拠がない'],
   ['別に試したいこと','使う棚や外の道具を変えたときの動き、仕事にかかる時間'],
 ],[{record:'all'},{record:'tested'}]);

const observations=changingConditions([reports]);
const followUp=playEvents([restoration]);
const observeAndRestore={
 prompts:[...observations.prompts,...followUp.prompts],
 start:stage=>(stage===0?observations:followUp).start(0),
 controls:stage=>(stage===0?observations:followUp).controls(0),
 apply:(state,action,stage)=>(stage===0?observations:followUp).apply(state,action,0),
 complete:(stage,state)=>(stage===0?observations:followUp).complete(0,state),
 pending:(stage,state)=>(stage===0?observations:followUp).pending(0,state),
 view:(state,stage)=>(stage===0?observations:followUp).view(state,0),
};
export const workshopDefensiveEvidence={
 'workshop-classify-reported-malware-behavior-and-rebuild-an-affected-notice-desk':observeAndRestore,
 'workshop-test-bounded-reservation-inputs-and-state-what-the-tests-guarantee':changingConditions([inputs,limits]),
 'workshop-compare-a-clang-static-finding-and-three-dynamic-observations':changingConditions([inspect,removeUnused]),
 'workshop-verify-that-optimized-code-keeps-the-checked-shelf-contract':changingConditions([versions,guarantee]),
};
