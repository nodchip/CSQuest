import {changingConditions, measurement} from './workshop-measurements.js';
import {colorGrid} from './workshop-graphics-experiments.js';
import {observationRandom} from './observation-random.js';
import {pagerankStep} from './pagerank.js';

const pretty = (value, digits = 2) => String(Number(value.toFixed(digits)));
const percent = value => pretty(100 * value) + '%';
const paper = [234, 221, 195], teal = [35, 107, 120], gold = [190, 139, 54];
const bars = (values, caption) => colorGrid(values.flatMap((value, row) =>
  Array.from({length: 20}, (_, cell) => cell < Math.round(20 * value) ? [teal, gold][row % 2] : paper)), 20, caption, 18);

const spot = ['spot', '知りたい草むら', {near: '測った場所から1歩', far: '測った場所から4歩'}];
const light = ['light', '測った場所の明るさ', {2: 'いつもより2目盛り明るい', 4: 'いつもより4目盛り明るい'}];
const quality = ['quality', '測り方', {none: '測る前', sheltered: '風よけを付けて測る', wind: '風の中で測る'}];
function grove(spot, light, quality) {
  const distance = spot === 'near' ? 1 : 4;
  const shared = Math.max(0, 1 - distance / 4);
  const noise = quality === 'wind' ? 1 : .25;
  const strength = quality === 'none' ? 0 : shared / (1 + noise);
  return {mean: strength * Number(light), variance: 1 - strength * shared};
}
const glow = changingConditions([
  measurement('薬草園で灯りを運ぶ前に、歩く先の明るさを知りたいそうです。灯りから1歩と4歩の草むらを選び、測った場所の明るさを変えて、どこまで手掛かりにできるか試そう。',
    [spot, light], ({spot, light}) => [['いつもより明るいと見込む目盛り', pretty(grove(spot, light, 'sheltered').mean)]],
    [{spot: 'near', light: 2}, {spot: 'far', light: 2}, {spot: 'near', light: 4}],
    ({spot, light}) => bars([grove(spot, light, 'sheltered').mean / 4], 'いつもの明るさから増えると見込む分')),
  measurement('測った値がどれほど頼りになるかも知りたいそうです。風で灯りが揺れると読み取りがぶれます。測る前、風よけを付けた後、風よけなしで測った後で、見込みの幅を比べよう。',
    [spot, quality], ({spot, quality}) => [['見込みの幅（小さいほど絞れた）', pretty(Math.sqrt(grove(spot, 2, quality).variance), 3)]],
    [{spot: 'near', quality: 'none'}, {spot: 'near', quality: 'sheltered'}, {spot: 'near', quality: 'wind'}, {spot: 'far', quality: 'sheltered'}]),
  measurement('明るさの記録を、空と地面の様子で仕分けます。記録することを6種類に増やした場合も、それぞれ5区分に分けます。同じ100枚を仕分けたら、引き出しがいくつ埋まるか試そう。',
    [['traits', '一枚に書くことの種類', {2: '2種類', 6: '6種類'}]], ({traits}) => {
      const draw = observationRandom(248);
      const cards = Array.from({length: 100}, () => Array.from({length: 6}, () => Math.floor(draw() * 5)));
      const occupied = new Set(cards.map(card => card.slice(0, Number(traits)).join(','))).size;
      const total = 5 ** Number(traits);
      return [['引き出しの数', total.toLocaleString('ja-JP')], ['札が入った引き出し', occupied], ['引き出しのうち札が入った割合', percent(occupied / total)]];
    }, [{traits: 2}, {traits: 6}]),
]);

const marks = [[.8, .6], [.2, .4]];
const clues = ['clues', '荷札で確かめたこと', {none: 'まだ印を見ていない', moon: '月がある（星は未確認）', star: '星がある（月は未確認）', both: '月と星がある'}];
const count = ['mix', 'いつもの荷の内訳', {half: '港と丘が半々', low: '港が4分の1'}];
function parcel(clues, mix) {
  const prior = mix === 'half' ? .5 : .25;
  const use = [clues === 'moon' || clues === 'both', clues === 'star' || clues === 'both'];
  const [harbor, hill] = marks.map(rates => rates.reduce((product, rate, i) => product * (use[i] ? rate : 1), 1));
  return {harbor, hill, belief: prior * harbor / (prior * harbor + (1 - prior) * hill),
    ratios: [prior / (1 - prior), ...marks[0].map((_, i) => use[i] ? marks[0][i] / marks[1][i] : 1)]};
}
function writeParcels(mix) {
  const draw = observationRandom(958);
  const prior = mix === 'half' ? .5 : .25;
  return Array.from({length: 12}, () => {
    const isHarbor = draw() < prior;
    const [moon, star] = marks[isHarbor ? 0 : 1].map(rate => draw() < rate);
    return {isHarbor, moon, star};
  });
}
const parcels = changingConditions([
  measurement('荷物の届け先が消え、月と星の印だけ残っています。港と丘の荷が半々来る日に、見えた印が増えると港へ届ける見込みがどう変わるか調べよう。まだ裏返していない場所の印は、ないと決めずにおきます。',
    [clues], ({clues}) => {
      const {harbor, hill, belief} = parcel(clues, 'half');
      return [['港の荷で見た条件に合う割合', percent(harbor)], ['丘の荷で見た条件に合う割合', percent(hill)], ['港へ届ける荷の見込み', percent(belief)]];
    }, [{clues: 'none'}, {clues: 'moon'}, {clues: 'both'}], ({clues}) => bars([parcel(clues, 'half').belief], '港へ届ける荷と考える割合')),
  measurement('印の手掛かりを足し算で帳面に残せるよう、港と丘の比を点に換えます。半々は0点で、港の方が多いほど点が増えます。月と星がそれぞれ何点になり、両方を見たとき何倍になるか比べよう。',
    [clues], ({clues}) => {
      const [, moon, star] = parcel(clues, 'half').ratios;
      return [['月の分', pretty(Math.log(moon), 3) + '点'], ['星の分', pretty(Math.log(star), 3) + '点'],
        ['合計の点', pretty(Math.log(moon) + Math.log(star), 3)], ['港の荷と丘の荷の比', pretty(moon * star) + '対1']];
    }, [{clues: 'moon'}, {clues: 'star'}, {clues: 'both'}]),
  measurement('港へ行く荷が少ない日の帳面も届きました。同じ印で行き先の見込みを出し直します。届く札の見本も12枚作り、どんな届け先と印の組が出るか、二つの帳面で見比べよう。',
    [count], ({mix}) => {
      const sample = writeParcels(mix);
      const first = sample.slice(0, 4).map(({isHarbor, moon, star}) => (isHarbor ? '港' : '丘') + (moon ? '・月' : '') + (star ? '・星' : '')).join('／');
      const {belief, ratios} = parcel('both', mix);
      return [['月と星の印がある荷が港へ行く見込み', percent(belief)],
        ['月と星の印がある荷の届け先の比（港と丘）', pretty(ratios.reduce((product, value) => product * value, 1)) + '対1'],
        ['作った12枚のうち港へ行く札', sample.filter(card => card.isHarbor).length + '枚'], ['作った先頭4枚（行き先・付いた印）', first]];
    }, [{mix: 'half'}, {mix: 'low'}]),
]);

const turn = ['steps', '案内をたどる回数', {1: '1回', 2: '2回', 12: '12回'}];
const route = ['route', '泉の札から指す行き先', {east: '橋', west: '門'}];
function follow(route, steps) {
  let values = [1 / 3, 1 / 3, 1 / 3];
  for (let i = 0; i < Number(steps); i++) values = pagerankStep(route, values, .75);
  return values;
}
const ties = [[2, 1], [1, 2], [0, 0]];
function spread(weights) {
  const [red, blue] = weights;
  return red + blue ? red / (red + blue) : null;
}
const notices = changingConditions([
  measurement('門の札は泉を指し、橋の札も泉を指します。泉の札の行き先を橋か門に付け替えられます。案内を読む人の4分の3が札の行き先へ、残りは三か所へ等しく進みます。同じ人数から始め、札をたどった先を比べよう。',
    [route, turn], ({route, steps}) => {
      const [gate, well, bridge] = follow(route, steps).map(percent);
      return [['門に集まる割合', gate], ['泉に集まる割合', well], ['橋に集まる割合', bridge]];
    }, [{route: 'east', steps: 1}, {route: 'east', steps: 2}, {route: 'west', steps: 2}],
    ({route, steps}) => bars(follow(route, steps), '上から門、泉、橋に集まる割合')),
  measurement('同じ道具をしまう棚には糸を結びます。赤や青の印がある棚から糸をたどって、印がない棚を振り分けます。赤の棚から糸が二本来る場合、青の棚から二本来る場合、糸のない棚を比べよう。',
    [['ties', '調べる棚', {0: '赤の棚に近い棚', 1: '青の棚に近い棚', 2: '糸がつながっていない棚'}]], ({ties: choice}) => {
      const red = spread(ties[Number(choice)]);
      return red === null ? [['印', '手掛かりがないので保留']] : [['赤の見込み', percent(red)], ['青の見込み', percent(1 - red)]];
    }, [{ties: 0}, {ties: 1}, {ties: 2}]),
  measurement('別の日に三つの棚を開け、道具に合う印を確かめました。棚の色を考えるときに、この答えはまだ見せません。人がよく来る順で色を決めた場合と、糸から色を決めた場合を、書き留めておいた答えと照らし合わせよう。',
    [['rule', '棚の色を決める手掛かり', {rank: '一番人が来る所の棚を赤、ほかを青にする', cords: '糸で結ばれた棚の印を使う'}]], ({rule}) => {
      const actual = ['赤', '青', '青'];
      const traffic = follow('east', 1);
      const busiest = Math.max(...traffic);
      const weights = rule === 'rank' ? traffic.map(value => Number(value === busiest)) : ties.map(spread);
      const guessed = weights.map(weight => weight === null ? '保留' : weight > .5 ? '赤' : '青');
      return [['出した印', guessed.join('、')], ['当たった棚', guessed.filter((value, i) => value === actual[i]).length + ' / 3か所'],
        ['保留した棚', guessed.filter(value => value === '保留').length + 'か所']];
    }, [{rule: 'rank'}, {rule: 'cords'}]),
]);

export const workshopLightsAndCluesExperiments = {
  'workshop-predict-nearby-with-uncertainty-and-see-how-dimensions-spread-data': glow,
  'workshop-update-a-naive-bayes-decision-and-generate-two-clues-from-a-class': parcels,
  'workshop-rank-linked-notices-and-spread-partial-labels-without-guessing-isolated-points': notices,
};
