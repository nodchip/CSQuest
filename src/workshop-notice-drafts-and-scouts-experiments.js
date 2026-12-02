import {changingConditions,measurement} from './workshop-measurements.js';
import {workshopCanvasPicture as picture} from './workshop-observation-charts-experiments.js';

const words={start:[['開ける',60],['閉じる',30],['見張る',10]],open:[['。',20],['前に',50],['時',30]],close:[['。',50],['まで',30],['時',20]]};
const formatter=number=>String(Number(number.toFixed(2)));
const continuation=measurement('書庫の道具に「門を」まで書いた札を渡します。前の言葉までしかない控えと、一語足した控えを読み込ませ、次に続ける言葉を比べよう。',
  [['prefix','書きかけの知らせ',{start:'門を',open:'門を開ける',close:'門を閉じる'}]],
  ({prefix})=>words[prefix].map(([word,weight])=>['次の候補「'+word+'」',weight+'%']),
  [{prefix:'start'},{prefix:'open'},{prefix:'close'}],
  ({prefix})=>picture('書きかけの知らせに続く言葉の割合',ctx=>{
    for(const [i,[word,weight]] of words[prefix].entries()){
      const y=28+i*41;
      ctx.fillStyle='#a3bdad';ctx.fillRect(103,y,weight*3.2,25);
      ctx.fillStyle='#274337';ctx.fillText(word,29,y+17);ctx.fillText(weight+'%',112,y+17);
    }
  }));

const draws=['roll','袋から引いた数',{20:'20番',70:'70番',99:'99番'}];
function drawWord(mode,roll){
  const weights=words.start.map(([,weight],i)=>mode==='winner'?Number(i===0):mode==='favor'?weight**2:weight);
  const total=weights.reduce((sum,value)=>sum+value,0);
  const shares=weights.map(weight=>100*weight/total);
  let remaining=Number(roll);
  const chosen=shares.findIndex(share=>(remaining-=share)<=0);
  return {shares,word:words.start[chosen][0]};
}
const pick=measurement('一番有力な言葉だけを使う方法と、候補を袋から引く方法を試します。袋に入れる札の割合を元のままにする場合と、有力な候補をさらに増やす場合で、同じ番号でも取り出す語が変わるかな。',
  [['mode','言葉の取り方',{winner:'一番有力な言葉だけ',normal:'元の割合で引く',favor:'有力な言葉の割合を増やして引く'}],draws],
  ({mode,roll})=>{
    const {shares,word}=drawWord(mode,roll);
    return [['「開ける」の札の割合',formatter(shares[0])+'%'],['取り出した言葉',word]];
  },
  [{mode:'winner',roll:70},{mode:'normal',roll:70},{mode:'favor',roll:70},{mode:'favor',roll:99}]);

const draft={east:'日暮れまで開く',west:'夕方に開く'},ledger={east:'点検のため終日閉鎖'};
const check=measurement('道具が作った下書きには、東の門も西の門も開くとあります。下書きだけを読む場合と台帳を照らす場合で、掲示できることが変わるか試そう。',
  [['gate','確かめる門',{east:'東の門',west:'西の門'}],['check','掲示の前に使う控え',{draft:'下書きだけ',ledger:'門番の台帳も確認'}]],
  ({gate,check})=>{
    const record=ledger[gate];
    const checked=check==='ledger';
    return [['下書き',draft[gate]],['台帳から分かること',checked?(record??'西の門の知らせは未着'):'台帳を開いていない'],
      ['掲示する案内',checked?(record??'いまは開く時刻が分からない'):draft[gate]]];
  },
  [{gate:'east',check:'draft'},{gate:'east',check:'ledger'},{gate:'west',check:'ledger'}]);

const trails={clear:['平地','平地','平地'],stone:['平地','岩','平地']};
const route=['route','模型の地面',{clear:'岩のない道',stone:'途中に岩がある道'}];
function scout(route,style){
  let ticks=0,stops=0;
  const actions=[];
  for(const tile of trails[route]){
    if(style==='stop'){ticks++;stops++;}
    if(tile==='岩'){actions.push('脇へ回る');ticks+=2;}
    else{actions.push('前へ進む');ticks++;}
  }
  return {ticks,stops,actions};
}
const rover=measurement('人が地図の先に行き先を置きました。道の見回り車は左右の景色を照らして岩を見つけ、車輪で脇へ回ります。止まって景色を読み取る車と、進みながら読む車を試そう。',
  [route,['style','景色の読み取り方',{stop:'いったん止まって読む',moving:'進みながら読む'}]],
  ({route,style})=>{
    const {ticks,stops,actions}=scout(route,style);
    return [['車が通った道',actions.join(' → ')],['景色を読むために止まった回数',stops+'回'],['行き先に着くまで',ticks+'刻み']];
  },
  [{route:'clear',style:'stop'},{route:'stone',style:'stop'},{route:'stone',style:'moving'}],
  ({route,style})=>picture('見回り車の足取り',ctx=>{
    for(const [i,action] of scout(route,style).actions.entries()){
      const x=29+i*106;
      ctx.fillStyle=action==='脇へ回る'?'#cdab80':'#98baaa';ctx.fillRect(x,59,95,39);
      ctx.fillStyle='#274337';ctx.fillText(action,x+9,84);
    }
    ctx.fillText(style==='stop'?'区画ごとに止まった':'進みながら景色を読んだ',31,133);
  }));

const floating=measurement('天井の手すりへ飛ぶ見回り箱を試します。部屋の模様から位置を確かめ、羽根で空気を押して移動し、手すりを腕でつかんで止まります。外す部品を替えて、どこまでできるか見よう。',
  [['parts','箱につける部品',{all:'位置を読む目・羽根・腕',noImage:'羽根と腕だけ',noHand:'位置を読む目と羽根だけ'}]],
  ({parts})=>{
    const located=parts!=='noImage';
    const moved=located;
    const latched=moved&&parts!=='noHand';
    return [['手すりまでの位置',located?'模様から分かった':'分からず、その場で待った'],
      ['見回り箱',moved?'羽根を動かして手すりに近づいた':'移動の合図を出さなかった'],
      ['手すり',latched?'腕でつかんだ':moved?'腕がなく、つかめなかった':'届いていない']];
  },
  [{parts:'all'},{parts:'noImage'},{parts:'noHand'}]);

const readings={far:{echo:'三目盛り先',flash:'光は変わらない',touch:'まだ触れていない'},blink:{echo:'返る音が弱く、距離が分からない',flash:'右で光が変わった',touch:'まだ触れていない'},grasp:{echo:'すぐ手前',flash:'光は変わらない',touch:'指に当たった'}};
const signals=measurement('離れた石、右で光る札、指でつまむ荷を試します。音の返り、光の変化、指の感触をそれぞれ確かめ、欲しい知らせを読める部品を探そう。',
  [['scene','試すもの',{far:'離れた石',blink:'右で光る札',grasp:'指でつまんだ荷'}],
    ['kind','見る手掛かり',{echo:'返ってくる音',flash:'光の変化',touch:'指の感触'}]],
  ({scene,kind})=>[['確かめられたこと',readings[scene][kind]]],
  [{scene:'far',kind:'echo'},{scene:'blink',kind:'echo'},{scene:'blink',kind:'flash'},{scene:'grasp',kind:'touch'}]);

export const workshopNoticeDraftsAndScoutsExperiments={
  'workshop-choose-how-to-generate-a-notice-and-check-what-it-claims':changingConditions([continuation,pick,check]),
  'workshop-choose-the-sensors-and-motion-for-two-real-robot-tasks':changingConditions([rover,floating,signals]),
};
