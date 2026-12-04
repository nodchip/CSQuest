import {cutLabEdges,cutLabStats} from './random-cut.js';
import {groverReplay} from './grover-search.js';
import {changingConditions,measurement,playEvents} from './workshop-measurements.js';

const flags=['A','B','C','D'];
const cycleMask=45;
function pathsAcross(mask){
  const links=cutLabEdges.filter((_,i)=>cycleMask&(1<<i));
  return links.filter(([a,b])=>Boolean(mask&(1<<flags.indexOf(a)))!==Boolean(mask&(1<<flags.indexOf(b))));
}
const markAll={
  prompt:'四つの見張り所を白と青に分けて、違う色の端をつなぐ道を数えます。全部同じ色、一か所だけ色が違う場合、交互に置く場合を確かめよう。',
  controls:Object.fromEntries(flags.map(letter=>[letter,letter+'の札の色を入れ替える'])),
  start:()=>({mask:0}),
  send:(state,letter)=>({mask:state.mask^(1<<flags.indexOf(letter)),note:letter+'の色を入れ替えた。'}),
  read:state=>{
    const paths=pathsAcross(state.mask);
    const colors=flags.map((name,i)=>name+' '+(state.mask&(1<<i)?'青':'白'));
    return [['見張り所の色',colors.join('、')],['違う色に渡る道',paths.map(edge=>edge.join('と')).join('、')||'なし'],['違う色に渡る本数',paths.length]];
  },
  checks:{'全部が同じ色で0本を見る':s=>[0,15].includes(s.mask),'一か所だけ違う色で2本を見る':s=>[1,2,4,8,7,11,13,14].includes(s.mask),
    '交互の色で4本を見る':s=>[5,10].includes(s.mask)},
};
const trackCut=measurement('四つの色を一緒に替えると、全部で二通りです。それぞれ別に決めると、十六通りになります。違う色へ渡る道の本数を、一つずつ数えて比べよう。',
  [['policy','色を選ぶ決まり',{all:'一か所ずつ別に決める',linked:'全部を同じ色にする'}]],({policy})=>{
    const possibilities=policy==='all'?Array.from({length:16},(_,i)=>i):[0,15];
    const counts=Array(5).fill(0);
    for(const mask of possibilities)counts[pathsAcross(mask).length]++;
    return [['試した置き方の数',possibilities.length],['0本・2本・4本になった置き方',[counts[0],counts[2],counts[4]].join('、')],
      ['平均の本数',counts.reduce((sum,value,i)=>sum+i*value,0)/possibilities.length]];
  },[{policy:'all'},{policy:'linked'}]);
const fairSeeds={first:'一冊目のくじ帳',second:'二冊目のくじ帳'};
function coloredSample(count,seed){
  let x=seed,sum=0,maximum=0;
  for(let i=0;i<count;i++){
    x=(Math.imul(x,1664525)+1013904223)>>>0;
    const value=pathsAcross(x>>>28).length;
    sum+=value;
    maximum=Math.max(value,maximum);
  }
  return {mean:sum/count,maximum};
}
const runCuts=measurement('くじで色を決めて何度も試します。十回と千回で平均の本数を見て、十六通りをすべて調べた平均や最多と比べよう。',
  [['seed','使うくじ帳',fairSeeds],['count','試す回数',{'10':'十回','1000':'千回'}]],({seed,count})=>{
    const model=coloredSample(Number(count),seed==='first'?9127:8019);
    const complete=cutLabStats(cycleMask);
    return [['くじで調べた平均の本数',model.mean],['くじで調べた最多の本数',model.maximum],
      ['全通りの平均',complete.total/16],['全通りの最多',complete.maximum]];
  },[{seed:'first',count:10},{seed:'first',count:1000},{seed:'second',count:1000}]);
const firstCut=playEvents([markAll]),lastCut=changingConditions([trackCut,runCuts]);
const cutScenes={
  prompts:[...firstCut.prompts,...lastCut.prompts],
  start:stage=>stage?lastCut.start(stage-1):firstCut.start(0),
  apply:(state,action,stage)=>stage?lastCut.apply(state,action,stage-1):firstCut.apply(state,action,0),
  controls:stage=>stage?lastCut.controls(stage-1):firstCut.controls(0),
  view:(state,stage)=>stage?lastCut.view(state,stage-1):firstCut.view(state,0),
  complete:(stage,state)=>stage?lastCut.complete(stage-1,state):firstCut.complete(0,state),
  pending:(stage,state)=>stage?lastCut.pending(stage-1,state):firstCut.pending(0,state),
};

const directions={pairs:'荷を選ぶか選ばないか全て見る',halve:'並んだ札を半分ずつ確かめる',rest:'二本の残りの長さで考える'};
const pathsForQuest=measurement('荷を選ぶ仕事、一枚の札を見つける仕事、二本の木を切る仕事では、次に何を調べるか違います。それぞれの手順が残した数を見よう。',
  [['method','使う手順',directions]],({method})=>{
    if(method==='pairs'){
      const all=Array.from({length:8},(_,i)=>i);
      return [['最後まで調べた組',all.length],['使う手がかり','三つの荷の有無を一つずつ決める']];
    }
    if(method==='halve'){
      const sorted=[1,2,3,5,7,9,11,12],target=9,trace=[];
      let lower=0,upper=sorted.length;
      while(lower<upper){
        const mid=Math.floor((lower+upper)/2);
        trace.push(upper-lower);
        if(sorted[mid]===target)break;
        if(sorted[mid]<target)lower=mid+1;else upper=mid;
      }
      return [['毎回に残した範囲',trace.join('、')],['見つけた札',target]];
    }
    let a=112,b=42;
    const trace=[];
    while(b){trace.push(a%b);[a,b]=[b,a%b];}
    return [['毎回の余り',trace.join('、')],['二本に使える切り幅',a]];
  },Object.keys(directions).map(method=>({method})));
const combineMethods={merge:'二組の札を小さい順にそろえる',duplicate:'同じ番号を隣へ寄せて見つける',save:'途中で求めた回数を控えに残す'};
const combineTags=measurement('小さな仕事を二つに分けて戻す台、札を並べて探す台、同じ問いに戻るたび控えを使う台を見よう。それぞれ何を残して答えを出すかな。',
  [['method','使う手順',combineMethods]],({method})=>{
    if(method==='merge'){
      const [a,b]=[[3,9,2],[5,1,4]].map(values=>values.sort((x,y)=>x-y));
      const combined=[];
      while(a.length&&b.length)combined.push(a[0]<b[0]?a.shift():b.shift());
      return [['そろえた札',[...combined,...a,...b].join('、')],['使ったもの','小さい二組の答え']];
    }
    if(method==='duplicate'){
      const list=[7,3,9,3,2].sort((a,b)=>a-b);
      return [['同じ番号',list.find((value,i)=>value===list[i+1])],['使ったもの','離れていた同じ番号を並べた札']];
    }
    const saved=[1,1];
    for(let i=2;i<=5;i++)saved.push(saved[i-1]+saved[i-2]);
    return [['五段目までの上り方',saved.at(-1)],['使ったもの','重なる下の段の答え']];
  },Object.keys(combineMethods).map(method=>({method})));
const assembly={choose:'目の前でよい札を選ぶ',bound:'見張りの目印を見積もる',improve:'道具を動かしてよくする'};
const compareResults=measurement('仕事の結果を数えるだけでなく、最もよいと分かったもの、必要な数を見積もれたもの、今の置き方よりよくできたものを区別しよう。',
  [['case','今回の仕事',assembly]],({case:which})=>{
    if(which==='choose'){
      const values=[4,3,1];let remain=6,count=0;
      for(const value of values){const used=Math.floor(remain/value);remain-=value*used;count+=used;}
      return [['最初の選び方で使った札',count],['より少ない置き方','3を二枚']];
    }
    if(which==='bound'){
      const used=[['A','B'],['C','D']];
      return [['目印の上限の見本',new Set(used.flat()).size],['置く必要がある少なくとも',used.length]];
    }
    const scores=[3,5,8].map(tasks=>tasks*2);
    return [['試した三通りの仕上がり',scores.join('、')],['この三通りの中の最大',Math.max(...scores)]];
  },Object.keys(assembly).map(which=>({case:which})));
const costs=measurement('同じ倉の仕事で、前もって合計を記す、調べる棚を減らす、くじで見て平均を出す場合の手間を比べよう。',
  [['case','使う手順',{memory:'先に札の合計を書く',prune:'重すぎる組を途中で省く',sample:'十回くじを引く'}]],({case:which})=>{
    if(which==='memory'){
      const totals=[3,4,1,8].reduce((a,b)=>[...a,a.at(-1)+b],[0]);
      return [['控えに使う欄',totals.length],['二日目と三日目の合計',totals[3]-totals[1]]];
    }
    if(which==='prune')return [['重さ5の荷車に6の荷を置いた枝','ここから先は調べない']];
    return [['調べた十回の平均',coloredSample(10,9127).mean],['全十六通りの平均',cutLabStats(cycleMask).total/16]];
  },['memory','prune','sample'].map(which=>({case:which})));
const useProduct=measurement('四までの数を順に掛ける場合と、ひとつ前の答えを求めてから掛ける場合を動かし、答えと途中の記録を見よう。',
  [['method','掛ける手順',{repeat:'順に掛ける',nested:'小さい答えを頼む'}]],({method})=>{
    const n=4;
    const product=method==='repeat'?Array.from({length:n},(_,i)=>i+1).reduce((a,b)=>a*b,1):(function factorial(x){return x<=1?1:x*factorial(x-1);})(n);
    return [['最後の積',product],['控えた掛ける数の最大',method==='repeat'?1:n-1]];
  },[{method:'repeat'},{method:'nested'}]);
const checkMethods=measurement('四枚の札で、印のある一枚を探します。札を一枚ずつ開く場合と、光の向きを変えてから測る場合で、その手順が何を一度に教えるか見比べよう。',
  [['method','札を探す手順',{cards:'札を一枚ずつ開く',light:'印の札の光を逆にして合わせる'}]],({method})=>{
    if(method==='cards'){
      const cards=[false,false,false,true],reads=cards.findIndex(Boolean)+1;
      return [['調べた札の枚数',reads],['見つけた札',reads]];
    }
    const trial=groverReplay('11',['oracle','diffuse']);
    return [['光の向きを変えた数',1],['欲しい札が出る割合',Math.round(trial.probabilities[3]*100)+'%'],['同じ試しで読める札',1]];
  },[{method:'cards'},{method:'light'}]);

const walkGap=measurement('二人は向かい合って布を運ぶ模型です。最初の間を四歩と六歩に替え、一刻進むたびに二人の間に何歩残るか見よう。',
  [['space','最初の間隔',{4:'四歩ぶん',6:'六歩ぶん'}],['tick','進める時間',{1:'一刻目まで',2:'二刻目まで'}]],({space,tick})=>{
    const gap=Number(space)-[3,2].slice(0,Number(tick)).reduce((a,b)=>a+b,0);
    return [['二人の間に残った歩数',Math.max(0,gap)],['近づいた結果',gap<=0?'触れた':'まだ間がある']];
  },[4,6].flatMap(space=>[1,2].map(tick=>({space,tick}))));
const signals={voice:'「置こう」と聞こえた',card:'止まる約束の札を見た',step:'相手が足の位置を替えた'};
const signalDecision=measurement('布を置く声、止まる札、足の動きがあります。受け取った合図に応じて動く方法と、足の動きだけで決めてしまった場合を比べよう。',
  [['signal','相手から見えたこと',signals],['action','人形がすること',{pause:'手を止めて確かめる',pull:'すぐ布を引く'}]],({signal,action})=>{
    const known=signal!=='step';
    return [['相手が伝えたこと',signal==='voice'?'布を置こう':signal==='card'?'止まろう':'どうしたいかまだ聞いていない'],
      ['布の様子',action==='pause'?'動かさずに待っている':known?'止める合図のあとで布が動いた':'相手の考えを聞く前に布が動いた']];
  },[{signal:'voice',action:'pause'},{signal:'card',action:'pause'},{signal:'step',action:'pause'},{signal:'step',action:'pull'}]);
const teamCloth=measurement('同じ時刻に動く二台の人形と、人と一緒に運ぶ人形を試します。持つ手を替える場合も、相手が止めたあとに布を引かず、次の合図を待てるか見よう。',
  [['team','運ぶ組',{tools:'二台の人形',human:'旅人と人形'}],['rule','途中で合図が来た場合',{clock:'最初に決めた時刻に動く',wait:'相手が合図を返すまで待つ'}]],({team,rule})=>{
    const stopped=team==='human';
    const pull=rule==='clock'||!stopped;
    return [['相手からの合図',stopped?'持つ手を替えるので待って':'次へ運べる'],['人形が布を動かしたか',pull?'動かした':'待った'],
      ['二人の息がそろったか',pull&&stopped?'そろわなかった':'そろった']];
  },[{team:'tools',rule:'clock'},{team:'human',rule:'clock'},{team:'human',rule:'wait'}]);

const scenarios={first:'図で読みたいと話した',stop:'今日はもう休みたいと話した',again:'次の日に来た'};
const assistChoices={read:'図で続ける',rest:'ここで止めておく',ask:'今日はどうしたいか尋ねる'};
const askFirst=measurement('案内を見たい人が来ました。図を選んだ日も、休みたい日も、次に来た日も、本人の言ったことを聞いてから仕掛けを動かそう。',
  [['where','本人が話したこと',scenarios],['action','どうするか',assistChoices]],({where,action})=>{
    const expected={first:'read',stop:'rest',again:'ask'}[where];
    return [['案内の様子',action==='read'?'図を表示した':action==='rest'?'表示を止めた':'希望を聞いた'],
      ['本人の希望に合わせたか',action===expected?'合わせた':'本人の返事をもう一度聞く']];
  },[{where:'first',action:'read'},{where:'stop',action:'rest'},{where:'again',action:'ask'}]);
const redIntent=measurement('同じ一歩でも、赤い棚へ行く人と、青い棚へ行く人で前の事情が違います。赤へ一歩進んだあと、赤い棚へ行く見込みを二通りで調べよう。',
  [['prior','歩く前の赤の見込み',{half:'赤と青は半々',little:'赤は十人に一人'}]],({prior})=>{
    const initial=prior==='half'?.5:.1;
    const posterior=.8*initial/(.8*initial+.2*(1-initial));
    return [['赤い棚へ向かう見込み',Number((posterior*100).toFixed(2))+'%'],['助けが要るか','本人に聞くまで分からない']];
  },[{prior:'half'},{prior:'little'}]);
const workRecords={dry:[true,true,true,true],wet:[true,false,false]};
const useRecords=measurement('乾いた札を読んだ日は四件とも合いました。雨の日の札をいまの見本で読み、どれに人の確認が要るか、乾いた札と分けて数えてね。',
  [['paper','今日の札',{dry:'乾いた札',wet:'水に濡れた札'}],['care','任せ方',{none:'人形の答えをそのまま使う',all:'人が一度照合して渡す'}]],({paper,care})=>{
    const records=workRecords[paper],mistakes=records.filter(value=>!value).length;
    return [['人形が正しく読んだ数',records.length-mistakes],['人が確認した数',care==='all'?records.length:0],
      ['確認せず渡すと誤ったままの数',care==='none'?mistakes:0]];
  },[{paper:'dry',care:'none'},{paper:'wet',care:'none'},{paper:'wet',care:'all'}]);

export const workshopColoredTrailsAndHelpers={
  'workshop-count-which-trails-cross-a-random-two-color-split':cutScenes,
  'workshop-review-why-each-method-fits-its-problem':changingConditions([pathsForQuest,combineTags,compareResults,costs,useProduct,checkMethods]),
  'workshop-carry-with-a-person-using-space-and-clear-signals':changingConditions([walkGap,signalDecision,teamCloth]),
  'workshop-ask-before-helping-and-check-when-old-success-does-not-transfer':changingConditions([askFirst,redIntent,useRecords]),
};
