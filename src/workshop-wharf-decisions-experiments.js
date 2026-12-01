import {changingConditions, measurement} from './workshop-measurements.js';
import {colorGrid} from './workshop-graphics-experiments.js';

const decimal = value => String(Number(value.toFixed(2)));
const mean = (results, score) => results.reduce((total, [value, weight]) => total + weight * score(value), 0);
const boxCount = value => value;

const boats = {small: '小舟', large: '大舟'};
const cargo = (boat, odds) => boat === 'small' ? [[5, 1]] : [[0, 1 - odds], [10, odds]];
const scoreOf = {quantity: boxCount, early: Math.sqrt};
const aim = ['aim', '船着き場の希望', {quantity: '一箱ごとに同じだけうれしい', early: '最初の数箱を特に大事にする'}];
function boatComparison(odds, aim, scale) {
  const score = scale === 'wide' ? value => 2 * scoreOf[aim](value) + 3 : scoreOf[aim];
  const small = mean(cargo('small', odds), score);
  const large = mean(cargo('large', odds), score);
  return [['小舟の平均点', decimal(small)], ['大舟の平均点', decimal(large)],
    ['平均点が高い舟', Math.abs(large - small) < 1e-9 ? '同点' : large > small ? '大舟' : '小舟']];
}

const crates = changingConditions([
  measurement('小舟はいつも五箱を運びます。大舟は潮が合えば十箱、合わなければ一箱も運べません。潮が合うのは半分。舟を出す見本を切り替えて、届く箱の数を比べよう。',
    [['boat', '試す舟', boats]], ({boat}) => {
      const loads = cargo(boat, .5);
      return [['届く箱の数とその割合', loads.map(([count, weight]) => count + '箱が' + weight * 100 + '%').join('／')],
        ['一回あたりの平均', mean(loads, boxCount) + '箱']];
    }, [{boat: 'small'}, {boat: 'large'}], ({boat}) => {
      const loads = cargo(boat, .5);
      return colorGrid(loads.flatMap(([count]) => Array.from({length: 10}, (_, index) =>
        index < count ? [150, 95, 50] : [233, 223, 202])),
      10, '一行ごとに、届くことのある箱の数', 16);
    }),
  measurement('今度は船着き場の人にとって、届いた箱がどれくらい役に立つかを点で表します。どの箱も同じだけうれしい場合と、最初の数箱を特に大事にする場合で、二つの舟を比べよう。',
    [aim], ({aim}) => boatComparison(.5, aim), [{aim: 'quantity'}, {aim: 'early'}]),
  measurement('最初の数箱を大事にする船着き場です。潮が合う割合を半分と4回に3回に変えましょう。点の付け方をそろえて広げた場合も、選ぶ舟を読み比べてね。',
    [['odds', '大舟に合う潮', {'0.5': '2回に1回', '0.75': '4回に3回'}],
      ['scale', '点の付け方', {plain: 'いつもの点', wide: 'どの点も2倍して3を足す'}]],
    ({odds, scale}) => boatComparison(Number(odds), 'early', scale),
    [{odds: .5, scale: 'plain'}, {odds: .75, scale: 'plain'}, {odds: .75, scale: 'wide'}]),
]);

const colors = {white: '白', black: '黒'};
const marks = {'0.25': '4回中1回', '0.5': '半分', '0.75': '4回中3回'};
const hostOdds = ['host', '見習いが白を出す割合', marks];
const guestOdds = ['guest', '客が白を出す割合', marks];
const hostScore = (hostWhite, guestWhite) => (2 * hostWhite - 1) * (2 * guestWhite - 1);
const guestScore = (hostWhite, guestWhite) => -hostScore(hostWhite, guestWhite);

const table = changingConditions([
  measurement('見習いと客が札を一枚ずつ伏せ、そろって返します。色がそろえば見習い、違えば客の勝ち。白と黒の組を作り、返した後に札を替えたくなるのはどちらか見よう。',
    [['host', '見習いの札', colors], ['guest', '客の札', colors]], ({host, guest}) => {
      const hostWins = host === guest;
      return [['勝った人', hostWins ? '見習い' : '客'], ['一人で札を替えると勝てる人', hostWins ? '客' : '見習い']];
    }, [{host: 'white', guest: 'white'}, {host: 'white', guest: 'black'}, {host: 'black', guest: 'black'},
      {host: 'black', guest: 'white'}],
    ({host, guest}) => colorGrid([host, guest].map(color => color === 'white' ? [241, 236, 223] : [48, 46, 57]),
      2, '左が見習い、右が客の札', 44)),
  measurement('勝ちを1点、負けをマイナス1点とします。客が白を出す割合を変え、見習いが毎回白を出すときと、毎回黒を出すときの平均点を比べよう。',
    [guestOdds], ({guest}) => [['見習いが毎回白を出すときの平均点', decimal(hostScore(1, Number(guest)))],
      ['見習いが毎回黒を出すときの平均点', decimal(hostScore(0, Number(guest)))]],
    [{guest: .25}, {guest: .5}, {guest: .75}]),
  measurement('二人とも白を半分だけ出す場合と、どちらかに色の偏りがある場合を試します。相手が選び方を変えないとき、自分だけ変えてあと何点取れるかな。',
    [hostOdds, guestOdds], ({host, guest}) => {
      const h = Number(host);
      const g = Number(guest);
      const hostGain = Math.max(hostScore(0, g), hostScore(1, g)) - hostScore(h, g);
      const guestGain = Math.max(guestScore(h, 0), guestScore(h, 1)) - guestScore(h, g);
      return [['見習いだけが変えて増やせる平均点', decimal(hostGain)],
        ['客だけが変えて増やせる平均点', decimal(guestGain)]];
    }, [{host: .5, guest: .5}, {host: .75, guest: .5}, {host: .5, guest: .75}]),
]);

const covering = 4;
const damage = {ledger: 9, box: 3};
const goods = ['goods', '守る荷', {ledger: '濡れやすい帳面', box: '水をはじく箱'}];
const weather = ['weather', '霧の見込み', {fog: '7回に6回', bright: '4回に1回'}];
const fogOdds = {fog: 6 / 7, bright: 1 / 4};
const costs = (goods, weather, aim) => aim === 'worst' ? damage[goods] : fogOdds[weather] * damage[goods];
const compareCover = exposed => exposed > covering ? '布を掛ける' : exposed < covering ? '布を掛けない' : '同じ';

const cover = changingConditions([
  measurement('帳面が濡れると、書き直しに9点分の手間がかかります。布を掛けるのに4点分かかりますが、帳面は濡れません。霧の見込みを変え、何度も運ぶとしたら一回あたり何点かかるか比べよう。',
    [weather], ({weather}) => {
      const exposed = costs('ledger', weather);
      return [['布を掛けないときの平均の手間', decimal(exposed)], ['布を掛けるときの手間', covering + ''],
        ['平均の手間が少ない方', compareCover(exposed)]];
    }, [{weather: 'fog'}, {weather: 'bright'}], ({weather}) => {
      const lengths = [covering, costs('ledger', weather)];
      return colorGrid(lengths.flatMap(value => Array.from({length: 9}, (_, index) =>
        index < Math.round(value) ? [65, 117, 127] : [228, 219, 197])),
      9, '上は布を掛ける手間、下は掛けない平均の手間', 18);
    }),
  measurement('霧は7回に6回ほど出そうです。帳面を守る場合と、水をはじく箱を守る場合を比べましょう。ぬれても箱を直す手間は3点分で済みます。',
    [goods], ({goods}) => {
      const exposed = costs(goods, 'fog');
      return [['布を掛けないときの平均の手間', decimal(exposed)], ['平均の手間が少ない方', compareCover(exposed)]];
    }, [{goods: 'ledger'}, {goods: 'box'}]),
  measurement('霧は4回に1回ほど。帳面の書き直しにかかる手間は最大9点分です。一回あたりの平均を抑えたい場合と、いちばん手間のかかる場合を抑えたい場合を比べよう。',
    [['aim', '抑えたい手間', {average: '一回あたりの平均', worst: 'いちばん手間のかかる場合'}]],
    ({aim}) => {
      const exposed = costs('ledger', 'bright', aim);
      return [['布を掛けないときの手間', decimal(exposed)], ['布を掛けるときの手間', covering + ''],
        ['選ぶ方', compareCover(exposed)]];
    }, [{aim: 'average'}, {aim: 'worst'}]),
]);

export const workshopWharfDecisionsExperiments = {
  'workshop-ask-what-five-guaranteed-crates-are-worth': crates,
  'workshop-choose-a-mixed-strategy-at-the-two-color-table': table,
  'workshop-cover-the-ledgers-when-the-expected-damage-justifies-it': cover,
};
