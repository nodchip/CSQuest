import {changingConditions,measurement} from './workshop-measurements.js';
import {colorGrid} from './workshop-graphics-experiments.js';

const blue=[113,171,222],gold=[224,179,99],red=[217,111,93],dark=[39,50,64];
const preparation=changingConditions([
  measurement('工房では二つの道案内を旅人に試してもらい、迷った場所だけを控えます。人を招く前に、工房の窓口に計画を見せる決まりです。窓口の返事と旅人の返事の両方を確かめましょう。',[
    ['desk','工房の窓口の返事',{waiting:'まだ計画を見せていない',required:'この計画は許可が要る',ready:'計画に許可が出た'}],
    ['traveler','説明を読んだ旅人の返事',{yes:'試してよい',no:'今回は試さない'}],
  ],({desk,traveler})=>[
    ['旅人を招く準備',desk==='waiting'?'まず窓口に計画を見せる':desk==='required'?'許可が出るまで招かない':'招ける'],
    ['試した記録',desk!=='ready'?'まだ取らない':traveler==='yes'?'迷った場所だけを控えた':'本人が断ったので取らなかった'],
  ],[{desk:'waiting',traveler:'yes'},{desk:'required',traveler:'yes'},{desk:'ready',traveler:'no'},{desk:'ready',traveler:'yes'}],
  ({desk,traveler})=>colorGrid([desk==='ready'?blue:red,traveler==='yes'?blue:red,desk==='ready'&&traveler==='yes'?gold:dark],3,
    '左は窓口、中央は旅人の返事、右は記録。受けた返事と記録の扱いは下に表示します。',22)),
]);
const changeActions={
  amend:'声を残す計画を窓口に見せる',
  explain:'旅人に声を残す目的と渡す先を伝える',
  allow:'旅人から「声を残してよい」と返事を受ける',
  decline:'旅人から「声は残さないで」と返事を受ける',
  share:'声を写す水晶を別の工房へ渡す',
};
function reviseStudy(state,action) {
  const {approved,explained,answer}=state;
  if(action==='amend')return [{...state,approved:true},'窓口は変更を確認し、記した工房にだけ渡してよいと返事をした。'];
  if(action==='explain')return [{...state,explained:true},'旅人は、声を残す理由と受け取る工房を聞いた。'];
  if(action==='allow'||action==='decline'){
    if(!explained)return [state,'声を残す理由と受け取る工房をまだ説明していない。'];
    const next=action==='allow'?'yes':'no';
    return [{...state,answer:next},next==='yes'?'旅人は声を残してよいと答えた。':'旅人は声は残さないでほしいと答えた。'];
  }
  if(!approved)return [state,'声を残す計画について、窓口の返事がまだない。'];
  if(answer!=='yes')return [state,'旅人が声を残すことを選んでいないので、声は渡さなかった。'];
  return [{...state,shared:true},'旅人が了解した工房にだけ、声を写した水晶を渡した。'];
}
const study={
  prompts:[...preparation.prompts,'旅人が迷った場所だけを控えると伝えていました。別の工房から、旅人の声も聞きたいと頼まれました。前の了解のまま渡せるか試し、必要な返事をそろえましょう。'],
  start:stage=>stage===0?preparation.start(0):{approved:false,explained:false,answer:null,shared:false},
  controls:stage=>stage===0?preparation.controls(0):changeActions,
  apply:(state,action,stage)=>stage===0?preparation.apply(state,action,0):reviseStudy(state,action),
  view:(state,stage)=>stage===0?preparation.view(state,0):[
    ['窓口の返事',state.approved?'変更を確認した':'まだ返事がない'],
    ['旅人の返事',state.answer==='yes'?'声を残してよい':state.answer==='no'?'声は残さないでほしい':'まだ返事がない'],
    ['渡した声',state.shared?'了解を受けた工房へ渡した':'渡していない']],
  complete:(stage,state)=>stage===0?preparation.complete(0,state):state.shared,
  pending:(stage,state)=>stage===0?preparation.pending(0,state):state.shared?[]:[
    ...(!state.approved?[changeActions.amend]:[]),...(!state.explained?[changeActions.explain]:[]),
    ...(state.answer!=='yes'?[changeActions.allow]:[]),changeActions.share],
  picture:(stage,state)=>stage===0?preparation.picture(0,state):undefined,
};

const boardTasks={send:'案内を送る',erase:'下書きを捨てかけて戻す',route:'東門への道を調べる'};
const repairs={
  old:{receipt:false,undo:false,names:false},
  receipt:{receipt:true,undo:false,names:false},
  undo:{receipt:false,undo:true,names:false},
  names:{receipt:false,undo:false,names:true},
  all:{receipt:true,undo:true,names:true},
};
function useBoard(task,board) {
  if(task==='send')return ['案内の行方',board.receipt?'送った印が出た':'送ったかどうか画面では分からなかった'];
  if(task==='erase')return ['下書き',board.undo?'捨てる前にやめ、下書きが残った':'確かめる間がなく下書きが消えた'];
  return ['行き先',board.names?'東門と書かれた札を選べた':'「棚の四番」が東門とは分からなかった'];
}
const notice=changingConditions([
  measurement('門の掲示を作りかけました。「送る」「下書きを捨てる」「行き先を探す」を試し、どこで困るか見つけましょう。気づいた箇所だけを直して、同じ作業を繰り返します。',[
    ['task','試すこと',boardTasks],
    ['board','掲示に加えるもの',{old:'作りかけのまま',receipt:'送った印',undo:'捨てる前に取りやめる札',names:'門の名前'}],
  ],({task,board})=>[useBoard(task,repairs[board])],
  [{task:'send',board:'old'},{task:'send',board:'receipt'},{task:'erase',board:'old'},{task:'erase',board:'undo'},
    {task:'route',board:'old'},{task:'route',board:'names'}],({task,board})=>
    colorGrid(Object.keys(boardTasks).map(key=>key!==task?dark:board==='old'?red:blue),3,'左から送る、捨てる、行き先を調べる。作業の結果は下に表示します。',23)),
  measurement('三つの手直しを一つの掲示にまとめ、別の旅人に「東門へ道を送り、不要な下書きは残せるか見て」と頼みます。工房が一か所だけ見た場合と、旅人が最初から通して使った場合を比べましょう。',[
    ['review','確かめる範囲',{one:'工房で送った印を見る',journey:'旅人が最初から通して使う'}],
    ['board','掲示に入れた手直し',{receipt:'送った印だけ',all:'送った印、取りやめる札、門の名前'}],
  ],({review,board})=>(review==='journey'?Object.keys(boardTasks):['send']).map(task=>useBoard(task,repairs[board])),
  [{review:'one',board:'receipt'},{review:'journey',board:'receipt'},{review:'journey',board:'all'}]),
]);

const lanternModels={
  whole:{build:12,replacement:12,power:4,weight:2,spare:2},
  repair:{build:16,replacement:3,power:3,weight:3,spare:0.4},
};
function compareLanterns({lamp,replace='once',supply='smoky'}) {
  const model=lanternModels[lamp];
  const repairs=replace==='once'?1:0;
  const running=8*model.power*(supply==='smoky'?0.5:0.125);
  const embodied=model.build+repairs*model.replacement;
  return {running,embodied,smoke:running+embodied,materials:model.weight+repairs*model.spare};
}
const lampField=['lamp','同じ明るさで八年間ともす灯り',{whole:'壊れたらまるごと取り替える',repair:'壊れたところだけ直す'}];
function lampReadings(settings) {
  const {running,embodied,smoke,materials}=compareLanterns(settings);
  return [['作る・取り替えるときの煙',embodied+'目盛り'],['八年間ともす煙',running+'目盛り'],
    ['煙を合わせると',smoke+'目盛り'],['使った材料の重さ',materials+'重さ札']];
}
const lamps=changingConditions([
  measurement('同じ明るさの灯りを八年間使います。四年目に一度壊れたとして、まるごと替える灯りと、部品だけ替える灯りを比べよう。煙の目盛りと、材料の重さの札は別々に数えます。',[
    lampField,
  ],lampReadings,[{lamp:'whole'},{lamp:'repair'}],settings=>{
    const {running,embodied}=compareLanterns(settings);
    return colorGrid([embodied,running].flatMap((amount,i)=>Array.from({length:12},(_,n)=>n<Math.ceil(amount/2)?i===0?gold:blue:dark)),
      12,'上は作るときと交換の煙、下は八年間ともす煙。一枠は二目盛りまで。正確な数は下に表示します。',15);
  }),
  measurement('八年間壊れない場合もあります。煙の少ない燃料が手に入ったら、作るときと使うときのどちらが大きくなるでしょう。取り替えと燃料を変えて、二つの灯りをもう一度比べます。',[
    lampField,['replace','八年間の取り替え',{none:'一度も取り替えない',once:'四年目に一度取り替える'}],
    ['supply','灯りに使う燃料',{smoky:'今までの燃料',clean:'同じ明るさで煙の少ない燃料'}],
  ],lampReadings,[{lamp:'whole',replace:'none',supply:'smoky'},{lamp:'repair',replace:'none',supply:'smoky'},
    {lamp:'whole',replace:'none',supply:'clean'},{lamp:'repair',replace:'once',supply:'clean'}]),
]);

const travelers=[
  {name:'昼に広場へ来られる',count:16,day:true,crystal:false},
  {name:'夜に水晶を使える',count:12,day:false,crystal:true},
  {name:'夜に水晶が届かない里にいる',count:7,day:false,crystal:false},
];
function takeEntries({day,crystal,paper}) {
  return travelers.map(group=>({...group,entered:day==='open'&&group.day||crystal==='open'&&group.crystal||paper==='open'}));
}
const signup=changingConditions([
  measurement('祭りの申し込みを、昼の広場だけで受け付けています。夜に水晶でも受け付ける案が来ました。水晶の合図が届かない里には、宿屋に紙を預ける案もあります。どの人が申し込めるか数えましょう。',[
    ['day','昼の広場',{open:'受け付ける',shut:'受け付けない'}],
    ['crystal','夜の水晶',{shut:'受け付けない',open:'受け付ける'}],
    ['paper','宿屋の紙',{shut:'置かない',open:'預けられる'}],
  ],settings=>{
    const groups=takeEntries(settings);
    return [...groups.map(row=>[row.name,(row.entered?row.count:0)+'人が申し込める']),
      ['合わせて',groups.reduce((sum,row)=>sum+(row.entered?row.count:0),0)+'人が申し込める']];
  },[{day:'open',crystal:'shut',paper:'shut'},{day:'open',crystal:'open',paper:'shut'},{day:'open',crystal:'open',paper:'open'}],
  settings=>colorGrid(takeEntries(settings).map(row=>row.entered?blue:red),3,
    '左は昼の広場、中央は夜に水晶が届く場所、右は水晶が届かない里の人。人数は下に表示します。',23)),
  measurement('旅人は、祭りの時刻が変わったら知らせてほしいと連絡先を書きました。次の催しにも同じ先に案内を出そうという声が出ました。用途と返事を変えて、どの知らせが本人に届くか試します。',[
    ['purpose','送りたい知らせ',{festival:'申し込んだ祭りの時刻変更',future:'次の催しの案内'}],
    ['answer','次の催しについて受けた返事',{none:'まだ尋ねていない',yes:'案内を受け取ってよい',withdraw:'先に受け取ると答えたが、あとで取り消した'}],
  ],({purpose,answer})=>{
    const send=purpose==='festival'||answer==='yes';
    return [['旅人への知らせ',send?'連絡先に送った':'連絡先には送らなかった'],
      ['今回の祭りの申込欄','そのまま残った']];
  },[{purpose:'festival',answer:'none'},{purpose:'future',answer:'none'},{purpose:'future',answer:'yes'},{purpose:'future',answer:'withdraw'}]),
]);

export const workshopFieldStudyExperiments={
  'workshop-check-the-rules-before-recruiting-travelers-for-a-study':study,
  'workshop-inspect-a-notice-prototype-with-three-usability-heuristics':notice,
  'workshop-measure-energy-and-materials-across-two-repair-lifetimes':lamps,
  'workshop-check-whom-a-signup-design-excludes-and-what-people-consented-to':signup,
};
