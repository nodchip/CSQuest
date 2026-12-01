import {changingConditions, measurement} from './workshop-measurements.js';
import {colorGrid} from './workshop-graphics-experiments.js';
import {photonPaths, photonEstimate} from './photon-map.js';

const rounded = value => Number(value.toFixed(3));
const gray = value => Array(3).fill(Math.round(Math.max(0,Math.min(255,value))));
const strip = (colors, caption) => colorGrid(colors,colors.length,caption,24);
const lightStrip = (values, maximum, caption) => strip(values.map(value => gray(255 * value / maximum)),caption);
const pathNames = ['赤','青','白'];
const contribution = [7,2,1];
const probability = {all:[.5,.25,.25],omit:[.5,.5,0]};

function drawPaths(count, distribution, seed) {
  let state = seed;
  return Array.from({length:count},() => {
    state ^= state << 13;
    state ^= state >>> 17;
    state ^= state << 5;
    const draw = (state >>> 0) / 2**32;
    return draw < distribution[0] ? 0 : draw < distribution[0] + distribution[1] ? 1 : 2;
  });
}

function pathReading({ways,throws,seed = '47',correction = 'yes'}) {
  const distribution = probability[ways];
  const paths = drawPaths(Number(throws),distribution,Number(seed));
  const weight = path => contribution[path] / (correction === 'yes' ? distribution[path] : 1);
  const counts = pathNames.map((_,i) => paths.filter(path => path === i).length);
  const expected = distribution.reduce((total,prob,i) => total + (prob ? prob * weight(i) : 0),0);
  return {counts,expected,average:paths.reduce((sum,path) => sum + weight(path),0) / paths.length};
}
const countText = counts => counts.map((count,i) => pathNames[i] + count + '回').join('、');
const pathPicture = settings => {
  const result = pathReading(settings);
  return lightStrip([10,result.average],14,'左は全部の道から来る光。右は調べた道から出した見積もり。');
};
function litPlaces(rays) {
  const footprints = [[0,0,0,0],[0,0,1,1],[1,1,1,1]];
  return footprints.map(bits => rays === 'center' ? bits[1] : bits.reduce((sum,bit) => sum+bit,0)/bits.length);
}
const lightPaths = changingConditions([
  measurement('仕切りの影が出る板を描きます。灯りの中央だけを見れば、一筋が通るか遮られるかで決まります。灯りの端まで四か所調べる場合も、板の三つの場所で比べましょう。',
    [['rays','灯りを調べる場所',{center:'中央一か所',all:'中央と端を含む四か所'}]],
    ({rays}) => [['板の左・中央・右に届く光',litPlaces(rays).join('、')]],
    [{rays:'center'},{rays:'all'}],({rays}) => lightStrip(litPlaces(rays),1,'左から影、仕切りの境目、よく照らされる場所')),
  measurement('色の違う三つの道から、板に光が届きます。赤い道は選ばれやすいので、そのまま数えると赤い道の影響が強くなります。同じ引き札で、選ばれにくさに応じて光の量を直す場合と、直さない場合を比べましょう。',
    [['correction','数え方',{no:'調べた光の量をそのまま使う',yes:'道が選ばれる割合で割る'}],
     ['seed','引き札の組',{'47':'一組目','81':'二組目'}]], ({correction,seed}) => {
      const {counts,average,expected} = pathReading({ways:'all',throws:'8',correction,seed});
      return [['道を選んだ回数',countText(counts)],['八回からの見積もり',rounded(average)],['この数え方で何度も試したときの平均の目安',expected]];
    }, [{correction:'no',seed:47},{correction:'yes',seed:47},{correction:'yes',seed:81}],
    settings => pathPicture({...settings,ways:'all',throws:'8'})),
  measurement('札を多く引くと、三つの道の光をどれくらいよく見積もれるでしょう？ 白い道の札を抜いてしまった組も用意しました。八回と六十四回で、白い道を引いた回数と光の見積もりを比べましょう。',
    [['ways','引き札の組',{all:'三つの道が入っている',omit:'白い道の札を抜いた'}],
     ['throws','引く回数',{'8':'八回','64':'六十四回'}]], settings => {
      const {counts,expected,average} = pathReading(settings);
      return [['白い道を調べた回数',counts[2]],['今回の見積もり',rounded(average)],
        ['この引き方で何度も試したときの平均の目安',expected],['三つの道から来る光の合計',10]];
    }, [{ways:'all',throws:8},{ways:'all',throws:64},{ways:'omit',throws:8},{ways:'omit',throws:64}],pathPicture),
]);

const beams = {short:['A','B','F'],all:Object.keys(photonPaths)};
function hitPicture(points, caption) {
  const cells = Array.from({length:9},(_,i) => {
    const power = points.filter(point => Math.round(point.x * 2) === i).reduce((sum,point) => sum + (point.power ?? 1),0);
    return power ? [Math.round(Math.min(255,145+power*42)),129,52] : [42,57,76];
  });
  return colorGrid(cells,9,caption);
}
const measuredHits = [{x:0,power:2},{x:.5,power:1},{x:1.5,power:1},{x:2,power:1}];
function collect(points, center, radius) {
  const hits = points.filter(point => Math.abs(point.x - center) <= radius);
  const power = hits.reduce((sum,point) => sum + point.power,0);
  return {hits,power,density:power/(Math.PI * radius**2)};
}
const radius = ['radius','集める円の半径',{'1':'一つ分','2':'二つ分'}];
const sweepSettings = ({radius,pattern}) => {
  const points = pattern === 'sparse' ? measuredHits : [
    ...measuredHits.map(hit => ({...hit,power:hit.power/2})),
    ...measuredHits.map(hit => ({x:hit.x+.25,power:hit.power/2})),
  ];
  return [0,2].map(center => collect(points,center,Number(radius)));
};
const photon = changingConditions([
  measurement('光が祭壇へ届いた場所に印を付けます。先に三本の道だけを追う場合と、すべての道を追う場合で、祭壇に残る印を比べましょう。途中で吸い込まれた光には印が残りません。',
    [['way','追う光の道',{short:'三本だけ追う',all:'六本を追う'}]], ({way}) => {
      const {hits} = photonEstimate(beams[way],'P',2);
      return [['追った道',beams[way].length + '本'],['祭壇に残った印',hits.length + '個'],
        ['祭壇へ届かなかった道',beams[way].length - hits.length + '本']];
    }, [{way:'short'},{way:'all'}],({way}) =>
      hitPicture(beams[way].map(id => photonPaths[id]).filter(path => path.x !== null),'横方向に並べた、祭壇に届いた光の印')),
  measurement('祭壇の印の周りに円を描き、その内側で光を集めます。円が大きいと拾う光は増えますが、調べる面も広がります。二つの大きさで、一面あたりの光を比べましょう。',
    [radius],({radius}) => {
      const result = collect(measuredHits,0,Number(radius));
      return [['集めた光の量',result.power],['円の面積',rounded(Math.PI*Number(radius)**2)],['一面あたりの光',rounded(result.density)]];
    }, [{radius:1},{radius:2}],({radius}) => hitPicture(collect(measuredHits,0,Number(radius)).hits,'円の内側で拾った光の印')),
  measurement('祭壇の左と右に円を置いて比べます。狭い円と広い円の両方を使い、光を少ない印で記す場合と、同じ量を細かい印に分ける場合で、二か所の明るさがどう変わるか確かめましょう。',
    [radius,['pattern','光の印',{sparse:'少ない印で記す',dense:'細かい印に分ける'}]],
    settings => sweepSettings(settings).flatMap((spot,i) => [
      [['左','右'][i] + 'で集めた印',spot.hits.length],
      [['左','右'][i] + 'の一面あたりの光',rounded(spot.density)],
    ]),
    [{radius:1,pattern:'sparse'},{radius:2,pattern:'sparse'},{radius:1,pattern:'dense'},{radius:2,pattern:'dense'}],
    settings => lightStrip(sweepSettings(settings).map(spot => spot.density),1,'選んだ円で計算した左・右の光')),
]);

const palette = {first:[[0,0,0],[255,255,0]],second:[[0,255,0],[255,0,0]]};
const hits = (colors, key) => Object.entries(colors.reduce((counts,color) => {
  const value = key(color);
  counts[value] = (counts[value] ?? 0)+1;
  return counts;
},{})).map(([value,count]) => value + 'が' + count + '点').join('、');
const contrastInput = [0,8,8,104,200,200,255];
function stretch(mode) {
  const [low,high] = mode === 'full' ? [contrastInput[0],contrastInput.at(-1)] : [contrastInput[1],contrastInput.at(-2)];
  return contrastInput.map(value => rounded(Math.max(0,Math.min(255,255*(value-low)/(high-low)))));
}
const ink = changingConditions([
  measurement('二枚の色見本があります。赤と緑を別々に数える場合と、同じ点にある赤と緑を組にして数える場合で、二枚を見分けられるか比べましょう。',
    [['sample','色見本',{first:'一枚目',second:'二枚目'}],['count','色を数えるとき',{separate:'赤と緑を別々に',together:'赤と緑を組にする'}]], ({sample,count}) => {
      const colors = palette[sample];
      return count === 'separate' ? [['赤の数',hits(colors,c=>c[0])],['緑の数',hits(colors,c=>c[1])]]
        : [['赤と緑の組',hits(colors,c=>'('+c[0]+'・'+c[1]+')')]];
    }, [{sample:'first',count:'separate'},{sample:'second',count:'separate'},{sample:'first',count:'together'},{sample:'second',count:'together'}],
    ({sample}) => strip(palette[sample],'選んだ見本の色を左から表示')),
  measurement('絵札に、ごく暗い点とまぶしい点が一つずつあります。一番暗い点と明るい点を基準にする場合と、端の一点ずつを除いて基準を決める場合を試し、中ほどの濃淡が読みやすくなるか確かめましょう。',
    [['scale','濃淡を広げる基準',{full:'端の二点も使う',trim:'端の一点ずつを基準から外す'}]],
    ({scale}) => {
      const result = stretch(scale);
      return [['中ほどの点',result[3]],['出た濃淡の並び',result.join('、')]];
    }, [{scale:'full'},{scale:'trim'}],({scale}) => strip(stretch(scale).map(gray),'選んだ基準で濃淡を広げた絵札')),
]);

export const workshopLightExperiments = {
  'workshop-estimate-light-transport-from-sampled-paths-and-check-its-guarantees':lightPaths,
  'workshop-record-photon-hits-and-compare-two-gather-radii':photon,
  'workshop-read-color-histograms-and-stretch-contrast-without-using-outliers':ink,
};
