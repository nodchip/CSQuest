import {changingConditions, measurement} from './workshop-measurements.js';
import {colorGrid} from './workshop-graphics-experiments.js';

const pretty = (value, digits = 2) => String(Number(value.toFixed(digits)));
const percent = (value, digits = 2) => pretty(100 * value, digits) + '%';
const paper = [231, 221, 201], green = [36, 104, 91], amber = [180, 118, 45];
const strip = (values, caption) => colorGrid(values, values.length, caption, 27);
const bar = (filled, caption) => strip(Array.from({length: 12}, (_, i) => i < filled ? green : paper), caption);

const dryWeight = ['weight', '晴れの係の見込みを使う割合', {quarter: '4分の1', half: '半分', most: '4分の3'}];
const forecast = value => .8 * value + .2 * (1 - value);
const rounds = [[true, true], [true, true], [false, false], [false, false], [false, false], [false, true]];
function routeTrial(rules) {
  const forecastFor = dry => forecast(rules === 'average' ? .5 : dry || rules === 'broken' ? .75 : .25);
  const group = dry => rounds.filter(([day]) => day === dry);
  const evaluate = day => {
    const sample = group(day);
    const loss = sample.reduce((sum, [, opened]) => sum + (forecastFor(day) - Number(opened)) ** 2, 0);
    return pretty(loss / sample.length, 4);
  };
  return [['晴れに使った見込み', percent(forecastFor(true))], ['雨に使った見込み', percent(forecastFor(false))],
    ['晴れの外れ具合', evaluate(true)], ['雨の外れ具合', evaluate(false)]];
}
const forecasts = changingConditions([
  measurement('石橋を次の朝に渡れるか、晴れの道をよく知る係は8割、雨の道をよく知る係は2割と見込んでいます。二人の見込みをいつも半分ずつ使う場合と、明日の空に合わせて配分を変える場合を試そう。',
    [['rule', '予報のまとめ方', {average: '二人の見込みを半分ずつ使う', bySky: '明日の空に合わせる'}], ['sky', '明日の空', {dry: '晴れ', wet: '雨'}]],
    ({rule, sky}) => {
      const weight = rule === 'average' ? .5 : sky === 'dry' ? .75 : .25;
      return [['晴れの係に任せた割合', percent(weight)], ['橋を渡れる見込み', percent(forecast(weight))]];
    }, [{rule: 'average', sky: 'dry'}, {rule: 'bySky', sky: 'dry'}, {rule: 'bySky', sky: 'wet'}],
    ({rule, sky}) => bar(Math.round(12 * (rule === 'average' ? .5 : sky === 'dry' ? .75 : .25)), '晴れの係に任せた分')),
  measurement('雲が出てきました。晴れの係を四分の一、半分、四分の三と頼る量を変えます。二人それぞれの言い分が、最後の見込みにどれだけ入るか見てみよう。',
    [dryWeight], ({weight}) => {
      const dry = {quarter: .25, half: .5, most: .75}[weight];
      return [['晴れの係から入った分', pretty(.8 * dry)], ['雨の係から入った分', pretty(.2 * (1 - dry))], ['橋を渡れる見込み', percent(forecast(dry))]];
    }, [{weight: 'most'}, {weight: 'half'}, {weight: 'quarter'}]),
  measurement('別の日の見張り帳で、橋を渡れた日と渡れなかった日が分かります。同じ帳面で三つのまとめ方を試そう。見込みと実際の違いを二乗して足し、日数で割った数を比べます。小さいほど、帳面の結果に近い見込みです。',
    [['rules', 'どのやり方を試すか', {average: 'いつも半分ずつ', weather: '空を見分けて配分を変える', broken: '雨の日も晴れだと読み違える'}]],
    ({rules}) => routeTrial(rules), [{rules: 'average'}, {rules: 'weather'}, {rules: 'broken'}]),
]);

const sizes = ['size', '札を置く場所の数', {2: '2か所', 3: '3か所'}];
const rule = ['rule', '赤にできる場所', {end: '目印より右だけ', middle: '二つの目印の間'}];
function placements(size, rule) {
  const locations = Array.from({length: size}, (_, i) => i);
  const possible = new Set();
  for (let left = 0; left <= size; left++) {
    const starts = rule === 'end' ? [size] : locations.slice(left).map(index => index + 1).concat(left);
    for (const right of starts) possible.add(locations.map(location => location >= left && location < right ? '赤' : '青').join(''));
  }
  return possible;
}
const samples = ['count', '調べた札の枚数', {20: '20枚', 100: '100枚'}];
function misses(shapes, sample) {
  const letters = [.1, .2, .3, .4, .6, .7, .8, .9];
  const expected = letters.map(letter => letter >= .5);
  const marks = letters.map(letter => shapes === 'old' ? letter : Math.min(1, letter + .25));
  const checked = marks.slice(0, Number(sample));
  return checked.filter((mark, i) => (mark >= .5) !== expected[i]).length;
}
const learning = changingConditions([
  measurement('書庫では、横に並べた札を赤と青に分けます。一つの目印より右を赤にする方法と、二つの目印の間を赤にする方法を試そう。目印を置ける場所を全部試し、作れた色の並びを数えます。',
    [rule, sizes], ({rule, size}) => {
      const n = Number(size);
      const arrangements = placements(n, rule);
      return [['作れた並び', arrangements.size + ' / ' + 2 ** n + '通り'],
        ['左右が赤で真ん中が青の並び', n === 2 ? '3か所あるときに調べる' : arrangements.has('赤青赤') ? '作れた' : '作れない']];
    }, [{rule: 'end', size: 2}, {rule: 'middle', size: 2}, {rule: 'middle', size: 3}],
    ({rule,size}) => bar(Math.round(12 * placements(Number(size), rule).size / (2 ** Number(size))), '作れた並びが占める分')),
  measurement(['間違いやすい分け方が、試した札をたまたますべて当てることがあります。試す札を増やしたとき、その可能性の上限がどう変わるか比べましょう。','候補の分け方は16通りです。ふだん1割以上の札を間違える分け方もあるとします。','同じ場所から、前に引いた結果に影響されずに札を引きます。','20枚すべてに当たる場合と、100枚すべてに当たる場合を比べます。'],
    [samples], ({count}) => {
      const one = .9 ** Number(count);
      const any = 16 * one;
      return [['一つの分け方が試験を通る見込みの上限', percent(one, 6)],
        ['16通りの中で間違いやすい分け方が試験を通る見込みの上限', any >= 1 ? '100%（絞れない）' : percent(any, 5)]];
    }, [{count: 20}, {count: 100}]),
  measurement('前の札では、印が紙の真ん中より右にあれば赤でした。次に、印をどれも少し右に書く地区からも札が届きます。前の目印の位置を使い、別々の地区で何枚間違うか、札の裏の色で確かめよう。',
    [['shapes', '札を書いた地区', {old: 'これまでの地区', shift: '印を少し右へ寄せる地区'}], ['sample', '裏を返す枚数', {4: 'はじめの4枚', 8: '8枚全部'}]],
    ({shapes,sample}) => [['間違えた札', misses(shapes, sample) + ' / ' + sample + '枚']],
    [{shapes: 'old', sample: 8}, {shapes: 'shift', sample: 8}]),
]);

const benches = ['bench', '使う計算台', {main: '中央の台', wheels: '歯車を並べた台', square: '掛け算を並べた台'}];
const job = ['job', '流す札の種類', {fork: '印を見て手順を切り替える札', panel: '数を縦横に並べて掛ける札'}];
const batch = ['batch', '一度に流す札', {1: '1枚', 20: '20枚'}];
function schedule(bench, job, batch) {
  const n = Number(batch);
  if (bench === 'square' && job === 'fork') return null;
  const perCard = {main: .5, wheels: job === 'fork' ? .4 : .1, square: .05}[bench];
  const carry = {main: 0, wheels: .8, square: 1.1}[bench];
  return {carry, compute: perCard * n + (bench === 'main' ? .2 : 0)};
}
function estimate(bench, job, count) {
  const time = schedule(bench, job, count);
  return time ? [['運び入れる時間', pretty(time.carry) + '刻'], ['計算する時間', pretty(time.compute) + '刻'],
    ['終わるまで', pretty(time.carry + time.compute) + '刻']] : [['結果', 'この台には札に合わせて手順を切り替える仕掛けがない']];
}
const times = changingConditions([
  measurement('刻印工房に二種類の札が来ました。印に応じて手順を変える札と、縦横に数を掛け合わせる札です。20枚の束を三つの台のいずれかへ送り、扱える仕事と終わるまでの時間を試そう。',
    [benches, job], ({bench,job}) => estimate(bench, job, 20),
    [{bench:'square',job:'fork'}, {bench:'square',job:'panel'}, {bench:'main',job:'fork'}, {bench:'wheels',job:'panel'}],
    ({bench,job}) => {
      const time = schedule(bench, job, 20);
      return time ? bar(Math.round(time.carry + time.compute), '運び入れてから終わるまでの時間') :
        strip(Array(12).fill(amber), 'この札は台で扱えない');
    }),
  measurement('縦横の数を掛ける札を、中央の台と歯車を並べた台に流します。計算だけでなく、台まで運ぶ時間もあります。1枚ずつ送るときと、20枚をまとめて送るときを比べよう。',
    [benches, batch], ({bench,batch}) => estimate(bench,'panel',batch),
    [{bench:'main',batch:1},{bench:'wheels',batch:1},{bench:'main',batch:20},{bench:'wheels',batch:20}]),
  measurement('飾りの寸法を決める札には、小数の目盛りがあります。同じ札を使い、細かい値をそのまま読んだときと、小数第1位に丸めたときで、掛けた数を足した結果と違いを比べよう。',
    [['precision','台が読む目盛り',{fine:'小数第2位までそのまま読む',rough:'小数第1位に丸めて読む'}]], ({precision}) => {
      const exact = [[1.27,2.14],[.38,4.26],[.76,.12]];
      const productSum = pairs => pairs.reduce((sum,[a,b]) => sum + a*b,0);
      const round = value => Math.round(value*10)/10;
      const value = productSum(precision === 'fine' ? exact : exact.map(pair => pair.map(round)));
      return [['掛けた数を足した結果',pretty(value,4)],['細かい目盛りを読んだときとの差',pretty(Math.abs(value-productSum(exact)),4)]];
    },[{precision:'fine'},{precision:'rough'}]),
]);

export const workshopForecastAndWorkbenchesExperiments = {
  'workshop-combine-specialists-with-a-gate-and-check-its-routing': forecasts,
  'workshop-compare-what-models-can-fit-and-what-the-learning-bound-actually-covers': learning,
  'workshop-choose-a-gpu-or-a-tpu-by-comparing-parallel-compute-and-transfer': times,
};
