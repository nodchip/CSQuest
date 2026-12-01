import {changingConditions,measurement} from './workshop-measurements.js';
import {colorGrid} from './workshop-graphics-experiments.js';
import {clothFrequencyImages} from './workshop-separate-broad-stripes-and-a-fine-checker-pattern-by-frequency.js';
import {repairWorkshopTile} from './workshop-restore-missing-mosaic-cells-by-solving-a-discrete-poisson-problem.js';

const round=n=>Number(n.toFixed(4));
const peak=values=>Math.max(...values.map(Math.abs));
function shades(pixels,columns,caption){
  return colorGrid(pixels.map(n=>Array(3).fill(Math.max(0,Math.min(255,Math.round(n))))),columns,caption);
}

const woven=['cloth','布',{woven:'縞と市松の布',plain:'無地の布'}];
const bands=['band','残す模様',{original:'元の布',low:'広い縞',high:'細かい市松'}];
const clothSamples=new Map();
function clothImages(kind){
  if(!clothSamples.has(kind)){
    clothSamples.set(kind,clothFrequencyImages(kind==='plain'?Array(256).fill(128):undefined));
  }
  return clothSamples.get(kind);
}
function clothView({cloth,band}){
  const values=clothImages(cloth)[band];
  const offset=band==='high'?128:0;
  return shades(values.map(value=>value+offset),16,offset?'図だけに明るさ128を足しています。':'図の明るさは記録した値と同じです。');
}
const cloth=changingConditions([
  measurement('同じ布にゆるやかな縞と細かな市松が重なっています。元の布と、模様を片方ずつ残した布を見比べましょう。',
    [bands],settings=>{
      const values=clothImages('woven')[settings.band];
      return [['明るさの最小',round(Math.min(...values))],['明るさの最大',round(Math.max(...values))],
        ['平均の明るさ',round(values.reduce((sum,value)=>sum+value,0)/values.length)]];
    },[{band:'original'},{band:'low'},{band:'high'}],settings=>clothView({cloth:'woven',...settings})),
  measurement('無地の布と縞の布で、細かな模様だけを取り出します。次に縞を一組として戻す場合と、組の片方だけを戻す場合の違いを比べましょう。',
    [woven,['mode','残し方',{high:'細かな模様だけ',paired:'縞を一組として戻す',single:'縞の組を片方だけ戻す'}]],({cloth,mode})=>{
      const images=clothImages(cloth);
      return [['明暗の最大の振れ',round(peak(mode==='single'?images.unpaired:mode==='paired'?images.low.map(n=>n-128):images.high))],
        ['絵の明るさに使えない値の最大の振れ',mode==='single'?round(images.unpairedImaginaryPeak):0]];
    },[{cloth:'plain',mode:'high'},{cloth:'woven',mode:'high'},{cloth:'woven',mode:'paired'},{cloth:'woven',mode:'single'}]),
  measurement('縞と市松をもう一度重ねます。元の布と同じ明るさに戻るか、どちらか片方だけ残した場合とも比べましょう。',
    [['band','重ね方',{low:'広い縞だけ',combined:'広い縞と細かい市松',high:'細かい市松だけ'}]],({band})=>{
      const images=clothImages('woven');
      const {original,low,high}=images;
      const result=band==='combined'?low.map((n,i)=>n+high[i]):images[band];
      return [['元の布と最も違う場所の差',round(peak(result.map((n,i)=>n-original[i])))]];
    },[{band:'low'},{band:'high'},{band:'combined'}],({band})=>{
      const {low,high}=clothImages('woven');
      return band==='combined'?shades(low.map((n,i)=>n+high[i]),16,'広い縞と細かい市松を重ねた結果です。'):clothView({cloth:'woven',band});
    }),
]);

function panelChange(mode){
  const original=[2,3,8,9];
  if(mode==='blur')return original.map((value,i)=>(value+original[(i+1)%original.length])/2);
  if(mode==='grain')return original.map((value,i)=>value+[1,-1,0,1][i]);
  return original.map(value=>Math.floor(value/2)*2);
}
const panel=changingConditions([
  measurement('輪に並んだ四つの区画の明るさを、順に2、3、8、9とします。隣と混ぜる、小さな粒を加える、二目盛りごとに丸める。三つの変化で絵の値がどう変わるか見ましょう。',
    [['mode','絵に起きたこと',{blur:'右隣の色と半分ずつ混ざる',grain:'小さな粒がまじる',steps:'二目盛りごとに切り下げる'}]],({mode})=>{
      const values=panelChange(mode);
      return [['最初の区画から順に',values.join('、')],['異なる明るさの数',new Set(values).size]];
    },[{mode:'blur'},{mode:'grain'},{mode:'steps'}],({mode})=>shades(panelChange(mode).map(n=>n*24),4,'左から四つの区画。')),
  measurement('細かな模様が半分の濃さになった絵を直します。元の濃さに戻す方法と、粒が強まらないように抑える方法を、小さな粒があるときと、ないときで試しましょう。模様が消えた場合も確かめられます。',
    [['blur','残った模様',{half:'元の半分',lost:'残っていない'}],
      ['grain','粒',{some:'少し混じっている',none:'混じっていない'}],
      ['method','濃さの戻し方',{inverse:'ぼけの分だけ濃くする',balance:'粒の強さも考えて戻す'}]],({blur,grain,method})=>{
      const h=blur==='half'?0.5:0,noise=grain==='some'?0.25:0;
      if(method==='inverse'&&h===0)return [['戻せるか','元の模様が記録にないため戻せない']];
      const gain=method==='inverse'?1/h:h===0?0:h/(h*h+noise);
      return [['記録した濃さに掛ける倍率',round(gain)],['粒のばらつき',round(gain**2*noise)],
        ['元の模様からの平均二乗のずれ',round((1-gain*h)**2+gain**2*noise)]];
    },[{blur:'half',grain:'some',method:'inverse'},{blur:'half',grain:'some',method:'balance'},
      {blur:'half',grain:'none',method:'balance'},{blur:'lost',grain:'some',method:'inverse'},
      {blur:'lost',grain:'some',method:'balance'}]),
]);

const passes=['passes','補う回数',{0:'まだ補わない',1:'1回',8:'8回',32:'32回'}];
function tileNumbers(model){
  return [['中央の明るさ',round(model.pixels[24])],['色が変わった外側の石',model.boundaryChanges]];
}
const tilePicture=model=>shades(model.pixels,7,'中央の九つの石を補った模様です。');
function ledge({mode}){
  return repairWorkshopTile(32,{raisedCenter:true,guide:mode==='guide'});
}
const mosaic=changingConditions([
  measurement('床飾りの中央で九枚の石が欠けています。残っている外側の石は固定し、上下左右の色を頼りに内側を少しずつ補いましょう。中央に色が届くまでを見比べます。',
    [passes],({passes})=>tileNumbers(repairWorkshopTile(Number(passes))),
    [{passes:0},{passes:1},{passes:8},{passes:32}],({passes})=>tilePicture(repairWorkshopTile(Number(passes)))),
  measurement('別の飾りでは、中央の石だけ周りより明るかったと職人の下絵から分かりました。周りになじませる場合と、下絵の明暗の差も使う場合を比べましょう。',
    [['mode','色を決める手がかり',{smooth:'隣の石の明るさ',guide:'隣の明るさと下絵にある明暗の差'}]],
    settings=>tileNumbers(ledge(settings)),[{mode:'smooth'},{mode:'guide'}],settings=>tilePicture(ledge(settings))),
  measurement('練習用の飾りには、石を外す前の見本があります。8回と32回のずれを比べましょう。元の絵がない床飾りでは同じ測り方ができるでしょうか。',
    [['passes','補う回数',{8:'8回',32:'32回'}],
      ['reference','元の見本',{known:'元の見本がある',missing:'元の見本がない'}]],({passes,reference})=>{
      const model=repairWorkshopTile(Number(passes));
      return [['元の石からの平均的なずれ',reference==='known'?round(model.error):'見本がないため測れない'],
        ['補い方の決まりとの最大のずれ',round(model.residual)],...tileNumbers(model)];
    },[{passes:8,reference:'known'},{passes:32,reference:'known'},{passes:32,reference:'missing'}]),
]);

export const workshopImageRestorationExperiments={
  'workshop-separate-broad-stripes-and-a-fine-checker-pattern-by-frequency':cloth,
  'workshop-restore-a-painted-panel-without-magnifying-its-noise':panel,
  'workshop-restore-missing-mosaic-cells-by-solving-a-discrete-poisson-problem':mosaic,
};
