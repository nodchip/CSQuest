import {changingConditions, measurement} from './workshop-measurements.js';
import {colorGrid} from './workshop-graphics-experiments.js';
import {observationRandom} from './observation-random.js';

const percent = fraction => Number((100 * fraction).toFixed(2)) + '%';
const sum = values => values.reduce((total, value) => total + value, 0);
const probabilityStrip = (fraction, caption) => colorGrid(Array.from({length: 20}, (_, index) =>
  index < Math.round(20 * fraction) ? [50, 117, 128] : [233, 220, 196]), 20, caption, 11);
const flag = (name, label) => [name, label, {any: 'まだ確かめない', yes: 'あった', no: 'なかった'}];
const plans = [
  {fog: true, share: .2, bell: .8, dew: .75},
  {fog: false, share: .8, bell: .1, dew: .25},
];
function selectedMorning(rows, bell, dew) {
  const chance = (mark, value) => mark === 'any' ? 1 : mark === 'yes' ? value : 1 - value;
  return rows.map(row => row.share * chance(bell, row.bell) * chance(dew, row.dew));
}
const fogMornings = changingConditions([
  measurement('鐘と露の記録を、一つずつ開いて朝を絞り込みます。霧が出た朝と出なかった朝のどちらが多く残るか、「両方あった」と「どちらもなかった」を試そう。',
    [flag('bell', '鐘'), flag('dew', '露')], ({bell, dew}) => {
      const [fog, clear] = selectedMorning(plans, bell, dew);
      return [['全体のうち、条件に合う霧の朝', percent(fog)], ['全体のうち、条件に合う霧のない朝', percent(clear)]];
    }, [{bell: 'yes', dew: 'yes'}, {bell: 'no', dew: 'no'}],
    ({bell, dew}) => probabilityStrip(sum(selectedMorning(plans, bell, dew)), '絞り込み後に残った朝の割合')),
  measurement('霧の朝だけ、霧のない朝だけ、すべての朝で比べます。「鐘が鳴る割合」と「露がつく割合」を掛けた値が、「両方あった」割合といつ同じになるかな。',
    [['sky', '集める朝', {all: 'すべての朝', fog: '霧の朝', clear: '霧のない朝'}]], ({sky}) => {
      const rows = plans.filter(row => sky === 'all' || row.fog === (sky === 'fog'));
      const total = sum(rows.map(row => row.share));
      const seen = (bell, dew) => sum(selectedMorning(rows, bell, dew)) / total;
      return [['鐘が鳴る割合', percent(seen('yes', 'any'))], ['露がつく割合', percent(seen('any', 'yes'))],
        ['二つの割合を掛けた値', percent(seen('yes', 'any') * seen('any', 'yes'))],
        ['鐘と露がそろう割合', percent(seen('yes', 'yes'))]];
    }, [{sky: 'all'}, {sky: 'fog'}, {sky: 'clear'}]),
  measurement('鐘が鳴ったと知らせが来ました。露の欄を閉じたままにする場合と、露があった場合、なかった場合を比べよう。絞った朝のうち、どれだけが霧だったかな。',
    [flag('dew', '露')], ({dew}) => {
      const weights = selectedMorning(plans, 'yes', dew);
      return [['全体のうち、条件に合う朝', percent(sum(weights))],
        ['絞った朝のうち霧だった割合', percent(weights[0] / sum(weights))]];
    }, [{dew: 'any'}, {dew: 'yes'}, {dew: 'no'}]),
]);

const lampName = ['白', '青'];
const lampColors = [[238, 233, 210], [52, 97, 160]];
const pairWeight = (left, right, same) => left === right ? same : 1;
function blueChance(neighbor) {
  const blue = pairWeight(1, neighbor, 3);
  return blue / (blue + pairWeight(0, neighbor, 3));
}
const lampOrders = {left: '左から右へ', right: '右から左へ'};
const drawLamp = (neighbor, draw) => Number(draw < blueChance(neighbor));
const pair = values => values.map(value => lampName[value]).join('・');
function drawsFrom(order) {
  const values = [0, 0];
  return (order === 'left' ? [0, 1] : [1, 0]).map((index, step) => {
    const draw = [.2, .9][step];
    const neighbor = values[1 - index];
    values[index] = drawLamp(neighbor, draw);
    return [(index === 0 ? '左' : '右') + 'のくじ',
      '隣は' + lampName[neighbor] + '、青は' + percent(blueChance(neighbor)) +
        '、引いた数' + percent(draw) + ' → ' + pair(values)];
  });
}

function sampleColors(start, fixed, count) {
  // The same draws let the player compare two starting states and two lengths.
  const draw = observationRandom(6162);
  let left = start;
  let right = fixed ? 0 : start;
  let blue = 0;
  for (let i = 0; i < count; i++) {
    left = drawLamp(right, draw());
    if (!fixed) right = drawLamp(left, draw());
    blue += left;
  }
  return [
    ['左が青だった回数', blue + ' / ' + count],
    ['左が青だった割合', percent(blue / count)],
    ['組を全部数えたときの目安', percent(fixed ? blueChance(0) : .5)],
  ];
}

const lanterns = changingConditions([
  measurement('左右の灯りが白か青になる組を数えます。同じ色の組を一枚ずつ入れる袋と、三枚ずつ入れる袋を比べよう。',
    [['same', '同じ色の組を入れる枚数', {1: '一枚ずつ', 3: '三枚ずつ'}]], ({same}) => {
      const weights = [0, 1].flatMap(left => [0, 1].map(right => pairWeight(left, right, Number(same))));
      const total = sum(weights);
      return [['袋に入った札', total + '枚'], ...weights.map((weight, index) =>
        [pair([index >> 1, index % 2]), percent(weight / total)])];
    }, [{same: 1}, {same: 3}],
    ({same}) => colorGrid([lampColors[0], lampColors[0], lampColors[1], lampColors[1]].flatMap(color =>
      Array.from({length: Number(same)}, () => color)), Number(same) * 2, '同じ色の組を入れた札の枚数', 36)),
  measurement('最初は両方とも白。隣が青なら青の札を三枚、隣が白なら青の札を一枚入れます。片方を引き直したら、その新しい色を見てもう片方の袋を作るよ。左からと右からを試そう。',
    [['order', '引く順', lampOrders]], ({order}) => drawsFrom(order), [{order: 'left'}, {order: 'right'}]),
  measurement('左右を順に引き直し、左が青になった回数を数えよう。両方を引くときは、最初の色を変えて短い記録と長い記録を比べます。右が白だと分かっているときは、右だけ白のままにしてね。',
    [['hold', '右の灯り', {free: '引き直す', white: '白に決まっている'}],
      ['start', '引き直す灯りの最初の色', {white: '白', blue: '青'}],
      ['count', 'くじを引く巡数', {8: '8巡', 64: '64巡'}]],
    ({hold, start, count}) => sampleColors(Number(start === 'blue'), hold === 'white', Number(count)),
    [{hold: 'free', start: 'white', count: 8}, {hold: 'free', start: 'blue', count: 8},
      {hold: 'free', count: 64}, {hold: 'white', count: 64}]),
]);

const coinPairs = [0, 1].flatMap(left => [0, 1].map(right => [left, right]));
const face = ['裏', '表'];
const namesOf = outcomes => outcomes.map(outcome => outcome.map(side => face[side]).join('・')).join('／') || 'なし';
const fraction = outcomes => percent(outcomes.length / coinPairs.length);
const eventA = ([left]) => left === 1;
const eventB = ([, right]) => right === 1;
const countHeads = (outcome, heads) => sum(outcome) === Number(heads);
const coins = changingConditions([
  measurement('どちらの面も同じくらい出る硬貨を二枚、別々に投げます。表が0枚、1枚、2枚になる組を、木札から集めよう。左と右を入れ替えた組も別々に数えます。',
    [['heads', '表の枚数', {0: '0枚', 1: '1枚', 2: '2枚'}]], ({heads}) => {
      const matches = coinPairs.filter(outcome => countHeads(outcome, heads));
      return [['集めた木札', namesOf(matches)], ['全体に占める割合', fraction(matches)]];
    }, [{heads: 0}, {heads: 1}, {heads: 2}],
    ({heads}) => colorGrid(coinPairs.map(outcome => countHeads(outcome, heads) ? [55, 116, 128] : [231, 219, 197]),
      2, '上段は左が裏、下段は左が表。左列は右が裏、右列は右が表。', 35)),
  measurement('左が表の木札と、右が表の木札を重ねます。「どちらかが表」の束と「両方が表」の束を作り、両方の山に入っていた木札を確かめよう。',
    [['set', '作る束', {any: 'どちらかが表', both: '両方が表'}]], ({set}) => {
      const shared = coinPairs.filter(outcome => eventA(outcome) && eventB(outcome));
      const matches = set === 'both' ? shared : coinPairs.filter(outcome => eventA(outcome) || eventB(outcome));
      return [['重なった木札', namesOf(shared)], ['束に残る木札', namesOf(matches)], ['束に入る割合', fraction(matches)]];
    }, [{set: 'any'}, {set: 'both'}]),
  measurement('左が表になるとき、調べる相手を「右が表」と「左が裏」で切り替えます。それぞれを別々に数えた割合の掛け算と、同時にそろう割合を比べよう。',
    [['partner', '左が表と組にする条件', {right: '右が表', reverse: '左が裏'}]], ({partner}) => {
      const other = partner === 'right' ? eventB : outcome => !eventA(outcome);
      return [['別々にそろう割合を掛けた値', percent(
        coinPairs.filter(eventA).length * coinPairs.filter(other).length / coinPairs.length ** 2)],
        ['同時にそろう割合', fraction(coinPairs.filter(outcome => eventA(outcome) && other(outcome)))]];
    }, [{partner: 'right'}, {partner: 'reverse'}]),
]);

export const workshopLanternChanceExperiments = {
  'workshop-combine-the-bell-and-dew-using-the-fog-as-a-common-cause': fogMornings,
  'workshop-draw-one-lantern-color-at-a-time-from-its-neighbors': lanterns,
  'workshop-count-shared-coin-outcomes-only-once': coins,
};
