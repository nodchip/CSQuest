import {changingConditions,measurement} from './workshop-measurements.js';
import {bezierAt} from './bezier.js';
import {laserPoints,laserFaces} from './workshop-build-a-small-surface-from-real-laser-scan-points.js';

const width=140,height=96;
const dark=[36,52,68,255], gold=[247,196,92,255], blue=[97,175,223,255], teal=[65,124,132,255];
const round=value=>Number(value.toFixed(3));
const position=point=>'（'+point.map(round).join('、')+'）';
export function board({paths=[],dots=[],area=[]},project,caption) {
  const pixels=new Uint8ClampedArray(width*height*4);
  for(let i=0;i<width*height;i++)pixels.set(dark,i*4);
  const put=(x,y,color)=>{
    if(x>=0&&x<width&&y>=0&&y<height)pixels.set(color,(y*width+x)*4);
  };
  if(area.length){
    const [[ax,ay],[bx,by],[cx,cy]]=area.map(project);
    const side=(x,y,px,py,qx,qy)=>(qx-px)*(y-py)-(qy-py)*(x-px);
    for(let y=0;y<height;y++)for(let x=0;x<width;x++){
      const edges=[side(x,y,ax,ay,bx,by),side(x,y,bx,by,cx,cy),side(x,y,cx,cy,ax,ay)];
      if(edges.every(value=>value>=0)||edges.every(value=>value<=0))put(x,y,teal);
    }
  }
  for(const path of paths){
    const points=path.map(project);
    for(let i=1;i<points.length;i++){
      const [x,y]=points[i-1], [nx,ny]=points[i];
      const steps=Math.max(1,Math.ceil(Math.max(Math.abs(nx-x),Math.abs(ny-y))));
      for(let j=0;j<=steps;j++)put(Math.round(x+(nx-x)*j/steps),Math.round(y+(ny-y)*j/steps),gold);
    }
  }
  for (const {point,color=blue} of dots) {
    const [x,y]=project(point).map(Math.round);
    for(let dy=-1;dy<=1;dy++)for(let dx=-1;dx<=1;dx++)put(x+dx,y+dy,color);
  }
  return {width,height,pixels,caption};
}

const triangle=[[0,0],[4,0],[0,3]];
const triangleArea=triangle[1][0]*triangle[2][1]/2;
const curve = (height,t)=>[4*t,2*t*(1-t)*height];
const faceProject=([x,y])=>[19+22*x,80-20*y];
const shape = changingConditions([
  measurement('飾りの両端は台に留めてあります。途中を引く印を高く動かし、ひもの真ん中が印と同じ高さまで上がるか見てみましょう。',
    [['height','途中を引く印の高さ',{'0':'台と同じ高さ','2':'二目盛り','4':'四目盛り'}]],({height})=>{
      const middle=bezierAt(Number(height),.5).point;
      return [['真ん中の位置',position(middle)],['真ん中と印の高さの差',Number(height)-middle[1]]];
    },[{height:0},{height:2},{height:4}],({height})=>
      board({paths:[Array.from({length:33},(_,i)=>curve(Number(height),i/32))],
        dots:[{point:[2,Number(height)]}]},faceProject,'黄色がひも、青い印がひもを引く場所。')),
  measurement('三つの点は同じまま、点を置くだけの場合、輪郭を閉じる場合、内側を塗る場合を比べましょう。',
    [['brush','絵筆に伝える仕事',{points:'印だけ置く',edges:'点を結んで輪郭を閉じる',fill:'輪郭の中も塗る'}]],({brush})=>
      [['置いた印',triangle.length],['結んだ辺',brush==='points'?0:triangle.length],['塗った広さ',brush==='fill'?triangleArea:0]],
    [{brush:'points'},{brush:'edges'},{brush:'fill'}],({brush})=>board({
      dots:triangle.map(point=>({point})),
      paths:brush==='points'?[]:[[...triangle,triangle[0]]],
      area:brush==='fill'?triangle:[],
    },faceProject,'青い印、輪郭、塗った部分を選んで描いた飾り。')),
  measurement('曲がるひもの形を直線で描き直します。二本、四本、八本に分け、ひもと直線の高さがどれだけずれるか比べましょう。',
    [['segments','使う直線',{'2':'二本','4':'四本','8':'八本'}]],({segments})=>{
      const n=Number(segments);
      const [a,b]=[curve(4,0),curve(4,1/n)];
      return [['描いた直線',n],['直線の途中で一番ずれる高さ',round(curve(4,.5/n)[1]-(a[1]+b[1])/2)]];
    },[{segments:2},{segments:4},{segments:8}],({segments})=>
      board({paths:[Array.from({length:Number(segments)+1},(_,i)=>curve(4,i/Number(segments)))]},
        faceProject,'曲線の代わりに、選んだ本数の直線で描いたひも。')),
]);

const add=(point,shift)=>point.map((value,i)=>value+shift[i]);
const rotate=(point,axis)=>{
  const [x,y,z]=point;
  return axis==='x'?[x,-z,y]:axis==='y'?[z,y,-x]:[-y,x,...point.slice(2)];
};
function flat(order) {
  const moved=point=>add(point,[3,4]);
  return [[1,2],[2,2],[1,3]].map(point=>order==='turn'?moved(rotate(point,'z')):rotate(moved(point),'z'));
}
const spaceMark=[1,2,3];
const shift3=[1,0,4];
const space=(axis,weight=1)=>add(rotate(spaceMark,axis),shift3.map(value=>value*weight));
const transformProject=([x,y,z=0])=>[70+8*x+3*z,55-7*y-2*z];
const shiftedPicture=(point,caption)=>board({paths:[[[0,0],point]],dots:[{point}]},transformProject,caption);
const transforms=changingConditions([
  measurement('飾りの角を一つ選びます。回してから右上に運ぶ場合と、先に運んでから台の印を中心に回す場合で、飾りの角がどこに来るか比べましょう。',
    [['order','作業の順',{turn:'回してから運ぶ',carry:'運んでから回す'}]],
    ({order})=>[['最初の角が着く場所',position(flat(order)[0])]],
    [{order:'turn'},{order:'carry'}],({order})=>{
      const points=flat(order);
      return board({paths:[[...points,points[0]]],dots:[{point:points[0]}]},transformProject,'移動後の飾り。青い印が最初の角。');
    }),
  measurement('奥行きのある飾りを二つの軸の周りで回し、それから同じだけ運びます。どの目盛りが回転で変わるか確かめましょう。',
    [['axis','回す軸',{x:'横に通した軸',y:'上へ伸びる軸'}]],({axis})=>
      [['回してすぐの位置',position(rotate(spaceMark,axis))],['運んだあとの位置',position(space(axis))]],
    [{axis:'x'},{axis:'y'}],({axis})=>shiftedPicture(space(axis),'運んだあとの角を斜め上から見た絵。')),
  measurement('飾りの角には矢印が描いてあります。角の場所と矢印の向きに、同じ回転をかけます。飾りを運んだとき、どちらの目盛りに移動を足すべきか試しましょう。',
    [['mark','確かめるもの',{point:'角の場所',arrow:'矢印の向き'}],
     ['carry','運ぶ量',{still:'その場に置く',move:'右と奥へ運ぶ'}]],({mark,carry})=>
      [['回したあとの目盛り',position(space('x',mark==='point'&&carry==='move'?1:0))]],
    [{mark:'point',carry:'still'},{mark:'point',carry:'move'},{mark:'arrow',carry:'still'},{mark:'arrow',carry:'move'}],
    ({mark,carry})=>shiftedPicture(space('x',mark==='point'&&carry==='move'?1:0),'角の位置、または矢印の向きを印で示した絵。')),
]);

const front=laserPoints.slice(0,8);
const sideIndices=[4,5,6,7,8,9,10,11];
function scan(mode) {
  const second=sideIndices.map(i=>{
    const source=laserPoints[i];
    const measured=add(source,[.64,.32,0]);
    return mode==='aligned'?add(measured,[-.64,-.32,0]).map(value=>Number(value.toFixed(4))):measured;
  });
  const samples=mode==='front'?front:[...front,...second];
  return [...new Map(samples.map(point=>[point.join(','),point])).values()];
}
const scanProject=([x,y,z=0])=>[66+43*x+8*z,49-26*y-5*z];
const scanFlat=([x,y])=>scanProject([x,y,0]);
function patchPicture(mode) {
  const points=mode==='flat'?laserPoints.map(([x,y])=>[x,y,0]):laserPoints;
  const facesToDraw=mode==='points'?[]:laserFaces.map(indices=>indices.map(index=>points[index-1]));
  return board({paths:facesToDraw.map(face=>[...face,face[0]]),dots:points.map(point=>({point}))},
    scanProject,'測った点と、その間を結んだ三角形。');
}
function layers(mode){
  const near=laserPoints[0], far=add(near,[0,0,3]);
  const separated=mode==='depth' && Math.abs(near[2]-far[2])>1;
  return {near,far,separated};
}
const surface=changingConditions([
  measurement('片側から取った測り札には、裏へ回り込んだ点がありません。別の場所からの測り札を重ね、共通の印が同じ場所に来るようにずらしてみましょう。',
    [['scan','使う測り札',{front:'一枚目だけ',raw:'二枚をそのまま重ねる',aligned:'共通の印をそろえる'}]],({scan:mode})=>
      [['区別された点',scan(mode).length],['二枚で重なった点',mode==='front'?0:front.length+sideIndices.length-scan(mode).length]],
    [{scan:'front'},{scan:'raw'},{scan:'aligned'}],({scan:mode})=>board({dots:scan(mode).map(point=>({point}))},
      scanFlat,'一枚目と二枚目の測った点を重ねた図。')),
  measurement('小さな面の測り札には十二の点があります。点だけを見る場合、平らに並べて結ぶ場合、元の奥行きに戻す場合で、面の形を比べましょう。',
    [['mesh','測った点の扱い',{points:'点だけを見る',flat:'平らなままつなぐ',depth:'つないだ点の奥行きを戻す'}]],({mesh})=>
      [['測った点',laserPoints.length],['結んだ三角形',mesh==='points'?0:laserFaces.length],
        ['描いた奥行きの差',mesh==='flat'?0:round(Math.max(...laserPoints.map(point=>point[2]))-Math.min(...laserPoints.map(point=>point[2])))]],
    [{mesh:'points'},{mesh:'flat'},{mesh:'depth'}],({mesh})=>patchPicture(mesh)),
  measurement('別の面にも、正面からは同じ場所に見える点があります。平らに重ねた記録と、奥行きを分けた記録を比べましょう。どちらの測り札にもない裏の面は、点がないまま残します。',
    [['layer','点を重ねるとき',{flat:'正面から見た位置だけ使う',depth:'奥行きの違いを残す'}]],({layer})=>
      [['区別できた点',layers(layer).separated?2:1],['裏の面','測った点なし']],
    [{layer:'flat'},{layer:'depth'}],({layer})=>{
      const {near,far,separated}=layers(layer);
      return board({dots:separated?[{point:near},{point:far,color:gold}]:[{point:near}]},
        scanProject,'同じ場所に重なって見えた点。奥行きに差があれば別々に示す。');
    }),
]);
export const workshopShapeExperiments={
  'workshop-build-two-dimensional-shapes-from-points-and-curve-controls':shape,
  'workshop-rotate-and-translate-shapes-in-two-and-three-coordinate-dimensions':transforms,
  'workshop-build-a-small-surface-from-real-laser-scan-points':surface,
};
