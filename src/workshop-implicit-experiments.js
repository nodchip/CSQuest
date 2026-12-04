import {changingConditions,measurement} from './workshop-measurements.js';
import {colorGrid} from './workshop-graphics-experiments.js';
import {board} from './workshop-shape-experiments.js';
import {signedDistance} from './signed-distance.js';
import {tetraMesh,tetraEdges,tetraVertices} from './tetra-surface.js';
import {neighborMesh} from './tetra-neighbors.js';

const blue=[104,177,222], gold=[246,192,94], dark=[36,50,67], red=[212,117,96];
const round=n=>Number(n.toFixed(3));
const position=point=>'（'+point.map(round).join('、')+'）';
const planar=([x,y])=>[28+22*x,74-42*y];
const projected=([x,y,z])=>[38+42*x+17*y,83-13*y-25*z];
const sign=value=>value<0?'内側':value>0?'外側':'境界';
const pointChoices={'1':'中心から一目盛り','2':'中心から二目盛り','3':'中心から三目盛り'};
const distance = ['point','調べる点',pointChoices];
function cubeDistance(x,y) {
  const dx=Math.abs(x+1)-1.5,dy=Math.abs(y)-1.5;
  return Math.hypot(Math.max(dx,0),Math.max(dy,0))+Math.min(Math.max(dx,dy),0);
}
const field=(x,y)=>[cubeDistance(x,y),signedDistance(x-1,y)];
const combine = {
  union:(a,b)=>Math.min(a,b), intersect:(a,b)=>Math.max(a,b), subtract:(a,b)=>Math.max(a,-b),
};
const procedure=['method','残す場所',{union:'どちらかに入る場所',intersect:'両方に入る場所',subtract:'箱の中で球をくり抜く'}];
const signsOf = (method,x,y) => sign(combine[method](...field(x,y)));
function tiles(method){
  return colorGrid(Array.from({length:187},(_,i)=>{
    const x=(i%17-8)/2,y=(5-Math.floor(i/17))/2;
    const result=signsOf(method,x,y);
    return result==='内側'?gold:result==='境界'?blue:dark;
  }),17,'箱と球を真ん中で切った図。金色は残る内側、青は境界。',8);
}
const circlePath=Array.from({length:41},(_,i)=>[2*Math.cos(i*Math.PI/20),2*Math.sin(i*Math.PI/20)]);
const solids=changingConditions([
  measurement('半径二目盛りの丸い石の中心から、印を一目盛りずつ遠ざけます。一、二、三目盛りに置き、石の表までの距離と内外の印を比べましょう。',
    [distance],({point})=>{
      const value=signedDistance(Number(point),0);
      return [['表までの目盛り',value],['印がある場所',sign(value)]];
    },[{point:1},{point:2},{point:3}],({point})=>board({paths:[circlePath],dots:[{point:[Number(point),0]}]},
      ([x,y])=>[62+17*x,47-17*y],'丸い石の断面と、表までの距離を調べた印。')),
  measurement('箱と球を重ね、残す場所を決めます。左、中央、右の印を見ながら、どちらかにある場所、両方にある場所、球をくり抜いたあとの箱を比べましょう。',
    [procedure],({method})=>[-2,0,2].map((x,i)=>[['左の印','中央の印','右の印'][i],signsOf(method,x,0)]),
    [{method:'union'},{method:'intersect'},{method:'subtract'}],({method})=>tiles(method)),
  measurement('どちらかに入る場所を残すため、箱と球の境までの値を使います。二つの値を足す場合と、小さい方を使う場合を、箱の中だけにある左の印で比べましょう。',
    [['rule','二つの値を合わせる方法',{sum:'二つを足す',minimum:'小さい方を使う'}]],({rule})=>{
      const [a,b]=field(-2,0);
      const result=rule==='sum'?a+b:combine.union(a,b);
      return [['箱の値',a],['球の値',b],['合わせた値',result],['残る場所か',result<0?'残る':'残らない']];
    },[{rule:'sum'},{rule:'minimum'}],({rule})=>colorGrid([gold,dark,rule==='minimum'?gold:red],3,
      '左から箱、球、組み合わせの判定。金色が内側。')),
]);

const curve=x=>[x,x*x];
const surface=(x,y)=>[x,y,x*y];
const curveLine=Array.from({length:21},(_,i)=>curve(i/20));
const patchLines=[0,.25,.5,.75,1].flatMap(t=>[[surface(t,0),surface(t,1)],[surface(0,t),surface(1,t)]]);
const curveStep=['step','印を置く横の目盛り',{'0.25':'四分の一','0.5':'半分','1':'端まで'}];
const comparison=changingConditions([
  measurement('曲がった飾りを作ります。横の目盛りを選んで曲線上に印を置き、同じ横の目盛りにある真上の別の候補も試してください。',
    [curveStep,['probe','調べる点',{curve:'曲線に沿って置く',other:'曲線より上に置く'}]],({step,probe})=>{
      const [x,y]=curve(Number(step)),candidate=[x,y+(probe==='other'?.25:0)];
      return [['曲線から作った点',position([x,y])],['調べた点',position(candidate)],['曲線の条件',candidate[1]===y?'合う':'合わない']];
    },[{step:.25,probe:'curve'},{step:.5,probe:'curve'},{step:.5,probe:'other'}],({step,probe})=>{
      const [x,y]=curve(Number(step)),candidate=[x,y+(probe==='other'?.25:0)];
      return board({paths:[curveLine],dots:[{point:candidate}]},([x,y])=>planar([x*3,y]),
        '曲線と、曲線の上かどうかを調べた印。');
    }),
  measurement('横と縦の目盛りを二つ選ぶと、曲がった板の高さが決まります。端の外へ出た候補は、高さの決まりに合っていても板に乗るか、確かめましょう。',
    [['u','横の目盛り',{'0.5':'半分','1':'端'}],['v','縦の目盛り',{'0.25':'四分の一','1':'端','2':'端より外'}]],({u,v})=>{
      const point=surface(Number(u),Number(v)),on=point.slice(0,2).every(value=>value>=0&&value<=1);
      return [['選んだ点',position(point)],['高さの決まり','合う'],['板の範囲',on?'内側か端':'外側']];
    },[{u:.5,v:.25},{u:1,v:1},{u:1,v:2}],({u,v})=>
      board({paths:patchLines,dots:[{point:surface(Number(u),Number(v))}]},
        projected,'横と縦に広がる板の上で調べた点。範囲外の点も同じ向きで描く。')),
  measurement('飾りに等間隔の目盛りを付けます。横を半目盛り進む二組で、曲線の点どうしを直線で結んだ長さが同じになるか確かめましょう。',
    [['interval','二つの印を置く範囲',{early:'はじめから半分まで',late:'半分から端まで'}]],({interval})=>{
      const t=interval==='early'?0:.5, a=curve(t),b=curve(t+.5);
      return [['横の目盛りの差',.5],['二点を結ぶ長さ',round(Math.hypot(b[0]-a[0],b[1]-a[1]))]];
    },[{interval:'early'},{interval:'late'}],({interval})=>{
      const t=interval==='early'?0:.5, edge=[curve(t),curve(t+.5)];
      return board({paths:[curveLine,edge],dots:edge.map(point=>({point}))},([x,y])=>planar([x*3,y]),
        '同じ横の間隔で置いた二点を結んだ線。');
    }),
]);

const patch=[[0,0],[4,0],[3,2],[0,3]];
const indices={first:[[0,1,2],[0,2,3]],second:[[0,1,3],[1,2,3]]};
function circle(a,b,c) {
  const [x,y]=a,[u,v]=b,[m,n]=c;
  const d=2*(x*(v-n)+u*(n-y)+m*(y-v));
  const [aa,bb,cc]=[a,b,c].map(([x,y])=>x*x+y*y);
  const cx=(aa*(v-n)+bb*(n-y)+cc*(y-v))/d;
  const cy=(aa*(m-u)+bb*(x-m)+cc*(u-x))/d;
  return [cx,cy,Math.hypot(x-cx,y-cy)];
}
function diagonal(mode) {
  const faces=indices[mode];
  const violations=faces.filter(face=>{
    const [x,y,r]=circle(...face.map(i=>patch[i]));
    const [a,b]=patch.find((_,i)=>!face.includes(i));
    return Math.hypot(x-a,y-b)<r-1e-8;
  });
  return {faces,bad:violations.length};
}
const patterns=['marks','石の頂点の印',{'1':'一つだけ異なる印','3':'二つずつ異なる印','15':'全部同じ印'}];
const names=['A','B','C','D'];
const edgeName=edge=>tetraEdges[edge].map(index=>names[index]).join('と');
function contours(mask){
  const {crossings,points,triangles}=tetraMesh(mask);
  const locations=new Map(crossings.map((edge,i)=>[edge,points[i]]));
  return {crossings,points,paths:triangles.map(indices=>[...indices,indices[0]].map(index=>locations.get(index)))};
}
const tickScale=([x,y,z])=>[29+37*x+12*y,84-18*y-29*z];
const frameCorners=[[0,0,0],[0,1,1],[1,1,2]];
const crest=[.4,.65,3];
function soften({hold,amount}){
  const factor=Number(amount);
  const average=frameCorners.reduce((total,point)=>total+point[2],0)/frameCorners.length;
  const center=[crest[0],crest[1],crest[2]+factor*(average-crest[2])];
  const corners=frameCorners.map(point=>hold==='yes'?point:[point[0],point[1],point[2]+factor*(crest[2]-point[2])]);
  return {center,corners};
}
const mesh=changingConditions([
  measurement('四つの点を二枚の三角板で結びます。片方ずつ対角線を使い、各三角形の角を通る円の中に、別の点が入り込むかを比べましょう。',
    [['edge','使う対角線',{first:'左下から右上',second:'右下から左上'}]],({edge})=>{
      const {bad}=diagonal(edge);
      return [['円の中に別の点が入る三角形',bad],['穴や縁の記録','別に確かめる']];
    },[{edge:'first'},{edge:'second'}],({edge})=>board({
      paths:diagonal(edge).faces.map(face=>[...face,face[0]].map(i=>patch[i])),
      dots:patch.map(point=>({point})),
    },([x,y])=>[25+20*x,75-20*y],'選んだ対角線で二つの三角形を張った。')),
  measurement('四つの角に二種類の印があります。違う印の角を結ぶ辺の真ん中に点を置き、そこを面で結びます。印を替えたとき、点や板の数を比べてください。',
    [patterns],({marks})=>{
      const {crossings,paths}=contours(Number(marks));
      return [['点を置いた辺',crossings.map(edgeName).join('、')||'なし'],['張った三角形',paths.length]];
    },[{marks:1},{marks:3},{marks:15}],({marks})=>{
      const {points,paths}=contours(Number(marks));
      return board({paths:[...tetraEdges.map(edge=>edge.map(index=>tetraVertices[index])),...paths],
        dots:points.map(point=>({point}))},tickScale,'石の辺と、違う印の境にできた点。');
    }),
  measurement('左右の石が同じ面を使います。境にできた点を左右で別の印として数える場合と、同じ辺の点を一つにそろえる場合を調べましょう。',
    [['join','境の点の記録',{apart:'片側ずつ別に記す',same:'同じ点は一つにそろえる'}]],({join})=>{
      const {pieces,vertices,shared}=neighborMesh(1);
      return [['両側で同じになる点',shared.length],['記した点',join==='same'?vertices.length:pieces.reduce((n,p)=>n+p.crossings.length,0)],
        ['境を別々のまま残した点',join==='same'?0:shared.length]];
    },[{join:'apart'},{join:'same'}],({join})=>colorGrid(
      join==='same'?[gold,blue,blue,gold]:[gold,blue,blue,blue,blue,gold],6,
      '左と右の石を合わせた点。青は両方にあった点。')),
  measurement('張った面の高いところを、隣の高さに少し近づけます。縁も動かした場合と、縁は留めて中央だけを動かした場合を比べましょう。',
    [['amount','近づける量',{'0':'動かさない','0.5':'半分近づける'}],['hold','面の縁',{yes:'留める',no:'縁も動かす'}]],settings=>{
      const {center,corners}=soften(settings);
      return [['中央の高さ',center[2]],['縁の三点の高さ',corners.map(point=>point[2]).join('、')]];
    },[{amount:0,hold:'yes'},{amount:.5,hold:'yes'},{amount:.5,hold:'no'}],settings=>{
      const {center,corners}=soften(settings);
      return board({paths:[[...corners,corners[0]],...corners.map(point=>[point,center])],
        dots:[{point:center}]},([x,y,z])=>[32+61*x+15*y,83-16*y-20*z],'面の縁と中央の印。');
    }),
]);
export const workshopImplicitExperiments={
  'workshop-classify-points-by-signed-distance-and-combine-solid-shapes':solids,
  'workshop-represent-the-same-curve-and-surface-with-parameters-or-an-equation':comparison,
  'workshop-mesh-an-implicit-surface-and-smooth-the-result-without-losing-its-border':mesh,
};
