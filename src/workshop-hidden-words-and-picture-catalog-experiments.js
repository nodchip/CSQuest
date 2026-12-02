import {changingConditions,measurement} from './workshop-measurements.js';
import {workshopCanvasPicture as picture} from './workshop-observation-charts-experiments.js';

const past=[{name:'前の札',points:Math.log(3),value:10},{name:'今の札',points:0,value:2},{name:'次の札',points:Math.log(9),value:20}];
const decimal=value=>String(Number(value.toFixed(3)));
function measureWeights(mask){
  const active=mask==='hide'?past.slice(0,2):past;
  const likelihoods=active.map(card=>Math.exp(card.points));
  const total=likelihoods.reduce((sum,value)=>sum+value,0);
  return active.map((card,i)=>({...card,share:likelihoods[i]/total}));
}
const mask=measurement('伝言を左から読みます。札をどれくらい手掛かりにするかを割合に直して、札の数を合わせます。まだ届いていない次の札まで見えていたとしたら、結果はどう変わるかな。',
  [['mask','次の札',{hide:'伏せたまま読む',show:'先に開いて読む'}]],
  ({mask})=>{
    const cards=measureWeights(mask);
    return [...cards.map(card=>[card.name+'を使う割合',decimal(card.share*100)+'%']),
      ['合わせた数',decimal(cards.reduce((sum,card)=>sum+card.share*card.value,0))]];
  },
  [{mask:'hide'},{mask:'show'}],
  ({mask})=>picture('今の札と、参照した札の割合',ctx=>{
    for(const [i,card] of measureWeights(mask).entries()){
      const y=31+i*39;
      ctx.fillStyle='#a5c3af';ctx.fillRect(108,y,card.share*211,25);
      ctx.fillStyle='#274337';ctx.fillText(card.name,28,y+18);
      ctx.fillText(decimal(card.share*100)+'%',112,y+18);
    }
  }));
const messages={mina:['ミナ','から','ユリ'],yuri:['ユリ','から','ミナ']};
const position=measurement('同じ三枚の札で、先頭の名前を入れ替えます。名前の控えだけで比べる場合と、どの場所に置いたかも控える場合で、二つの伝言を見分けられるか試そう。',
  [['mode','帳面に残す手掛かり',{letters:'札に書いた言葉だけ',places:'言葉と札の位置'}]],
  ({mode})=>{
    const entries=Object.values(messages).map(words=>mode==='letters'?[...words].sort():words.map((word,i)=>(i+1)+'番の'+word));
    return [['ミナが先の控え',entries[0].join('・')],['ユリが先の控え',entries[1].join('・')],
      ['二つの控え',entries[0].every((word,i)=>word===entries[1][i])?'同じになった':'区別できた']];
  },
  [{mode:'letters'},{mode:'places'}]);
const combine=measurement('二人の係が札を読みました。一人は送り手の印を二つ、もう一人は受け手の印を三つ見つけました。二人の控えを重ね、もとの一つの印も残して、次に使う数を確かめよう。',
  [['method','重ねる控え',{same:'送り手の控えを二枚',separate:'送り手と受け手の控え'}],
    ['keep','もとの印',{discard:'取り除く',keep:'残す'}]],
  ({method,keep})=>{
    const notes=method==='same'?[2,2]:[2,3];
    return [['二枚の控えの数',notes.join('・')],['次に使う数',notes.reduce((sum,value)=>sum+value,keep==='keep'?1:0)]];
  },
  [{method:'same',keep:'discard'},{method:'separate',keep:'discard'},{method:'separate',keep:'keep'}]);

const images=[
  {name:'橋の灯',values:[2,2,0],traits:['橋','灯']},
  {name:'室内の強い灯',values:[4,0,0],traits:['灯']},
  {name:'青い橋と舟',values:[0,2,2],traits:['橋','舟']},
];
const dot=(a,b)=>a.reduce((sum,value,i)=>sum+value*b[i],0);
const similarity=(a,b)=>dot(a,b)/(Math.hypot(...a)*Math.hypot(...b));
function pictureScores(mode){
  const query=[1,1,0];
  const metric=mode==='raw'?dot:similarity;
  return images.slice(0,2).map(image=>metric(image.values,query));
}
const compare=measurement('「灯のある橋」と書いた札と、二枚の絵を比べます。灯と橋の手掛かりを二つの数にし、そのまま掛け合わせた点と、絵の数の大きさも考えて調整した点を見よう。',
  [['mode','絵と説明の比べ方',{raw:'同じ手掛かりどうしを掛けて足す',angle:'数の大きさで調整する'}]],
  ({mode})=>{
    const scores=pictureScores(mode);
    return [[images[0].name,decimal(scores[0])],[images[1].name,decimal(scores[1])],
      ['上に並ぶ絵',scores[0]===scores[1]?'二枚は同点':images[0].name]];
  },
  [{mode:'raw'},{mode:'angle'}],
  ({mode})=>picture('二枚の絵と説明の照らし合わせ',ctx=>{
    const scores=pictureScores(mode);
    for(const [i,score] of scores.entries()){
      const x=28+i*154;
      ctx.fillStyle=i?'#cab99f':'#a4c3cb';ctx.fillRect(x,35,138,75);
      ctx.fillStyle='#7d6449';
      if(i)ctx.fillRect(x+35,87,69,18);
      else{
        ctx.beginPath();ctx.arc(x+69,98,37,Math.PI,2*Math.PI);ctx.strokeStyle='#7d6449';ctx.lineWidth=6;ctx.stroke();
      }
      ctx.fillRect(x+63,55,12,25);
      ctx.fillStyle='#f6d58f';ctx.fillRect(x+66,59,6,12);
      ctx.fillStyle='#274337';ctx.fillText(images[i].name+' '+decimal(score),x+3,132);
    }
  }));

const learn=measurement('書庫の帳面に、橋の灯と棚の油差しの絵、それぞれの説明があります。説明の手掛かりを少しだけ絵に近づけ、元の組を渡す場合と逆に組む場合で、橋の説明がどちらの絵に近づくか比べよう。',
  [['pairs','絵と説明の組み方',{right:'元の説明と組にする',swapped:'説明を入れ替える'}]],
  ({pairs})=>{
    const drawings=[[1,0],[0,1]];
    const answer=drawings[pairs==='right'?0:1];
    const learned=[0.5,0.5].map((value,i)=>(value+answer[i])/2);
    return [['橋の説明と橋の絵の近さ',decimal(similarity(learned,drawings[0]))],
      ['橋の説明と油差しの絵の近さ',decimal(similarity(learned,drawings[1]))]];
  },
  [{pairs:'right'},{pairs:'swapped'}]);

const verify=measurement('「青い橋の下に舟」の絵を探します。初めの棚には川の橋と室内の灯の絵しかありません。先頭の絵で実際に舟が見えるか調べ、舟を描いた絵を棚に加えてもう一度探そう。',
  [['shelf','探す棚',{old:'元の二枚だけ',added:'舟の絵を加えた三枚'}]],
  ({shelf})=>{
    const query=[0,1,1];
    const candidates=images.slice(0,shelf==='old'?2:3).map(image=>({...image,score:similarity(image.values,query)})).sort((a,b)=>b.score-a.score);
    const best=candidates[0];
    return [['説明に最も近い絵',best.name],['先頭の絵に舟があるか',best.traits.includes('舟')?'舟が描かれている':'舟は描かれていない']];
  },
  [{shelf:'old'},{shelf:'added'}]);

export const workshopHiddenWordsAndPictureCatalogExperiments={
  'workshop-use-the-right-earlier-words-with-masked-attention':changingConditions([mask,position,combine]),
  'workshop-match-a-description-to-a-picture-without-using-a-fixed-image-label':changingConditions([compare,learn,verify]),
};
