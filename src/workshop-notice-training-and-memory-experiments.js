import {changingConditions,measurement} from './workshop-measurements.js';
import {workshopCanvasPicture as picture} from './workshop-observation-charts-experiments.js';

const models=[
  {name:'甲',words:['橋','川'],team:'水路の係'},
  {name:'乙',words:['川','霧'],team:'水路の係'},
  {name:'丙',words:['灯','灯','油'],team:'灯りの係'},
  {name:'丁',words:['灯','芯'],team:'灯りの係'},
];
const arriving={river:['橋','霧'],light:['油','芯']};
const round=value=>String(Number(value.toFixed(3)));
const weights=records=>{
  const vocabulary=new Set(records.flat());
  return [...vocabulary].map(word=>[word,Math.log(records.length/records.filter(record=>record.includes(word)).length)]);
};
const source=['source','重みを決める札',{samples:'係を書いた見本の四枚',all:'あとで届いた二枚も混ぜる'}];
const fit=measurement('四枚の見本には届け先の係が書いてあります。あとから届いた二枚は、道具を試すために取っておきます。その二枚まで混ぜて言葉の重みを決めると何が変わるかな。',
  [source],
  ({source})=>{
    const samples=models.map(model=>model.words);
    if(source==='all')samples.push(...Object.values(arriving));
    return [['重みを決めるのに使った札',samples.length+'枚'],...weights(samples).map(([word,weight])=>[word+'の重み',round(weight)])];
  },
  [{source:'samples'},{source:'all'}],
  ({source})=>picture('見本と、あとで届いた札',ctx=>{
    for(const [index,label] of [...models.map(model=>model.name),'後一','後二'].entries()){
      const x=23+index*53;
      ctx.fillStyle=index<4||source==='all'?'#a1c0ac':'#dfd5c4';ctx.fillRect(x,50,44,58);
      ctx.fillStyle='#274337';ctx.fillText(label,x+6,81);
    }
    ctx.fillText(source==='all'?'あとで届いた札も使用':'あとで届いた札は別に置く',24,139);
  }));

const vocabularyWeights=weights(models.map(model=>model.words));
const vector=words=>vocabularyWeights.map(([word,weight])=>words.filter(value=>value===word).length*weight);
const neighbors=measurement('あとで届いた札を、見本と同じ重みで読みます。言葉ごとの違いを二乗して足し、差が一番小さい見本の係に知らせを届けよう。',
  [['note','あとで届いた札',{river:'橋・霧',light:'油・芯'}]],
  ({note})=>{
    const values=vector(arriving[note]);
    const distances=models.map(model=>({...model,distance:vector(model.words).reduce((sum,value,i)=>sum+(value-values[i])**2,0)}));
    const minimum=Math.min(...distances.map(model=>model.distance));
    const closest=distances.filter(model=>Math.abs(model.distance-minimum)<1e-9);
    const teams=[...new Set(closest.map(model=>model.team))];
    return [...distances.map(model=>[model.name+'との差',round(model.distance)]),
      ['いちばん近い見本',closest.map(model=>model.name).join('・')],['届け先',teams.length===1?teams[0]:'係が一つに決まらない']];
  },
  [{note:'river'},{note:'light'}]);

const messages=[['川','見ず','灯','見る'],['灯','見ず','川','見る']];
const features=(words,mode)=>mode==='counts'?[...words].sort():words.slice(0,-1).map((word,i)=>word+'・'+words[i+1]).sort();
const order=measurement('「川を見ず、灯を見る」と「灯を見ず、川を見る」が届きました。一語ずつ数えた控えと、隣り合う語も残した控えを作り、指示の違いを見分けられるか試そう。',
  [['mode','残す手掛かり',{counts:'一語ずつ数える',pairs:'隣り合う二語を残す'}]],
  ({mode})=>{
    const [first,second]=messages.map(words=>features(words,mode));
    return [['一枚目の控え',first.join(' ／ ')],['二枚目の控え',second.join(' ／ ')],
      ['控えで違いが分かるか',first.every((value,i)=>value===second[i])?'同じ控えになった':'違う控えになった']];
  },
  [{mode:'counts'},{mode:'pairs'}]);

const advance=marks=>{
  const states=[];
  let remembered=0;
  for(const mark of marks){
    remembered=remembered/2+mark;
    states.push(remembered);
  }
  return states;
};
const strips={start:[2,0,1],empty:[0,0,1]};
const tape=measurement('札を一枚読むたびに、前に覚えた数を半分にして、今の札の数を足します。最初だけ違い、最後は同じ二本の帯を読み比べよう。',
  [['strip','読む帯',{start:'2・0・1',empty:'0・0・1'}]],
  ({strip})=>{
    const states=advance(strips[strip]);
    return [['一枚ごとに覚えた数',states.join(' → ')],['最後に覚えた数',states.at(-1)]];
  },
  [{strip:'start'},{strip:'empty'}],
  ({strip})=>picture('札を読むたびに残る数',ctx=>{
    for(const [i,value] of advance(strips[strip]).entries()){
      const x=57+i*88;
      ctx.fillStyle='#a6c3b2';ctx.fillRect(x,115-33*value,51,33*value);
      ctx.fillStyle='#274337';ctx.fillText(String(value),x+14,109-33*value);
      ctx.fillText((i+1)+'枚目',x+4,140);
    }
  }));

const swapped=measurement('同じ二枚を、先に「2」を読む場合と、後から読む場合で比べます。覚えた数を半分にしてから次の札を足すと、並びだけで結果は変わるかな。',
  [['order','読む順',{early:'2・0',late:'0・2'}]],
  ({order})=>{
    const states=advance(order==='early'?[2,0]:[0,2]);
    return [['読むたびに覚えた数',states.join(' → ')],['最後に覚えた数',states.at(-1)]];
  },
  [{order:'early'},{order:'late'}]);

const fade=measurement('最初の札の「1」が、あとでどれだけ残るか調べます。続けて「0」の札を入れると、そのたびに残りは半分になります。何枚あとまで影響が残るかな。',
  [['count','続けて読む「0」の札',{1:'一枚',2:'二枚',4:'四枚'}]],
  ({count})=>{
    const states=advance([1,...Array(Number(count)).fill(0)]);
    return [['最初の影響が薄くなる様子',states.join(' → ')],['最後に残った分','1／'+Math.round(1/states.at(-1))]];
  },
  [{count:1},{count:2},{count:4}]);

export const workshopNoticeTrainingAndMemoryExperiments={
  'workshop-fit-word-weights-to-the-training-notices-and-classify-new-ones':changingConditions([fit,neighbors,order]),
  'workshop-carry-a-fading-record-of-earlier-words':changingConditions([tape,swapped,fade]),
};
