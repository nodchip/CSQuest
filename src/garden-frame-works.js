import {frameIndex,framePosition,frameTimes} from './frame-aspect.js';
import {imageStorageSize} from './image-storage.js';
import {rasterTiming} from './raster-timing.js';

export function moonFrames(fps){
 return frameTimes.map(ms=>{
  const index=frameIndex(fps,ms);
  return {ms,index,position:framePosition(fps,index)};
 });
}

export function moonOrder(reverse){
 const frames=moonFrames(4).map(frame=>frame.position);
 return reverse?frames.reverse():frames;
}

export function packedImage(width,height,bitsPerPixel,rowAlignment){
 const bytesPerRow=Math.ceil(width*bitsPerPixel/8);
 const rowBytes=Math.ceil(bytesPerRow/rowAlignment)*rowAlignment;
 return {rowBytes,total:rowBytes*height};
}

export function movieBytes(seconds,fps,channels){
 const frames=seconds*fps;
 return {frames,bytes:imageStorageSize({width:640,height:480,channels,frames})};
}

const singleSelection={ok:false,lines:['試す札を１枚選びましょう。']};
function trial(choices,answer,describe){
 return {choices,answer,run:choice=>choice.length===1?
  {ok:choice[0]===answer,...describe(choice[0])}:singleSelection};
}
const jp=number=>number.toLocaleString('ja-JP');

export const frameTrials={
 order:trial(['左のコマを４回繰り返す','一番右から左へ向かう順に４枚を映す','左から少しずつ右へ進む順に４枚を映す'],2,index=>{
  const positions=index===0?Array(4).fill(moonOrder(false)[0]):moonOrder(index===1);
  return {lines:[
   'コマの位置は左からの順に '+positions.join(' → ')+' です。',
   '１枚ずつには止まった絵が入っています。近い位置を時間順に短い間隔で見せると、月が移動するように見えます。',
   '絵の間に暗くなる表示では、そのちらつきが見えるかどうかも関係します。切替えの間隔、位置の差、明るさによって見え方は変わります。',
  ],plot:{frames:positions.map((position,index)=>({position,label:'コマ '+(index+1)+'。左から '+position+'。'})),caption:'月の位置を１コマずつ確かめる'}};
 }),
 rate:trial(['毎秒４枚だと0・250・500・750ミリ秒が別のコマになる','毎秒２枚でも４枚でも、四つの時刻で全部違うコマになる','窓が60 Hzなら、元の絵を枚数より多く用意したことになる'],0,index=>{
  const traces=[2,4].map(fps=>({fps,frames:moonFrames(fps)}));
  const frames=traces[index===1?0:1].frames;
  return {lines:[
   ...traces.map(({fps,frames})=>fps+' fps のコマ番号は '+frames.map(frame=>frame.index+1).join('・')+'。'),
   '0・250・500・750ミリ秒の順です。60 Hz の窓でも、元が２ fps なら、１秒間の新しい絵は２枚です。窓の更新のたびに同じコマを表示する場合があります。',
  ],plot:{frames:frames.map(({ms,index,position})=>({position,label:ms+' ms。元のコマ '+(index+1)+'。左から '+position+'。'})),caption:'指定時刻の絵を１枚ずつ確かめる'}};
 }),
 rgb:trial(['画素数と同じ307,200バイト','幅×高さに、１画素あたり３バイトを掛けて921,600バイト','幅と高さの和に３を掛けて3,360バイト'],1,index=>{
  const pixels=640*480;
  const size=imageStorageSize({width:640,height:480,channels:3,frames:1});
  return {lines:[
   '横640、縦480なので '+jp(pixels)+' 画素。赤・緑・青の各成分は８ビットで、１画素は３バイトです。',
   'すき間を入れずに並べると '+jp(size)+' バイトです。'+
    ['１画素は３成分あるので、画素の数だけでは足りません。','色の成分数まで数えられました。','行の画素数と行数は掛けます。'][index],
  ]};
 }),
 alpha:trial(['画素数が同じなら921,600バイトのまま','色の成分が倍になり1,843,200バイトになる','透明度の８ビットを追加して1,228,800バイトになる'],2,()=>{
  const sizes=[3,4].map(channels=>imageStorageSize({width:640,height:480,channels,frames:1}));
  return {lines:[
   'RGB は３成分で '+jp(sizes[0])+' バイト。RGBA は透明度を加えた４成分で '+jp(sizes[1])+' バイト。',
   'RGB の各成分と透明度はどれも８ビットです。透明度を追加すると、画像の幅と高さを変えなくても、画素ごとの容量が増えます。',
  ]};
 }),
 aligned:trial(['１行を８バイトにそろえるので合計32バイト','13 × 4画素なので52バイト','13 × 4 × 4ビットを８で割り、合計26バイト'],0,()=>{
  const size=packedImage(13,4,4,4);
  return {lines:[
   '１行は13画素×４ビットで52ビット。これをバイトで持つには７バイトが必要です。',
   '４バイトの倍数にするため、各行は '+size.rowBytes+' バイト。４行で '+size.total+' バイトです。',
   'データを行の境界で区切る方式では、余ったビットや、行をそろえるための余白も見積もります。',
  ]};
 }),
 video:trial(['１枚分の921,600バイト','４秒×24枚で96枚、合計88,473,600バイト','４秒なので４枚、合計3,686,400バイト'],1,()=>{
  const movie=movieBytes(4,24,3);
  return {lines:[
   '１秒に24枚あるので、４秒で '+movie.frames+' 枚、１枚 '+jp(movie.bytes/movie.frames)+' バイトです。',
   '全部を圧縮せずに置くと '+jp(movie.bytes)+' バイトです。この数には音声、ファイルの付加情報、行の余白は含めません。',
  ]};
 }),
 scan:trial(['実際に見える640 × 480画素だけから決める','１秒の間に表示する画素の列数だけから決める','表示しない時間も含めた800 × 525位置を60回分数える'],2,()=>{
  const mode=rasterTiming('small',60),visible=mode.activePixels*60/1e6;
  return {lines:[
   '１回の更新に使える時間は '+mode.frameMs.toFixed(2)+' ミリ秒。画面に見える画素数は '+jp(mode.activePixels)+'、空き時間相当の位置も入れると '+jp(mode.totalTicks)+' です。',
   'すべての位置を60回送るには '+mode.clockMHz+' MHz です。見える画素だけを数えると '+visible+' MHz と少なく見積もってしまいます。',
   '画素クロックは、信号を送る側が１秒に何個の位置を通るかを示します。',
  ]};
 }),
 budget:trial(['720画素の高さで60 Hz。74.25 MHz で１回約16.67ミリ秒','720画素の高さで120 Hz。74.25 MHz で１回約16.67ミリ秒','720画素の高さで120 Hz。148.5 MHz で１回約8.33ミリ秒'],0,()=>{
  const modes=[60,120].map(rate=>({rate,...rasterTiming('hd',rate)}));
  return {lines:[
   ...modes.map(({rate,clockMHz,frameMs})=>rate+' Hz。必要な画素クロック '+clockMHz+' MHz、１回 '+frameMs.toFixed(2)+' ミリ秒。'),
   '上限90 MHzなら、示した二つの条件のうち60 Hz を送れます。表示が更新可能な頻度と、描画側が新しい絵を作れる頻度も別に見積もります。',
  ]};
 }),
};

export function drawMoonFrames(report,plot){
 if(!plot)return;
 const figure=document.createElement('figure');
 figure.className='garden-output-example';
 const caption=document.createElement('figcaption');
 caption.textContent=plot.caption;
 const pane=document.createElement('div');
 pane.className='garden-moon-frame';
 pane.setAttribute('aria-hidden','true');
 const moon=document.createElement('span');
 pane.append(moon);
 const description=document.createElement('p');
 description.setAttribute('role','status');
 const next=document.createElement('button');
 next.type='button';
 next.textContent='次のコマ';
 let index=0;
 const show=()=>{
  const {position,label}=plot.frames[index];
  moon.style.left=(position/4*100)+'%';
  description.textContent=label;
 };
 next.onclick=()=>{
  index=(index+1)%plot.frames.length;
  show();
 };
 show();
 figure.append(caption,pane,description,next);
 report.append(figure);
}
