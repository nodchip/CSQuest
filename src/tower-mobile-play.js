import {cellularAreas,cellularStep,createCellularTrial} from './cellular-registration.js';
import {roamingAvailable} from './wireless-roaming.js';
import {changingConditions,measurement,playEvents} from './workshop-measurements.js';

const signals=measurement('北の谷と南の谷で、水晶に知らせを送ります。近い谷に同じ音の合図を出す時、遠い谷まで離した時、別の音に変えた時に、受け手が聞き取れるか比べよう。',
 [['gap','二つの谷',{near:'近い',far:'離れている'}],['note','送る音',{same:'同じ高さ',different:'違う高さ'}]],
 ({gap,note})=>{
  const interference=note==='different'?0:gap==='near'?3:1;
  return [['もう一方の谷から混ざった音',interference+'目盛り'],
   ['自分あての合図',interference>2?'重なって聞き取れない':'聞き取れる']];
 },[{gap:'near',note:'same'},{gap:'far',note:'same'},{gap:'near',note:'different'}]);
function seek(name,prompt,checks){
 const keep={detect:'近くに届く塔を探す',register:'今いる区域を帳面に届ける',page:'水晶を呼び出す',reset:'初めから調べる'};
 return {
  prompt,controls:name==='join'?keep:{move:'南の塔まで歩く',...keep},
  start:()=>({cell:createCellularTrial(name),sent:false}),
  send(state,action){
   if(action==='reset')return {cell:createCellularTrial(name),sent:false,note:'はじめの場所に戻った。'};
   if(state.cell.delivered)return {...state,note:'水晶は呼び出しを受け取りました。もう一度試すには初めに戻ります。'};
   const cell=cellularStep(name,state.cell,action);
   return {cell,sent:action==='page',note:cell.message};
  },
  read:({cell})=>[['今いる所',cellularAreas[cell.area]],['帳面にある所',cellularAreas[cell.registered]??'まだない'],
   ['水晶が呼び出されたか',cell.delivered?'返事をした':cell.missed?'前の区域で呼んだため届かなかった':'まだ返事がない'],
   ['作業の控え',cell.message]],
  checks,
 };
}
const join=seek('join','初めて谷へ来た伝令です。塔に今いる所を知らせる前に水晶を呼び出し、次は塔を見つけて帳面に記してから呼び出そう。',{
 '帳面に所がない時の呼び出しを控える':({cell,sent})=>sent&&cell.registered===null,
 '所を届けて呼び出しを受け取る':({cell})=>cell.delivered,
});
const move=seek('move','北の谷にいると帳面に記した伝令が、南まで歩きました。出発前の控えだけを持つ塔はどこで水晶を呼ぶかな。届かなかったら、今いる所を届けてからもう一度呼ぼう。',{
 '移ったことを知らせる前の呼び出しを控える':({cell,sent})=>sent&&cell.missed&&cell.registered==='north',
 '南を届けた後の呼び出しを控える':({cell})=>cell.delivered&&cell.registered==='south',
});
const pages=measurement('帳面には北1と北2を一つの区域として載せています。北1から北2まで歩いた時と、南1まで出た時で、新しい区域を知らせる必要があるか調べよう。',
 [['destination','伝令が着いた所',{north2:'北2',south1:'南1'}]],
 ({destination})=>{
  const north=new Set(['north1','north2']);
  return [['今の帳面が届く所',north.has(destination)?'北の区域の中':'北の区域の外'],
   ['伝令が次にすること',north.has(destination)?'今の控えで待てる':'南に着いたと届ける']];
 },[{destination:'north2'},{destination:'south1'}]);
const forwarding=measurement('水晶を使いながら、北の塔から南の塔へ歩きます。水晶が聞く塔と、知らせを運ぶ道を別々に替え、南に着いたあとどこまで返事が届くか調べよう。',
 [['listen','水晶が使う塔',{a:'北の塔',b:'南の塔'}],['route','知らせを届ける塔',{a:'北まで',b:'南まで'}]],
 ({listen,route})=>[['水晶に届く合図',listen==='b'?'聞こえる':'北の塔は範囲外'],
  ['知らせの行き方',listen===route?'水晶が待つ塔に着く':'水晶を待つ塔が違う'],
  ['南で話せるか',listen==='b'&&route==='b'?'南の塔で続けられる':'南で話せない']],
 [{listen:'a',route:'a'},{listen:'b',route:'a'},{listen:'b',route:'b'}]);
const overlap=measurement('丘から谷へ続く道には、二つの灯台の声がどちらも届く場所があります。丘の灯台を使い続ける場合と、そこで谷の灯台に替える場合を試そう。さらに谷の奥まで進んだ時も比べます。',
 [['place','伝令がいる所',{overlap:'二つの声が届く場所',valley:'谷の奥'}],
  ['tower','使う灯台',{a:'丘の灯台A',b:'谷の灯台B'}]],
 ({place,tower})=>{
  const found=roamingAvailable(place);
  return [['ここで聞ける灯台',found.map(id=>id.toUpperCase()).join('と')],
   ['水晶が返事をできるか',found.includes(tower)?'返事が届く':'範囲を出たので届かない']];
 },[{place:'overlap',tower:'a'},{place:'overlap',tower:'b'},{place:'valley',tower:'a'}]);
const faster=measurement('次に使える灯台を探す手間と、見つけてからつなぐ手間を数えます。近くの灯台が書かれた見取り図と、先に済ませた合図の控えを一つずつ足してみよう。',
 [['map','灯台の見取り図',{none:'持たない',have:'持っていく'}],
  ['record','合図の控え',{none:'持たない',have:'持っていく'}]],
 ({map,record})=>{
  const scan=map==='have'?2:5,connect=record==='have'?2:4;
  return [['探す時間',scan+'刻'],['つなぐ時間',connect+'刻'],['続きが届くまで',scan+connect+'刻']];
 },[{map:'none',record:'none'},{map:'have',record:'none'},{map:'none',record:'have'},{map:'have',record:'have'}]);
const address=measurement('同じ灯台の名前が見えていても、離れた区域へ移ると水晶の届け先の番号を取り直します。番号を保てる場所と、取り直した場所で、前のやり取りの返事が届くか試そう。',
 [['area','次に着いた所',{same:'番号が使える別の灯台',other:'番号を取り直す区域'}]],
 ({area})=>{
  const old=4,current=area==='same'?old:9;
  return [['前の返事の番号',old],['今の水晶の番号',current],
   ['前の返事は使えるか',old===current?'同じ番号で続けられる':'今の番号でつなぎ直す']];
 },[{area:'same'},{area:'other'}]);
const movement=changingConditions([signals,pages,forwarding,overlap,faster,address]);
const call=playEvents([join,move]);
const projection=[
 [movement,0],[call,0],[movement,1],[call,1],
 [movement,2],[movement,3],[movement,4],[movement,5],
];
export const towerMobilePlay={
 prompts:projection.map(([model,i])=>model.prompts[i]),
 start(stage){const [model,i]=projection[stage];return model.start(i);},
 controls(stage){const [model,i]=projection[stage];return model.controls(i);},
 apply(state,action,stage){const [model,i]=projection[stage];return model.apply(state,action,i);},
 view(state,stage){const [model,i]=projection[stage];return model.view(state,i);},
 complete(stage,state){const [model,i]=projection[stage];return model.complete(i,state);},
 pending(stage,state){const [model,i]=projection[stage];return model.pending(i,state);},
};
