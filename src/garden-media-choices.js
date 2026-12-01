import {imageStorageSize} from './image-storage.js';
import {mediaCases,mediaFormats,mediaProblems} from './media-delivery.js';
import {emblemGrids} from './vector-raster.js';

export function paletteSample(){
 const source=[7,12,126,250,255],palette=[0,85,170,255];
 return source.map(value=>({value,index:palette.reduce((nearest,sample,index)=>
  Math.abs(sample-value)<Math.abs(palette[nearest]-value)?index:nearest,0)}))
  .map(({value,index})=>({value,index,restored:palette[index]}));
}

export function frameStore(perFrameLimit,capacity){
 const saved=imageStorageSize({width:128,height:128,channels:3,frames:12});
 const methods=[{name:'コマを保存',bytes:saved,ms:2},{name:'形と位置を保存して描き直す',bytes:20,ms:8}];
 return methods.map(method=>({...method,possible:method.bytes<=capacity&&method.ms<=perFrameLimit}));
}

const singleSelection={ok:false,lines:['試す札を１枚選びましょう。']};
const jp=number=>number.toLocaleString('ja-JP');
function trial(choices,answer,describe){
 return {choices,answer,run:choice=>choice.length===1?
  {ok:choice[0]===answer,...describe(choice[0])}:singleSelection};
}

function formatTrial(scenario,formats,explanation,plot){
 const answer=formats.findIndex(format=>mediaProblems(scenario,format).length===0);
 return trial(formats.map(format=>mediaFormats[format].name),answer,index=>{
  const format=formats[index],record=mediaCases[scenario];
  const problems=mediaProblems(scenario,format);
  return {
   lines:[
    mediaFormats[format].name+'。'+(record.sizes[format]===undefined?'見本なし':'見本 '+record.sizes[format]+' KB。'),
    ...problems,
    ...explanation,
   ],
   plot:plot?{details:plot}:undefined,
  };
 });
}

export const mediaTrials={
 photo:formatTrial('photo',['png','gif','jpeg'],[
  '用意した JPG は、写真の細部を近似しながら容量を減らす一般的な非可逆方式です。この例では70 KBで条件を満たします。',
 ],'元の画像と PNG・JPG を照らし合わせる'),
 logo:formatTrial('logo',['png','jpeg','gif'],[
  '今回の PNG は元の画素を保ったまま圧縮し、透明度も保存できます。TIFF も可逆の方式を選べます。使える方式は、受取側のソフトウェアも確かめます。',
 ],'元の画像と PNG・JPG の透明度を比べる'),
 banner:formatTrial('banner',['jpeg','gif','mp4'],[
  'この GIF には色の表と、その何番を使うかが入ります。色の表は１枚あたり最大256色で、LZW は番号の列を正確に戻せます。',
  '見本を４色の表に減らすと、元の明るさ '+paletteSample().map(item=>item.value).join('・')+' は '+paletteSample().map(item=>item.restored).join('・')+' になります。色を減らした時点で元の差の一部が失われます。',
 ]),
 song:formatTrial('song',['mp4','gif','mp3'],[
  'MP3 は音声用です。ここでは映像が要らず、受取側が再生できる60 KBの見本を選びます。',
 ]),
 story:formatTrial('story',['gif','mp4','mp3'],[
  'MP4 は映像や音声などの列を入れる容器です。同じ拡張子でも、映像と音声を圧縮する方式に受取側が対応しているかを確かめます。',
 ]),
 vector:trial(['三角形の位置と辺を SVG のような図形で保存し、大きさに応じて描き直す','４×４の画素だけを残し、１画素ずつ16倍の面積へ広げる','４×４の画素に、画像の幅と高さだけを書き添える'],0,index=>{
  const output=emblemGrids(4);
  const cells=index===0?output.vector:output.raster;
  return {lines:[
   '16 × 16画素で、図形から描くと印の画素は '+output.vectorCount+' 個。小さい画素をそのまま広げると '+output.rasterCount+' 個です。',
   'ベクタでは点や線の位置を残すので、使う大きさで作り直せます。ラスターでは先に決まった画素を残します。SVG に写真を埋め込んだ部分は、元の写真の画素で決まります。',
  ],plot:{columns:16,samples:cells.flat().map(mark=>mark?'#7d4990':'#fff5d8'),
   caption:index===0?'図形の位置を使って描いた三角の印。':'画素を拡大した三角の印。'}};
 }),
 capacity:trial(['圧縮しない12枚をすべて置く','三角の形と各コマの位置を持ち、表示するときに描き直す','記憶量は比べず、いつも同じ方法を選ぶ'],1,()=>{
  const methods=frameStore(10,96000);
  return {lines:[
   ...methods.map(({name,bytes,ms,possible})=>name+'。容量 '+jp(bytes)+' バイト、１枚 '+ms+' ミリ秒。条件に '+(possible?'収まる':'収まらない')+'。'),
   '記憶量の上限は96,000バイト、計算時間は１枚10ミリ秒です。絵の材料と位置だけを残す方がこの条件に合います。',
  ]};
 }),
 time:trial(['12枚を先に描いて保存し、表示するときに読み出す','三角の形と各コマの位置だけを持ち、表示ごとに描き直す','どちらも同じ時間なので、材料もコマも保存しない'],0,()=>{
  const methods=frameStore(4,1000000);
  return {lines:[
   ...methods.map(({name,bytes,ms,possible})=>name+'。容量 '+jp(bytes)+' バイト、１枚 '+ms+' ミリ秒。条件に '+(possible?'収まる':'収まらない')+'。'),
   '記憶量は1,000,000バイトまで、１枚４ミリ秒が上限です。先に描くと表示時に計算する量が減ります。形を変えた場合には作り直します。',
  ]};
 }),
};

async function sampleEncoding(source,mime){
 const image=new Image();
 const encoded=source.toDataURL(mime,.35);
 if(!encoded.startsWith('data:'+mime+';'))throw Error('Unsupported image encoder');
 image.src=encoded;
 await image.decode();
 const canvas=document.createElement('canvas');
 canvas.width=source.width;
 canvas.height=source.height;
 const context=canvas.getContext('2d');
 context.drawImage(image,0,0);
 return {encoded,pixels:context.getImageData(0,0,canvas.width,canvas.height).data};
}

export async function drawCodecSample(report,plot){
 if(!plot)return;
 const figure=document.createElement('figure');
 figure.className='garden-output-example';
 const caption=document.createElement('figcaption');
 caption.textContent=plot.details;
 const previews=document.createElement('div');
 previews.className='garden-codec-preview';
 previews.setAttribute('aria-live','polite');
 figure.append(caption,previews);
 report.append(figure);
 try{
  const canvas=document.createElement('canvas');
  canvas.width=24;
  canvas.height=24;
  const context=canvas.getContext('2d');
  for(let y=0;y<24;y++){
   for(let x=0;x<24;x++){
    context.fillStyle=(x+y)%2?'#962c49':'rgba(24, 120, 150, .5)';
    context.fillRect(x,y,1,1);
   }
  }
  const original=context.getImageData(0,0,24,24).data;
  const files=await Promise.all([sampleEncoding(canvas,'image/png'),sampleEncoding(canvas,'image/jpeg')]);
  for(const [index,{encoded,pixels}] of files.entries()){
   let changed=0;
   for(let i=0;i<original.length;i+=4){
    if(original.subarray(i,i+4).some((value,offset)=>value!==pixels[i+offset]))changed++;
   }
   const image=document.createElement('img');
   image.src=encoded;
   image.alt='';
   image.width=24;
   image.height=24;
   const item=document.createElement('div');
   const label=document.createElement('p');
   label.textContent=['PNG','JPG'][index]+'。違った画素 '+changed+' / 576。左上の不透明度 '+pixels[3]+' / 255。';
   item.append(image,label);
   previews.append(item);
  }
 }catch{
  const message=document.createElement('p');
  message.textContent='この閲覧の道具では画像の比較を表示できませんでした。選んだ形式の結果は上の説明で確かめられます。';
  previews.append(message);
 }
}
