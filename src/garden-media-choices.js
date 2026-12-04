import {imageStorageSize} from './image-storage.js';
import {mediaCases,mediaProblems} from './media-delivery.js';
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

const singleSelection={ok:false,lines:['試す札を1枚選びましょう。']};
const jp=number=>number.toLocaleString('ja-JP');
function trial(choices,answer,describe){
 return {choices,answer,run:choice=>choice.length===1?
  {ok:choice[0]===answer,...describe(choice[0])}:singleSelection};
}

const packages={jpeg:'細部をまとめた絵',png:'色をそのまま写す絵',gif:'色札で作る影絵',mp3:'歌だけの巻物',mp4:'絵と声を入れる巻物'};

function formatTrial(scenario,formats,explanation,plot){
 const answer=formats.findIndex(format=>mediaProblems(scenario,format).length===0);
 return trial(formats.map(format=>packages[format]),answer,index=>{
  const format=formats[index],record=mediaCases[scenario];
  const problems=mediaProblems(scenario,format);
  return {
   lines:[
    packages[format]+'。'+(record.sizes[format]===undefined?'見本なし':'見本 '+record.sizes[format]+' KB。'),
    ...problems,
    ...explanation,
   ],
   plot:plot?{details:plot}:undefined,
  };
 });
}

export const mediaTrials={
 photo:formatTrial('photo',['png','gif','jpeg'],[
  '細部を少しずつまとめると、記録に必要な場所が減ります。この見本は70 KBで、決めた上限に収まります。',
 ],'色をそのまま写した絵と、細部をまとめた絵を比べる'),
 logo:formatTrial('logo',['png','jpeg','gif'],[
  '色をそのまま写した絵は、うしろがうっすら見えるところも残せます。相手の道具でその絵を広げられるかも確かめます。',
 ],'二通りの絵を重ね、うしろが見えるところを比べる'),
 banner:formatTrial('banner',['jpeg','gif','mp4'],[
  '影絵の色札は一枚につき最大256色です。色札を使う順番は、届けた先でも同じ順番に戻せます。',
  '見本を4色の表に減らすと、元の明るさ '+paletteSample().map(item=>item.value).join('・')+' は '+paletteSample().map(item=>item.restored).join('・')+' になります。色を減らした時点で元の差の一部が失われます。',
 ]),
 song:formatTrial('song',['mp4','gif','mp3'],[
  '歌だけの巻物なら絵は付きません。この見本は60 KBで、相手の道具で聞けます。',
 ]),
 story:formatTrial('story',['gif','mp4','mp3'],[
  '絵と声を一つの巻物に収めても、相手の道具で両方を取り出せるかは、入れ方によって変わります。',
 ]),
 vector:trial(['角の位置と辺を記し、旗の大きさに合わせて描き直す','4×4の色の升目を残し、各升目を16倍の面積へ広げる','4×4の色の升目に、絵の幅と高さだけを書き添える'],0,index=>{
  const output=emblemGrids(4);
  const cells=index===0?output.vector:output.raster;
  return {lines:[
   '16 × 16画素で、図形から描くと印の画素は '+output.vectorCount+' 個。小さい画素をそのまま広げると '+output.rasterCount+' 個です。',
   '線の通る場所を記しておくと、使いたい大きさで描き直せます。色を塗った小さな升目の写しを伸ばす場合は、元の升目がそのまま大きくなります。',
  ],plot:{columns:16,samples:cells.flat().map(mark=>mark?'#7d4990':'#fff5d8'),
   caption:index===0?'図形の位置を使って描いた三角の印。':'画素を拡大した三角の印。'}};
 }),
 capacity:trial(['圧縮しない12枚をすべて置く','三角の形と各コマの位置を持ち、表示するときに描き直す','記憶量は比べず、いつも同じ方法を選ぶ'],1,()=>{
  const methods=frameStore(10,96000);
  return {lines:[
   ...methods.map(({name,bytes,ms,possible})=>name+'。容量 '+jp(bytes)+' バイト、1枚 '+ms+' ミリ秒。条件に '+(possible?'収まる':'収まらない')+'。'),
   '記憶量の上限は96,000バイト、計算時間は1枚10ミリ秒です。絵の材料と位置だけを残す方がこの条件に合います。',
  ]};
 }),
 time:trial(['12枚を先に描いて保存し、表示するときに読み出す','三角の形と各コマの位置だけを持ち、表示ごとに描き直す','どちらも同じ時間なので、材料もコマも保存しない'],0,()=>{
  const methods=frameStore(4,1000000);
  return {lines:[
   ...methods.map(({name,bytes,ms,possible})=>name+'。容量 '+jp(bytes)+' バイト、1枚 '+ms+' ミリ秒。条件に '+(possible?'収まる':'収まらない')+'。'),
   '記憶量は1,000,000バイトまで、1枚4ミリ秒が上限です。先に描くと表示時に計算する量が減ります。形を変えた場合には作り直します。',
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
   label.textContent=[packages.png,packages.jpeg][index]+'。違った画素 '+changed+' / 576。左上の不透明度 '+pixels[3]+' / 255。';
   item.append(image,label);
   previews.append(item);
  }
 }catch{
  const message=document.createElement('p');
  message.textContent='この閲覧の道具では画像の比較を表示できませんでした。選んだ形式の結果は上の説明で確かめられます。';
  previews.append(message);
 }
}
