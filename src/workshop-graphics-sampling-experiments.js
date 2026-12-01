import {changingConditions, measurement} from './workshop-measurements.js';
import {colorGrid} from './workshop-graphics-experiments.js';
import {mipReduce} from './texture-mipmap.js';

const mix = (left, right, weight) => left + (right - left) * weight;
const format = value => Number(value.toFixed(3));
const grayscale = value => Array(3).fill(Math.round(value * 255));
const bands = (values, caption) => colorGrid(values.map(grayscale),values.length,caption,24);

const weave = [0,1,1,0];
function nearSample({method,spot}) {
  const [u,v] = spot === 'corner' ? [.25,.25] : [.75,.25];
  if (method === 'nearest') return weave[Math.round(v)*2 + Math.round(u)];
  return mix(mix(weave[0],weave[1],u),mix(weave[2],weave[3],u),v);
}
function farSamples({method,shift}) {
  const phase = Number(shift);
  const alternate = [weave[phase],weave[1-phase]];
  return method === 'nearest' ? alternate : [mipReduce(weave,2)[0],mipReduce(weave,2)[0]];
}
function levelValue({method,distance}) {
  const fine = .8;
  const coarse = mipReduce([fine,0,fine,0],2)[0];
  const weight = Number(distance) / 4;
  return method === 'jump' ? (weight < .5 ? fine : coarse) : mix(fine,coarse,weight);
}
const texture = changingConditions([
  measurement('白と黒の糸を交互に織った布を近くから見ます。小さな印の間にある場所の色を、いちばん近い糸だけで決める方法と、周りの四色を少しずつ混ぜる方法で比べましょう。',
    [['method','色の取り方',{nearest:'いちばん近い糸の色',blend:'周りの四色を混ぜる'}],
     ['spot','布に置く印',{corner:'左上寄り',other:'右上寄り'}]],
    settings => [['印の明るさ',format(nearSample(settings))]],
    [{method:'nearest',spot:'corner'},{method:'blend',spot:'corner'},{method:'nearest',spot:'other'},{method:'blend',spot:'other'}],
    settings => bands([...weave,nearSample(settings)],'左の四色は布の糸。いちばん右は印の明るさ。')),
  measurement('遠くでは、布の何本もの糸が絵の一点に重なります。布を少しずらし、糸の色を一本だけ取る場合と、四本分を先に混ぜておく場合で、隣り合う二点にどんな色が出るか試しましょう。',
    [['method','色の取り方',{nearest:'一本の色を取る',blend:'四本の色を先に混ぜる'}],
     ['shift','布の位置',{'0':'そのまま','1':'糸一本分ずらす'}]],
    settings => [['左と右の明るさ',farSamples(settings).join('、')]],
    [{method:'nearest',shift:0},{method:'nearest',shift:1},{method:'blend',shift:0},{method:'blend',shift:1}],
    settings => bands(farSamples(settings),'遠くから見た隣り合う二点')),
  measurement('近く用と遠く用の二枚の見本があります。距離の目盛りを二つ選び、見本を一枚ずつ切り替える場合と、二枚を少しずつ混ぜる場合で、色の変わり方を比べましょう。',
    [['method','見本の使い方',{jump:'近い方の見本を一枚だけ使う',fade:'距離に応じて二枚を混ぜる'}],
     ['distance','遠く用の見本に寄る割合',{'1':'四分の一','3':'四分の三'}]],
    settings => [['布の明るさ',format(levelValue(settings))]],
    [{method:'jump',distance:1},{method:'jump',distance:3},{method:'fade',distance:1},{method:'fade',distance:3}],
    settings => bands([.8,levelValue(settings),.4],'左は近く用、中央は試した結果、右は遠く用')),
]);

const depths = [.3,.7,.5,.4];
const visible = (depth, foreground) => depth <= foreground;
const cellsShown = (depth, foreground) => foreground.map(value => visible(depth,value));
const visibilityText = cells => cells.map(value => value ? '見える' : '隠れる').join('、');
const visibilityPicture = (cells, caption) =>
  colorGrid(cells.map(value => value ? [229,167,80] : [86,100,131]),cells.length,caption);
const objectDepth = object => object === 'box' ? .8 : .6;
const foreground = ({scope,opening}) => scope === 'child' ? [.4,.6] : [.4,.6,.9,opening === 'yes' ? 1 : .9];
const crates = changingConditions([
  measurement('先に描いた四か所の板が手前にあります。木箱と飾り板を一つずつ置いて、板のすき間から見える場所があるかを確かめましょう。どこにも見えない荷物だけ、絵を描く手間を省けます。',
    [['object','候補の荷物',{box:'木箱',plaque:'飾り板'}]], ({object}) => {
      const cells = cellsShown(objectDepth(object),depths);
      return [['先に描いた板の距離',depths.join('、')],['左からの結果',visibilityText(cells)],
        ['描く必要があるか',cells.includes(true) ? '見える場所がある' : 'すべて隠れる']];
    }, [{object:'box'},{object:'plaque'}],
    ({object}) => visibilityPicture(cellsShown(objectDepth(object),depths),'橙は見える場所、青は隠れる場所')),
  measurement('遠くの荷物を描くか調べます。板のないすき間を開けたときと閉じたときで、広い範囲の判定を試してください。荷物が左の狭い範囲にだけあると分かっている場合も試しましょう。',
    [['scope','調べる範囲',{parent:'四か所すべて',child:'左の二か所'}],['opening','右端のすき間',{yes:'開ける',no:'閉じる'}]],
    settings => {
      const prior = foreground(settings);
      return [['いちばん奥まで見える距離',Math.max(...prior)],
        ['遠くの荷物',visible(.95,Math.max(...prior)) ? '見えるかもしれない' : '描かなくてよい']];
    }, [{scope:'parent',opening:'yes'},{scope:'parent',opening:'no'},{scope:'child',opening:'yes'}],
    settings => visibilityPicture(cellsShown(.95,foreground(settings)),'調べた場所の判定')),
]);

function project(depth, center, separation) {
  const shift = 400 * separation / depth / 2;
  return [center + shift,center - shift];
}
const cameraRows = (separation, arrangement) => {
  const pairs = [project(2,116,separation),project(6,64,separation)];
  return pairs.map(([left,right]) => arrangement === 'reverse' ? [right,left] :
    arrangement === 'mixed' ? [(left+right)/2,(left+right)/2] : [left,right]);
};
function viewPicture(rows, merge = false) {
  const colors = [];
  for(let eye=0;eye<2;eye++){
    const positions = pair => (merge ? pair : [pair[eye]]).map(value => Math.floor(value/6));
    const near = positions(rows[0]);
    const far = positions(rows[1]);
    for(let x=0;x<23;x++) colors.push(near.includes(x) ? [249,172,68] : far.includes(x) ? [95,157,229] : [36,50,66]);
  }
  return colorGrid(colors,23,'上は左目、下は右目。橙は手前の灯り、青は奥の灯り。',9);
}
const shiftText = pair => pair[0] + '、' + pair[1];
const eyes = changingConditions([
  measurement('二つの水晶で同じ景色を写します。近くと遠くの灯りが、それぞれ左右の絵でどれだけずれるか調べましょう。水晶を同じ場所に置いた場合も試してください。',
    [['gap','水晶の間隔',{'6':'指三本分','0':'同じ場所に置く'}]],
    ({gap}) => {
      const [near,far] = cameraRows(Number(gap)/100,'normal');
      return [['手前の灯りの左右の位置',shiftText(near)],['手前のずれ',near[0]-near[1]],
        ['奥の灯りの左右の位置',shiftText(far)],['奥のずれ',far[0]-far[1]]];
    }, [{gap:6},{gap:0}],({gap}) => viewPicture(cameraRows(Number(gap)/100,'normal'))),
  measurement('二枚の絵を左右の目へ別々に届けます。両方を正しい側に届ける場合、逆に届ける場合、切り替えが合わず両目に同じ混ざった絵が届く場合を試しましょう。',
    [['show','目への届け方',{normal:'左の絵は左目、右の絵は右目',reverse:'左右を逆に届ける',mixed:'左右を混ぜて同じ絵を届ける'}]],
    ({show}) => {
      const [near,far] = cameraRows(.06,show);
      return [['手前の灯りのずれ',near[0]-near[1]],['奥の灯りのずれ',far[0]-far[1]]];
    }, [{show:'normal'},{show:'reverse'},{show:'mixed'}],
    ({show}) => viewPicture(cameraRows(.06,show === 'mixed' ? 'normal' : show),show === 'mixed')),
]);

export const workshopGraphicsSamplingExperiments = {
  'workshop-sample-a-texture-up-close-and-blend-mipmap-levels-at-a-distance':texture,
  'workshop-skip-only-objects-hidden-by-every-depth-in-a-tile':crates,
  'workshop-draw-a-left-and-right-view-and-check-the-depth-of-two-lights':eyes,
};
