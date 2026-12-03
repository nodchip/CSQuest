import {centerPixels,edgeSamples} from './raster.js';
import {quantizeReading} from './sensor-quantization.js';
import {samplingValues} from './temporal-sampling.js';
import {videoCases} from './video-preservation.js';

const neutralSamples=[[.5,.5]];
const cornerSamples=[[.25,.25],[.75,.25],[.25,.75],[.75,.75]];
const defaultVertices=[[0,0],[4.7,0],[0,4.7]];
const cross=([ax,ay],[bx,by],[x,y])=>(bx-ax)*(y-ay)-(by-ay)*(x-ax);

export function triangleRaster(vertices,size,samples,rule='both'){
 const area=cross(vertices[0],vertices[1],vertices[2]);
 const direction=Math.sign(area);
 const edges=vertices.map((from,i)=>{
  const to=vertices[(i+1)%3];
  const dx=(to[0]-from[0])*direction,dy=(to[1]-from[1])*direction;
  return {from,to,include:rule==='both'||rule==='top-left'&&(dy<0||dy===0&&dx>0)};
 });
 return Array.from({length:size*size},(_,index)=>{
  if(area===0)return 0;
  const row=Math.floor(index/size),column=index%size;
  const covered=samples.filter(([x,y])=>edges.every(({from,to,include})=>{
   const value=cross(from,to,[column+x,row+y])*direction;
   return value>0||value===0&&include;
  })).length;
  return covered/samples.length;
 });
}

export function captureGrid(size,useMultiple){
 const scaled=defaultVertices.map(vertex=>vertex.map(coordinate=>coordinate*size/5));
 return triangleRaster(scaled,size,useMultiple?cornerSamples:neutralSamples);
}

export function sharedCoverage(rule){
 const first=[[0,0],[2,0],[0,2]],second=[[2,0],[2,2],[0,2]];
 const usages=[first,second].map(vertices=>triangleRaster(vertices,2,neutralSamples,rule));
 return usages[0].map((value,index)=>value+usages[1][index]);
}

export function lampSamples(rate){
 return {slow:samplingValues(1,rate),fast:samplingValues(5,rate)};
}

export function quantizedSamples(){
 return [.2,.8,1,3.99,4.2].map(value=>({value,...quantizeReading(value)}));
}

const singleSelection={ok:false,lines:['試す札を１枚選びましょう。']};
function trial(choices,answer,describe){
 return {choices,answer,run:choice=>choice.length===1?
  {ok:choice[0]===answer,...describe(choice[0])}:singleSelection};
}
function rasterPreview(cells,columns,caption){
 const rowCounts=Array.from({length:cells.length/columns},(_,row)=>
  cells.slice(row*columns,(row+1)*columns).filter(Boolean).length);
 return {columns,caption:caption+' 上から各行の色が付いたマス '+rowCounts.join('・')+'。',samples:cells.map(coverage=>{
  const color=Math.round(247-149*coverage);
  return 'rgb('+color+', '+Math.round(239-173*coverage)+', '+Math.round(211-83*coverage)+')';
 })};
}

function copyReport(keys){
 const labels={analog:'針の振れ方を写す',exact:'書いてある数を写す',transcode:'数を丸めて写す',damage:'読めない所が残る'};
 return keys.map(key=>{
  const item=videoCases[key];
  return labels[key]+'。'+item.before.join('・')+' → '+item.after.map(value=>value??'欠損').join('・')+'。';
 });
}

export const samplingTrials={
 triangle:trial(['三角形の頂点から辺を調べ、中心が全部の辺の内側にあるマスを塗る','頂点と重なるマスだけを塗る','三角を囲む四角の内側をすべて塗る'],0,index=>{
  const first=captureGrid(5,false);
  const cells=index===0?first:index===1?Array.from({length:25},(_,i)=>Number([0,4,20].includes(i))):Array(25).fill(1);
  return {lines:[
   '選んだ方法では '+cells.filter(Boolean).length+' マスを塗ります。三角形の辺を使うと、中心が内側にあるのは '+centerPixels().length+' マスです。',
   '辺の向きに対する標本点の位置を計算すると、三辺とも内側かを判定できます。頂点を逆順で渡したら、内側を示す向きも変わります。',
  ],plot:rasterPreview(cells,5,'５ × ５のマスに映した三角の印。塗ったマス '+cells.filter(Boolean).length+' 個。')};
 }),
 shared:trial(['共有の辺にある点は、どちらの三角も塗る','向きをそろえたあと、上側・左側の辺にある点だけを含める取り決めを使う','共有の辺にある点は、どちらの三角からも外す'],1,index=>{
  const counts=sharedCoverage(['both','top-left','none'][index]);
  return {lines:[
   '左上・右上・左下・右下の中心を塗る回数は '+counts.join('・')+' です。右上と左下の中心が、斜めの共有の辺にあります。',
   '隣り合う三角が同じ取り決めを使うと、共有の辺を１回だけ塗れます。両方で塗れば重なり、両方から外せば穴になります。',
  ],plot:rasterPreview(counts.map(count=>count/2),2,'白は０回、薄い色は１回、濃い色は２回。')};
 }),
 edge:trial(['中心が外なので、そのマスを白にする','１つでも内側なら、そのマスを全部塗る','４点を読み、入っていた１点分だけ元の色を混ぜる'],2,index=>{
  const cells=captureGrid(5,index===2);
  if(index===1)cells[4]=1;
  return {lines:[
   '端のマスの中心は外です。４点のうち中に入ったのは '+edgeSamples().length+' 点で、選んだ塗り方の値は '+(100*cells[4])+' % です。',
   '複数点が内側にある割合で色を混ぜると、境界が全部明るいか暗いかで飛び変わる段を減らせます。形の一部の細部は標本点から外れる場合があります。',
  ],plot:rasterPreview(cells,5,'上端の右端は '+(100*cells[4])+' % 塗られた見本。')};
 }),
 resolution:trial(['５ × ５の元画像をより大きな窓で引き伸ばす','三角の位置は同じまま、縦横に２倍の標本の点を置いて描く','紙に置く絵は同じなので、画像の画素を減らす'],1,index=>{
  const size=index===1?10:index===2?3:5,cells=captureGrid(size,false);
  return {lines:[
   '選んだ標本は '+size+' × '+size+' で '+cells.length+' 画素。画素が細かい方では、同じ三角の辺をより細かい間隔で調べます。',
   '５ × ５なら25画素、10 × 10なら100画素。全体を引き伸ばしただけでもとの標本点の間隔を復元することはできません。',
  ],plot:rasterPreview(cells,size,'縦横 '+size+' 個の画素にした三角の見本。')};
 }),
 hidden:trial(['同じ値が並ぶので、二つの灯は必ず同じ速さで変化する','同じ値が並んでも、値を測っていない間に違う動きをすることがある','同じ値が並ぶのは、明るさが設定の範囲を超えたからだ'],1,index=>{
  const {slow,fast}=lampSamples(4);
  return {lines:[
   '１ Hz の灯は '+slow.join('・')+'。５ Hz の灯は '+fast.join('・')+'。',
   '記録の位置だけを見ると二つは同じです。５ Hz の灯は時刻の間でも変化し、１ Hz の灯のように見えます。',
   ['値が一致するのは、測った時刻に限ります。','この記録だけから、元の速さを一つに決められません。','明るさを丸める前の値を使っても、選んだ時刻では区別できません。'][index],
  ]};
 }),
 alias:trial(['毎秒４回測る','毎秒８回測る','毎秒12回測る'],2,index=>{
  const rate=[4,8,12][index];
  const {slow,fast}=lampSamples(rate);
  return {lines:[
   '１ Hz の灯は '+slow.join('・')+'。５ Hz の灯は '+fast.join('・')+'。',
   '毎秒４回だと、元の速さが違う二つの灯をどちらも 5・10・5・0 と記録します。',
   rate>10?'毎秒'+rate+'回なら、速い灯が変わる回数の二倍を上回ります。':'毎秒'+rate+'回では、速い灯が変わる回数の二倍を上回りません。',
  ]};
 }),
 quantization:trial(['0.2 と0.8 は別の印。4.2 も範囲内','0.2 と0.8 は両方00。4.2 は11になるが範囲外','0.8 の印は11。4.2 になると00に戻る'],1,()=>{
  const values=quantizedSamples();
  return {lines:[
   ...values.map(({value,code,clipped})=>'読み取った値 '+value+'。記録 '+code+'、'+(clipped?'範囲外':'範囲内')+'。'),
   '測った明るさが入る段を読んで印を付けます。いちばん上の段を越えた時は、上の印と、範囲を越えたことの両方を残します。',
  ]};
 }),
 copies:trial(['数の控えは同じ値になる。針の振れ方を写すと値がずれることがある','数の控えは同じ値になる。針の振れ方も同じ値で写せる','数の控えでも針の振れ方でも、どちらも少しずつ値がずれる'],0,()=>({
  lines:[
   ...copyReport(['analog','exact']),
   '針の振れ方は写すと少し変わりました。帳面では最初に数を丸めますが、その数を正しく写せば、写すたびに値が変わることはありません。',
  ],
 })),
 archive:trial(['画質より少ないファイルを残したいときの粗い再符号化を繰り返す','値の一部が読めなければ前の値を入れ、その記録だけを原本にする','記録をそのままコピーし、読めない部分は別の控えから確かめる'],2,()=>({
  lines:[
   ...copyReport(['exact','transcode','damage']),
   '既に記録された値をそのまま保つには、元のファイルを誤りなく複製します。再符号化や欠損は別々に調べます。記録の段階で失った細部を元に戻せるかも別の問題です。',
  ],
 })),
};
