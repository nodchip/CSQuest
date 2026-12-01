import {changingConditions, measurement} from './workshop-measurements.js';
import {colorGrid} from './workshop-graphics-experiments.js';
import {cubeFaces,cubePositions,cubeIndices,drawWebglCube} from './webgl-cube-render.js';

const width=96,height=72;
const background=[15,23,36,255];
const palette=cubeFaces.map(({color})=>[...color.map(value=>Math.round(255*value)),255]);
const cross=([ax,ay],[bx,by],[x,y])=>(bx-ax)*(y-ay)-(by-ay)*(x-ax);
const scratch=new WeakMap();
function project(angle) {
  const radians=angle*Math.PI/180;
  const c=Math.cos(radians),s=Math.sin(radians);
  return Array.from({length:cubePositions.length/3},(_,i)=>{
    const [x,y,z]=cubePositions.subarray(3*i,3*i+3);
    const rotateX=c*x+s*z,rotateZ=-s*x+c*z;
    return [(rotateX*.4125+1)*width/2,(1-(.88*y-.48*rotateZ)*.55)*height/2,(.48*y+.88*rotateZ)*.4];
  });
}
function raster({angle,depth,shape}) {
  const points=project(angle);
  const faceAt=new Int8Array(width*height).fill(-1);
  const zBuffer=new Float64Array(faceAt.length).fill(Infinity);
  const count=shape==='face'?6:36;
  for(let i=0;i<count;i+=3){
    const [a,b,c]=cubeIndices.subarray(i,i+3);
    const pa=points[a],pb=points[b],pc=points[c];
    const area=cross(pa,pb,pc);
    if(Math.abs(area)<1e-8)continue;
    const xmin=Math.max(0,Math.floor(Math.min(pa[0],pb[0],pc[0])));
    const xmax=Math.min(width-1,Math.ceil(Math.max(pa[0],pb[0],pc[0])));
    const ymin=Math.max(0,Math.floor(Math.min(pa[1],pb[1],pc[1])));
    const ymax=Math.min(height-1,Math.ceil(Math.max(pa[1],pb[1],pc[1])));
    for(let y=ymin;y<=ymax;y++)for(let x=xmin;x<=xmax;x++){
      const sample=[x+.5,y+.5];
      const u=cross(pb,pc,sample)/area,v=cross(pc,pa,sample)/area,w=1-u-v;
      if(Math.min(u,v,w)<-1e-8)continue;
      const z=u*pa[2]+v*pb[2]+w*pc[2],index=y*width+x;
      if(!depth||z<zBuffer[index]){
        zBuffer[index]=z;
        faceAt[index]=Math.floor(i/6);
      }
    }
  }
  return faceAt;
}
function renderCube(document,settings) {
  let canvas=scratch.get(document);
  if(!canvas){
    canvas=document.createElement('canvas');
    canvas.width=width;
    canvas.height=height;
    scratch.set(document,canvas);
  }
  if(!drawWebglCube(canvas,settings).ok)return null;
  const gl=canvas.getContext('webgl');
  const bottomUp=new Uint8Array(width*height*4);
  gl.readPixels(0,0,width,height,gl.RGBA,gl.UNSIGNED_BYTE,bottomUp);
  if(gl.getError()!==gl.NO_ERROR)return null;
  const topDown=new Uint8Array(bottomUp.length);
  for(let y=0;y<height;y++){
    const start=(height-y-1)*width*4;
    topDown.set(bottomUp.subarray(start,start+width*4),y*width*4);
  }
  return topDown;
}
const names=['橙','緑','黄','紫','黄土','青'];
function picture(settings,webgl=true){
  const pixels=new Uint8ClampedArray(width*height*4);
  raster(settings).forEach((face,i)=>pixels.set(palette[face]??background,i*4));
  return {width,height,pixels,caption:'同じ点の並びを使って描いた模型。',readPixels:webgl?
    document=>renderCube(document,settings):undefined};
}
function describing(settings) {
  const faces=raster(settings);
  const center=faces[(height/2)*width+width/2];
  const visible=new Set(faces);
  return [['見える面',names.filter((_,i)=>visible.has(i)).join('、')],['真ん中の色',names[center]??'なし']];
}
const angle=['angle','模型の向き',{'0':'正面','45':'斜め'}];
const depth=['depth','手前と奥',{on:'比べる',off:'比べない'}];
const settings = ({angle='0',depth='on',shape='solid'}={}) => ({angle:Number(angle),depth:depth==='on',shape});

const room=['room','灯の間に置くもの',{clear:'何も置かない',mirror:'光を返す壁',mist:'霧'}];
function route({room,shutter}) {
  const incoming=shutter==='open'?8:0;
  return {direct:room==='clear'?incoming:0,reflected:room==='mirror'?incoming*.5:0,scattered:room==='mist'?incoming*.25:0};
}
function illuminate({tilt,spread='0.5',area='3'}) {
  const incident=4*Number(spread)*(tilt==='flat'?1:.5);
  return {incident,total:incident*Number(area)};
}
const tilt=['tilt','光を受ける板',{flat:'灯に正面を向ける',slant:'斜めに立てる'}];
const light=changingConditions([
  measurement('灯から見張り窓まで光を通します。まっすぐ届く光、壁で向きを変えた光、霧の粒で向きを変えた光を比べましょう。最後に灯を隠すと、壁からの光まで消えるか確かめてください。',
    [room,['shutter','灯の仕切り',{open:'開ける',closed:'閉じる'}]],options=>{
      const {direct,reflected,scattered}=route(options);
      return [['まっすぐ届いた光',direct],['壁から届いた光',reflected],['霧から届いた光',scattered]];
    },[{room:'clear',shutter:'open'},{room:'mirror',shutter:'open'},{room:'mist',shutter:'open'},{room:'mirror',shutter:'closed'}],
    options=>lightStrips(Object.values(route(options)),8,'左から、直接の光、壁からの光、霧からの光。')),
  measurement('同じ強さの灯で、明るさを測る板の向きを変えます。板を灯に向けたときと、斜めに立てたときに、一目盛りあたりに届く光を比べましょう。',
    [tilt],({tilt})=>[['灯から出る光の強さ',4],['板の一目盛りに届く光',illuminate({tilt}).incident]],
    [{tilt:'flat'},{tilt:'slant'}],({tilt})=>lightStrips([illuminate({tilt}).incident],2,'板の一目盛りに届いた光。')),
  measurement('斜めに立てた板の面積を変えます。灯の光を広い範囲から当てたときも試し、板の一目盛りと板全体では何が変わるか比べましょう。',
    [['area','板の広さ',{'1':'一目盛り','3':'三目盛り'}],['spread','光が来る向きの幅',{'0.5':'狭い','1':'広い'}]],options=>{
      const {incident,total}=illuminate({...options,tilt:'slant'});
      return [['板の一目盛りに届く光',incident],['板全体に届く光',total]];
    },[{area:1,spread:.5},{area:3,spread:.5},{area:3,spread:1}],
    options=>{const {incident,total}=illuminate({...options,tilt:'slant'});return lightStrips([incident,total],6,'左は一目盛り、右は板全体の光。');}),
]);
function lightStrips(values,maximum,caption){
  return colorGrid(values.map(value=>Array(3).fill(Math.round(255*value/maximum))),values.length,caption,24);
}

const parts={points:'点の座標と色',faces:'点を結ぶ番号',rules:'向きと色の指図'};
function missing({part}) {
  return Object.keys(parts).filter(key=>part===key);
}
const assembly=['part','外して試す部品',{points:'座標と色',faces:'点を結ぶ番号',rules:'向きと色の指図',all:'すべて取り付ける'}];
const blank=caption=>({width,height,pixels:new Uint8ClampedArray(width*height*4),caption});
const cube=changingConditions([
  measurement('立方体を見張り窓に映します。模型を回し、同じ形でも窓を覆う面と真ん中の色が変わるか試しましょう。',
    [angle],options=>describing(settings(options)),[{angle:0},{angle:45}],options=>picture(settings(options))),
  measurement('立方体を映す三つの部品は、点の座標と色、点を結ぶ番号、向きと色を決める指図です。一つずつ外して、何が足りないか試しましょう。',
    [assembly],options=>{
      const absent=missing(options);
      return [['不足した部品',absent.map(key=>parts[key]).join('、')||'なし'],
        ['映した三角形',absent.length?0:cubeIndices.length/3]];
    },[{part:'points'},{part:'faces'},{part:'rules'},{part:'all'}],
    options=>missing(options).length?blank('部品が足りず、模型を表示できない。'):picture(settings())),
  measurement('同じ点と番号を使って、奥行きを比べる場合と比べない場合を描きます。真ん中に近い面が残るかを見てから、模型を斜めに回しましょう。',
    [angle,depth],options=>[...describing(settings(options)),['使い続けた点',cubePositions.length/3]],
    [{angle:0,depth:'on'},{angle:0,depth:'off'},{angle:45,depth:'on'}],options=>picture(settings(options))),
]);
const model=changingConditions([
  measurement('展示の立体を、正面の一面だけつないだ場合と六面をつないだ場合で映します。点は同じまま、結ぶ番号と模型の向きを変えましょう。',
    [['shape','つなぐ面',{face:'一面だけ',solid:'六面すべて'}],angle],options=>
      [['結んだ三角形',options.shape==='face'?2:12],...describing(settings(options))],
    [{shape:'face',angle:0},{shape:'solid',angle:0},{shape:'solid',angle:45}],options=>picture(settings(options))),
  measurement('展示先の窓には立体を映す仕組みがあるものと、絵の点だけを描けるものがあります。同じ点と番号から二通りで描き、窓を置くだけの場合とも比べてください。',
    [['tool','展示先で使える道具',{gpu:'立体を映す仕組み',paint:'平らな板に点を描く仕組み',empty:'窓と押す印だけ'}],
      angle],({tool,angle})=>[['窓で見える絵',tool==='empty'?'なし':'立体の絵'],...(tool==='empty'?[]:describing(settings({angle})))],
    [{tool:'gpu',angle:45},{tool:'paint',angle:45},{tool:'empty',angle:45}],
    ({tool,angle})=> tool==='empty'?blank('窓はあるが、立体を描く仕組みがない。'):picture(settings({angle}),tool==='gpu')),
]);
export const workshopCubeExperiments={
  'workshop-trace-light-through-emission-reflection-and-scattering':light,
  'workshop-assemble-webgl-buffers-and-shaders-and-rotate-a-model':cube,
  'workshop-draw-an-original-indexed-model-and-review-how-a-graphics-api-uses-it':model,
};
