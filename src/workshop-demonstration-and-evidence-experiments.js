import {changingConditions, measurement} from './workshop-measurements.js';
import {colorGrid} from './workshop-graphics-experiments.js';
import {policyGradientProbability} from './policy-gradient.js';
import {digitExtract} from './digit-lab.js';
import {digitCard, digitCardLabels, readDigitCard} from './workshop-digit-model.js';
import {digitNeighborBlocks} from './workshop-digit-neighbor-data.js';
import {observationRandom} from './observation-random.js';

const ink = [58, 112, 142], ochre = [211, 151, 67], paper = [234, 222, 193];
const strip = (cells, caption) => colorGrid(cells, cells.length, caption, 34);
const pretty = (value, precision = 2) => String(Number(value.toFixed(precision)));
const percent = value => pretty(value * 100) + '%';
const road = {short: '近道', long: '回り道'};
const trip = {rain: {wet: true, sun: true}, dry: {wet: false, sun: true}, shade: {wet: false, sun: false}};
const conditions = ['weather', '近道の様子', {rain: '床が濡れ、日が当たる', dry: '床は乾き、日が当たる', shade: '床は乾き、日陰'}];
const example = {rain: 'long'};
function plan(weather, priority) {
  const short = 2 + (trip[weather][priority] ? 4 : 0);
  const long = 4;
  return {short, long, choice: short < long ? 'short' : 'long'};
}
const demos = changingConditions([
  measurement('壺を運ぶ人は、近道の床が濡れている日は回り道へ進みました。この一つのお手本を人形に渡し、同じ日と、床が乾いた日にどんな手を取るか確かめよう。',
    [conditions], ({weather}) => [['見本から人形が選んだ道', road[example[weather]] ?? 'この様子の見本がなく止まる']],
    [{weather: 'rain'}, {weather: 'dry'}], ({weather}) =>
      strip(weather === 'rain' ? [paper, ink] : [ochre, paper], '近道と回り道の札')),
  measurement('近道は二歩、回り道は四歩です。濡れた床か日なたを通ると四歩分困ると考えて、どの道を選ぶか試します。近道の床が濡れて日が当たるとき、どちらの困りごとでも見本と合うかな。',
    [['priority', '困ること', {wet: '濡れた床を通る', sun: '日なたを通る'}]], ({priority}) => {
      const result = plan('rain', priority);
      return [['近道の手間', result.short + '歩分'], ['回り道の手間', result.long + '歩分'],
        ['手間が小さい方', road[result.choice]], ['見本の道と', result.choice === example.rain ? '合う' : '違う']];
    }, [{priority: 'wet'}, {priority: 'sun'}]),
  measurement('床が乾いた日に、二つの困りごとで選ぶ道をもう一度調べます。日が当たる場合と日陰の場合を試そう。あとで壺を運んだ人にも理由を聞けます。',
    [conditions, ['ask', '運んだ人への聞き取り', {no: 'まだ聞いていない', yes: '理由を聞く'}]], ({weather, ask}) => {
      const floor = plan(weather, 'wet').choice;
      const shade = plan(weather, 'sun').choice;
      return [['濡れた床が困るなら', road[floor]], ['日なたが困るなら', road[shade]],
        ['運んだ人が話した理由', ask === 'yes' ? '濡れた床で壺を落としそうだった' : 'まだ聞いていない']];
    }, [{weather: 'dry', ask: 'no'}, {weather: 'shade', ask: 'no'}, {weather: 'dry', ask: 'yes'}]),
]);

const place = ['place', '荷の行き先', {dock: '港', hill: '丘'}];
function whenLate(place, rain) {
  const uphill = place === 'hill' ? 1 : 0;
  return policyGradientProbability(-2 + uphill + (rain === 'yes' ? 2 : 0));
}
function chancesForClues(repeats, shared) {
  const copies = shared ? 1 : Number(repeats);
  const trueMass = .5 * .8 ** copies;
  const falseMass = .5 * .2 ** copies;
  return trueMass / (trueMass + falseMass);
}
const trainingBlocks = digitNeighborBlocks.flatMap((rows, label) => rows.map(row => ({row, label: digitCardLabels[label]})));
function neighborDigit(card) {
  const pixels = digitExtract(card, 'blocks');
  let best = {distance: Infinity, label: null};
  for (const example of trainingBlocks) {
    const distance = pixels.reduce((sum, value, i) => sum + (value - example.row[i]) ** 2, 0);
    if (distance < best.distance) best = {distance, label: example.label};
  }
  return best.label;
}
const digits = ['digit', '読む数字', {3: '3', 5: '5', 8: '8'}];
const methods = changingConditions([
  measurement('荷札を受け取ったとき、担当を決める仕掛けと、荷が遅れる割合を見込む仕掛けを動かします。行き先と雨の有無を変えると、何を返すか比べよう。',
    [['method', '調べること', {crew: '札を渡す担当', late: '荷が遅れる見込み'}],
      place, ['rain', '雨の知らせ', {no: '雨はない', yes: '雨'}]], ({method, place, rain}) => {
      if (method === 'late') return [['荷が遅れる見込み', percent(whenLate(place, rain))]];
      const crew = place === 'dock' ? '港の係' : rain === 'yes' ? '丘の見張り' : '丘の荷運び係';
      return [['渡した係', crew], ['札で読んだこと', place === 'dock' ? '行き先が港' : '行き先が丘、雨' + (rain === 'yes' ? 'あり' : 'なし')]];
    }, [{method: 'crew', place: 'hill', rain: 'yes'}, {method: 'late', place: 'hill', rain: 'yes'}, {method: 'late', place: 'hill', rain: 'no'}],
    ({method}) => strip(method === 'crew' ? [ink, paper] : [paper, ochre], '担当と遅れの見込みを調べる札')),
  measurement('見張りが地面を見て「濡れていた」と書きました。その知らせを写した二枚目も届きます。二枚を別々の報告と思った場合と、同じ見張りの報告だと分かった場合で、雨の見込みを比べよう。',
    [['copies', '濡れたという知らせ', {1: '元の一枚', 2: '写しを含めた二枚'}],
      ['source', '人形に渡す出所', {separate: 'それぞれ別の知らせに見える', shared: '同じ見張りの記録と伝える'}]],
    ({copies, source}) => [['地面を見た回数として扱う数', source === 'shared' ? '1回' : copies + '回'],
      ['雨の見込み', percent(chancesForClues(copies, source === 'shared'))]],
    [{copies: 1, source: 'separate'}, {copies: 2, source: 'separate'}, {copies: 2, source: 'shared'}]),
  measurement('数字札を読む仕掛けを二つ試します。小さな窓で線を探すものと、マスをまとめて似た見本を探すものです。練習に入れていない同じ90枚を使い、読めた数を比べよう。',
    [['device', '数字を読む仕掛け', {layers: '窓で線を探す', neighbor: 'まとめたマスで似た札を探す'}], digits], ({device, digit}) => {
      const read = device === 'layers' ? pixels => readDigitCard(pixels, 'after').label : neighborDigit;
      const results = digitCardLabels.map(label => Array.from({length: 30}, (_, i) => read(digitCard(label, i)) === label));
      const chosen = results[digitCardLabels.indexOf(Number(digit))];
      return [['選んだ数字で読めた札', chosen.filter(Boolean).length + ' / 30枚'],
        ['三種類で読めた札', results.flat().filter(Boolean).length + ' / 90枚']];
    }, [{device: 'layers', digit: 3}, {device: 'neighbor', digit: 3}, {device: 'neighbor', digit: 8}]),
]);

const legal = stones => [1, 2].filter(draw => draw <= stones);
const moves = stones => Object.fromEntries(Array.from({length: stones}, (_, i) => [i + 1, [0, 0]]));
function trainStones(rounds) {
  const draw = observationRandom(673);
  const values = moves(7);
  for (let game = 0; game < rounds; game++) {
    let stones = 4 + game % 4, player = 0;
    const trace = [];
    while (stones > 0) {
      const available = legal(stones);
      const take = draw() < .3 ? available[Math.floor(draw() * available.length)] : strongest(values, stones);
      trace.push({stones, take, player});
      stones -= take;
      player = 1 - player;
    }
    const winner = trace.at(-1).player;
    for (const {stones, take, player} of trace) {
      const score = values[stones][take - 1];
      values[stones][take - 1] = (score + Number(player === winner)) / 2;
    }
  }
  return values;
}
function strongest(values, stones) {
  return values[stones][1] > values[stones][0] && stones > 1 ? 2 : 1;
}
function stoneDuel(values, opponent) {
  const path = [];
  let stones = 5;
  while (stones > 0) {
    const take = path.length % 2 === 0 ? strongest(values, stones) : Math.min(Number(opponent), stones);
    stones -= take;
    path.push(take);
  }
  return [['取った石の数の順', path.join(' → ')], ['見習いの人形', path.length % 2 ? '勝ち' : '負け']];
}
const baskets = {early: {total: 619, first: 83, second: 86, both: 49}, later: {total: 522, first: 4, second: 3, both: 2}};
const time = ['time', '使う市の帳面', {early: '初めの帳面', later: 'その次の帳面'}];
const market = changingConditions([
  measurement('石を一つか二つ取り、最後の石を取った方が勝つ遊びです。同じ決まりで動く人形同士を何度か遊ばせ、残った石と取った手、勝ったかを記録します。練習前後で別の相手と遊ぼう。',
    [['practice', '人形の練習', {0: 'まだ対戦していない', 40: '人形同士で40回対戦する'}],
      ['opponent', '試験で相手が取る石', {1: '取れる限り一つ', 2: '取れる限り二つ'}]],
    ({practice, opponent}) => {
      const values = trainStones(Number(practice));
      return [['石が5個のとき一つ・二つの目印', values[5].map(value => pretty(value, 3)).join('、')], ...stoneDuel(values, opponent)];
    }, [{practice: 0, opponent: 1}, {practice: 40, opponent: 1}, {practice: 0, opponent: 2}, {practice: 40, opponent: 2}],
    ({practice}) => colorGrid(trainStones(Number(practice))[5].flatMap(value => Array.from({length: 8}, (_, i) =>
      i < Math.round(8 * value) ? ink : paper)), 8, '上は一つ、下は二つ取る手の目印', 18)),
  measurement('市で、品Aと品Bを一緒に買った記録を数えます。品Aを買った人だけを数える場合と、帳面の全件から数える場合で、二つの帳面を調べよう。',
    [time, ['group', '割合を数える元の集まり', {first: '品Aを買った取引', all: 'すべての取引'}]], ({time, group}) => {
      const log = baskets[time];
      const total = group === 'first' ? log.first : log.total;
      return [['両方入った取引の割合', log.both + ' / ' + total + '件（' + percent(log.both / total) + '）']];
    }, [{time: 'early', group: 'first'}, {time: 'early', group: 'all'},
      {time: 'later', group: 'first'}, {time: 'later', group: 'all'}]),
  measurement('品Aを買った取引で品Bが入る割合を、全体で品Bが入る割合と比べます。二つの帳面を切り替え、何倍かと、その数が何件に支えられているかを確かめよう。',
    [time], ({time}) => {
      const {total, first, second, both} = baskets[time];
      const lift = (both / first) / (second / total);
      return [['全体の品Bの割合', percent(second / total)], ['品Aの取引での品Bの割合は全体の', pretty(lift) + '倍'],
        ['品Aが入った取引', first + '件'], ['両方入った取引', both + '件']];
    }, [{time: 'early'}, {time: 'later'}]),
]);

export const workshopDemonstrationAndEvidenceExperiments = {
  'workshop-copy-a-demonstration-and-test-two-possible-reward-explanations': demos,
  'workshop-match-learning-methods-to-the-kind-of-evidence-and-task': methods,
  'workshop-learn-from-self-play-and-measure-a-retail-association': market,
};
