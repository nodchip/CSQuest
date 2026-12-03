import {geometricLampSum,harmonicBlock,reciprocalLimitIndex} from './observatory-light-limits.js';
import {changingConditions,measurement} from './workshop-measurements.js';

const fmt=value=>Number(value.toFixed(6));
const natural=measurement('セナが二列の鏡に札を付けました。二つの列を六枚目まで読み出して、何番目の札が同じか、どの札が繰り返し出るかを調べよう。',
 [['order','調べる鏡の列',{regular:'１、２、３と並べた列',interleave:'１を間に入れた列'}]],
 ({order})=>{
  const ids=[1,2,3,4,5,6].map(n=>order==='regular'?n:n%2?1:n/2+1);
  return [['六枚の札',ids.join('、')],['三枚目の札',ids[2]],['１の札の数',ids.filter(n=>n===1).length]];
 },[{order:'regular'},{order:'interleave'}]);
const threshold=measurement('n番目の鏡の光は、中心から１をnで割った分だけ離れます。幅の境目に当たった光は内側に数えません。幅を変えて、ここから先は全部内側に入ると言える最初の鏡を探そう。',
 [['width','中心からの幅',{quarter:'四分の一',tenth:'十分の一'}],
  ['start','どの鏡から見るか',{border:'幅の境目に当たる鏡から',next:'その次の鏡から'}]],
 ({width,start})=>{
  const tolerance=width==='quarter'?1/4:1/10;
  const n=reciprocalLimitIndex(tolerance)-(start==='border'?1:0);
  return [['最初の鏡',n+'番目'],['最初の光のずれ',fmt(1/n)],
   ['それ以降の光も幅より内側か',1/n<tolerance?'すべて内側':'最初が境目にある']];
 },[{width:'quarter',start:'border'},{width:'quarter',start:'next'},{width:'tenth',start:'next'}]);
const near=measurement('鏡を位置２に置くと光は４の印に当たります。置く場所を少し動かしたときの光を、印からの幅と比べよう。鏡を動かせる幅と、光が動ける幅は別々に決めます。',
 [['width','光の許されるずれ',{wide:'１より小さい',narrow:'0.1より小さい'}],
  ['mirror','鏡の位置の決め方',{fixed:'中心から0.2ずつ',scaled:'光の幅の５分の１ずつ'}]],
 ({width,mirror})=>{
  const tolerance=width==='wide'?1:0.1;
  const move=mirror==='fixed'?0.2:Math.min(1,tolerance/5);
  const hits=[2-move,2+move].map(x=>x*x);
  const error=Math.max(...hits.map(y=>Math.abs(y-4)));
  return [['左右の端に置いたときの光',hits.map(fmt).join('、')],
   ['いちばん大きいずれ',fmt(error)],['二つの端とも幅より内側か',error<tolerance?'内側':'片方が外に出る']];
 },[{width:'wide',mirror:'fixed'},{width:'narrow',mirror:'fixed'},{width:'narrow',mirror:'scaled'}]);
const sum=measurement('毎日、器に光をためます。前の日の半分を足す器と、毎日同じだけ足す器を、二日目と八日目まで動かそう。その日に足す量と、初日からの合計を比べてね。',
 [['ratio','光の足し方',{half:'初日は半分、次の日から前の日の半分',steady:'毎日１ずつ'}],
  ['days','ためる日数',{'2':'二日','8':'八日'}]],
 ({ratio,days})=>{
  const r=ratio==='half'?1/2:1,n=Number(days);
  return [['最後の日に足した光',fmt(r**n)],['初日からの合計',fmt(geometricLampSum(r,n))]];
 },[{ratio:'half',days:'2'},{ratio:'half',days:'8'},{ratio:'steady',days:'8'}]);
const blocks=measurement('別の器では、n日目に１をnで割った分を足します。一日分が小さくなっても、一区切り分はどうなるでしょう？　そばの目印は毎日、左の−１と右の１を行き来します。その動きも見てみよう。',
 [['block','調べる日数の区切り',{'1':'２日目','3':'５〜８日目','6':'33〜64日目'}]],
 ({block})=>{
  const k=Number(block),{from,to,total,bound}=harmonicBlock(k);
  return [['区切りの日数',to-from+1],['区切りの最後の日に足す光',fmt(1/to)],
   ['この区切りで足した光',fmt(total)],['どの区切りでも足せる量の下限',bound],
   ['初日からの合計の下限',1+k*bound],['目印の最後の二日間',[(-1)**(to-1),(-1)**to].join('、')]];
 },[{block:'1'},{block:'3'},{block:'6'}]);
const resolve=measurement('二つの測り台は、真ん中に鏡を置くとどちらも上と下の値が０になってしまいます。真ん中のすぐ近くで測り、別の書き方にした値とも比べよう。',
 [['bench','測り台',{square:'２の印の近く',turn:'０の印の近く'}],
  ['distance','真ん中から離す幅',{'0':'動かさない','0.25':'0.25','0.01':'0.01'}]],
 ({bench,distance})=>{
  const h=Number(distance);
  if(bench==='square'){
   const x=2+h;
   return [['上の値',fmt(x*x-4)],['下の値',h],
    ['上を下で割った値',h?fmt((x*x-4)/h):'０を０で割れない'],
    ['共通する掛け算を外した式の値',fmt(x+2)]];
  }
  return [['上の値',fmt(1-Math.cos(h))],['下の値',fmt(h*h)],
   ['上を下で割った値',h?fmt((1-Math.cos(h))/(h*h)):'０を０で割れない'],
   ['上と下の変わり方を二度調べた後の比',fmt(Math.cos(h)/2)]];
 },[{bench:'square',distance:'0'},{bench:'square',distance:'0.01'},
  {bench:'turn',distance:'0'},{bench:'turn',distance:'0.25'},{bench:'turn',distance:'0.01'}]);

export const observatoryLightPlay={
 'observatory-light-limits':changingConditions([natural,threshold,near,sum,blocks,resolve]),
};
