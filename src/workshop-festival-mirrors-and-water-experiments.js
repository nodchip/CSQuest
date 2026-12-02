import {changingConditions,measurement,playEvents} from './workshop-measurements.js';
import {workshopCanvasPicture} from './workshop-observation-charts-experiments.js';

const paths={steady:[4,4,4,4],uneven:[4,2,2,4]};
function watchGame(path,quality){
  let ready=2,paused=0;
  const pictures=paths[path].map(rate=>{
    const detailed=quality==='detail'||rate>=4;
    const delivery=(detailed?8:4)/rate;
    paused+=Math.max(0,delivery-ready);
    ready=Math.max(0,ready-delivery)+2;
    return detailed?'細かな絵':'簡単な絵';
  });
  return {pictures,paused};
}
const delivery=measurement('離れた村へ、競技の絵を二拍ずつに区切って送ります。村では先に届いた二拍分を映しながら、続きを待ちます。光の道が細くなったとき、細かな絵を送り続ける場合と、小さな絵に替える場合を比べよう。実況の札が絵に合うかも確かめよう。',
  [['path','光の道',{steady:'ずっと広い',uneven:'途中で細くなる'}],
   ['quality','送る絵',{detail:'いつも細かな絵',adapt:'細い道では簡単な絵'}],
   ['caption','実況の札を添える場面',{same:'選手がゴールに着く絵',offset:'その次の絵'}]],
  ({path,quality,caption})=>{
    const {pictures,paused}=watchGame(path,quality);
    const finish=3,report=caption==='same'?finish:finish+1;
    return [['届いた絵',pictures.join(' → ')],['絵が止まって待った時間',paused+'拍'],
      ['ゴールの絵',finish+'番目'],['ゴールを知らせる札',report+'番目の絵'+(finish===report?'と同時':'で表示')]];
  },
  [{path:'steady',quality:'detail',caption:'same'},{path:'uneven',quality:'detail',caption:'same'},
    {path:'uneven',quality:'adapt',caption:'offset'},{path:'uneven',quality:'adapt',caption:'same'}]);

const villageCopies=measurement('四つの村で二百五十人ずつ競技を見ます。会場が一人ずつに送る場合と、各村の写し場へ一度送って村で増やす場合を比べよう。一つの村で細かな絵と簡単な絵の両方が必要なときも試そう。',
  [['route','写しを作る場所',{direct:'会場だけ',villages:'各村にも写し場がある'}],
   ['demand','観客が頼む絵',{same:'全員が同じ絵',mixed:'各村で細かな絵と簡単な絵に分かれる'}]],
  ({route,demand})=>{
    const viewers=4*250;
    const origin=route==='direct'?viewers:4*(demand==='same'?1:2);
    return [['観客が受け取る枚数',viewers+'枚'],['会場が送り出す枚数',origin+'枚'],
      ['村の写し場が増やす枚数',route==='direct'?'写し場なし':(viewers-origin)+'枚']];
  },
  [{route:'direct',demand:'same'},{route:'villages',demand:'same'},{route:'villages',demand:'mixed'}]);

const practice={source:6,west:2,east:4};
const newValley={source:6,west:5,east:1};
const lower=map=>['west','east'].filter(name=>map[name]<map.source).sort((a,b)=>map[a]-map[b])[0];
const side={west:'西',east:'東'};
function confirmWater(map,guess){
  if(!guess)return '道を予想してから水を流そう。';
  const destination=lower(map);
  if(guess===destination)return '予想どおり'+side[guess]+'へ流れた。';
  return '予想は'+side[guess]+'だったが、水は'+side[destination]+'へ流れた。';
}
const cooperation={
  prompt:'高い所から水を流し、低いほうの道へ送る遊びです。印を置く人が高さを知らせ、もう一人が道を予想します。光の地図と、文字で高さを読める札の地図の両方で遊び、途中で役を交代しよう。',
  controls:{overlay:'光の地図を広げる',cards:'札の地図を広げる',mark:'印を置いて高さを伝える',
    west:'西へ流れると予想する',east:'東へ流れると予想する',pour:'水を流す',swap:'印を置く役と予想する役を交代する'},
  start:()=>({mode:null,swap:false,marked:false,guess:null,poured:false,note:''}),
  send(state,action){
    switch(action){
      case 'overlay':
      case 'cards':return {...cooperation.start(),mode:action,swap:state.swap,note:'地図を広げた。'};
      case 'swap':return {...cooperation.start(),mode:state.mode,swap:!state.swap,note:'役を交代した。'};
      case 'mark':return state.mode?{...state,marked:true,guess:null,poured:false,note:'西と東に高さの印を置いた。'}:{...state,note:'先に地図を広げよう。'};
      case 'west':
      case 'east':return state.marked?{...state,guess:action,poured:false,note:side[action]+'へ流れると予想した。'}:{...state,note:'相手から高さを聞いてから予想しよう。'};
      case 'pour':return {...state,poured:Boolean(state.guess),note:confirmWater(practice,state.guess)};
    }
  },
  read:({swap,marked,guess,note})=>[['印を置く人',swap?'ノノ':'旅人'],['予想する人',swap?'旅人':'ノノ'],
    ['水が出る場所',practice.source+'目盛り'],['西と東の高さ',marked?practice.west+'・'+practice.east+'目盛り':'まだ聞いていない'],
    ['水の行き先の予想',side[guess]??'まだ決めていない'],['したこと',note]],
  draw:({mode,marked,poured})=>mode==='overlay'?workshopCanvasPicture('練習の谷に置いた高さの印',ctx=>{
    ctx.strokeStyle='#655743';ctx.beginPath();ctx.moveTo(65,125);ctx.lineTo(160,32);ctx.lineTo(256,91);ctx.stroke();
    ctx.fillStyle='#244b46';ctx.fillText('水門 6',139,23);ctx.fillText(marked?'西 2':'西',61,147);ctx.fillText(marked?'東 4':'東',227,117);
    if(poured){ctx.strokeStyle='#34718a';ctx.lineWidth=4;ctx.beginPath();ctx.moveTo(160,37);ctx.lineTo(65,130);ctx.stroke();}
  }):undefined,
  checks:{
    '光の地図で予想どおりに流れたところを記す':s=>s.mode==='overlay'&&s.poured&&s.guess===lower(practice),
    '役を交代し、札の地図で予想どおりに流れたところを記す':s=>s.mode==='cards'&&s.swap&&s.poured&&s.guess===lower(practice),
  },
};

const transfer={
  prompt:'今度は初めて来た谷です。早く予想すると点が入ります。練習と同じ道をすぐに選ぶ場合と、地面の高さを確かめてから選ぶ場合を比べよう。',
  controls:{race:'点を取る試し方に戻す',study:'高さを確かめる試し方に替える',
    west:'西へ流れると予想する',east:'東へ流れると予想する',pour:'水を流す'},
  start:()=>({readMap:false,guess:null,poured:false,note:''}),
  send(state,action){
    if(action==='race'||action==='study')return {...transfer.start(),readMap:action==='study',note:action==='study'?'新しい谷の高さを測った。':'早く予想すると点が入る。'};
    if(action==='pour')return {...state,poured:Boolean(state.guess),note:confirmWater(newValley,state.guess)};
    return {...state,guess:action,poured:false,note:side[action]+'へ流れると予想した。'};
  },
  read:({readMap,guess,note})=>[['新しい谷の西と東',readMap?newValley.west+'・'+newValley.east+'目盛り':'高さを測っていない'],
    ['速さの点',guess&&!readMap?'1点':'0点'],['したこと',note]],
  checks:{
    '点を取り、前と同じ予想が外れるところを記す':s=>!s.readMap&&s.poured&&s.guess===lower(practice),
    '新しい谷の高さを使い、水の行き先を当てて記す':s=>s.readMap&&s.poured&&s.guess===lower(newValley),
  },
};

export const workshopFestivalMirrorsAndWaterExperiments={
  'workshop-distribute-a-guild-tournament-stream-with-segments-variants-and-edge-caches':changingConditions([delivery,villageCopies]),
  'workshop-combine-a-new-platform-affordance-with-accessible-cooperative-learning-rules':playEvents([cooperation,transfer]),
};
