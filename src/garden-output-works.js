import {filmImage,filmPatterns} from './film-recorder.js';
import {halftonePattern} from './halftone-press.js';
import {lcdOutput} from './lcd-workshop.js';

const panelWidth=1920,panelHeight=1080;
const pictureWidth=1280,pictureHeight=960;

export function fitPicture(fit){
 const horizontal=panelWidth/pictureWidth,vertical=panelHeight/pictureHeight;
 const scale=fit==='crop'?Math.max(horizontal,vertical):Math.min(horizontal,vertical);
 const width=fit==='stretch'?panelWidth:pictureWidth*scale;
 const height=fit==='stretch'?panelHeight:pictureHeight*scale;
 return {width,height,side:(panelWidth-width)/2,edge:(panelHeight-height)/2};
}

export function printResolution(width,height){
 const pixels={width:900,height:600};
 const pixelsPerInch=pixels.width/width;
 return {original:pixels.width*pixels.height,pixelsPerInch,dotSites:[width*600,height*600]};
}

export function printSample(level){
 const dots=halftonePattern(level);
 return {dots,darkArea:25*dots.filter(Boolean).length};
}

const singleSelection={ok:false,lines:['試す札を1枚選びましょう。']};
function trial(choices,answer,describe){
 return {choices,answer,run:choice=>{
  if(choice.length!==1)return singleSelection;
  return {ok:choice[0]===answer,...describe(choice[0])};
 }};
}

const resultColors=['#b42c25','#2d692a','#2548ae'];
const ink='#322f2c',paper='#fff8e9';
const subpixels=values=>values.map((value,index)=>value?resultColors[index]:'#161a20');

export const outputTrials={
 lcd:trial(['白い背後の灯を消し、どの小窓も光を通す設定にする','背後の灯をつけ、赤と緑の小窓を通し、青を遮る','背後の灯をつけ、赤を遮り、緑と青の小窓を通す'],1,index=>{
  const channels=lcdOutput(index>0,[[false,false,false],[false,false,true],[true,false,false]][index]);
  return {lines:[
   '通った光は、赤 '+channels[0]+'・緑 '+channels[1]+'・青 '+channels[2]+' です。1は通す、0は遮る状態です。',
   'この液晶では、電圧で液晶の向きが変わり、偏光板を通る光が変わります。通った光の色を決めるのは赤・緑・青のフィルターです。',
   '背後の灯を消すと、開いている小窓も光りません。赤と緑の両方を通すと、この模型では黄に見えます。',
  ],plot:{columns:3,samples:subpixels(channels),caption:'左から赤・緑・青の小窓。通る光 '+channels.join('・')+'。'}};
 }),
 emission:trial(['左の小窓は背後の灯を通す。右の小窓は赤い窓だけが光る','両方とも背後の灯が赤くなり、赤い小窓がその光を通す','左の赤い小窓が光り、右の赤い小窓は背後の灯を通す'],0,index=>({
  lines:[
   '左の赤い小窓は背後の灯があると'+(lcdOutput(true,[false,true,true])[0]?'光を通します。':'光を遮ります。')+
    '背後の灯を消すと、赤い小窓は'+(lcdOutput(false,[false,true,true])[0]?'明るいままです。':'暗くなります。'),
   ['液晶では光の通り具合を変えます。ここで比べた RGB の有機 EL では、光の成分を発する小窓を制御します。','発光する小窓を持つ方式では、背後の灯を使うとは限りません。','左と右の働きが逆です。左の小窓は背後から来た光を通し、右の小窓は自分で光ります。'][index],
  ],
 })),
 print:trial(['4か所全部を黒で埋める','4か所全部を白のままにする','4か所のうち離れた2か所に黒点を置く'],2,index=>{
  const {dots,darkArea}=printSample([4,0,2][index]);
  return {lines:[
   '出力は白い紙と黒点です。黒点の面積は '+darkArea+' %。4か所を遠くから見ると、黒で覆った面積によって濃淡が変わります。',
   'プリンターは紙の上に点を置きます。網点で濃さを表すこの模型は、光る小窓を調節して見せる方法と条件が違います。',
  ],plot:{columns:2,samples:dots.map(dot=>dot?ink:paper),
   caption:'黒点は '+dots.filter(Boolean).length+' 個。上段 '+dots.slice(0,2).map(x=>x?'黒':'白').join('・')+'、下段 '+dots.slice(2).map(x=>x?'黒':'白').join('・')+'。'}};
 }),
 film:trial(['露光して現像し、できたネガを通して印画紙に焼き付ける','現像したネガを、そのまま元の明暗の正像として渡す','光を当てず、絵の写しを感光する巻物から作る'],0,index=>{
  const original=filmPatterns.cross;
  const stage=['positive','negative','unexposed'][index];
  const output=stage==='unexposed'?Array(9).fill(0):filmImage(original,stage);
  const count=output.filter(Boolean).length;
  return {lines:[
   '明るい区画は元の絵で '+original.filter(Boolean).length+' か所、ネガで '+filmImage(original,'negative').filter(Boolean).length+' か所です。',
   '選んだ工程で見えた明るい区画は '+count+' か所です。',
   'この白黒の例では、記録装置が絵を光にし、感光する膜に記録します。ネガとそこから焼き付ける正像で明暗が2回反転します。',
  ],plot:{columns:3,samples:output.map(bit=>bit?paper:ink),
   caption:'出力の明暗。明るい区画 '+count+'、暗い区画 '+(9-count)+'。'}};
 }),
 density:trial(['幅3インチで150 ppi、幅6インチで300 ppi','幅3インチで300 ppi、幅6インチで150 ppi','プリンターが600 dpi なので、どちらも600 ppi'],1,index=>{
  const small=printResolution(3,2),large=printResolution(6,4);
  return {lines:[
   '幅3インチは '+small.pixelsPerInch+' ppi、幅6インチは '+large.pixelsPerInch+' ppi。画像はどちらも '+large.original.toLocaleString('ja-JP')+' 画素です。',
   '幅6インチ×高さ4インチの紙に600 dpi で打てる点の位置は '+large.dotSites.join(' × ')+'。画像の1画素と印刷機の1点は数え方が別です。',
   ['同じ画像を大きくするほど、1インチに入る画像の画素数は減ります。','紙の大きさを変えても元の画像の画素数は変わりません。','600 dpi は機械が紙に点を置く密度です。'][index],
  ]};
 }),
 fit:trial(['窓の幅と高さに合わせて引き伸ばす','形を保って窓全体を覆い、はみ出した部分は切る','元の形を保って窓の中にすべて収める'],2,index=>{
  const fit=['stretch','crop','contain'][index];
  const size=fitPicture(fit);
  const caption=[
   '窓いっぱいに広がり、丸い花の印が横長になります。',
   '丸さを保ちますが、画面からはみ出した上下が欠けます。',
   '印の丸さと絵全体を保ち、窓の左右に余白が残ります。',
  ][index];
  return {lines:[
   '窓は '+panelWidth+' × '+panelHeight+'、元の絵は '+pictureWidth+' × '+pictureHeight+' 画素です。選んだ方法で、絵の幅と高さは '+size.width+' × '+size.height+' になります。',
   '左右の余白は片側 '+Math.max(size.side,0)+' 画素、上下の切り落としは片側 '+Math.max(-size.edge,0)+' 画素です。',
  ],plot:{...size,caption}};
 }),
};

export function drawOutputSwatch(report,plot){
 if(!plot)return;
 const figure=document.createElement('figure');
 figure.className='garden-output-example';
 const caption=document.createElement('figcaption');
 caption.textContent=plot.caption;
 const samples=document.createElement('div');
 samples.className='garden-output-swatches';
 samples.style.gridTemplateColumns='repeat('+plot.columns+',1fr)';
 samples.setAttribute('aria-hidden','true');
 for(const color of plot.samples){
  const swatch=document.createElement('span');
  swatch.style.backgroundColor=color;
  samples.append(swatch);
 }
 figure.append(caption,samples);
 report.append(figure);
}

export function drawOutputFit(report,plot){
 if(!plot)return;
 const figure=document.createElement('figure');
 figure.className='garden-output-example';
 const caption=document.createElement('figcaption');
 caption.textContent=plot.caption;
 const frame=document.createElement('div');
 frame.className='garden-output-window';
 frame.setAttribute('aria-hidden','true');
 const picture=document.createElement('div');
 picture.className='garden-output-picture';
 picture.style.width=100*plot.width/panelWidth+'%';
 picture.style.height=100*plot.height/panelHeight+'%';
 picture.append(document.createElement('span'));
 frame.append(picture);
 figure.append(caption,frame);
 report.append(figure);
}
