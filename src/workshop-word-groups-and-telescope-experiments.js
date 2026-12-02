import {changingConditions,measurement} from './workshop-measurements.js';
import {workshopCanvasPicture as picture} from './workshop-observation-charts-experiments.js';

const kinds={sender:'する人',action:'動き',object:'相手・物',tool:'道具',work:'仕事のひとまとまり',sentence:'伝言'};
const wordTags={'旅人':['sender','object'],'番人':['sender'],'読む':['action'],'見た':['action'],'地図':['object'],'遠眼鏡':['tool']};
const exhibitTags={'番人':[['sender',1]],'見た':[['action',1]],'旅人':[['object',0.8]],'遠眼鏡':[['tool',1]]};
const rules=[
  ['sentence','sender','work',1],
  ['work','action','object',0.6],
  ['work','work','tool',0.4,'action'],
  ['object','object','tool',0.2,'object'],
];
const orders={usual:['旅人','読む','地図'],swapped:['旅人','地図','読む'],short:['読む','地図']};
const telescope=['番人','見た','旅人','遠眼鏡'];

function buildChart(words,tags){
  const chart=words.map(()=>Array.from({length:words.length+1},()=>[]));
  for(const [i,word] of words.entries()){
    chart[i][i+1]=(tags?tags[word]:wordTags[word].map(type=>[type,1])).map(([type,weight])=>({type,weight}));
  }
  for(let length=2;length<=words.length;length++){
    for(let lo=0;lo+length<=words.length;lo++){
      const hi=lo+length;
      for(let mid=lo+1;mid<hi;mid++){
        for(const left of chart[lo][mid])for(const right of chart[mid][hi]){
          for(const [type,leftType,rightType,weight,attachment] of rules){
            if(left.type===leftType&&right.type===rightType){
              chart[lo][hi].push({type,weight:left.weight*right.weight*weight,attachment:attachment??left.attachment??right.attachment});
            }
          }
        }
      }
    }
  }
  return chart;
}
const labelKinds=entries=>[...new Set(entries.map(entry=>kinds[entry.type]))].join('・')||'まとまらない';
const sentences=chart=>chart[0].at(-1).filter(piece=>piece.type==='sentence');
const telescopeReadings=()=>sentences(buildChart(telescope,exhibitTags));
const order=['order','板に置く言葉',{usual:'旅人・読む・地図',swapped:'旅人・地図・読む',short:'読む・地図'}];

const lexical=measurement('伝言の札に「誰が」「何をする」「何を」という手掛かりを添えます。単語ごとに当てはまる役目を出してみよう。同じ言葉が二つの役目を持つこともあります。',
  [order],
  ({order})=>{
    const words=orders[order],chart=buildChart(words);
    return words.map((word,i)=>[(i+1)+'枚目「'+word+'」',labelKinds(chart[i][i+1])]);
  },
  [{order:'usual'},{order:'swapped'},{order:'short'}],
  ({order})=>picture('並べた言葉の札',ctx=>{
    for(const [i,word] of orders[order].entries()){
      const x=26+i*105;
      ctx.fillStyle='#c7ab80';ctx.fillRect(x,53,92,65);
      ctx.fillStyle='#274337';ctx.fillText(word,x+10,80);
      ctx.fillText(kinds[wordTags[word][0]],x+10,102);
    }
  }));
const joining=measurement('並べた順のまま、動きと物をひとまとまりにします。そこへ、する人が前からつながれば伝言になります。札の順を替え、どこまでつながるか見てね。',
  [order],
  ({order})=>{
    const words=orders[order],chart=buildChart(words);
    const joined=words.slice(1).map((word,i)=>[words[i]+'・'+word,labelKinds(chart[i][i+2])]);
    return [...joined,['板全体で読める伝言',sentences(chart).length+'通り']];
  },
  [{order:'usual'},{order:'swapped'},{order:'short'}]);
const description={action:'番人が遠眼鏡で見た',object:'旅人が遠眼鏡を持っていた'};
const score=value=>String(Math.round(value*1000)/1000);
const ambiguities=measurement('今度は「番人・見た・旅人・遠眼鏡」と届きました。決まりに合う読みを全部残す場合と、書庫の重みで一つに絞る場合を比べよう。重みが大きくても、書いた人の意図は聞くまで分かりません。',
  [['mode','読み方の残し方',{all:'決まりに合う読みを残す',best:'重みが大きい読みを一つ残す'}]],
  ({mode})=>{
    const readings=telescopeReadings().sort((a,b)=>b.weight-a.weight);
    const kept=mode==='best'?readings.slice(0,1):readings;
    return [['残した読み',kept.length+'通り'],['伝言の読み方',kept.map(piece=>description[piece.attachment]).join(' ／ ')]];
  },
  [{mode:'all'},{mode:'best'}]);

const attachment=['attachment','遠眼鏡をつなぐ先',{action:'「見た」という動き',object:'「旅人」という相手'}];
const joinTelescope=measurement('「番人・見た・旅人・遠眼鏡」の四枚を受け取りました。最後の遠眼鏡を動きにつなぐ場合と、旅人の持ち物につなぐ場合で、それぞれどの伝言ができるか試そう。',
  [attachment],
  ({attachment})=>{
    const part=telescopeReadings().find(piece=>piece.attachment===attachment);
    return [['つなげた読み',description[part.attachment]]];
  },
  [{attachment:'action'},{attachment:'object'}],
  ({attachment})=>picture('遠眼鏡の札をつないだ場所',ctx=>{
    for(const [i,word] of telescope.entries()){
      const x=23+i*78;
      ctx.fillStyle=i===3||i===(attachment==='action'?1:2)?'#c99f6b':'#abc3b0';
      ctx.fillRect(x,67,72,43);ctx.fillStyle='#274337';ctx.fillText(word,x+7,94);
    }
    ctx.fillText(description[attachment],23,141);
  }));
const scoring=measurement('書庫の記録には、つなぎ方ごとに重みが書いてあります。途中で使った重みを掛け、同じ四枚でもつなぐ先で値が変わるか確かめよう。',
  [attachment],
  ({attachment})=>{
    const candidates=telescopeReadings();
    const candidate=candidates.find(piece=>piece.attachment===attachment);
    return [['つなげた読み',description[candidate.attachment]],['掛け合わせた重み',score(candidate.weight)],
      ['一番重い読み',description[candidates.reduce((best,piece)=>piece.weight>best.weight?piece:best).attachment]]];
  },
  [{attachment:'action'},{attachment:'object'}]);
const totals=measurement('一番ありそうな読みを一つ残す仕事と、この四枚がどの読み方でも出る重みを集める仕事を比べます。欲しい結果に合わせて、重みの扱いを替えよう。',
  [['kind','集める重み',{max:'一番大きい重み',sum:'つなぎ方すべての重みを足す'}]],
  ({kind})=>{
    const weights=telescopeReadings().map(piece=>piece.weight);
    const max=Math.max(...weights),sum=weights.reduce((total,value)=>total+value,0);
    return [['集めた重み',score(kind==='max'?max:sum)],['この四枚のうち一番有力な読みの割合',kind==='max'?'全体を足すと比べられる':score(max/sum)]];
  },
  [{kind:'max'},{kind:'sum'}]);

export const workshopWordGroupsAndTelescopeExperiments={
  'workshop-build-a-sentence-one-adjacent-span-at-a-time':changingConditions([lexical,joining,ambiguities]),
  'workshop-compare-two-ways-to-attach-the-telescope-in-a-sentence':changingConditions([joinTelescope,scoring,totals]),
};
