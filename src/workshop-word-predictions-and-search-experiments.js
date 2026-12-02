import {changingConditions,measurement} from './workshop-measurements.js';
import {workshopCanvasPicture as picture} from './workshop-observation-charts-experiments.js';

const words=['ともす','消す','直す'];
const counts={lamp:[3,0,1],signal:[0,0,0],all:[6,3,1]};
function wordShare(count,extra=0){
  const adjusted=count.map(value=>value+extra);
  const total=adjusted.reduce((sum,value)=>sum+value,0);
  return adjusted.map((value,i)=>[words[i],total?value+'／'+total:'見積もれない']);
}
const smooth=measurement('見習いが「灯を」の次の言葉を数えました。「ともす」が三回、「消す」が零回、「直す」が一回です。三つの言葉に同じ数だけ足し、合計に対する割合を確かめよう。',
  [['extra','言葉ごとに足す印',{0:'足さない',1:'一つ足す'}]],
  ({extra})=>wordShare(counts.lamp,Number(extra)),
  [{extra:0},{extra:1}],
  ({extra})=>picture('言葉ごとに数えた印',ctx=>{
    for(const [i,value] of counts.lamp.entries()){
      const y=31+i*40;
      ctx.fillStyle='#a4c4b2';ctx.fillRect(113,y,(value+Number(extra))*45,26);
      ctx.fillStyle='#274337';ctx.fillText(words[i],30,y+18);
      ctx.fillText(String(value+Number(extra)),105+(value+Number(extra))*45,y+18);
    }
  }));
const fallback=measurement('「合図を」の次に続く言葉は、まだ控えが一枚もありません。直前の言葉が同じ帳面を使う場合と、どの知らせにも出た言葉をまとめる場合を比べよう。',
  [['book','読む帳面',{signal:'「合図を」の次の記録',all:'どの知らせにも出た言葉の記録'}]],
  ({book})=>wordShare(counts[book]),
  [{book:'signal'},{book:'all'}]);

const inferred=measurement('一枚目の札には言葉の役目が書いてあります。二枚目の札には言葉しか残っていません。この言葉が「物の名」と「動き」のどちらに使われやすいか、前の札の役目も手掛かりにして調べよう。',
  [['mode','読み方の見積もり',{word:'残った言葉だけを見る',chain:'前の役目からの続きやすさも使う'}]],
  ({mode})=>{
    const weights=[0.6,0.3].map((emission,i)=>emission*(mode==='chain'?[0.2,0.8][i]:1));
    return [['物の名の重み',Number(weights[0].toFixed(2))],['動きの重み',Number(weights[1].toFixed(2))],
      ['より重い読み',weights[0]>weights[1]?'物の名':'動き']];
  },
  [{mode:'word'},{mode:'chain'}]);

const notices=[['橋','橋','知らせ','知らせ','知らせ'],['積雪','知らせ'],['積雪','知らせ'],['渡し','知らせ']];
const terms=['橋','知らせ','積雪'];
const round=value=>value.toFixed(3);
function noticeWeight(word,mode){
  const local=notices[0].filter(term=>term===word).length;
  const across=notices.filter(notice=>notice.includes(word)).length;
  return local*(mode==='rare'?Math.log(notices.length/across):1);
}
const rarity=measurement('四枚の知らせから、橋について書いた札を探します。札に出る回数だけを見る場合と、ほかの札で珍しい言葉を重くする場合を比べよう。',
  [['mode','重みの付け方',{count:'その札に出る回数',rare:'回数と珍しさを掛ける'}]],
  ({mode})=>terms.map(word=>[word+'の重み',round(noticeWeight(word,mode))]),
  [{mode:'count'},{mode:'rare'}],
  ({mode})=>picture('四枚の札に書かれた言葉の重み',ctx=>{
    for(const [i,word] of terms.entries()){
      const weight=noticeWeight(word,mode);
      const y=28+i*41;
      ctx.fillStyle='#d3aa76';ctx.fillRect(101,y,weight*61,26);
      ctx.fillStyle='#274337';ctx.fillText(word,29,y+17);
    }
  }));

const compare=measurement('今度は二つの言葉で探します。木札に記した二つの重みを、そのまま足し合わせた点と、木札全体の重みで調整した点で見比べよう。',
  [['mode','比べ方',{raw:'二つの点を足す',angle:'重みの長さで調整する'}]],
  ({mode})=>{
    const query=[1,1];
    const scores=[[2,1],[3,0]].map(vector=>{
      const combined=vector.reduce((sum,value,i)=>sum+value*query[i],0);
      return mode==='angle'?combined/(Math.hypot(...query)*Math.hypot(...vector)):combined;
    });
    return [['川辺の札',round(scores[0])],['渡し場の札',round(scores[1])],['先に見つかる札',scores[0]===scores[1]?'二枚は同点':'川辺の札']];
  },
  [{mode:'raw'},{mode:'angle'}]);

const ranked=['川橋','橋の屋台','東の橋','北の橋','渡し舟','西の橋'];
const known=new Set(['川橋','東の橋','北の橋','西の橋']);
const review=measurement('橋の通行に関係する札が帳面に四枚あります。検索で先頭から何枚載せるかを替え、「載せた中で役に立つ札」と「関係する四枚のうち見つけた札」を数えよう。',
  [['limit','掲示する枚数',{3:'三枚',4:'四枚',6:'六枚'}]],
  ({limit})=>{
    const listed=ranked.slice(0,Number(limit)),found=listed.filter(notice=>known.has(notice)).length;
    return [['板に載せた札',listed.join('・')],['載せた札のうち関係あり',found+'／'+listed.length],
      ['関係ありと分かっている札のうち発見',found+'／'+known.size]];
  },
  [{limit:3},{limit:4},{limit:6}]);

export const workshopWordPredictionsAndSearchExperiments={
  'workshop-reserve-a-chance-for-an-unseen-word-and-follow-hidden-tags':changingConditions([smooth,fallback,inferred]),
  'workshop-rank-notices-by-rare-words-and-measure-what-was-missed':changingConditions([rarity,compare,review]),
};
