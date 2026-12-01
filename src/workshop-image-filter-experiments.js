import {changingConditions,measurement} from './workshop-measurements.js';
import {colorGrid} from './workshop-graphics-experiments.js';
import {morphCurrent,morphTransform} from './morph-sequence.js';
import {kernelFilters} from './image-kernel.js';
import {componentGroups} from './components.js';

const dark=[37,52,66],gold=[247,200,98],blue=[102,174,223],red=[216,111,94];
const round=n=>Number(n.toFixed(3));
const gray=n=>Array(3).fill(Math.max(0,Math.min(255,Math.round(n))));
const cloth=['0:0','0:1','1:0','1:1','2:2','0:4'];
const modes=['mode','糸のつながり',{four:'辺が触れる糸だけ',eight:'角が触れる糸も含める'}];
const colors=[gold,blue,red];
function clothPicture(groups){
  const cells=Array.from({length:15},(_,i)=>{
    const key=Math.floor(i/5)+':'+i%5;
    return colors[groups.findIndex(group=>group.includes(key))]??dark;
  });
  return colorGrid(cells,5,'同じ色の糸が一つの模様。',24);
}
function clothMetrics(mode){
  const area=componentGroups(cloth,mode).find(group=>group.includes('0:0'));
  const coordinates=area.map(key=>key.split(':').map(Number));
  const neighbors=[[-1,0],[1,0],[0,-1],[0,1]];
  const rim=coordinates.reduce((total,[y,x])=>total+neighbors.filter(([dy,dx])=>!area.includes((y+dy)+':'+(x+dx))).length,0);
  const center=[1,0].map(axis=>coordinates.reduce((sum,point)=>sum+point[axis],0)/area.length);
  return {area,rim,center};
}
const embroidery=changingConditions([
  measurement('同じ白い糸でも、離れた所には別の模様があります。辺が触れる糸だけをたどる場合と、角が触れる糸もたどる場合で、布の模様を色分けしてください。',
    [modes],({mode})=>{
      const groups=componentGroups(cloth,mode);
      return [['模様の数',groups.length],['左の四角とつながる糸の数',groups.find(group=>group.includes('0:0')).length]];
    },[{mode:'four'},{mode:'eight'}],({mode})=>clothPicture(componentGroups(cloth,mode))),
  measurement('左の四角の糸を数え、外に出ている辺だけをたどります。角で触れる右下の糸も一つの模様に入れたとき、糸の数、外周と中心がどう変わるか試しましょう。',
    [modes],({mode})=>{
      const {area,rim,center}=clothMetrics(mode);
      return [['糸の数',area.length],['外周の辺',rim],['中心の位置','（'+center.join('、')+'）']];
    },[{mode:'four'},{mode:'eight'}],({mode})=>clothPicture([clothMetrics(mode).area])),
]);

const order=['order','術をかける順',{open:'縮めてから広げる',close:'広げてから縮める'}];
const patterns=['pattern','直す紋章',{noise:'端に汚れがある紋章',hole:'中央に穴がある紋章'}];
const sequences={open:['erode','dilate'],close:['dilate','erode']};
function emblem({pattern,order}){
  return morphCurrent(pattern,sequences[order]);
}
const inked=mask=>mask.flat().filter(Boolean).length;
const masks=mask=>colorGrid(mask.flat().map(value=>value?gold:dark),7,'金色は残った紋章、暗い部分は空白。',17);
const stamp=Array.from({length:7},(_,y)=>Array.from({length:7},(_,x)=>Number(y<=2&&x<=2&&(x+y!==0))));
function shapeMask({shape,action}){
  if(shape==='cross')return morphTransform(stamp,action);
  const square=Array.from({length:9},(_,i)=>[Math.floor(i/3)-1,i%3-1]);
  return stamp.map((row,y)=>row.map((_,x)=>{
    const found=square.map(([dy,dx])=>stamp[y+dy]?.[x+dx]??0);
    return Number(action==='dilate'?found.some(Boolean):found.every(Boolean));
  }));
}
const emblems=changingConditions([
  measurement('端に汚れがある紋章と、中央に穴がある紋章を直します。縮める術と広げる術を両方の順番で使い、汚れが消えたか、中央に色が残ったか比べましょう。',
    [patterns,order],settings=>{
      const image=emblem(settings);
      return [['色が残った場所',inked(image)],['左上の汚れ',image[0][0]?'残った':'なし'],
        ['中央',image[3][3]?'色がある':'空白']];
    },[{pattern:'noise',order:'open'},{pattern:'noise',order:'close'},
      {pattern:'hole',order:'open'},{pattern:'hole',order:'close'}],settings=>masks(emblem(settings))),
  measurement('別の紋章は、絵の枠の左上に触れています。十字と四角の術を使い、角まで見て広げたり縮めたりすると、端や斜めの色がどう変わるか試しましょう。',
    [['shape','術が見る範囲',{cross:'上下左右と中央',square:'角まで含める'}],
      ['action','使う術',{dilate:'広げる',erode:'縮める'}]],settings=>{
      const image=shapeMask(settings);
      return [['色が残った場所',inked(image)],['枠の左上',image[0][0]?'色がある':'空白'],['元の紋章に斜めに触れる場所',image[3][3]?'色がある':'空白']];
    },[{shape:'cross',action:'dilate'},{shape:'square',action:'dilate'},
      {shape:'cross',action:'erode'},{shape:'square',action:'erode'}],settings=>masks(shapeMask(settings))),
]);

const weights={skew:[-1,0,1],balanced:[1,2,1]};
function weighted({direction,window}){
  const order=direction==='flipped'?[...weights[window]].reverse():weights[window];
  return [10,20,30].reduce((total,value,i)=>total+value*order[i],0);
}
function filter(pixels,weights,width,divisor=1){
  return pixels.map((_,i)=>weights.reduce((sum,weight,j)=>{
    const x=i%width+j%3-1,y=Math.floor(i/width)+Math.floor(j/3)-1;
    const value=x>=0&&x<width ? pixels[y*width+x]??0 : 0;
    return sum+weight*value;
  },0)/divisor);
}
const impulse=Array.from({length:25},(_,i)=>i===12?64:0);
const horizontal=[0,0,0,1,2,1,0,0,0],vertical=[0,1,0,0,2,0,0,1,0];
function blur(mode){
  if(mode==='passes')return filter(filter(impulse,horizontal,5,4),vertical,5,4);
  const {weights,divisor}=kernelFilters[mode];
  return filter(impulse,weights,5,divisor);
}
const sharpening={
  dot:Array.from({length:25},(_,i)=>i===12?8:4),
  edge:Array.from({length:25},(_,i)=>i%5>=2?8:4),
};
const blurredPicture=pixels=>colorGrid(pixels.map(value=>gray(value*14)),5,'白いほど明るい。値は操作結果の記録に表示する。',20);
const painted=changingConditions([
  measurement('絵の明るさを細い窓で読みます。左と右で役割が違う窓を裏返すと、明るさが増える向きの印が変わるでしょうか。左右が同じ窓でも試しましょう。',
    [['window','窓の左右',{skew:'左右で違う印',balanced:'左右が同じ印'}],
     ['direction','窓の向き',{straight:'そのまま置く',flipped:'裏返す'}]],settings=>[['窓で読んだ値',weighted(settings)]],
    [{window:'skew',direction:'straight'},{window:'skew',direction:'flipped'},
      {window:'balanced',direction:'straight'},{window:'balanced',direction:'flipped'}],settings=>
      colorGrid([dark,weighted(settings)<0?blue:gold,dark],3,'真ん中の青は負、金色は正の値。',24)),
  measurement('石版の小さな明るい点をぼかします。九か所を等しく混ぜる窓と、真ん中を重くする窓を比べ、後の窓を横と縦の二度に分けても同じ絵になるか確かめましょう。',
    [['mode','明るさを混ぜる窓',{box:'九か所を等しく混ぜる',gaussian:'真ん中を重くする',passes:'真ん中を重くし横と縦に分ける'}]],
    ({mode})=>{
      const pixels=blur(mode);
      return [['真ん中の明るさ',round(pixels[12])],['上の明るさ',round(pixels[7])],['角の明るさ',round(pixels[6])]];
    },[{mode:'box'},{mode:'gaussian'},{mode:'passes'}],({mode})=>blurredPicture(blur(mode))),
  measurement('石版の輪郭をくっきりさせます。同じ術を使うと、小さな汚れも強くなるか調べましょう。',
    [['pattern','石版の絵',{dot:'小さな明るい汚れ',edge:'明暗の境'}],['apply','輪郭を強める術',{off:'使わない',on:'使う'}]],({pattern,apply})=>{
      const source=sharpening[pattern],output=apply==='on'?filter(source,kernelFilters.sharp.weights,5):source;
      return [['真ん中の明るさ',output[12]],['真ん中より左の明るさ',output[11]]];
    },[{pattern:'dot',apply:'off'},{pattern:'dot',apply:'on'},
      {pattern:'edge',apply:'off'},{pattern:'edge',apply:'on'}],({pattern,apply})=>
      blurredPicture(apply==='on'?filter(sharpening[pattern],kernelFilters.sharp.weights,5):sharpening[pattern])),
]);
export const workshopImageFilterExperiments={
  'workshop-label-the-patches-of-a-cloth-and-measure-their-shapes':embroidery,
  'workshop-clean-a-speck-or-fill-a-hole-by-changing-the-order-of-binary-filters':emblems,
  'workshop-flip-a-filter-kernel-and-compare-blur-with-sharpening':painted,
};
