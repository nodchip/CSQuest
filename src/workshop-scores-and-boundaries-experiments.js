import {changingConditions, measurement} from './workshop-measurements.js';
import {colorGrid} from './workshop-graphics-experiments.js';

const paper = [237, 224, 199], ink = [54, 106, 142], ochre = [192, 129, 43];
const pretty = (value, digits = 2) => String(Number(value.toFixed(digits)));
const bars = (values, width, caption) => colorGrid(values.flatMap((value, row) =>
  Array.from({length: width}, (_, column) => column < value ? [ink, ochre][row % 2] : paper)), width, caption, 18);

function stampScore(copper, silver) {
  return 2 * copper + silver + 2 * copper * silver;
}
function stampSteps(base, first) {
  const original = stampScore(base, 0);
  const middle = first === 'copper' ? stampScore(1, 0) : stampScore(base, 1);
  return [original, middle, stampScore(1, 1)];
}
const baseStamp = ['base', '比べ始める札', {blank: '印のない札', copper: '銅の印がある札'}];
const boardScore = posts => posts <= 3 ? 2 * posts : posts;
const lineScore = posts => boardScore(1) + (posts - 1) * (boardScore(3) - boardScore(1)) / 2;
const explanations = changingConditions([
  measurement('橋の修繕を急ぐ順番を、荷車が通る印と夜番が通る印で決めます。まず印のない札を使い、荷車は銅、夜番は銀の印を一つずつ付けよう。付ける順を変えて、点の増え方を記録します。',
    [['first', '先に付ける印', {copper: '銅の印', silver: '銀の印'}]], ({first}) => {
      const [start, middle, end] = stampSteps(0, first);
      return [['点の移り変わり', [start, middle, end].join(' → ')], ['先に付けた印で増えた点', middle - start], ['あとに付けた印で増えた点', end - middle]];
    }, [{first: 'copper'}, {first: 'silver'}], ({first}) => bars(stampSteps(0, first), 5, '印を付けるたびに修繕の点が増える')),
  measurement('別の仕掛けは橋脚の数から見張りの点を決めます。橋脚が1本と3本の結果から、1本増えるごとに同じだけ点が増すと考えました。2本でも、遠く離れた7本でも、その説明が仕掛けに合うか試そう。',
    [['posts', '橋脚の数', {2: '2本', 3: '3本', 7: '7本'}]], ({posts}) => {
      const estimated = lineScore(Number(posts));
      const actual = boardScore(Number(posts));
      return [['橋脚の数', posts + '本'], ['説明から出した点', estimated], ['仕掛けが出した点', actual], ['二つの点の差', Math.abs(estimated - actual)]];
    }, [{posts: 2}, {posts: 7}]),
  measurement('二つの印がある札は5点でした。今度は、印がない札と銅の印がある札のそれぞれから始めます。二通りの順で印を足し、増えた点の平均を取ると、どこから比べるかで説明が変わるかな。',
    [baseStamp], ({base}) => {
      const copper = Number(base === 'copper');
      const [start, afterCopper, end] = stampSteps(copper, 'copper');
      const [, afterSilver] = stampSteps(copper, 'silver');
      return [['始めの点', start], ['銅の印で増えた点の平均', (afterCopper - start + end - afterSilver) / 2],
        ['銀の印で増えた点の平均', (afterSilver - start + end - afterCopper) / 2], ['二つの印がある札', end]];
    }, [{base: 'blank'}, {base: 'copper'}]),
]);

const trials = ['trials', '使う帳面', {10: '10回中6回点いた', 100: '100回中60回点いた'}];
const chance = ['chance', '1回で点くと見込む割合', {4: '10回に4回', 6: '10回に6回', 8: '10回に8回'}];
const orderedChance = (p, n) => p ** (.6 * n) * (1 - p) ** (.4 * n);
const pressures = [1, 3, 5];
function bellFit(center, spread) {
  const squaredError = pressures.reduce((sum, value) => sum + (value - center) ** 2, 0);
  return -.5 * (pressures.length * Math.log(2 * Math.PI * spread) + squaredError / spread);
}
const readings = changingConditions([
  measurement(['灯りが1回で点く確率を変えます。帳面どおりの順に点いたり消えたりする見込みが、どの確率でいちばん高いか比べましょう。','灯りを10回試し、6回点きました。','各回の条件は同じです。前の回の結果は次の回に影響しないとします。'],
    [chance], ({chance}) => [['帳面と同じ並びが出る見込み', pretty(orderedChance(Number(chance) / 10, 10), 6)]],
    [{chance: 4}, {chance: 8}, {chance: 6}], ({chance}) => bars([Math.round(orderedChance(Number(chance) / 10, 10) * 1e4)], 12, '帳面と同じ並びが出る見込み')),
  measurement(['風車の針が指しやすい値と、ばらつきの大きさを変えよう。どの組み合わせなら、帳面の1、3、5が最も出やすくなりますか？','針を3回読んだ値は、1、3、5です。','針は、ふだんの値から遠く離れることが少ないと考えます。','今回試す組み合わせの中で、記録に最もよく合うものを100%として比べます。'],
    [['center', '山の中心', {2: '中心2', 3: '中心3', 4: '中心4'}],
      ['variance', '山の広がり', {narrow: '狭い（目盛り1）', fitted: '中くらい（目盛り8を3等分）', wide: '広い（目盛り6）'}]], ({center, variance}) => {
      const spread = {narrow: 1, fitted: 8 / 3, wide: 6}[variance];
      const fit = Math.exp(bellFit(Number(center), spread) - bellFit(3, 8 / 3));
      return [['針の値と中心との差', pressures.map(value => value - Number(center)).join('、')], ['帳面との相性', pretty(100 * fit) + '%']];
    }, [{center: 2, variance: 'fitted'}, {center: 3, variance: 'narrow'}, {center: 3, variance: 'wide'}, {center: 3, variance: 'fitted'}]),
  measurement('同じ灯りを同じ条件で100回試した帳面も届きました。帳面を替え、6割が一番しっくりくるのか、近い4割や8割でも同じくらい説明できるのか確かめよう。一番合う見込みに対する割合を出します。',
    [trials], ({trials}) => {
      const n = Number(trials);
      const best = orderedChance(.6, n);
      return [['点いた割合', '60%'], ['4割とみなした場合', pretty(100 * orderedChance(.4, n) / best, 6) + '%'],
        ['8割とみなした場合', pretty(100 * orderedChance(.8, n) / best, 6) + '%']];
    }, [{trials: 10}, {trials: 100}]),
]);

const signed = [-3, -2, -1, 1, 2, 3];
const marked = [[-3, -1], [-2, -1], [-1, 1], [2, 1], [3, 1]];
const fresh = [[-1.5, -1], [-.5, -1], [.5, 1], [1.5, 1]];
const penalty = (w, b, data) => data.reduce((sum, [value, label]) => sum + Math.max(0, 1 - label * (w * value + b)), 0);
const errors = (w, b, data) => data.filter(([value, label]) => ((w * value + b) >= 0 ? 1 : -1) !== label).length;
const gears = [
  {w: .5, b: 0, name: '間隔を広く取る仕切り'},
  {w: 2, b: 3, name: '古い札の印に寄せる仕切り'},
];
const sorting = changingConditions([
  measurement('色の違う札を、棚の左と右に立てます。仕切りに一番近い札は左が−1、右が1。仕切りを動かして、どこなら新しい札を差す余裕が両側にできるか試そう。',
    [['divider', '仕切りを立てる場所', {center: '真ん中（0）', right: '右寄り（0.5）'}]], ({divider}) => {
      const position = divider === 'center' ? 0 : .5;
      return [['左の札まで', position + 1], ['右の札まで', 1 - position], ['狭い方の間隔', 1 - position]];
    }, [{divider: 'right'}, {divider: 'center'}], ({divider}) => bars(divider === 'center' ? [4, 4] : [6, 2], 8, '仕切りから左右の札までの間隔')),
  measurement('丸い印の札は真ん中近く、星の印の札は左右の端にあります。棚では一つの仕切りしか使えません。同じ札を左右の目盛りで並べたときと、中心からの距離を横と縦に取った正方形の広さで並べたときを比べよう。',
    [['scale', '札を並べる目盛り', {position: '棚の左右の目盛り', square: '正方形の広さ'}],
      ['boundary', '仕切りの位置', {half: '1.5のところ', mid: '2.5のところ'}]], ({scale, boundary}) => {
      const squared = scale === 'square';
      const reading = value => squared ? value ** 2 : value;
      const values = signed.map(reading);
      const divider = boundary === 'mid' ? 2.5 : 1.5;
      const misplaced = values.filter((value, i) => (value > divider) !== (Math.abs(signed[i]) > 1)).length;
      const inner = values.filter((_, i) => Math.abs(signed[i]) === 1);
      const outer = values.filter((_, i) => Math.abs(signed[i]) > 1);
      return [['丸の札の目盛り', inner.join('、')], ['星の札の目盛り', outer.join('、')], ['仕切りの位置', divider],
        ['仕切りの反対側に入った札', misplaced + '枚'], ['目盛り2と3を変換して掛けた値', reading(2) * reading(3)]];
    }, [{scale: 'position', boundary: 'half'}, {scale: 'position', boundary: 'mid'}, {scale: 'square', boundary: 'mid'}]),
  measurement('左の棚の札に、1枚だけ右の印が混じっていました。仕切りの両側に余裕を取るか、古い札の印に合わせるかで、二つの仕切りを使い分けます。印に合わない札や仕切りに近すぎる札をどれだけ重く扱うか変え、古い札と別便の札を分けてみよう。',
    [['cost', '印や間隔を外れたときの重み', {light: '軽く数える', high: '重く数える'}]], ({cost}) => {
      const weight = cost === 'light' ? .2 : 2;
      const ranked = gears.map(({w, b, name}) => ({w, b, name, cost: w ** 2 / 2 + weight * penalty(w, b, marked)})).sort((a, b) => a.cost - b.cost);
      const [{w, b, name}] = ranked;
      return [['使った仕切り', name], ['仕切りから左右に空ける幅', pretty(1 / w)], ['古い札の仕分け違い', errors(w, b, marked) + '枚'],
        ['別便の札の仕分け違い', errors(w, b, fresh) + '枚']];
    }, [{cost: 'light'}, {cost: 'high'}]),
]);

export const workshopScoresAndBoundariesExperiments = {
  'workshop-compare-shapley-contributions-with-a-local-model-explanation': explanations,
  'workshop-choose-parameters-that-make-the-observed-records-most-likely': readings,
  'workshop-use-a-wider-margin-and-separate-cards-with-a-kernel': sorting,
};
