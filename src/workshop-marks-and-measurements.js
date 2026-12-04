import {groverReplay} from './grover-search.js';
import {deutschTrace} from './deutsch-interferometer.js';
import {orderSample} from './quantum-order.js';
import {simonCandidates} from './simon-period.js';
import {changingConditions,measurement} from './workshop-measurements.js';

const visitors={ready:'必要な札と許可がある',form:'種類が分からない札',role:'帳面を開ける係ではない'};
const examineRequest=measurement('窓口で中身と担当の札を別々に見ます。必要な札がそろった注文と、種類や担当が違う注文を渡して、どう受付に載るか見よう。',
  [['entry','届いた注文',visitors]],({entry})=>{
    const record={count:entry==='form'?'空':2,role:entry==='role'?'visitor':'keeper'};
    const rightForm=Number.isInteger(record.count)&&record.count>0&&record.count<=5;
    const allowed=record.role==='keeper';
    return [['札の形',rightForm?'整っている':'整っていない'],['帳面の許可',allowed?'あり':'なし'],
      ['窓口の返事',!rightForm?'何を頼むか確かめる':allowed?'受け付けた':'本人にだけ返せる']];
  },Object.keys(visitors).map(entry=>({entry})));
const windows={all:'早く並んだ順に四件受ける',each:'届け先ごとに二件を上限にする'};
const serving=measurement('三つの届け先から、Aは六件、BとCは一件ずつ頼みに来ました。今日の最初の四件をどう受けたら、少しずつ仕事を進められるか見よう。',
  [['rule','窓口の決まり',windows]],({rule})=>{
    const line=['A','A','A','A','A','A','B','C'];
    const taken={A:0,B:0,C:0};
    let remaining=4;
    for(const person of line){
      if(remaining===0||(rule==='each'&&taken[person]>=2))continue;
      taken[person]++;
      remaining--;
    }
    return [['受け付けたA、B、Cの数',Object.values(taken).join('、')],['あとで受け付ける数',line.length-4]];
  },Object.keys(windows).map(rule=>({rule})));
const noticeTypes={own:'自分の札の進み具合',public:'窓口の混み具合',others:'別の人の札の進み具合'};
const tellQueue=measurement('受付のあとで、頼んだ人が自分の札を見に来ました。窓口を開いたまま、広場で見せる案内と本人に返す知らせを分けよう。',
  [['who','窓口に来た人',{keeper:'自分の印を示した人',visitor:'初めて来た見学の人'}],['notice','頼まれた案内',noticeTypes]],({who,notice})=>{
    const lines=notice==='public'?'今日は四件を受け付けた':notice==='own'&&who==='keeper'?'あなたの札は受け付けた':'その札の中身は返せない';
    return [['窓口で伝えたこと',lines]];
  },[{who:'keeper',notice:'own'},{who:'visitor',notice:'public'},{who:'keeper',notice:'others'}]);

function paddedText(text){
  const bytes=new TextEncoder().encode(text);
  const block=new Uint8Array(64);
  block.set(bytes);
  block[bytes.length]=0x80;
  new DataView(block.buffer).setBigUint64(56,BigInt(bytes.length)*8n);
  return block;
}
const rightShift=(word,amount)=>(word>>>amount)|(word<<(32-amount));
function hashWords(block){
  const words=[];
  const view=new DataView(block.buffer);
  for(let i=0;i<16;i++)words.push(view.getUint32(i*4));
  for(let i=16;i<64;i++){
    const a=words[i-15],b=words[i-2];
    const s0=rightShift(a,7)^rightShift(a,18)^(a>>>3);
    const s1=rightShift(b,17)^rightShift(b,19)^(b>>>10);
    words.push((words[i-16]+s0+words[i-7]+s1)>>>0);
  }
  return words;
}
const roundConstant=[
  0x428a2f98,0x71374491,0xb5c0fbcf,0xe9b5dba5,0x3956c25b,0x59f111f1,0x923f82a4,0xab1c5ed5,
  0xd807aa98,0x12835b01,0x243185be,0x550c7dc3,0x72be5d74,0x80deb1fe,0x9bdc06a7,0xc19bf174,
  0xe49b69c1,0xefbe4786,0x0fc19dc6,0x240ca1cc,0x2de92c6f,0x4a7484aa,0x5cb0a9dc,0x76f988da,
  0x983e5152,0xa831c66d,0xb00327c8,0xbf597fc7,0xc6e00bf3,0xd5a79147,0x06ca6351,0x14292967,
  0x27b70a85,0x2e1b2138,0x4d2c6dfc,0x53380d13,0x650a7354,0x766a0abb,0x81c2c92e,0x92722c85,
  0xa2bfe8a1,0xa81a664b,0xc24b8b70,0xc76c51a3,0xd192e819,0xd6990624,0xf40e3585,0x106aa070,
  0x19a4c116,0x1e376c08,0x2748774c,0x34b0bcb5,0x391c0cb3,0x4ed8aa4a,0x5b9cca4f,0x682e6ff3,
  0x748f82ee,0x78a5636f,0x84c87814,0x8cc70208,0x90befffa,0xa4506ceb,0xbef9a3f7,0xc67178f2,
];
const wordHex=word=>(word>>>0).toString(16).padStart(8,'0');
function digestTrial(text,limit){
  const h0=[0x6a09e667,0xbb67ae85,0x3c6ef372,0xa54ff53a,0x510e527f,0x9b05688c,0x1f83d9ab,0x5be0cd19];
  let [a,b,c,d,e,f,g,h]=h0;
  const words=hashWords(paddedText(text));
  for(let i=0;i<limit;i++){
    const first=rightShift(a,2)^rightShift(a,13)^rightShift(a,22);
    const fifth=rightShift(e,6)^rightShift(e,11)^rightShift(e,25);
    const t1=h+fifth+((e&f)^(~e&g))+roundConstant[i]+words[i];
    const t2=first+((a&b)^(a&c)^(b&c));
    [a,b,c,d,e,f,g,h]=[(t1+t2)>>>0,a,b,c,(d+t1)>>>0,e,f,g];
  }
  const state=[a,b,c,d,e,f,g,h];
  return {state:state.map(wordHex),digest:state.map((value,i)=>wordHex(value+h0[i])).join('')};
}
const markTexts={first:'abc',short:'ab',changed:'abd'};
const packHash=measurement('文庫の見本を64の枠に写します。文字を置いたら区切りの印を付け、さいごに文字を写す前の長さを小さな印の数で書いてね。',
  [['text','文庫の見本',markTexts]],({text})=>{
    const data=paddedText(markTexts[text]);
    const asHex=n=>n.toString(16).padStart(2,'0');
    return [['先頭の四枠',Array.from(data.slice(0,4),asHex).join(' ')],
      ['いちばん後ろの長さ',new DataView(data.buffer).getUint32(60)],['全部の枠',data.length]];
  },[{text:'first'},{text:'short'}]);
const addHashWords=measurement('四枠をひと組にし、最初の十六組から次に使う組を作ります。数の印を回して並べ替え、できた組が最初の文字とどう違うか覗いてね。',
  [['slot','見たい組',{'0':'最初の組','15':'最後に書いた長さの組','16':'計算で増やした最初の組','17':'その次に増やした組'}]],({slot})=>{
    const words=hashWords(paddedText('abc'));
    return [['その組の印',wordHex(words[Number(slot)])],['決められた規則で増やした組',words.length-16]];
  },[0,15,16,17].map(slot=>({slot})));
const makeHash=measurement('札の組を順に使い、八つの印を作ります。最初の一回と、さいごまで動かしたあとを見て、文字を一つ替えた場合も仕上がりを照らし合わせよう。',
  [['text','文庫の見本',{first:markTexts.first,changed:markTexts.changed}],['round','動かす回数',{'1':'一回','64':'六十四回'}]],({text,round})=>{
    const result=digestTrial(markTexts[text],Number(round));
    return [['一つ目の印',result.state[0]],...(round==='64'?[['仕上げた照合印',result.digest]]:[])];
  },[{text:'first',round:1},{text:'first',round:64},{text:'changed',round:64}]);

const lookupRules={oracle:'返事がいつも同じかを知る',hint:'隠した四つの印を知る',pair:'いつも同じ返事をする札の組を探す'};
const methodCards={light:'二つの光を合わせて出口を比べる',basis:'印と重なった場所の偶奇を足し合わせる',paired:'対にならない手がかりを集める'};
const methodResults={oracle:'同じか違うかが分かる',hint:'隠した印の列が分かる',pair:'対の違いの候補を絞れる'};
const matchingTask=measurement('三つの扉が違う決まりで答えます。調べたいことに合う手順を選び、返事から答えを見つけられるか見よう。',
  [['task','分かりたいこと',lookupRules],['method','使う手順',methodCards]],({task,method})=>{
    let result='この手順では必要な返事を見つけにくい';
    if(task==='oracle'&&method==='light'){
      const q=deutschTrace('B');
      result=q.probabilities[1]>.99?'二つで違う返事と分かった':methodResults.oracle;
    }
    if(task==='hint'&&method==='basis'){
      const marks=[1,0,1,1],singles=marks.map((_,i)=>marks.reduce((sum,value,j)=>sum+(i===j?value:0),0)%2);
      result='隠した印 '+singles.join('');
    }
    if(task==='pair'&&method==='paired')result='残った対の違い '+simonCandidates(['010','101']).join('、');
    return [['帳面に書けたこと',result]];
  },[{task:'oracle',method:'light'},{task:'hint',method:'basis'},{task:'pair',method:'paired'}]);
const usePeriod=measurement('見つけたいのは、十五の石を同じ大きさの組にできる数です。光った鏡の番号を選び、何回で繰り返すかと、十五を分けられるかを調べよう。',
  [['result','光った鏡の番号',{'0':'0','4':'4','8':'8','12':'12'}]],({result})=>{
    const run=orderSample(2,Number(result));
    return [['調べた分母',run.denominator],['確かめた約数',run.nontrivial?run.factors.join('、'):'この番号では見つからない']];
  },[0,4,8,12].map(result=>({result})));
const lookupTarget={old:'同じ光で照らす',marked:'当たりだけ向きを変える',spread:'それから平均をはさんで光を変える'};
const increaseChance=measurement('四枚の中で、一枚だけ探す札があります。当たりの印だけを使った時と、そこから光を合わせ直したときで、見つかる割合を比べてね。',
  [['step','試す手順',lookupTarget]],({step})=>{
    const actions={old:[],marked:['oracle'],spread:['oracle','diffuse']}[step];
    const probability=groverReplay('11',actions).probabilities[3];
    return [['探す札が出る割合',Number((probability*100).toFixed(2))+'%']];
  },Object.keys(lookupTarget).map(step=>({step})));

const firstTimber={first:'長さ112と42',second:'長さ85と35'};
const timberSizes={first:[112,42],second:[85,35]};
function remainders(amounts){
  let [a,b]=amounts;
  const trace=[];
  while(b){
    const rest=a%b;
    trace.push({a,b,rest});
    [a,b]=[b,rest];
  }
  return {trace,last:a};
}
const sawSteps={'1':'一度切る','2':'二度切る','3':'三度切る'};
const remainderCut=measurement('長い木から短い木と同じ長さを取れるだけ取ります。余った長さと短い方を残して、三回まで繰り返そう。',
  [['pair','使う二本',firstTimber],['steps','切る回数',sawSteps]],({pair,steps})=>{
    const operation=remainders(timberSizes[pair]).trace[Number(steps)-1];
    return [['長い方',operation.a],['短い方',operation.b],['残った長さ',operation.rest],
      ['次に調べる二本',operation.rest?operation.b+'と'+operation.rest:'もう余らない']];
  },[{pair:'first',steps:1},{pair:'first',steps:2},{pair:'first',steps:3},{pair:'second',steps:1}]);
const holdLength=measurement('112の木から42の木を二本取ると28が残ります。長さを選んで、元の二本と、残した42と28のどちらも余りなく切れるか試そう。',
  [['pick','同じ長さで切る幅',{'7':'7','14':'14','28':'28'}]],({pick})=>{
    const n=Number(pick);
    return [['112と42を切った余り',[112%n,42%n].join('、')],['42と28を切った余り',[42%n,28%n].join('、')],
      ['両方とも余らずに切れたか',[112,42,28].every(x=>x%n===0)?'はい':'いいえ']];
  },[7,14,28].map(pick=>({pick})));
const finishTimber=measurement('余りが0になったら、もう一度0の長さで切ることはできません。最初の二本を同じ長さで切れる、いちばん長い木を確かめよう。',
  [['pair','使う二本',firstTimber]],({pair})=>{
    const trial=remainders(timberSizes[pair]);
    const [a,b]=timberSizes[pair];
    return [['最後に残る切り幅',trial.last],['元の二本を切った余り',[a%trial.last,b%trial.last].join('、')]];
  },Object.keys(firstTimber).map(pair=>({pair})));

export const workshopMarksAndMeasurements={
  'workshop-keep-the-guild-counter-open-for-valid-requests':changingConditions([examineRequest,serving,tellQueue]),
  'workshop-follow-the-archive-mark-through-a-hash-block':changingConditions([packHash,addHashWords,makeHash]),
  'workshop-choose-the-quantum-method-that-matches-the-puzzle':changingConditions([matchingTask,usePeriod,increaseChance]),
  'workshop-shorten-the-next-measuring-question-by-using-the-remainder':changingConditions([remainderCut,holdLength,finishTimber]),
};
