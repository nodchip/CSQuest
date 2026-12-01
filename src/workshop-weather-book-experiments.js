import {eliminateFactor} from './variable-elimination.js';
import {changingConditions, measurement} from './workshop-measurements.js';
import {colorGrid} from './workshop-graphics-experiments.js';

const percent = value => Number((value * 100).toFixed(2)) + '%';
const sum = values => values.reduce((total, value) => total + value, 0);

function bar(value, caption) {
  const cells = Array.from({length: 20}, (_, index) =>
    index < Math.round(value * 20) ? [54, 117, 131] : [226, 219, 201]);
  return colorGrid(cells, cells.length, caption, 11);
}

// A is fog, B is dew and C is slippery stone. The bell depends on A.
function bridgeEstimate(bell, first) {
  const factors = [
    {name: 'fog', vars: ['A'], values: [.8, .2]},
    {name: 'dew', vars: ['A', 'B'], values: [.65, .3, .35, .7]},
    {name: 'stone', vars: ['B', 'C'], values: [.9, .4, .1, .6]},
    {name: 'bell', vars: ['A'], values: bell === 'heard' ? [.1, .8] : [1, 1]},
  ];
  const firstStep = eliminateFactor(factors, first);
  const secondStep = eliminateFactor(firstStep.factors, first === 'A' ? 'B' : 'A');
  const [safe, slippery] = secondStep.factors[0].values;
  return {mass: safe + slippery, chance: slippery / (safe + slippery),
    largest: Math.max(firstStep.productRows, secondStep.productRows)};
}

const bridge = changingConditions([
  measurement('橋が滑るとしたら、石に露がついているのかもしれません。霧の朝は鐘が鳴り、露もつきやすいそうです。鐘を聞いた朝だけを集める場合と、どの朝も含める場合を比べよう。',
    [['bell', '帳面に入れる朝', {any: 'どの朝も入れる', heard: '鐘が鳴った朝だけ'}]],
    ({bell}) => {
      const {mass, chance} = bridgeEstimate(bell, 'A');
      return [['帳面に残る朝の割合', percent(mass)], ['石が滑る見込み', percent(chance)]];
    }, [{bell: 'any'}, {bell: 'heard'}],
    ({bell}) => bar(bridgeEstimate(bell, 'A').chance, '石が滑る見込みの目盛り')),
  measurement('前の知らせだけを使って次の知らせの見込みが分かるような、ひと続きの帳面を作ります。すべての組を並べる帳面と、隣の知らせだけを結ぶ帳面で、記入する割合の数を比べよう。',
    [['length', '知らせの数', {3: '3つ', 5: '5つ', 8: '8つ'}]],
    ({length}) => [['すべての組を扱う帳面の記入欄', (2 ** Number(length) - 1) + '個'],
      ['隣の知らせだけで足りる帳面の記入欄', (1 + 2 * (Number(length) - 1)) + '個']],
    [{length: 3}, {length: 5}, {length: 8}]),
  measurement('鐘が鳴った朝の橋をもう一度調べます。霧と露のどちらから数え終えるかを変え、いちばん大きい途中の表と、最後の見込みを比べよう。',
    [['first', '先に数え終える札', {A: '霧', B: '露'}]],
    ({first}) => {
      const {chance, largest} = bridgeEstimate('heard', first);
      return [['石が滑る見込み', percent(chance)], ['いちばん大きな途中の表', largest + '行']];
    }, [{first: 'A'}, {first: 'B'}]),
]);

const transition = fog => fog ? .75 : .25;
const ringing = fog => fog ? .8 : .2;
const conditioned = (fog, clear) => fog / (fog + clear);

function listen(prior, bell) {
  if (bell === 'shut') return prior;
  const match = fog => bell === 'ring' ? ringing(fog) : 1 - ringing(fog);
  return conditioned(prior * match(true), (1 - prior) * match(false));
}

const today = fog => fog * transition(true) + (1 - fog) * transition(false);
const bell = ['bell', '二日目の記録', {shut: 'まだ開かない', quiet: '鐘が鳴らなかった', ring: '鐘が鳴った'}];
const firstDay = listen(.5, 'ring');
function secondBellLikelihood(firstFog, bell) {
  if (bell === 'shut') return 1;
  const nextFog = transition(firstFog);
  const ring = ringing(true) * nextFog + ringing(false) * (1 - nextFog);
  return bell === 'ring' ? ring : 1 - ring;
}

const days = changingConditions([
  measurement('見張り帳では、鐘が鳴る日も鳴らない日もあります。霧の朝と晴れた朝の札を切り替えて、その日の鐘と翌日の霧がどれくらいありそうか比べよう。',
    [['weather', '初日の天気の札', {clear: '霧なし', fog: '霧あり'}]],
    ({weather}) => [['今日、鐘が鳴る見込み', percent(ringing(weather === 'fog'))],
      ['明日、霧が出る見込み', percent(transition(weather === 'fog'))]],
    [{weather: 'clear'}, {weather: 'fog'}],
    ({weather}) => bar(transition(weather === 'fog'), '翌日の霧の見込みの目盛り')),
  measurement('初日は鐘が鳴りました。まず二日目の帳面を閉じたまま予想し、次に「鳴らなかった」と分かったときと「鳴った」と分かったときを試そう。',
    [bell], ({bell}) => [['初日の鐘を聞いた時点の霧の見込み', percent(firstDay)],
      ['二日目の霧の見込み', percent(listen(today(firstDay), bell))]],
    [{bell: 'shut'}, {bell: 'quiet'}, {bell: 'ring'}]),
  measurement('今度は二日目の帳面を手にした後で、初日の霧を考え直します。まだ二日目の鐘を聞いていなかった時点の見込みと比べよう。',
    [bell], ({bell}) => {
      const revised = conditioned(firstDay * secondBellLikelihood(true, bell),
        (1 - firstDay) * secondBellLikelihood(false, bell));
      return [['初日に出した霧の見込み', percent(firstDay)], ['後から見直した初日の霧の見込み', percent(revised)]];
    }, [{bell: 'shut'}, {bell: 'quiet'}, {bell: 'ring'}]),
]);

const west = '西の峠';
const east = '東の峠';
const route = {west, east};
const first = ['first', '一人目', route];
const second = ['second', '二人目', route];
const third = ['third', 'あとから来た三人目', route];
const rainWeight = .3;
const rainDelay = .8;
const clearDelay = .1;
const single = rainWeight * rainDelay + (1 - rainWeight) * clearDelay;
const both = rainWeight * rainDelay ** 2 + (1 - rainWeight) * clearDelay ** 2;
const paired = (first, second) => first === second ? both : single ** 2;

const travelers = changingConditions([
  measurement('二人の札を地図の東か西の峠に置こう。同じ峠に置いたときは一冊、別々の峠に置いたときは二冊、どの見張り帳を使うか確かめてね。',
    [first, second], ({first, second}) => {
      const books = [...new Set([first, second])];
      return [['開く見張り帳', books.map(key => route[key]).join('、')], ['開く冊数', books.length + '冊']];
    }, [{first: 'west', second: 'west'}, {first: 'west', second: 'east'}, {first: 'east', second: 'east'}],
    ({first, second}) => colorGrid([first, second].map(key => key === 'west' ? [127, 94, 146] : [46, 112, 124]),
      2, '左が一人目、右が二人目の峠の札', 36)),
  measurement('どちらの峠も、10日中3日ほど雨。人が遅れる割合は雨のとき10回中8回、晴れのとき10回中1回です。二人を同じ峠と別々の峠に置き、両方遅れる見込みを比べよう。',
    [first, second], ({first, second}) => [['一人が遅れる見込み', percent(single)],
      ['二人とも遅れる見込み', percent(paired(first, second))]],
    [{first: 'west', second: 'west'}, {first: 'west', second: 'east'}]),
  measurement('一人目が西の峠で遅れたと知らせが来ました。あとから来た人の札を西と東に置き、先の知らせが三人目の到着を見積もる役に立つか比べよう。',
    [third], ({third}) => [['新しい人が使う見張り帳', route[third]], ['三人目が遅れる見込み', percent(paired('west', third) / single)]],
    [{third: 'west'}, {third: 'east'}]),
]);

export const workshopWeatherBookExperiments = {
  'workshop-sum-only-the-hidden-weather-states-that-are-needed': bridge,
  'workshop-read-the-second-bell-to-reconsider-the-first-days-fog': days,
  'workshop-share-one-mountain-weather-record-between-the-travelers': travelers,
};
