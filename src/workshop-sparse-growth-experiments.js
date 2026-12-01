import {changingConditions,measurement} from './workshop-measurements.js';
import {colorGrid} from './workshop-graphics-experiments.js';
import {board} from './workshop-shape-experiments.js';
import {lsystemSegments} from './l-system-garden.js';
import {octant,localOctant} from './sparse-octree.js';

const gold=[247,196,92],blue=[91,177,222],dark=[37,51,64];
const round=value=>Number(value.toFixed(3));
const samples=[
  {x:0,y:0,z:0,value:4},{x:1,y:0,z:0,value:2},
  {x:0,y:1,z:0,value:3},{x:3,y:3,z:3,value:5},
];
const scattered=Array.from({length:8},(_,i)=>({x:2*(i%2),y:2*(Math.floor(i/2)%2),z:2*Math.floor(i/4),value:2}));
const model=['model','霧の記録',{points:'測った場所だけの記録',cubes:'区画ごとの記録',interpolated:'二点の間も見積もる記録'}];
function valueAt(x,representation){
  const exact=samples.find(point=>point.x===x&&point.y===0&&point.z===0);
  if(exact)return {value:exact.value,origin:'測った場所'};
  if(representation==='points')return {value:'なし',origin:'測っていない'};
  const left=samples.find(point=>point.x===Math.floor(x)&&point.y===0&&point.z===0);
  const right=samples.find(point=>point.x===Math.ceil(x)&&point.y===0&&point.z===0);
  if(representation==='cubes')return left ? {value:left.value,origin:'同じ区画の代表の値'} : {value:'なし',origin:'区画の記録がない'};
  if(!left||!right)return {value:'なし',origin:'両側にある測定値がそろわない'};
  const offset=x-Math.floor(x);
  return {value:left.value*(1-offset)+right.value*offset,origin:'隣の測定値からの見積もり'};
}
const probe=['probe','霧を調べる目盛り',{'0.5':'二つの測り跡の間','1':'測った場所','1.5':'測った場所の先'}];
function masks(points){
  const regions=Array.from({length:8},()=>new Set());
  for(const {x,y,z} of points)regions[octant(x,y,z)].add(localOctant(x,y,z));
  return regions;
}
const locations=['low','high','empty'];
const slice=['box','開ける箱',{low:'手前の低い角',high:'向こうの高い角',empty:'奥の低い角'}];
const indices={low:0,high:7,empty:4};
const cornerNames=['手前の左下','手前の右下','手前の左上','手前の右上','奥の左下','奥の右下','奥の左上','奥の右上'];
function storageCost({pattern,mode}){
  const regions=masks(pattern==='clustered'?samples:scattered);
  const filled=regions.filter(region=>region.size).length;
  const values=mode==='full'?64:8*filled;
  const index=mode==='full'?0:1+2*filled;
  return {filled,values,index,total:values+index,regions};
}
const volume=changingConditions([
  measurement('霧の濃さを測った二つの印があります。印の間を調べ、測った点だけを読む場合、区画の値を読む場合、両側の値から間を見積もる場合を比べましょう。',
    [model,probe],({model,probe})=>{
      const {value,origin}=valueAt(Number(probe),model);
      return [['この場所で読めた値',value],['値の出どころ',origin]];
    },[{model:'points',probe:.5},{model:'cubes',probe:.5},{model:'interpolated',probe:.5},{model:'interpolated',probe:1.5}],
    ({model,probe})=>{
      const {value}=valueAt(Number(probe),model);
      const bars=[samples[0].value,samples[1].value,typeof value==='number'?value:0];
      return colorGrid(Array.from({length:12},(_,i)=>{
        const column=i%3,height=4-Math.floor(i/3);
        return bars[column]>=height?(column===2?blue:gold):dark;
      }),3,'左の二本は測定値。右の青い棒は、選んだ場所で読めた値。',19);
    }),
  measurement('霧の記録の箱を、横・縦・奥へ二つずつに分けます。三つの箱を開け、どの小区画には測り跡があり、どこは記録がないか比べましょう。',
    [slice],({box})=>{
      const regions=masks(samples),present=regions[indices[box]];
      return [['記録のある箱',regions.filter(region=>region.size).length],['開けた箱の測り跡',present.size],
        ['記録がある小区画',[...present].map(i=>cornerNames[i]).join('、')||'なし']];
    },locations.map(box=>({box})),({box})=>colorGrid(Array.from({length:8},(_,i)=>
      masks(samples)[indices[box]].has(i)?gold:dark),4,'上段が手前、下段が奥。金色は記録がある小区画。',20)),
  measurement('箱ごとに、八つの小区画の値と、箱を探すための札二枚を置きます。霧の記録が二箱に集まる場合と八箱に広がる場合で、使う札や値の合計を比べましょう。',
    [['pattern','測り跡の散らばり',{clustered:'二つの箱に集まる',scattered:'八つの箱に散らばる'}],
     ['mode','記録の仕方',{full:'すべての小区画を並べる',sparse:'使う箱にだけ札を付ける'}]],settings=>{
      const {filled,values,index,total}=storageCost(settings);
      return [['測った箱',filled],['記録する値',values],['箱を探す札',index],['値と札の合計',total]];
    },[{pattern:'clustered',mode:'full'},{pattern:'clustered',mode:'sparse'},
      {pattern:'scattered',mode:'full'},{pattern:'scattered',mode:'sparse'}],settings=>{
      const {regions}=storageCost(settings);
      return colorGrid(regions.flatMap(region=>Array.from({length:8},(_,i)=>region.has(i)?gold:
        region.size||settings.mode==='full'?blue:dark)),8,'一行が一つの箱。青は値を置く場所、金色は測った場所。',10);
    }),
]);

function koch(a,b){
  const dx=(b[0]-a[0])/3,dy=(b[1]-a[1])/3;
  const one=[a[0]+dx,a[1]+dy],two=[b[0]-dx,b[1]-dy];
  const raised=[one[0]+.5*dx-Math.sqrt(3)/2*dy,one[1]+Math.sqrt(3)/2*dx+.5*dy];
  return [one,raised,two,b];
}
function snowLine(depth){
  let points=[[0,0],[1,0]];
  for(let level=0;level<depth;level++){
    points=[points[0],...points.slice(1).flatMap((point,i)=>koch(points[i],point))];
  }
  const length=points.slice(1).reduce((sum,[x,y],i)=>sum+Math.hypot(x-points[i][0],y-points[i][1]),0);
  return {points,length};
}
const twigRule='F[+F]F[-F]';
function twigWord(depth){
  let word='F';
  for(let level=0;level<depth;level++)word=word.replaceAll('F',twigRule);
  return word;
}
function twig(word,remember){
  const lines=lsystemSegments(remember?word:word.replace(/[\[\]]/g,''));
  return lines.map(([ax,ay,bx,by])=>[[ax,ay],[bx,by]]);
}
function branchCount(word){
  let depth=0,main=0,branches=0;
  for(const symbol of word){
    if(symbol==='[')depth++;
    if(symbol===']')depth--;
    if(symbol==='F'){
      if(depth)branches++;
      else main++;
    }
  }
  return {main,branches};
}
const branchProject=([x,y])=>[70+x*12,86+y*12];
const level=['level','置き換える回数',{'0':'まだ置き換えない','1':'一回','2':'二回'}];
const growth=changingConditions([
  measurement('庭の石の道を一本引き、まっすぐな部分を全部、小さな山を含む四本に置き換えます。一回、二回と進め、描いた線の本数と道全体の長さを比べましょう。',
    [level],({level})=>{
      const {points,length}=snowLine(Number(level));
      return [['線の本数',points.length-1],['元の道を1とした道の長さ',round(length)]];
    },[{level:0},{level:1},{level:2}],({level})=>board({paths:[snowLine(Number(level)).points]},
      ([x,y])=>[17+104*x,72-104*y],'一本を小さな山を含む四本で置き換えた道。')),
  measurement('幹から枝へ曲がります。枝を描き終えたあと、枝先から描き続ける場合と、分かれ目の位置と向きへ戻って続ける場合を試しましょう。',
    [['remember','枝のあとの描き方',{no:'枝先から続ける',yes:'分かれ目に戻る'}]],({remember})=>{
      const lines=twig(twigRule,remember==='yes');
      const [x,y]=lines[2][0];
      return [['二本目の幹を始めた場所','（'+round(x)+'、'+round(-y)+'）'],
        ['分かれ目から続けたか',Math.abs(x)<1e-8&&Math.abs(y+1)<1e-8?'分かれ目から続けた':'枝先から続けた']];
    },[{remember:'no'},{remember:'yes'}],({remember})=>board({paths:twig(twigRule,remember==='yes')},
      branchProject,'枝のあとに戻る設定を切り替えて描いた木。')),
  measurement('一本ごとに同じ枝の決まりを使い、次の回にだけ増えた線を書き換えます。一回と二回で、まっすぐ続く幹と、枝に入ってから描く線の数を比べましょう。',
    [level],({level})=>{
      const word=twigWord(Number(level)),{main,branches}=branchCount(word);
      return [['幹の線',main],['枝に入って描いた線',branches],['線の合計',twig(word,true).length]];
    },[{level:1},{level:2}],({level})=>board({paths:twig(twigWord(Number(level)),true)},
      branchProject,'置き換える回数を変えて育てた木。')),
]);
export const workshopSparseGrowthExperiments={
  'workshop-store-point-samples-and-voxels-in-a-sparse-spatial-hierarchy':volume,
  'workshop-grow-a-finite-fractal-and-restore-branch-positions-in-an-l-system':growth,
};
