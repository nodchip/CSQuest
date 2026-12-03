import {teleportBranch,teleportCorrect,teleportInputs,teleportSame} from './teleport.js';
import {simonCases,simonCandidates,simonDistribution} from './simon-period.js';
import {deutschTrace} from './deutsch-interferometer.js';
import {periodQftState,periodQftSample} from './period-qft.js';
import {changingConditions,measurement} from './workshop-measurements.js';
import {workshopCanvasPicture} from './workshop-observation-charts-experiments.js';

const scalar=value=>Number(value.toFixed(6));
const percent=value=>Number((value*100).toFixed(2))+'%';
const renderVector=terms=>terms.map(scalar).join('、');
const lightKinds={zero:'出口0に出る光',one:'出口1に出る光',plus:'二つの出口に向く光',minus:'片方の向きが逆の光'};
const twoSymbols={a:'○○',b:'○●',c:'●○',d:'●●'};
const results={a:'00',b:'01',c:'10',d:'11'};
const remedies={none:'そのままにする',swap:'二つの道を入れ替える',turn:'片側の向きを逆にする',both:'入れ替えて片側も逆にする'};
const coincide=(left,right)=>left.reduce((sum,part,index)=>sum+part*right[index],0);
const product=(left,right)=>left.flatMap(x=>right.map(y=>x*y));
const noCopy=measurement('出口0の光と、両方の出口に向かう光を見比べます。二つずつ同じ光に写せたと仮定して、光の似かより方が写す前と同じかを確かめよう。',
  [['work','二つの台に置く光',{before:'元の光と空の台',after:'元の光を二つ置く'}]],({work})=>{
    const a=teleportInputs.zero.vector,b=teleportInputs.plus.vector;
    return [['二組の光の似かより方',scalar(work==='before'?coincide(product(a,a),product(b,a)):coincide(product(a,a),product(b,b)))]];
  },[{work:'before'},{work:'after'}]);
const correctLight=measurement('送り手が見つけた二つの印を受け取りました。印から、左右を入れ替えるか片方の向きを逆にするか決め、受け手の光を元と見比べよう。',
  [['source','送り手の光',lightKinds],['symbol','届いた二つの印',twoSymbols],['apply','受け手の門',remedies]],({source,symbol,apply})=>{
    const bits=results[symbol],before=teleportBranch(source,bits);
    const array=teleportCorrect(before.before,apply==='swap'||apply==='both',apply==='turn'||apply==='both');
    return [['この印が出る割合',percent(before.probability)],['受け手の光',renderVector(array)],
      ['送り手の光と照合',teleportSame(array,teleportInputs[source].vector)?'同じ':'違う']];
  },[{source:'zero',symbol:'a',apply:'none'},{source:'one',symbol:'b',apply:'swap'},
    {source:'plus',symbol:'c',apply:'turn'},{source:'minus',symbol:'d',apply:'both'}]);
const deliverLight=measurement('離れた塔へ二つの印を届ける前と、届けたあとを比べます。受け手がどの門を使うか決められる時と、送り手に元の光が残るかを見よう。',
  [['stage','どこまで済んだか',{ready:'送り手はまだ光を見ていない',waiting:'送り手は見たが、印は輸送中',received:'二つの印が届き門を選んだ'}]],({stage})=>{
    if(stage==='ready')return [['送り手の光','元の光がある'],['受け手の門','まだ決められない']];
    if(stage==='waiting')return [['送り手の光','二つの測定の印が残る'],['受け手の門','二つの印を待つ']];
    const {before}=teleportBranch('plus','10');
    const after=teleportCorrect(before,false,true);
    return [['送り手の光','二つの測定の印が残る'],['受け手の光',teleportSame(after,teleportInputs.plus.vector)?'元の光と同じ':'違う']];
  },[{stage:'ready'},{stage:'waiting'},{stage:'received'}]);

function overlap(a,b){
  return [...a].reduce((sum,x,i)=>sum+Number(x)*Number(b[i]),0)%2;
}
const tiles=width=>Array.from({length:2**width},(_,value)=>value.toString(2).padStart(width,'0'));
const words4=tiles(4),words3=tiles(3);
const hidden='1011';
const bitLabels={'1000':'左端','0100':'左から二番目','0010':'左から三番目','0001':'右端'};
const askTile=measurement('四つの場所に隠した印を、一か所ずつ指定して調べます。その場所で重なった印が奇数か偶数か返ってくるので、四か所の返事を順に見よう。',
  [['place','調べる場所',bitLabels]],({place})=>[['返事の印',overlap(hidden,place)]],
  Object.keys(bitLabels).map(place=>({place})));
function combineTiles(keys,signs){
  return keys.map(row=>signs.reduce((sum,s,i)=>sum+(overlap(row,keys[i])?-s:s),0)/Math.sqrt(keys.length));
}
const tileSequence=measurement('光で四つの場所を一度に照らし、返事に応じて向きを変えます。そのまま見るときと、すべての光を合わせてから見るときで、読める結果を比べよう。',
  [['stage','光を読むところ',{plain:'均等に分けた直後',phase:'向きを変えた直後',final:'光を合わせたあと'}]],({stage})=>{
    const size=Math.sqrt(words4.length);
    let amplitudes=words4.map(mask=>(stage!=='plain'&&overlap(hidden,mask)?-1:1)/size);
    if(stage==='final')amplitudes=combineTiles(words4,amplitudes);
    const likely=words4.filter((_,i)=>amplitudes[i]**2>1e-10);
    return [['光が届く札',likely.join('、')],['一つの札に出る割合',percent(amplitudes.find(v=>Math.abs(v)>1e-9)**2)]];
  },[{stage:'plain'},{stage:'phase'},{stage:'final'}]);
const restrictions={first:'全部0の札だけ',one:'その次の札まで',repeat:'同じ札がもう一度出た',full:'違う札も届いた'};
const pairedTiles=measurement('対で同じ印の返る扉には、隠れた違いがあります。調べて得た札を一つずつ増やし、同じ札が繰り返されたときも候補を数えよう。',
  [['door','調べる扉',{A:'月の扉',B:'星の扉'}],['observe','届いた札',restrictions]],({door,observe})=>{
    const chosen=simonCases[door];
    const selected=observe==='first'?chosen.samples.slice(0,1):observe==='one'?chosen.samples.slice(0,2):
      observe==='repeat'?[...chosen.samples.slice(0,2),chosen.samples[1]]:chosen.samples;
    const remaining=simonCandidates(selected);
    return [['実際に読んだ札',selected.join('、')],['この扉で出る札',Object.entries(simonDistribution(chosen.secret)).filter(([,p])=>p>0).map(([name])=>name).join('、')],
      ['残った違いの候補数',remaining.length],['違いの候補',remaining.join('、')]];
  },[{door:'A',observe:'first'},{door:'A',observe:'one'},{door:'A',observe:'repeat'},{door:'A',observe:'full'},{door:'B',observe:'full'}]);


const pairedRules={A:'両方に0を返す',B:'0と1を順に返す',C:'1と0を順に返す',D:'両方に1を返す'};
const passTwo=measurement('鏡へ二つの道から光を送ります。それぞれの返事が1ならその道の向きが逆になります。光を合わせたとき、同じ返事と違う返事の出口を比べよう。',
  [['rule','二枚の返事',pairedRules]],({rule})=>{
    const trace=deutschTrace(rule);
    return [['道ごとの向き',trace.oracle.map(n=>n<0?'逆向き':'はじめの向き').join('、')],
      ['出口0と出口1の割合',trace.probabilities.map(percent).join('、')]];
  },Object.keys(pairedRules).map(rule=>({rule})));
const wideRules={zero:'全部に0を返す',one:'全部に1を返す',half:'半分に0、半分に1を返す'};
function ruleAmplitudes(rule,stage){
  const signs=words3.map((_,i)=>{
    const reversed=rule==='one'||(rule==='half'&&[1,3,5,6].includes(i));
    return (reversed&&stage!=='ready'?-1:1)/Math.sqrt(8);
  });
  return stage==='combine'?combineTiles(words3,signs):signs;
}
const eightExits=measurement('八つの入口でも、返事は全部同じか、半分ずつかに決まっています。光をまとめたあと、どの出口に印が出るか調べよう。',
  [['rule','八枚の返事',wideRules]],({rule})=>{
    const answer=ruleAmplitudes(rule,'combine');
    return [['000に出る割合',percent(answer[0]**2)],['ほかに光が出る場所',words3.filter((_,i)=>i>0&&Math.abs(answer[i])>1e-6).join('、')||'ない']];
  },Object.keys(wideRules).map(rule=>({rule})));
const timingRules=measurement('半分ずつの返事を用意しました。光を分けたとき、返事で向きを変えたとき、合わせたあとで、出る割合を比べよう。',
  [['stage','見るところ',{ready:'光を分けただけ',reversed:'返事で向きを変えたあと',combine:'光を合わせたあと'}]],({stage})=>{
    const answer=ruleAmplitudes('half',stage);
    return [['000に出る割合',percent(answer[0]**2)],['光が姿を見せる出口の数',answer.filter(v=>Math.abs(v)>1e-6).length]];
  },[{stage:'ready'},{stage:'reversed'},{stage:'combine'}]);

const pulseOrders={exact:'四枚おき',wide:'三枚おき'};
function mirrorSpectrum(spacing,offset){
  if(spacing==='exact')return periodQftState(2,Number(offset));
  const positions=Array.from({length:16},(_,i)=>i).filter(i=>i%3===Number(offset));
  const part=1/(4*Math.sqrt(positions.length));
  const transformed=Array.from({length:16},(_,bin)=>{
    let re=0,im=0;
    for(const position of positions){
      const angle=-2*Math.PI*position*bin/16;
      re+=part*Math.cos(angle);im+=part*Math.sin(angle);
    }
    return {re,im,p:re*re+im*im};
  });
  return {positions,transformed};
}
const drawSpectrum=({spacing,offset})=>{
  const {transformed}=mirrorSpectrum(spacing,offset);
  return workshopCanvasPicture('十六枚の鏡に出る光の割合',ctx=>{
    ctx.font='10px sans-serif';
    for(const [index,{p}] of transformed.entries()){
      const height=90*p/.4;
      ctx.fillStyle='#635b85';ctx.fillRect(20+index*19,108-height,14,height);
      ctx.fillStyle='#253e34';ctx.fillText(String(index),20+index*19,121);
    }
  });
};
const mirrorPositions=measurement('十六枚の鏡を使います。光る札の場所を一枚ずらした場合と、間隔を変えた場合で、合わせ直した光がどの番号に集まるか比べよう。',
  [['spacing','元の札の並び',pulseOrders],['offset','はじめの印',{'0':'0番','1':'1番'}]],({spacing,offset})=>{
    const {positions,transformed}=mirrorSpectrum(spacing,offset);
    const high=transformed.flatMap(({p},i)=>p>=.15?[i+'（'+percent(p)+'）']:[]);
    return [['最初に光のある札',positions.join('、')],['強く光る鏡の番号と割合',high.join('、')]];
  },[{spacing:'exact',offset:0},{spacing:'exact',offset:1},{spacing:'wide',offset:0}],drawSpectrum);
const traceMirrors=measurement('最初に光った札、鏡で光を合わせた直後、光の強さから出やすさが分かったところを順に見よう。同じ5番を追うと記録に何が残るかな。',
  [['stage','見るところ',{source:'最初の札の場所',after:'鏡で合わせた光',record:'光の出やすさ'}]],({stage})=>{
    const {positions,transformed}=mirrorSpectrum('wide','0');
    const {re,im,p}=transformed[5];
    return stage==='source'?[['札を置いた番号',positions.join('、')]]:
      stage==='after'?[['5番で重なった光の成分',scalar(re)+'、'+scalar(im)]]:[['5番に出る割合',percent(p)]];
  },[{stage:'source'},{stage:'after'},{stage:'record'}]);
const validateMirror=measurement('鏡に出た番号から、元の間隔の候補を探します。その候補の回数だけ印を重ね、もとの割り方で余りが1に戻るか実際に調べよう。',
  [['number','光った鏡の番号',{'0':'0番','4':'4番','8':'8番','12':'12番'}]],({number})=>{
    const sample=periodQftSample(Number(number));
    return [['調べる間隔',sample.denominator],['重ねた結果の余り',sample.power],['元の間隔と照合',sample.verified?'使える候補':'別の記録を試す']];
  },[0,4,8,12].map(number=>({number})));

export const workshopMirrorsAndMessages={
  'workshop-send-two-marks-to-restore-the-light':changingConditions([noCopy,correctLight,deliverLight]),
  'workshop-read-the-rule-hidden-in-the-paired-tiles':changingConditions([askTile,tileSequence,pairedTiles]),
  'workshop-send-two-phases-to-the-right-exit':changingConditions([passTwo,eightExits,timingRules]),
  'workshop-find-the-rhythm-in-the-fourier-mirrors':changingConditions([mirrorPositions,traceMirrors,validateMirror]),
};
