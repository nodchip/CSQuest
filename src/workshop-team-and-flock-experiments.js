import {changingConditions, measurement} from './workshop-measurements.js';
import {colorGrid} from './workshop-graphics-experiments.js';

const blue = [61, 112, 159];
const red = [185, 75, 71];
const gold = [209, 153, 67];
const blank = [232, 220, 192];
const swatches = (colors, caption) => colorGrid(colors, colors.length, caption, 36);
const display = number => String(Number(number.toFixed(3)));

const crew = changingConditions([
  measurement('荷は二人で持ちます。通り道の様子は案内役にしか見えません。左右の運び役がそろっているかと、通れると案内役が知らせたかを変え、どこで荷が止まるか調べよう。',
    [['hands', '荷を持つ側', {one: '左だけ', both: '左右そろっている'}],
      ['signal', '案内役の合図', {wait: 'まだ来ない', clear: '道が空いた'}]],
    ({hands, signal}) => [['荷の様子', hands === 'one' ? '右を持つ人を待つ' :
      signal === 'wait' ? '持ち上げられるが、道が空いた合図を待つ' : '二人で持ち上げ、案内役の合図で通る']],
    [{hands: 'one', signal: 'clear'}, {hands: 'both', signal: 'wait'}, {hands: 'both', signal: 'clear'}],
    ({hands, signal}) => swatches([blue, hands === 'both' ? blue : blank, signal === 'clear' ? gold : blank], '左の運び役、右の運び役、案内役の合図')),
  measurement('狭い道を二組が使います。最初の予約は一組目が一つ目の鐘、二組目が二つ目の鐘です。一組目が遅れたとき、そのまま出す場合と予約を伝え直す場合を比べよう。',
    [['delay', '一組目の到着', {none: '予定どおり', late: '鐘一つ分遅れた'}],
      ['tell', '予約を知らせ直す', {no: '前の予約のまま', yes: '二組目にも知らせる'}]],
    ({delay, tell}) => {
      const first = delay === 'late' ? 2 : 1;
      const second = first === 2 && tell === 'yes' ? 3 : 2;
      return [['一組目が道に入る鐘', String(first)], ['二組目が道に入る鐘', String(second)],
        ['通り道での結果', first === second ? '同じ鐘で二組が入り、止まる' : '別の鐘で通れる']];
    }, [{delay: 'none', tell: 'no'}, {delay: 'late', tell: 'no'}, {delay: 'late', tell: 'yes'}]),
  measurement('舟を使う札が一枚だけ余っています。高い額を示した組が使います。勝った組が自分の額を払う場合と、相手の額を払う場合を試そう。',
    [['rule', '勝った組が払う額', {first: '自分の額', second: '次に高かった額'}],
      ['other', '二組目が示す額', {7: '7枚', 10: '10枚'}]],
    ({rule, other}) => {
      const bids = [9, Number(other)];
      const [high, low] = [...bids].sort((a, b) => b - a);
      return [['舟を使う組', (bids.indexOf(high) + 1) + '組目'], ['支払う銅貨', (rule === 'first' ? high : low) + '枚']];
    }, [{rule: 'first', other: 7}, {rule: 'second', other: 7}, {rule: 'second', other: 10}]),
]);

const initial = [{x: 0, speed: 1}, {x: 1, speed: 0}, {x: 4, speed: -1}];
const birds = ['アオ', 'アカ', 'キイロ'];
const mean = values => values.reduce((sum, item) => sum + item, 0) / values.length;
function flight(bird, neighbors, rule, separation = .75) {
  if (!neighbors.length) return {x: bird.x + bird.speed, speed: bird.speed};
  const align = (mean(neighbors.map(next => next.speed)) - bird.speed) / 2;
  const collect = (mean(neighbors.map(next => next.x)) - bird.x) / 4;
  const leave = separation * neighbors.filter(next => Math.abs(next.x - bird.x) <= 1)
    .reduce((total, next) => total + Math.sign(bird.x - next.x), 0);
  const change = {align, collect, leave, all: align + collect + leave}[rule];
  const speed = bird.speed + change;
  return {x: bird.x + speed, speed};
}
function fly(flock, range, rule, timing = 'same', separation) {
  const next = [...flock];
  for (const i of flock.keys()) {
    const record = timing === 'same' ? flock : next;
    const bird = record[i];
    const near = record.filter((other, j) => j !== i && Math.abs(other.x - bird.x) <= range);
    next[i] = flight(bird, near, rule, separation);
  }
  return next;
}
const positions = flock => flock.map(bird => display(bird.x)).join('、');
const heading = flock => flock.map(bird => display(bird.speed)).join('、');
function birdPicture(flock) {
  return colorGrid(flock.flatMap((bird, i) => Array.from({length: 21}, (_, mark) =>
    mark === Math.min(20, Math.max(0, Math.round(2 * (bird.x + 2)))) ? [blue, red, gold][i] : blank)),
  21, '上からアオ、アカ、キイロの位置', 11);
}
const flockFlight = changingConditions([
  measurement('三羽の鳥の模型を飛ばします。近すぎる鳥から離れる、周りと速さを合わせる、周りの鳥がいる方へ寄る、の一つずつで、速さと位置がどう変わるか見てね。',
    [['rule', '今回使う飛び方', {leave: '近すぎる鳥から離れる', align: '周りと速さを合わせる', collect: '周りの鳥がいる方へ寄る'}]],
    ({rule}) => {
      const result = fly(initial, 3, rule);
      return [['鳥の並び', birds.join('、')], ['変更後の速さ', heading(result)], ['一回飛んだ位置', positions(result)]];
    }, [{rule: 'leave'}, {rule: 'align'}, {rule: 'collect'}], ({rule}) => birdPicture(fly(initial, 3, rule))),
  measurement('速さを合わせる飛び方だけを使います。全員が鐘の前の記録を見る場合と、先に飛んだ鳥の新しい記録を次の鳥が読む場合で、同じ一回でも位置が変わるか調べよう。',
    [['timing', '見る記録', {same: '鐘が鳴る前の記録を全員に渡す', serial: '飛んだ鳥から記録を書き換える'}]],
    ({timing}) => {
      const result = fly(initial, 3, 'align', timing);
      return [['新しい速さ', heading(result)], ['一回飛んだ位置', positions(result)]];
    }, [{timing: 'same'}, {timing: 'serial'}]),
  measurement('三つの飛び方を合わせ、同じ位置から三回飛ばします。見える距離を変えた場合と、近い鳥から離れる力を強くした場合で、鳥と鳥の間がどう変わるか見てね。',
    [['range', '見える距離', {2: '2目盛り', 4: '4目盛り'}], ['strength', '距離を取る力', {soft: 'ふつう', strong: '強くする'}]],
    ({range, strength}) => {
      let flock = initial;
      return [1, 2, 3].map(tick => {
        flock = fly(flock, Number(range), 'all', 'same', strength === 'strong' ? 1.5 : .75);
        const sorted = flock.map(bird => bird.x).sort((a, b) => a - b);
        const distance = Math.min(sorted[1] - sorted[0], sorted[2] - sorted[1]);
        return ['鐘' + tick, '位置 ' + positions(flock) + '／一番近い二羽の間 ' + display(distance)];
      });
    }, [{range: 2, strength: 'soft'}, {range: 4, strength: 'soft'}, {range: 4, strength: 'strong'}]),
]);

const colors = {red: '赤', blue: '青'};
const lamps = {red, blue};
const payoff = (a, b) => Number(a === b);
function studyLamps(firstTry, lateTry = 'no', switchAt = 5) {
  const a = {red: 0, blue: 0}, b = {red: 0, blue: 0};
  const preferred = (scores, fallback) =>
    scores.red === scores.blue ? fallback : scores.red > scores.blue ? 'red' : 'blue';
  const history = [];
  for (let round = 1; round <= 4; round++) {
    const explore = (round === switchAt && lateTry === 'once') || (round >= switchAt && lateTry === 'twice');
    const left = explore ? 'blue' : preferred(a, 'red');
    const right = round >= switchAt ? 'blue' : round === 1 && firstTry === 'yes' ? 'red' : preferred(b, 'blue');
    const score = payoff(left, right);
    a[left] += (score - a[left]) / 2;
    b[right] += (score - b[right]) / 2;
    history.push(['試し' + round, colors[left] + '・' + colors[right] + 'で' + score + '点']);
  }
  return [...history, ['一体目が赤につけた目盛り', display(a.red)], ['一体目が青につけた目盛り', display(a.blue)]];
}
const alignment = changingConditions([
  measurement('二体の人形は、同じ色を選べばどちらも1点、違う色なら0点です。一体目は赤を選びます。二体目の灯りだけ替え、二体に入る点を確かめよう。',
    [['other', '二体目の灯り', colors]], ({other}) => [['二体に入る点', payoff('red', other) + '点ずつ']],
    [{other: 'red'}, {other: 'blue'}], ({other}) => swatches([red, lamps[other]], '一体目と二体目が選んだ灯り')),
  measurement('人形は、選んだ色の目盛りをもらった点へ半分ずつ近づけ、次は高い方を選びます。同点なら一体目は赤、二体目は青。二体目が最初の一回だけ赤を試す場合と比べよう。',
    [['trial', '二体目の最初の一回', {no: '同点の決まりのまま', yes: '赤を試す'}]],
    ({trial}) => studyLamps(trial), [{trial: 'no'}, {trial: 'yes'}]),
  measurement('最初の二回は、二体とも赤でそろいました。三回目から二体目はいつも青を出します。一体目が目盛りに従う場合、青を一回試す場合、二回続けて試す場合で比べよう。',
    [['trial', '三回目からの一体目', {no: '今までの目盛りで選ぶ', once: '青を一回試す', twice: '青を二回試す'}]],
    ({trial}) => studyLamps('yes', trial, 3), [{trial: 'no'}, {trial: 'once'}, {trial: 'twice'}]),
]);

export const workshopTeamAndFlockExperiments = {
  'workshop-assign-roles-for-shared-cargo-and-compare-a-competing-claim': crew,
  'workshop-update-every-bird-from-the-same-neighbor-snapshot': flockFlight,
  'workshop-learn-to-pick-the-same-lamp-while-the-other-helper-learns-too': alignment,
};
