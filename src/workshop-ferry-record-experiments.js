import {irisBayesCounts} from './base-rate.js';
import {changingConditions, measurement} from './workshop-measurements.js';
import {colorGrid} from './workshop-graphics-experiments.js';

const sum = numbers => numbers.reduce((total, number) => total + number, 0);
const percent = value => Number((100 * value).toFixed(2)) + '%';
function strips(values, palette, caption) {
  return colorGrid(values.flatMap((value, row) => Array.from({length: 20}, (_, index) =>
    index < Math.round(value * 20) ? palette[row] : [232, 224, 202])), 20, caption, 11);
}

const skies = ['晴れ', '霧', '雨'];
const skyColors = [[224, 151, 47], [122, 123, 143], [61, 104, 157]];
const weatherRows = [[.5, .5, 0], [.25, .5, .25], [0, .5, .5]];
const sunny = [1, 0, 0];
const advance = today => skies.map((_, column) => sum(today.map((share, row) => share * weatherRows[row][column])));
const sunnyForecast = days => Array.from({length: Number(days)}).reduce(advance, sunny);
const readWeather = weights => weights.map((value, index) => [skies[index] + 'の見込み', percent(value)]);
const ferry = changingConditions([
  measurement('渡し場の帳面では、晴れから雨に直接変わることはありません。今日が晴れの札から始め、帳面の決まりを一日分、二日分とたどって雨に行き着くか確かめよう。',
    [['days', '進める日数', {1: '一日', 2: '二日'}]], ({days}) => readWeather(sunnyForecast(days)),
    [{days: 1}, {days: 2}], ({days}) => strips(sunnyForecast(days), skyColors, '上から晴れ、霧、雨の割合')),
  measurement('晴れから始めた二日間です。途中の日に晴れ、霧、雨のどれを通るか選び、その道筋が二日後の雨の見込みにどれだけ加わるか見てね。',
    [['via', '一日目に通る天気', {0: '晴れ', 1: '霧', 2: '雨'}]], ({via}) => {
      const first = advance(sunny)[via];
      const second = weatherRows[via][2];
      return [['一日目にその天気になる見込み', percent(first)], ['そこから翌日が雨になる見込み', percent(second)],
        ['この道筋が二日後の雨に加える分', percent(first * second)], ['すべての道筋を合わせた雨の見込み', percent(sunnyForecast(2)[2])]];
    }, [{via: 0}, {via: 1}, {via: 2}]),
  measurement('今日がすべて晴れの帳面と、晴れ四分の一・霧半分・雨四分の一の帳面を一日進めよう。全体の割合と、天気が別のものに変わった分を比べます。',
    [['start', '始めの帳面', {sunny: 'すべて晴れ', mix: '晴れ四分の一・霧半分・雨四分の一'}]], ({start}) => {
      const today = start === 'sunny' ? sunny : [.25, .5, .25];
      const tomorrow = advance(today);
      const changed = sum(today.map((weight, index) => weight * (1 - weatherRows[index][index])));
      return [['全体の割合', today.every((weight, index) => weight === tomorrow[index]) ? '同じ' : '変わる'],
        ...readWeather(tomorrow), ['天気が変わった分', percent(changed)]];
    }, [{start: 'sunny'}, {start: 'mix'}]),
]);

const ratio = (part, total) => part + ' / ' + total;
const petalColors = [[88, 124, 160], [143, 103, 150]];
const petalThreshold = ['mark', 'ものさしの目盛り', {45: '4.5', 50: '5', 55: '5.5'}];
const measured = irisBayesCounts(50, true);
const iris = changingConditions([
  measurement('花びらをものさしに当て、印に届いたものを集めます。印を動かすと、残る花の数と、そのうち銀印の花の割合はどう変わるかな。',
    [petalThreshold], ({mark}) => {
      const {intersection, selected} = irisBayesCounts(Number(mark), true);
      return [['印に届いた花', selected + '本'], ['印に届いたうち銀印の花', ratio(intersection, selected)],
        ['印に届いたうち銀印の割合', percent(intersection / selected)]];
    }, [{mark: 45}, {mark: 50}, {mark: 55}], ({mark}) => {
      const {intersection, selected, total, virginica} = irisBayesCounts(Number(mark), true);
      return strips([intersection / virginica, (selected - intersection) / (total - virginica)],
        petalColors, '上は銀印、下は銅印。それぞれの花がものさしの印に届く割合');
    }),
  measurement('ものさしの目盛りは5です。先に銀印の花だけを集めて、印に届いた花を数えます。次は先に印に届いた花を集め、銀印を数えよう。最後に残った本数と、何本のうちの割合かを見てね。',
    [['first', '先に集める花', {silver: '銀印の花', long: 'ものさしの印に届いた花'}]], ({first}) => [
      ['先に集めた花', (first === 'silver' ? measured.virginica : measured.selected) + '本'],
      ['銀印でものさしの印に届いた花', measured.intersection + '本'],
      ['先に集めた花に占める割合', percent(measured.intersection / (first === 'silver' ? measured.virginica : measured.selected))],
    ], [{first: 'silver'}, {first: 'long'}]),
  measurement('二つの庭で、それぞれ500本の花を調べる見本を作ります。銀印が半分の庭と、5本に1本の庭を切り替えよう。それぞれの種類でものさしの印に届く割合は、前の記録と同じとします。',
    [['garden', '庭にある銀印の割合', {'0.5': '半分', '0.2': '5本に1本'}]], ({garden}) => {
      const silver = 500 * Number(garden);
      const longSilver = silver * measured.intersection / measured.virginica;
      const longCopper = (500 - silver) * (measured.selected - measured.intersection) / (measured.total - measured.virginica);
      return [['印に届く銀印の本数', longSilver + '本'], ['印に届く銅印の本数', longCopper + '本'],
        ['印に届くうち銀印の割合', percent(longSilver / (longSilver + longCopper))]];
    }, [{garden: .5}, {garden: .2}]),
]);

const guard = {none: '記録なし', north: '北の番人', south: '南の番人'};
const doors = ['倉の扉', '塔の扉'];
function sealRecord(store, tower) {
  return Object.fromEntries(Object.keys(guard).slice(1).map(person =>
    [person, [store === person, tower === person]]));
}
const verified = record => doors.map((_, index) =>
  Object.keys(record).filter(person => record[person][index]).map(person => guard[person]).join('・') || '記録なし');
const guardsAt = ['store', '倉の扉を調べた人', guard];
const towerAt = ['tower', '塔の扉を調べた人', guard];
const inspection = {none: 'どちらも見ていない', store: '倉だけ', tower: '塔だけ', both: '両方'};
const inspections = location => [location === 'store' || location === 'both', location === 'tower' || location === 'both'];
function learnedMark(target, repeat) {
  let value = 0;
  for (let i = 0; i < Number(repeat); i++) value += (target - value) / 2;
  return String(Number(value.toFixed(3)));
}
const readSeals = changingConditions([
  measurement('倉と塔の扉を見た番人の名前を帳面に付けよう。まだ誰も見ていない扉がある場合と、二人が一か所ずつを見た場合で、確認が済んだ扉の数を比べます。',
    [guardsAt, towerAt], ({store, tower}) => {
      const names = verified(sealRecord(store, tower));
      return [...doors.map((door, index) => [door, names[index]]),
        ['確認が済んだ扉', names.filter(name => name !== '記録なし').length + 'か所']];
    }, [{store: 'north', tower: 'none'}, {store: 'north', tower: 'south'}],
    ({store, tower}) => colorGrid([store, tower].map(person => ({
      none: [227, 216, 196], north: [54, 114, 127], south: [141, 85, 137],
    })[person]), 2, '左が倉、右が塔の確認札', 38)),
  measurement('扉ごとに誰かが見ていることと、一人で両方を見たことは別の決まりです。二人が一か所ずつ見た帳面と、北の番人が両方を見た帳面で、どちらの決まりを満たすか調べよう。',
    [['north', '北の番人が見た扉', inspection], ['south', '南の番人が見た扉', inspection]],
    ({north, south}) => {
      const record = {north: inspections(north), south: inspections(south)};
      return [['どの扉も誰かが見た', verified(record).every(name => name !== '記録なし') ? 'はい' : 'いいえ'],
        ['一人で両方を見た', Object.entries(record).filter(([, checked]) => checked.every(Boolean))
          .map(([person]) => guard[person]).join('・') || '該当なし']];
    }, [{north: 'store', south: 'tower'}, {north: 'both', south: 'none'}]),
  measurement(['門前と川辺で札を使った記録を、目盛りの石に反映します。記録を読む回数を変え、石の位置を比べましょう。','門前の記録は1、川辺の記録は0.8です。','石はどちらも0から始めます。記録を読むたび、今の位置と記録の値のちょうど中間へ動かします。'],
    [['gate', '門前の記録を読む回数', {0: 'まだ読まない', 1: '一回', 3: '三回'}],
      ['river', '川辺の記録を読む回数', {0: 'まだ読まない', 1: '一回', 3: '三回'}]],
    ({gate, river}) => [['門前の目盛り', learnedMark(1, gate)], ['川辺の目盛り', learnedMark(.8, river)]],
    [{gate: 1, river: 0}, {gate: 1, river: 1}, {gate: 3, river: 3}]),
]);

export const workshopFerryRecordExperiments = {
  'workshop-follow-three-weather-states-through-two-ferry-days': ferry,
  'workshop-update-the-iris-estimate-after-measuring-a-petal': iris,
  'workshop-keep-symbolic-seals-and-learned-numbers-for-different-jobs': readSeals,
};
