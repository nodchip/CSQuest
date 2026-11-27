import {projectX} from './projection.js';

export function perspective(point,f=1){
 const [x,y,z]=point;
 if(z<=0)return null;
 const mode={type:'perspective',f};
 return [projectX({x,z},mode),projectX({x:y,z},mode),f];
}

export function inCamera(point,origin,yaw){
 const [x,y,z]=point.map((coordinate,index)=>coordinate-origin[index]);
 const angle=yaw*Math.PI/180,c=Math.cos(angle),s=Math.sin(angle);
 return [c*x-s*z,y,s*x+c*z];
}

export function gardenStereo(depth,baseline,f=2){
 const left=perspective([baseline/2,0,depth],f)[0];
 const right=left===0?0:perspective([-baseline/2,0,depth],f)[0];
 return {left,right,disparity:left-right};
}

export function pathEdges(depth){
 return [-2,2].map(offset=>perspective([depth+offset,-1,depth],2));
}

const singleSelection={ok:false,lines:['試す札を１枚選びましょう。']};
function trial(choices,answer,describe){
 return {choices,answer,run:choice=>choice.length===1?
  {ok:choice[0]===answer,...describe(choice[0])}:singleSelection};
}
const coordinates=values=>'（'+values.map(value=>Number(value.toFixed(3))).join('・')+'）';

export const viewingTrials={
 eye:trial(['角膜と水晶体で正面の光を曲げ、網膜に像を結ぶ。小さな穴の模型では光の進む線をたどる','網膜の側から光を出し、反射した光で外を照らす','開口部で光は曲がらないので、実際の目も光を曲げる部分を持たない'],0,()=>{
  const real=perspective([0,2,4],2);
  return {lines:[
   '小さな穴を通る光だけを選ぶと、上にある点は穴の後ろの板の下に映ります。この見本の位置は高さ '+(-real[1])+' です。',
   '目の場合は、角膜や水晶体が光を曲げて奥の網膜に像を結びます。小さな穴は光路と像の位置を理解するための模型です。',
  ]};
 }),
 similar:trial(['どちらも元の x と y の値のままになる','Ａは（１・２・１）、Ｂは（0.25・0.5・１）に写る','Ａは（0.5・１・１）、Ｂは（２・４・１）に写る'],1,index=>{
  const points=[[2,4,2],[2,4,8]];
  const observed=points.map(point=>perspective(point));
  const positions=index===1?observed:index===0?points.map(([x,y])=>[x,y,1]):[[.5,1,1],[2,4,1]];
  return {lines:[
   '透視投影の結果。Ａ '+coordinates(observed[0])+'、Ｂ '+coordinates(observed[1])+'。',
   '相似な三角形から、正面の像では x と y の両方を奥行き z で割ります。奥行きの大きい方は中心に近く写ります。',
  ],plot:{caption:'選んだ答えの位置。Ａ '+coordinates(positions[0])+'、Ｂ '+coordinates(positions[1])+'。',
   points:positions.map(([x,y],i)=>({x,y,label:['A','B'][i]}))}};
 }),
 lens:trial(['投影面を遠ざけると、透視投影のＡとＢは両方とも中心から遠ざかる','投影面を遠ざけると、遠いＢだけが中心から遠ざかる','平行投影でも透視投影と同じように、奥行きの大きいＢが中心に寄る'],0,()=>{
  const points=[[2,4,2],[2,4,8]];
  const planes=[1,2].map(f=>points.map(point=>coordinates(perspective(point,f))));
  return {lines:[
   '投影面までの距離１。Ａ '+planes[0][0]+'、Ｂ '+planes[0][1]+'。',
   '投影面までの距離２。Ａ '+planes[1][0]+'、Ｂ '+planes[1][1]+'。x と y は２倍です。',
   '平行投影のこの例では両方とも（２・４）です。奥行きによる縮みを入れない模型なので、設計図で長さを比べる場面に使えます。',
  ]};
 }),
 ray:trial(['ＡとＣが同じ場所に写り、Ｂは別の場所に写る','ＡとＢが同じ場所に写り、Ｃは別の場所に写る','三つはどれも同じ場所に写る'],1,()=>{
  const image=[[1,2,2],[2,4,4],[2,2,2]].map(point=>coordinates(perspective(point)));
  return {lines:[
   '投影面上の像。Ａ '+image[0]+'、Ｂ '+image[1]+'、Ｃ '+image[2]+'。',
   '同じ方向に２倍進んだ点は、穴から出る同じ光の線にあります。三つの座標を同じ倍率で変えても、z で割ると像の位置は同じです。',
   'この投影の座標は、最後の成分で割って尺度をそろえます。奥行きの違う二つの点が、同じ像の位置を持つ場合があります。',
  ]};
 }),
 camera:trial(['点の地図上の場所を、そのまま近くのカメラの座標として使う','カメラの場所を足した後に、カメラが向いている角度の分だけ同じ向きに回す','カメラの場所を引き、カメラの右・上・前の向きを使って測り直す'],2,()=>{
  const world=[5,2,3],origin=[1,1,1];
  const local=inCamera(world,origin,90),image=perspective(local);
  return {lines:[
   '地図で点は '+coordinates(world)+'、カメラは '+coordinates(origin)+'。カメラの前は地図の x の正の向きです。',
   'カメラからの右・上・前は '+coordinates(local)+'、投影は '+coordinates(image)+'。',
   '動かない地図を基準にした位置はそのままです。別の原点と軸で測った位置は、カメラが移動したり回ったりすると変わります。',
  ],plot:{caption:'カメラから見た点の像は '+coordinates(image)+'。',points:[{x:image[0],y:image[1],label:'A'}]}};
 }),
 motion:trial(['Ａの模型を右に動かすと両方が右にずれる。カメラを右に動かせばＡだけがずれる','Ａの模型を右に動かすとＡが右にずれる。カメラを右に動かすとＡ・Ｂとも左にずれる','同じ向きに動かしたので、どちらでも同じ両方の像が得られる'],1,()=>{
  const source=[[0,1,4],[2,1,4]];
  const base=source.map(point=>perspective(point)[0]);
  const movedModel=[[1,1,4],source[1]].map(point=>perspective(point)[0]);
  const movedCamera=source.map(point=>perspective(inCamera(point,[1,0,0],0))[0]);
  return {lines:[
   'Ａ・Ｂの横の位置は最初 '+base.join('・')+'。Ａの模型だけを動かすと '+movedModel.join('・')+'。',
   'カメラを右へ１動かすと、横の位置は '+movedCamera.join('・')+'。',
   '模型を動かすと、その模型を含む場面の位置が変わります。カメラを動かすと、場面全体をカメラから見直します。',
  ]};
 }),
 vanish:trial(['奥へ続く同じ向きの２辺の像が、遠くで近づく点を目印にする','道の２辺は離れているため、どんな投影でも像が近づくことはない','奥行きが増えるほど２辺の像が左右に離れていく'],0,()=>{
  const near=pathEdges(2),far=pathEdges(8);
  return {lines:[
   '近い所の２辺は '+near.map(coordinates).join(' と ')+'。遠い所では '+far.map(coordinates).join(' と ')+'。',
   '道の前へ向かう横の変化と奥行きの変化が同じなので、十分遠くでは横の値が２に近づきます。奥行きを持つ同じ向きの線が集まって見える位置が消失点です。',
  ],plot:{caption:'手前、奥、消失点の順に並べた像。',points:[
   ...near.map(([x,y],i)=>({x,y,label:['A','B'][i]})),
   ...far.map(([x,y],i)=>({x,y,label:['C','D'][i]})),
   {x:2,y:0,label:'V'},
  ]}};
 }),
 stereo:trial(['遠い灯の方が左右の位置の差が大きくなる','二つのカメラの間隔を変えても、左右の位置の差は同じになる','間隔が同じなら近い灯の左右の位置の差が大きく、間隔を０にすると差がなくなる'],2,()=>{
  const pairs=[[2,2],[8,2],[2,0]].map(([depth,baseline])=>({depth,baseline,...gardenStereo(depth,baseline)}));
  return {lines:[
   ...pairs.map(({depth,baseline,left,right,disparity})=>'奥行き '+depth+'、カメラ間隔 '+baseline+'。左の像 '+left+'、右の像 '+right+'、差 '+disparity+'。'),
   '左右の目で同じ物が少し違う位置に見えることを両眼視差と呼びます。模型では光の位置とカメラの間隔が分かれば、位置の差から奥行きの手がかりを得られます。',
  ]};
 }),
 single:trial(['手前の鉢が奥の鉢を隠す様子と、同じ大きさの鉢が遠いほど小さく映ることを使う','左右で別々の絵を見て位置の違いを判断することだけに頼る','色だけで奥行きを示し、どちらの鉢が前かの説明をなくす'],0,()=>{
  const sizes=[2,8].map(depth=>perspective([0,2,depth])[1]);
  return {lines:[
   '同じ高さ２の鉢が、手前では '+sizes[0]+'、奥では '+sizes[1]+' の高さで映ります。',
   '手前の物に一部が隠れることや、同じ大きさの物が奥で小さく見えることは、片方の画像から使える手がかりです。',
  ]};
 }),
};

export function drawGardenProjection(report,plot){
 if(!plot)return;
 const figure=document.createElement('figure');
 figure.className='garden-output-example';
 const caption=document.createElement('figcaption');
 caption.textContent=plot.caption;
 const canvas=document.createElement('canvas');
 canvas.className='garden-projection-example';
 canvas.width=280;
 canvas.height=140;
 canvas.setAttribute('aria-hidden','true');
 figure.append(caption,canvas);
 report.append(figure);
 const context=canvas.getContext('2d');
 if(!context)return;
 context.fillStyle='#fff6db';
 context.fillRect(0,0,280,140);
 context.strokeStyle='#886c52';
 context.beginPath();
 context.moveTo(20,82);
 context.lineTo(262,82);
 context.moveTo(72,12);
 context.lineTo(72,124);
 context.stroke();
 context.font='14px sans-serif';
 for(const {x,y,label} of plot.points){
  const px=72+34*x,py=82-14*y;
  context.fillStyle='#66408d';
  context.beginPath();
  context.arc(px,py,3.5,0,2*Math.PI);
  context.fill();
  context.fillStyle='#35243e';
  context.fillText(label,px+4,py-4);
 }
}
