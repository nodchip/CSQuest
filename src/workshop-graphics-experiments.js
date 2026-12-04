import {changingConditions, measurement} from './workshop-measurements.js';
import {hsvRgb} from './image-hue.js';
import {spherePixels} from './workshop-paint-a-cel-shaded-ball-with-three-bands-and-an-outline.js';

export function colorGrid(colors, columns, caption, cell = 18) {
  const width = columns * cell;
  const height = Math.ceil(colors.length / columns) * cell;
  const pixels = new Uint8ClampedArray(width * height * 4);
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const color = colors[Math.floor(y / cell) * columns + Math.floor(x / cell)];
      if (color) pixels.set([...color,255],(y * width + x) * 4);
    }
  }
  return {width,height,pixels,caption};
}
const swatches = (colors, caption) => colorGrid(colors,colors.length,caption,24);

const pigments = [[0,1,1],[180,1,1],[30,.5,.8],[0,0,.45]];
const angle = ['angle','色を巡らせる角度',{'0':'0度','120':'120度','240':'240度','-120':'逆に120度'}];
const pigmentColors = ({angle}) => pigments.map(([h,s,v]) => hsvRgb(h + Number(angle),s,v));
const pigmentPicture = settings => swatches(pigmentColors(settings),'左から見本1、2、3、4');
const wrap = angle => ((angle % 360) + 360) % 360;
function lightness(rgb) {
  return rgb.map(value => {
    const level = value / 255;
    return level <= .04045 ? level / 12.92 : ((level + .055) / 1.055) ** 2.4;
  }).reduce((sum,channel,i) => sum + channel * [.2126,.7152,.0722][i],0);
}
const hue = changingConditions([
  measurement('絵札に赤、青緑、薄いだいだい、灰色の見本が並びます。色の輪を回し、四色の並びがどう変わるか、灰色はどう見えるか比べましょう。',
    [angle], settings => pigmentColors(settings).map((rgb,i) => ['見本' + (i + 1) + 'の色の内訳',rgb.join('、')]),
    [{angle:0},{angle:120},{angle:-120}],pigmentPicture),
  measurement('色の輪は一周すると元の方向へ戻ります。二番の色を240度進めた位置を確かめましょう。色の決め方で使う明るさの目盛りと、光の強さを比べる目安も見比べてください。',
    [angle], settings => {
      const sample = pigmentColors(settings)[1];
      return [['二番の色が向く角度',wrap(180 + Number(settings.angle)) + '度'],['色を決める元の明るさの目盛り','1.0'],
        ['光の強さの目安',lightness(sample).toFixed(3)]];
    }, [{angle:0},{angle:240}],pigmentPicture),
]);

const ballSize = 64;
const outline = ['width','輪郭の太さ',{'0':'描かない','2':'二つ分','4':'四つ分'}];
const drawSphere = (banded,width,side=1) => ({
  width:ballSize,height:ballSize,pixels:spherePixels(ballSize,banded,width,side),
  caption:(banded ? '三段階の明暗' : '連続した明暗') + (width ? 'と太さ' + width + 'の輪郭' : '。輪郭線なし'),
});
const countOutline = pixels => {
  let count = 0;
  for(let i=0;i<pixels.length;i+=4)if(pixels[i]===48 && pixels[i+1]===33 && pixels[i+2]===31)count++;
  return count;
};
const storedBall = drawSphere(true,2);
const ball = changingConditions([
  measurement('衣装の絵札に赤い球を描きます。左上から光を当て、明るさをなめらかに変える場合と、同じ光を三段階に分ける場合を比べましょう。',
    [['style','塗り方',{smooth:'なめらかに塗る',bands:'三段階で塗る'}]],
    ({style}) => [['光の向き','左上'],['使った明暗',style === 'bands' ? '暗・中・明の三段階' : '連続']],
    [{style:'smooth'},{style:'bands'}],({style}) => drawSphere(style === 'bands',0)),
  measurement('球のふちから内側へ、濃い線を置けます。線を描かないとき、二つ分、四つ分の太さを選んで、濃い色を置く場所がどう広がるか見ましょう。',
    [outline],({width}) => [['輪郭の色を置いた点',countOutline(drawSphere(true,Number(width)).pixels)]],
    [{width:0},{width:2},{width:4}],({width}) => drawSphere(true,Number(width))),
  measurement('同じ絵札を、今の光から描き直す方法と、以前描いた写しを出す方法で作ります。左上の光で両方を試し、光を右上に移したときにどちらの絵が変わるか確かめましょう。',
    [['method','絵札の作り方',{draw:'今の光で描き直す',copy:'左上の光で描いた写しを出す'}],
     ['side','今の光',{left:'左上',right:'右上'}]], ({method,side}) =>
      [['絵の中で光が当たる向き',method === 'copy' || side === 'left' ? '左上' : '右上']],
    [{method:'draw',side:'left'},{method:'copy',side:'left'},{method:'draw',side:'right'},{method:'copy',side:'right'}],
    ({method,side}) => method === 'copy' ? storedBall : drawSphere(true,2,side === 'left' ? 1 : -1)),
]);

const lightColors = {sun:[237,181,92],shade:[67,86,124]};
const shadowPicture = (shadow, caption) => swatches(shadow.map(hidden => hidden ? lightColors.shade : lightColors.sun),caption);
const distanceFrom = view => view === 'light' ? 5400 : 4000;
const smallShadow = ({detail,margin}) => {
  const nearer = [5500,5000,5500,5500,5000,5000,5000,5500];
  return nearer.map((_,i) => 5400 > nearer[detail === 'fine' ? i : i - i%2] + Number(margin));
};
const shadow = changingConditions([
  measurement('灯りの手前に木の仕切りがあります。仕切りまでの距離を灯りの位置から測りました。奥の板までの距離も灯りから測る場合と、旅人の立つ場所から測る場合を試し、どちらで影が出るか確かめましょう。',
    [['view','板までの距離を測る場所',{light:'灯りの位置',viewer:'旅人の位置'}]],
    ({view}) => [['仕切りまで','0.5000'],['比べる板まで',(distanceFrom(view) / 10000).toFixed(4)],
      ['影と判定したか',distanceFrom(view) > 5000 ? '影と判定した' : '明るいと判定した']],
    [{view:'light'},{view:'viewer'}],({view}) => shadowPicture([distanceFrom(view) > 5000],'仕切りの後ろの板')),
  measurement(['仕切りと、その後ろの板にできる影を調べます。距離のわずかな差を見逃す幅を変えて、どこまで影として描かれるか比べましょう。','灯りから仕切りまでの距離は0.5000です。同じ面を描き直すと0.5002と出ました。','仕切りの後ろの板は、灯りから0.5400離れています。','仕切り自体に影が付かず、後ろの板には影が残る設定を探してください。'],
    [['margin','距離を比べるときの余裕',{'0':'なし','10':'0.0010','500':'0.0500'}]], ({margin}) =>
      [['仕切り自体',5002 > 5000 + Number(margin) ? '影と判定' : '明るいと判定'],
       ['仕切りの後ろ',5400 > 5000 + Number(margin) ? '影と判定' : '明るいと判定']],
    [{margin:0},{margin:10},{margin:500}],({margin}) =>
      shadowPicture([5002 > 5000 + Number(margin),5400 > 5000 + Number(margin)],'左は仕切り、右はその後ろ')),
  measurement('広い仕切りと細い柱が板に影を落とします。灯りまでの距離を板の八か所すべてで調べる場合と、二か所ずつまとめて左の距離を使う場合を比べましょう。余裕を大きくした場合も試せます。',
    [['detail','距離を調べる細かさ',{fine:'八か所を別々に調べる',coarse:'二か所ずつにまとめる'}],
     ['margin','距離を比べるときの余裕',{'10':'0.0010','500':'0.0500'}]], settings => {
      const cells = smallShadow(settings);
      return [['板の左からの判定',cells.map(hidden => hidden ? '影' : '明').join(' ')],
        ['左から二番目に細い柱の影が出たか',cells[1] ? '出た' : '消えた']];
    }, [{detail:'fine',margin:10},{detail:'coarse',margin:10},{detail:'fine',margin:500}],
    settings => shadowPicture(smallShadow(settings),'板の八か所の明暗')),
]);

export const workshopGraphicsExperiments = {
  'workshop-rotate-the-hue-of-four-pigments-and-keep-the-gray-sample':hue,
  'workshop-paint-a-cel-shaded-ball-with-three-bands-and-an-outline':ball,
  'workshop-check-shadow-map-depths-with-a-bias-that-does-not-erase-real-shadow':shadow,
};
