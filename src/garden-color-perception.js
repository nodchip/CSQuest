import {mixColor} from './color-mixing.js';
import {relativeLuminance} from './endgame-text-contrast.js';
import {hsvRgb} from './image-hue.js';
import {toneEncode,toneValues} from './tone-mapping.js';

// Illustrative responses of three idealized short-, medium- and
// long-wavelength receptors, ordered L, M, S.
const lampResponses={A:[8,3,0],B:[3,8,8],C:[9,10,1],D:[2,1,7]};
export function combinedResponse(lamps){
 return [0,1,2].map(channel=>lamps.reduce((sum,lamp)=>sum+lampResponses[lamp][channel],0));
}

export function idealInk([cyan,magenta,yellow,black]){
 return [cyan,magenta,yellow].map(ink=>(1-ink)*(1-black));
}

const singleSelection={ok:false,lines:['試す札を１枚選びましょう。']};
function trial(choices,answer,describe){
 return {choices,answer,run:choice=>choice.length===1?
  {ok:choice[0]===answer,...describe(choice[0])}:singleSelection};
}
const rgbCss=values=>'rgb('+values.join(', ')+')';
const palette=(samples,caption)=>({samples,columns:samples.length,caption});

export const colorPerceptionTrials={
 cone:trial(['人の目では、赤の光はＬだけ、緑はＭだけ、青はＳだけが受け取る','Ｌ・Ｍ・Ｓの受け取り方は異なり、同じ波長に複数種類が反応することがある','すべての波長に対して、三つの種類はいつも同じように反応する'],1,()=>({
  lines:[
   '見本の灯Ａに対する L・M・S の反応は '+combinedResponse(['A']).join('・')+'。灯Ｄでは '+combinedResponse(['D']).join('・')+'。',
   '人の目の錐体には、長い、中くらい、短い波長の光をとらえやすい三種類があります。感じる範囲には重なりがあり、脳は反応の組合せを使って色を区別します。',
  ],
 })),
 match:trial(['見た目をそろえるには、混ぜる灯も必ず同じである必要がある','一つでも強い灯を入れれば、残りの灯を問わず同じ色になる','灯の組合せが違っても、三つの反応が同じなら、この模型では色が同じになる'],2,()=>({
  lines:[
   '灯ＡとＢを重ねた反応は '+combinedResponse(['A','B']).join('・')+'。灯ＣとＤを重ねた反応は '+combinedResponse(['C','D']).join('・')+'。',
   '三つの反応をそろえた二つの光は、この模型では同じ色に見えます。このように異なる光が同じ色に見えることを条件等色と呼びます。',
   '種類や強さが異なる光も目で区別できない場合があります。表示装置の三つの原色で作れる色には範囲があります。',
  ],
 })),
 additive:trial(['赤と緑の小窓を光らせ、青は光らせない','赤と青の小窓だけを光らせる','元の光から赤と緑を取り除く'],0,index=>{
  const mixes=[['R','G'],['R','B'],['B']];
  const mix=mixColor('light',mixes[index]);
  return {lines:[
   '表示装置の光は '+mix.name+' になります。',
   'RGB では光を重ねます。赤と緑を重ねると黄、赤と青を重ねるとマゼンタ、三色をすべて重ねると、この模型では白です。',
  ],plot:palette([mix.hex],'選んだ光の重なりは '+mix.name+'。')};
 }),
 subtractive:trial(['白い紙で緑を残すため、緑を吸収するマゼンタだけを重ねる','白い紙で赤を吸収するシアンと、青を吸収する黄を重ねる','赤と緑の色をそのまま紙に重ねる'],1,index=>{
  const cases=[[[0,1,0,0],'マゼンタ'],[[1,0,1,0],'緑'],[[1,1,1,0],'黒']];
  const [inks,label]=cases[index];
  const reflected=idealInk(inks);
  return {lines:[
   '理想化した反射は、赤・緑・青の順に '+reflected.join('・')+'。'+label+' の見本です。',
   'CMY の印刷は、当たった白い光の一部をインクが吸収するので、残って返る光が変わります。シアンと黄の組合せでは緑が残ります。',
   '理想化した赤い顔料は緑と青を吸収し、緑の顔料は赤と青を吸収するので、この模型で重ねると三色とも消えます。',
  ],plot:palette([rgbCss(reflected.map(toneEncode))],'紙から返る光は '+label+'。')};
 }),
 black:trial(['黒い字には青い版を使い、他の2色も薄く上に重ねる','黒い字は3色を重ね、別の黒い版は暗い花壇にだけ使う','細い字の黒や濃い部分は、3枚を重ねず黒い版で刷る'],2,()=>({
  lines:[
   'この模型で3色をすべて重ねると、紙から返る赤・緑・青の量は'+idealInk([1,1,1,0]).join('・')+'です。黒い版だけで刷った場合は'+idealInk([0,0,0,1]).join('・')+'。',
   '実際の三色のインクを重ねても理想的な黒にならないことがあり、黒の細い線も版のずれの影響を受けます。CMYK の K は黒を表し、紙や機械に合わせて使います。',
  ],
 })),
 hsv:trial(['彩度 S を半分にし、色相 H と V を保つ','色相 H を180度進め、彩度と V を保つ','V だけを半分にする'],0,index=>{
  const [h,s,v]=[[0,.5,1],[180,1,1],[0,1,.5]][index];
  const before=hsvRgb(0,1,1),after=hsvRgb(h,s,v);
  return {lines:[
   '元の RGB は '+before.join('・')+'。選んだ操作で '+after.join('・')+' になります。',
   'HSV は色相、彩度、V で表します。V はRGBの最大成分です。彩度を下げると、他の成分が最大の成分に近づきます。彩度０では色相だけ変えても同じ灰色です。',
  ],plot:palette([rgbCss(before),rgbCss(after)],'左が最初の赤、右が選んだ操作後。RGB '+after.join('・')+'。')};
 }),
 luminance:trial(['赤も青も V が１なら、表示の光の明るさは同じ','同じ V の赤と青でも、相対輝度は異なる','V が１の色はすべて白になる'],1,()=>{
  const samples=[[255,0,0],[0,0,255]];
  return {lines:[
   '赤と青の V はどちらも１。sRGB の相対輝度は赤 '+relativeLuminance(samples[0]).toFixed(4)+'、青 '+relativeLuminance(samples[1]).toFixed(4)+' です。',
   '相対輝度は R・G・B をそれぞれ光の強さに直し、明るさへの寄与で重みを付けて求めます。HSV の V と使い分けます。',
  ],plot:palette(samples.map(rgbCss),'同じ V の赤と青。相対輝度は赤の方が高い。')};
 }),
 tones:trial(['光の強さが窓の上限を超えたらすべて同じ白に切る','明暗を変えず、上限を超えた強さで表示する','暗い範囲を残しつつ、明るい部分を少しずつ圧縮して同じ範囲に入れる'],2,index=>{
  const clip=toneValues(1,'clip'),compressed=toneValues(1,'compress');
  const selected=index===2?compressed:clip;
  return {lines:[
   '見本の光は0.05から16まで、最も明るいところは最も暗いところの320倍です。',
   '光の強さ0.05・0.25・１・４・16を８ビット表示にすると、上限で切る方式は '+clip.join('・')+'、圧縮する方式は '+compressed.join('・')+'。',
   '暗い場所に目が慣れると見えるものが変わります。目の感じ方は光の強さにそのまま比例しません。表示用の圧縮は、広い範囲の光を画面に収める工夫です。',
   '光の強さを調整する処理のあと、値を sRGB に符号化します。目の感じ方や慣れをそのまま再現する仕組みとは役割が異なります。',
  ],plot:palette(selected.map(value=>rgbCss([value,value,value])),'暗い側から順に表示した値 '+selected.join('・')+'。')};
 }),
};
