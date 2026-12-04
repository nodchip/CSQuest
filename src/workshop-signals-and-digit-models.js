import {changingConditions,measurement} from './workshop-measurements.js';
import {workshopCanvasPicture} from './workshop-observation-charts-experiments.js';
import {digitExtract} from './digit-lab.js';
import {assessDigitCards,digitCard,digitCardLabels,readDigitCard} from './workshop-digit-model.js';
import {digitTrainingCodes} from './workshop-digit-training-data.js';

const herbs={mint:['強い','弱い'],near:['強い','弱い'],other:['弱い','強い']};
const herbalChoices={mint:'香り甲',near:'香り乙',other:'香り丙'};
const sniff=measurement('香りを読む道具は二つあります。それぞれの返事を別々に書く場合と、強い返事を返した数だけ書く場合で、見分けられる香りを調べよう。',
  [['sample','調べる香り',herbalChoices],['retain','帳面に残すこと',{both:'二つの道具の返事',total:'強い返事の数だけ'}]],({sample,retain})=>{
    const observed=herbs[sample];
    const key=values=>retain==='both'?values.join('、'):values.filter(v=>v==='強い').length;
    const possible=Object.keys(herbs).filter(id=>key(herbs[id])===key(observed));
    return [['帳面の印',key(observed)],['同じ印になる香り',possible.map(id=>herbalChoices[id]).join('、')]];
  },[{sample:'mint',retain:'both'},{sample:'other',retain:'both'},{sample:'other',retain:'total'}]);
const parcelKinds={cloth:{shape:'丸い',firm:'柔らかい',kind:'布の包み'},hard:{shape:'丸い',firm:'硬い',kind:'石の玉'},brick:{shape:'四角い',firm:'硬い',kind:'石の箱'}};
const parcelOptions={cloth:'布の包み',hard:'石の玉',brick:'石の箱'};
function sensoryCandidates(parcel,report){
  const pick=parcelKinds[parcel];
  const shape=report==='touch'||report==='blocked'?null:pick.shape;
  const firm=report==='sight'?null:pick.firm;
  const possible=Object.values(parcelKinds).filter(item=>(shape===null||item.shape===shape)&&(firm===null||item.firm===firm));
  return [['目で分かった形',shape??'形はまだ見えない'],['指先で分かった硬さ',firm??'まだ確かめていない'],
    ['残った品の候補',possible.map(n=>n.kind).join('、')],['窓口から伝えること',shape===null||firm===null?'分かったことだけ伝えて、追加の便を待つ':'二つの報告で照合できた']];
}
const hearBoth=measurement('形を見る人形と指先で硬さを見る人形の返事を集めます。丸いものが布か石か、どちらかの返事だけで分かるか試そう。',
  [['parcel','台に置いた品',parcelOptions],['report','届いた報告',{sight:'形の報告だけ',touch:'硬さの報告だけ',both:'形と硬さの報告が両方届いた'}]],({parcel,report})=>sensoryCandidates(parcel,report),
  [{parcel:'cloth',report:'sight'},{parcel:'cloth',report:'both'},{parcel:'hard',report:'both'},{parcel:'brick',report:'touch'}]);
const findMissing=measurement('石を見ている人形は、誰かが手前に立ったため形を読めません。指先の返事は届いているので、分かったことと見えなかったところを別々に帳面へ残そう。',
  [['report','届いた報告',{blocked:'形の姿が見えない、指先は届く',both:'見える場所に置き直して両方調べた'}]],({report})=>sensoryCandidates('hard',report),
  [{report:'blocked'},{report:'both'}]);

const digitOptions={'3':'3の試験札','5':'5の試験札','8':'8の試験札'};
const digitModes={detail:'細かい枠をそのまま使う',blocks:'四つずつを平均した枠を使う'};
const digits=Object.keys(digitOptions);
const decodeInk=code=>Array.from(code,n=>parseInt(n,17));
const teachingCards=digitTrainingCodes.map(rows=>rows.map(decodeInk));
function distance(a,b){return a.reduce((sum,x,i)=>sum+(x-b[i])**2,0);}
function prepClassifiers(representation){
  const sets=teachingCards.map(rows=>rows.map(data=>digitExtract(data,representation)));
  const centroids=sets.map(set=>set[0].map((_,i)=>set.reduce((sum,item)=>sum+item[i],0)/set.length));
  const neighbors=sets.flatMap((set,i)=>set.map(row=>({row,label:digitCardLabels[i]})));
  return {centroid:centroids.map((row,i)=>({row,label:digitCardLabels[i]})),neighbor:neighbors};
}
function closestDigit(examples,pixels){
  let best=Infinity,guess=null;
  for(const {row,label} of examples){
    const d=distance(pixels,row);
    if(d<best){best=d;guess=label;}
  }
  return {guess,best};
}
function hollowCount(card){
  const visited=new Set(),solid=card.map(value=>value>=6);
  let holes=0;
  for(let i=0;i<64;i++){
    if(solid[i]||visited.has(i))continue;
    let outside=false;
    const queue=[i];visited.add(i);
    while(queue.length){
      const pos=queue.pop(),x=pos%8,y=Math.floor(pos/8);
      if(x===0||x===7||y===0||y===7)outside=true;
      for(const [a,b] of [[x-1,y],[x+1,y],[x,y-1],[x,y+1]]){
        if(a<0||a>7||b<0||b>7)continue;
        const n=b*8+a;
        if(!solid[n]&&!visited.has(n)){queue.push(n);visited.add(n);}
      }
    }
    if(!outside)holes++;
  }
  return holes;
}
const chooseDigitTool=measurement('読み方は三つあります。空いたところを数える道具、見本一枚ずつと比べる道具、数字ごとの平均の札と比べる道具です。同じ試験札で試してね。',
  [['label','試験の札',digitOptions],['method','札を読む道具',{rule:'囲まれた空白を数える',neighbor:'一番似た見本を探す',centroid:'数字ごとの平均の札を探す'}]],({label,method})=>{
    const input=digitCard(Number(label),0);
    if(method==='rule'){
      const holes=hollowCount(input);
      return [['囲まれた空白の数',holes],['道具が読んだ数字',holes>0?'8の候補':'3か5を見分けられない']];
    }
    const set=prepClassifiers('blocks')[method];
    return [['照らし合わせた札',set.length],['道具が読んだ数字',closestDigit(set,digitExtract(input,'blocks')).guess]];
  },[{label:3,method:'rule'},{label:3,method:'neighbor'},{label:3,method:'centroid'},{label:8,method:'rule'}]);
function scoreCards(model,representation){
  const sets=prepClassifiers(representation)[model];
  return digitCardLabels.map(label=>Array.from({length:30},(_,index)=>closestDigit(sets,digitExtract(digitCard(label,index),representation)).guess));
}
function classifyStats(predictions,label){
  const pos=digitCardLabels.indexOf(Number(label));
  const actual=predictions[pos].length;
  const agreed=predictions[pos].filter(pred=>pred===Number(label)).length;
  const offered=predictions.flat().filter(pred=>pred===Number(label)).length;
  const report=predictions.flatMap((row,i)=>row.map(pred=>pred===digitCardLabels[i]));
  return [['試験で合っていた数',report.filter(Boolean).length+'／'+report.length],['指定した数字を出したうち合った数',agreed+'／'+offered],
    ['本当にその数字だったうち見つけた数',agreed+'／'+actual]];
}
const readStats=measurement('三種類の試験札九十枚を、似た見本を探す道具で読みました。指定した数字を出した札のうち合った数と、実際にその数字だった札のうち合った数を別に見よう。',
  [['label','集計する数字',digitOptions]],({label})=>classifyStats(scoreCards('neighbor','detail'),label),
  digits.map(label=>({label})));
const tryRepresentations=measurement('同じ九十枚で、細かい枠と四つずつ平均にした枠を比べます。見本を一枚ずつ探す場合と、数字ごとの平均を使う場合に、読めた札が増えるか見よう。',
  [['method','読む道具',{neighbor:'似た見本を探す',centroid:'平均の札を探す'}],['style','見比べる枠',digitModes]],({method,style})=>
    classifyStats(scoreCards(method,style),5),['neighbor','centroid'].flatMap(method=>['detail','blocks'].map(style=>({method,style}))));

const stages={input:'元の札',filtered:'小さい窓の反応',pooled:'強いところを残した札'};
const stageSizes={input:8,filtered:6,pooled:3};
function filterCard(label,stage,band){
  const result=readDigitCard(digitCard(Number(label),0),'after');
  return stage==='input'?result.input:result[stage].filter((_,i)=>i%8===Number(band));
}
const trainingShape=measurement('同じ数字札を、元の札、小さい窓で調べた札、強いところだけ残した札の順に見ます。形を探す窓を替えて、残る跡を比べよう。',
  [['label','見る試験札',digitOptions],['stage','開く札',stages],['band','窓の印',{0:'最初の窓',1:'次の窓'}]],({label,stage,band})=>{
    const values=filterCard(label,stage,band);
    return [['その札の大きさ',stageSizes[stage]+'×'+stageSizes[stage]],['線を拾った枠の数',values.filter(Boolean).length]];
  },[{label:3,stage:'input',band:0},{label:3,stage:'filtered',band:0},{label:3,stage:'filtered',band:1},{label:3,stage:'pooled',band:1}],
  ({label,stage,band})=>workshopCanvasPicture('数字札のどこで反応したか',ctx=>{
    const data=filterCard(label,stage,band),side=stageSizes[stage],scale=110/side,greatest=Math.max(...data)||1;
    data.forEach((value,i)=>{
      const ink=255-Math.round(190*value/greatest);
      ctx.fillStyle='rgb('+ink+','+ink+','+ink+')';
      ctx.fillRect(101+i%side*scale,20+Math.floor(i/side)*scale,scale-1,scale-1);
    });
  }));
function learnedOutput(rounds,category){
  const sizes=72,model=Array.from({length:3},()=>Array(sizes+1).fill(0));
  const read=inputs=>{
    const scores=model.map(weights=>weights[72]+inputs.reduce((sum,value,i)=>sum+value*weights[i],0));
    const largest=Math.max(...scores),q=scores.map(score=>Math.exp(score-largest));
    const total=q.reduce((sum,value)=>sum+value,0);
    return {prob:q.map(value=>value/total),label:digitCardLabels[scores.indexOf(largest)]};
  };
  const training=teachingCards.map(cards=>cards.slice(0,20).map(card=>readDigitCard(card,'after').pooled));
  for(let epoch=0;epoch<rounds;epoch++)for(let i=0;i<20;i++)for(let label=0;label<3;label++){
    const row=training[label][i],{prob}=read(row);
    model.forEach((weights,guess)=>{
      const change=.04*(+(guess===label)-prob[guess]);
      for(let j=0;j<sizes;j++)weights[j]+=change*row[j];
      weights[sizes]+=change;
    });
  }
  const test=digitCardLabels.indexOf(Number(category));
  let agreed=0;
  for(let i=0;i<30;i++){
    const readLabel=read(readDigitCard(digitCard(Number(category),i),'after').pooled).label;
    if(Number(category)===readLabel)agreed++;
  }
  return [['答えを学ぶ札',60],['別の書き手の札で正しかった数',agreed+'／30'],['この札に書かれた数字',digitCardLabels[test]]];
}
const trainingComparison=measurement('数字を読む最後の欄だけを、練習札で調整します。まだ練習していない場合と、見本を三周読んだ場合で、練習に使わない試験札の答えを比べよう。',
  [['label','調べる数字',digitOptions],['round','練習札を回る回数',{0:'まだ練習しない',3:'三周練習する'}]],({label,round})=>learnedOutput(Number(round),label),
  [{label:3,round:0},{label:3,round:3},{label:5,round:3},{label:8,round:3}]);
const compareTraining=measurement('以前に全部の窓も練習した道具と、よく似た札を探す道具を比べます。練習前と後を運んで、試験の九十枚は同じままで調べよう。',
  [['use','試験札に使う道具',{before:'以前の練習前の道具',after:'以前の練習後の道具',nearest:'平均の枠で似た札を探す道具'}]],({use})=>
    classifyStats(use==='nearest'?scoreCards('neighbor','blocks'):assessDigitCards(use),5),
  ['before','after','nearest'].map(use=>({use})));

const laterQueue=[
  {name:'A',area:'west',wait:9,asks:3,pay:15,needs:true,follow:true},
  {name:'B',area:'east',wait:1,asks:0,pay:40,needs:false,follow:false},
  {name:'C',area:'west',wait:8,asks:1,pay:5,needs:true,follow:true},
  {name:'D',area:'east',wait:7,asks:2,pay:4,needs:true,follow:true},
  {name:'E',area:'west',wait:2,asks:0,pay:58,needs:false,follow:false},
  {name:'F',area:'east',wait:0,asks:1,pay:1,needs:false,follow:false},
];
const earlierQueue=laterQueue.map((row,i)=>({...row,wait:row.wait+(i%2?1:-1),needs:i===0||i===1||i===3,follow:i===0||i===1||i===3}));
const needTask=measurement('今まで品を多く買った人と、手伝いを待っていた人は同じでしょうか。どちらを調べる仕事かを替え、先に名前が出る人を見よう。',
  [['task','知りたいこと',{money:'支払いが多い人',need:'連絡を待っている人'}]],({task})=>{
    const result=[...laterQueue].sort((a,b)=>task==='money'?b.pay-a.pay:b.wait+b.asks-a.wait-a.asks).slice(0,2);
    return [['連絡の候補',result.map(row=>row.name).join('、')],['そのうち後で必要だったと分かった人数',result.filter(row=>row.needs).length]];
  },[{task:'money'},{task:'need'}]);
const papers={before:'連絡前の相談の帳面',later:'連絡したあとの結果も入った帳面'};
const chooseInputs=measurement('連絡する前にまだ見られなかった札が、後からそろいました。候補を探す時点の帳面と、後日の結果まで使った帳面で、いつ使える情報か照合しよう。',
  [['paper','使う帳面',papers],['case','読む人',{a:'Aの記録',b:'Bの記録',d:'Dの記録'}]],({paper,case:person})=>{
    const row=laterQueue.find(row=>row.name.toLowerCase()===person);
    return [['連絡前には分かること',row.wait+'日待ち、相談'+row.asks+'回'],
      ['あとからの返事',paper==='later'?(row.follow?'助けを必要とした':'助けは要らなかった'):'まだ知らない'],
      ['先に使える帳面か',paper==='before'?'使える':'連絡のあとでしか使えない']];
  },[{paper:'before',case:'a'},{paper:'later',case:'a'},{paper:'before',case:'b'},{paper:'later',case:'d'}]);
const compareNeed=measurement('同じ日に一人か三人に連絡できます。前の時期と後の時期で、待った日数を使う場合と支払いを使う場合を試し、候補にした人数と見逃した人数を確かめよう。',
  [['time','読む時期',{old:'前の帳面',later:'後の帳面'}],['rule','先に連絡する人',{wait:'相談と待った日数で並べる',money:'支払額で並べる'}],['limit','今日連絡できる人数',{'1':'一人','3':'三人'}]],({time,rule,limit})=>{
    const group=time==='old'?earlierQueue:laterQueue;
    const score=row=>rule==='wait'?row.wait+row.asks:row.pay;
    const shortlist=[...group].sort((a,b)=>score(b)-score(a)).slice(0,Number(limit));
    const count=shortlist.filter(row=>row.needs).length;
    const needs=group.filter(row=>row.needs);
    const rate=area=>{
      const total=needs.filter(row=>row.area===area);
      return shortlist.filter(row=>row.needs&&row.area===area).length+'／'+total.length;
    };
    return [['候補から必要だった人',count+'／'+shortlist.length],['必要な人から見つけた人',count+'／'+needs.length],
      ['西・東で見つけた内訳',rate('west')+'、'+rate('east')]];
  },[{time:'old',rule:'wait',limit:1},{time:'later',rule:'wait',limit:1},{time:'later',rule:'wait',limit:3},{time:'later',rule:'money',limit:3}]);

export const workshopSignalsAndDigitModels={
  'workshop-combine-separate-sense-reports-and-keep-conflicting-evidence':changingConditions([sniff,hearBoth,findMissing]),
  'workshop-compare-statistical-digit-classifiers-on-the-same-held-out-tags':changingConditions([chooseDigitTool,readStats,tryRepresentations]),
  'workshop-train-and-check-a-convolutional-network-on-written-digits':changingConditions([trainingShape,trainingComparison,compareTraining]),
  'workshop-define-an-ai-assistance-task-around-need-and-check-its-performance':changingConditions([needTask,chooseInputs,compareNeed]),
};
