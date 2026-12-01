import {changingConditions, measurement} from './workshop-measurements.js';
import {colorGrid} from './workshop-graphics-experiments.js';

function lamps(values, ceiling, caption) {
  const colors = values.map(value => {
    const gray = Math.round(255 * Math.min(1, value / ceiling));
    return [gray, gray, gray];
  });
  return colorGrid(colors, colors.length, caption, 26);
}

const shield = ['shield','仕切り',{open:'開ける',shut:'閉じる'}];
const lamp = ['lamp','飾り自身の灯り',{on:'ともす',off:'消す'}];
const beam = ['beam','あてる光',{upright:'正面の灯',slant:'斜めの灯',both:'両方の灯'}];
function reflected(beam) {
  return [(beam !== 'slant') * 12 * .25, (beam !== 'upright') * 8 * .25 * .5];
}
function outgoing({shield,lamp,wall}) {
  const [front,side] = reflected(shield === 'open' ? 'both' : 'slant');
  const own = lamp === 'on' ? 2 : 0;
  const bounce = wall === 'bright' ? 8 * .5 * .25 : 0;
  return {own,front,side,bounce,total:own + front + side + bounce};
}
const reflectedLight = changingConditions([
  measurement('飾りに正面の灯と斜めの灯をあてます。片方ずつ、それから両方をともして、飾りからこちらへ返る光を比べましょう。',
    [beam], ({beam}) => {
      const [front,side] = reflected(beam);
      return [['正面から来て返った光',front],['斜めから来て返った光',side],['返った光の合計',front + side]];
    }, [{beam:'upright'},{beam:'slant'},{beam:'both'}],
    ({beam}) => lamps(reflected(beam),4,'正面の灯から返った光と、斜めの灯から返った光')),
  measurement('この飾りは自分でも光ります。飾りをともしたまま正面の灯だけを仕切りで遮り、そのあと飾り自身の灯りも消しましょう。',
    [shield,lamp], settings => {
      const {own,front,side,total} = outgoing(settings);
      return [['飾り自身の光',own],['周りの灯から返った光',front + side],['こちらへ届いた光の合計',total]];
    }, [{shield:'open',lamp:'on'},{shield:'shut',lamp:'on'},{shield:'shut',lamp:'off'}],
    settings => lamps([outgoing(settings).total],6,'こちらから見た飾りの明るさ')),
  measurement('正面の灯を仕切りで遮ったまま、別の灯が当たっている壁を布で覆ったり、布を外したりします。壁から飾りを経由して届く光を比べましょう。',
    [['wall','壁',{bright:'布を外す',covered:'布で覆う'}]], ({wall}) => {
      const {bounce,total} = outgoing({shield:'shut',lamp:'off',wall});
      return [['壁を経由した光',bounce],['こちらへ届いた光の合計',total]];
    }, [{wall:'bright'},{wall:'covered'}],
    ({wall}) => lamps([outgoing({shield:'shut',lamp:'off',wall}).total],3,'飾りに届く斜めの灯と壁の光を合わせた明るさ')),
]);

const estimates = [[.2,.8],[.3,.7]];
const plan = ['plan','光の道を探す組',{look:'見る側から二度探す',both:'見る側と灯の側から一度ずつ探す'}];
function combineShare(path, rule) {
  const probabilities = estimates.map(row => row[path]);
  const total = probabilities.reduce((sum,p) => sum + p,0);
  return rule === 'balance' ? probabilities.map(p => p / total) : [1,1];
}
function possibleEstimates(plan) {
  const contributions = [4,1];
  const strategies = plan === 'look' ? [0,0] : [0,1];
  return [0,1].flatMap(first => [0,1].map(second => {
    const paths = [first,second];
    let chance = 1, value = 0;
    for (const [i,strategy] of strategies.entries()) {
      const path = paths[i], p = estimates[strategy][path];
      const share = plan === 'look' ? .5 : combineShare(path,'balance')[strategy];
      chance *= p;
      value += contributions[path] * share / p;
    }
    return {chance,value};
  }));
}
const fixed = value => Number(value.toFixed(2));
const joinedLight = changingConditions([
  measurement('のぞき窓から壁の印まで、灯の側からも反対の壁の印まで道をたどりました。二つの印の間をつなぎ、仕切りを動かすと光が届くか確かめましょう。',
    [shield], ({shield}) => [['二つの印の間',shield === 'open' ? '光が通る' : '仕切りで遮られる'],['窓に届く光',shield === 'open' ? 4 : 0]],
    [{shield:'open'},{shield:'shut'}], ({shield}) =>
      lamps(shield === 'open' ? [4,3,2,1] : [4,3,0,0],4,'左の灯から右ののぞき窓までの光')),
  measurement('同じ光の道が、のぞき窓からも灯からも見つかります。二つの記録を丸ごと足す場合と、見つかりやすさに応じて一つの道の分を取り分ける場合を比べましょう。',
    [['rule','同じ道を見つけたとき',{double:'両方の記録を丸ごと使う',balance:'一つの道の分を取り分ける'}]], ({rule}) => {
      const shares = combineShare(0,rule);
      return [['窓の側の取り分',shares[0]],['灯の側の取り分',shares[1]],['取り分の合計',shares[0] + shares[1]]];
    }, [{rule:'double'},{rule:'balance'}], ({rule}) =>
      lamps(combineShare(0,rule),1,'左は窓の側、右は灯の側の取り分')),
  measurement('光の道は二つあります。道を探す回数は二回のまま、のぞき窓からだけ探す場合と、窓と灯の両方から探す場合を比べましょう。どちらの組でも記録の取り分を調整し、出うる見積もりとそのばらつきを調べます。',
    [plan], ({plan}) => {
      const results = possibleEstimates(plan);
      const mean = results.reduce((total,{chance,value}) => total + chance * value,0);
      const variance = results.reduce((total,{chance,value}) => total + chance * (value - mean)**2,0);
      return [['出うる見積もり',results.map(({value}) => fixed(value)).join('、')],
        ['出やすさを加味した平均',fixed(mean)],['平均からのばらつきの大きさ',fixed(variance)]];
    }, [{plan:'look'},{plan:'both'}], ({plan}) =>
      lamps(possibleEstimates(plan).map(({value}) => value),20,'二回の探し方から出うる、四とおりの明るさ')),
]);

function splitLight(flower) {
  const absorbed = 30;
  const scattered = flower === 'wax' ? 50 : 0;
  return [100 - absorbed - scattered, scattered, absorbed];
}

function lightVisible(source) {
  const lightPositions = source === 'point' ? [-1] : [-1,0,1,2];
  // The obstruction covers the interval [-1.5, -0.1] on the ray's plane.
  return [3,0,-1].map(offset => lightPositions.filter(lamp => {
    const ray = offset + lamp / 3;
    return ray < -1.5 || ray > -.1;
  }).length / lightPositions.length);
}
const waxFlower = changingConditions([
  measurement('ろうの花と、光を中へ通さない花に同じ灯りをあてます。光が当たった場所、離れた花びら、花の中に残る分を比べましょう。',
    [['flower','花',{wax:'ろうの花',solid:'光を通さない花'}]], ({flower}) => {
      const [surface,spread,absorbed] = splitLight(flower);
      return [['当たった場所から返る光',surface + '%'],['離れた花びらから出る光',spread + '%'],['吸い込まれた光',absorbed + '%']];
    }, [{flower:'wax'},{flower:'solid'}], ({flower}) =>
      lamps(splitLight(flower).slice(0,2),100,'左は光が当たった場所、右は離れた花びら')),
  measurement('ろうの花が落とす影を見ます。小さな灯と、四か所から照らす大きな灯を使い、影の外、縁、中心に届く光を比べましょう。',
    [['source','灯り',{point:'小さな灯',wide:'大きな灯'}]], ({source}) => {
      const [outside,edge,center] = lightVisible(source).map(value => value * 100 + '%');
      return [['影の外に届く光',outside],['影の縁に届く光',edge],['影の中心に届く光',center]];
    }, [{source:'point'},{source:'wide'}], ({source}) => lamps(lightVisible(source),1,'左から影の外、影の縁、影の中心')),
]);

export const workshopReflectedLightExperiments = {
  'workshop-add-emission-and-two-reflected-light-directions':reflectedLight,
  'workshop-connect-light-and-camera-subpaths-and-weight-shared-routes':joinedLight,
  'workshop-trace-light-inside-wax-and-check-the-edge-of-a-soft-shadow':waxFlower,
};
