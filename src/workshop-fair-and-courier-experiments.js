import {changingConditions,measurement} from './workshop-measurements.js';
import {workshopCanvasPicture as picture} from './workshop-observation-charts-experiments.js';

const tools=['tool','動かす道具',{weather:'空を映す球',listen:'声を書き取る箱',proof:'図形のひもを結ぶ台'}];
const settings=['place','見本を取った場所',{fair:'展示の見本',field:'谷、港、別の図形の見本'}];

function judge(tool,place){
  if(tool==='weather'){
    const guess=place==='fair'?[5,7,8]:[1,2,2];
    const actual=place==='fair'?[5,8,8]:[1,6,7];
    const error=actual.reduce((sum,value,i)=>sum+Math.abs(value-guess[i]),0);
    return [['球が予想した雨',guess.join('・')],['あとで量った雨',actual.join('・')],['雨の差の合計',error+'目盛り']];
  }
  if(tool==='listen'){
    const expected=['青い','ひもを','棚へ'];
    const heard=place==='fair'?expected:['白い','ひもを','池へ'];
    const mistakes=heard.filter((word,i)=>word!==expected[i]).length;
    return [['箱が書き取った言葉',heard.join(' ')],['係が実際に伝えた言葉',expected.join(' ')],['違っていた言葉',mistakes+'か所']];
  }
  const equalPairs=place==='fair'?[[0,1],[1,2]]:[[0,1],[1,3]];
  const linked=[0];
  for(const color of linked){
    for(const pair of equalPairs){
      if(!pair.includes(color))continue;
      const other=pair.find(value=>value!==color);
      if(!linked.includes(other))linked.push(other);
    }
  }
  return [['確かめた等しさ',equalPairs.map(pair=>pair.map(i=>['赤','青','金','白'][i]).join('＝')).join('、')],
    ['赤と金が同じ長さか',linked.includes(2)?'途中のひもで確かめられた':'台のひもだけでは確かめられない']];
}
const display=measurement('球には昨日の空の記録、箱には係の声、台には長さの分かるひもを渡します。三つの道具を動かして、何が返り、何と比べれば確かめられるか見てね。',
  [tools],
  ({tool})=>judge(tool,'fair'),
  [{tool:'weather'},{tool:'listen'},{tool:'proof'}],
  ({tool})=>picture('選んだ展示の道具と確かめた記録',ctx=>{
    ctx.fillStyle={weather:'#94b6ce',listen:'#d9b17a',proof:'#a5c2ac'}[tool];ctx.fillRect(27,49,292,72);
    ctx.fillStyle='#274337';ctx.fillText(tools[2][tool],39,74);
    ctx.fillText(judge(tool,'fair').at(-1).join('　'),39,101);
  }));

const training=measurement('球の雨の見積もりを作り直します。係が書いた「弱い雲なら二目盛り」という決まりと、過去に見た弱い雲の雨の量から目安を作る仕組みを比べます。覚えさせる記録も替えてみよう。',
  [['mode','球に渡す決まり',{fixed:'係が書いた決まり',learn:'記録から目安を作る'}],
    ['samples','過去の弱い雲のときの雨',{plain:'一・二・三目盛り',valley:'四・五・六目盛り'}]],
  ({mode,samples})=>{
    const past=samples==='plain'?[1,2,3]:[4,5,6];
    const forecast=mode==='fixed'?2:past.reduce((sum,value)=>sum+value,0)/past.length;
    return [['弱い雲を見たときの予想',forecast+'目盛り']];
  },
  [{mode:'fixed',samples:'valley'},{mode:'learn',samples:'plain'},{mode:'learn',samples:'valley'}]);

const trials=measurement('道具を展示の外へ持っていきます。谷の雨、騒がしい港の声、見本と違う図形を使い、展示でうまくいった道具がどこで困るか確かめよう。',
  [tools,settings],
  ({tool,place})=>judge(tool,place),
  [{tool:'weather',place:'fair'},{tool:'weather',place:'field'},{tool:'listen',place:'field'},{tool:'proof',place:'field'}]);

const roles=['mode','人形に任せる仕事',{alone:'道を決めて出発する',exception:'道が不明なら係に尋ねる',shared:'人形も係も調べ直しを頼める'}];
const suggest=measurement('配達人形は西の道を選びました。そこへ、通れるか分からないという知らせが届きます。人形に任せる範囲を変え、係が東の道を提案したときの出発を確かめよう。',
  [roles],
  ({mode})=>{
    const acceptsOffer=mode==='shared';
    const review=mode==='exception';
    return [['人形が先にしたこと',review?'係に通行を尋ねた':'西の道を選んだ'],
      ['係からの提案',acceptsOffer?'東の道を調べた':review?'確認を頼まれて東を勧めた':'後から帳面で確認した'],
      ['配達人形が向かった道',mode==='alone'?'西':'東']];
  },
  [{mode:'alone'},{mode:'exception'},{mode:'shared'}],
  ({mode})=>picture('配達人形と係が道を決める流れ',ctx=>{
    const path=mode==='alone'?'人形 → 西へ':mode==='exception'?'人形 → 係に聞く → 東へ':'係 → 東を提案 → 人形が調べる';
    ctx.fillStyle='#a4c2b1';ctx.fillRect(24,47,308,60);
    ctx.fillStyle='#274337';ctx.fillText(path,34,83);
  }));

const old={west:[1,0],east:[0,1]};
const routes=['route','新しく試した道',{west:'西の道',east:'東の道'}];
const updateScore=measurement('荷が届くと一点、届かなければ零点です。配達の結果を一つずつ帳面に足し、次に使う届けやすさの目安がどう変わるか確認しよう。',
  [routes,['success','新しい配達の結果',{1:'荷が届いた',0:'荷が届かなかった'}]],
  ({route,success})=>{
    const scores=[...old[route],Number(success)];
    const points=scores.reduce((sum,value)=>sum+value,0);
    return [['今までの記録',old[route].join('・')],['今回も足した記録',scores.join('・')],['届いた回数',points+'回／'+scores.length+'回']];
  },
  [{route:'west',success:1},{route:'east',success:0},{route:'east',success:1}]);

const resurvey=measurement('雨で西の橋が閉じたあと、道の届けやすさを調べ直します。同じ西ばかりを記録する場合と、荷を持たず見回りの係と東も試す場合で、どこまで分かるかな。',
  [['plan','係と確かめる道',{west:'西だけを確かめる',both:'西と東を確かめる'}]],
  ({plan})=>{
    const recent={west:[0,0],east:plan==='both'?[1,1]:[]};
    return [['雨のあとの西',recent.west.join('・')],['雨のあとの東',recent.east.length?recent.east.join('・'):'まだ記録がない'],
      ['次の荷の案内',recent.east.includes(1)?'見回りで通れた東へ':'別の道を確認してから預かる']];
  },
  [{plan:'west'},{plan:'both'}]);

export const workshopFairAndCourierExperiments={
  'workshop-match-three-ai-research-examples-to-their-tasks':changingConditions([display,training,trials]),
  'workshop-share-the-route-decision-and-learn-from-deliveries':changingConditions([suggest,updateScore,resurvey]),
};
