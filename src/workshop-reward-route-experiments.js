import {changingConditions, measurement} from './workshop-measurements.js';
import {colorGrid} from './workshop-graphics-experiments.js';
import {policyGradientProbability} from './policy-gradient.js';

const teal = [58, 119, 137], gold = [213, 153, 65], pale = [233, 221, 192];
const numeric = value => String(Number(value.toFixed(3)));
const chart = (counts, width, caption) => colorGrid(counts.flatMap((count, i) => Array.from({length: width},
  (_, j) => j < count ? [teal, gold][i % 2] : pale)), width, caption, 15);
const points = value => numeric(value) + '点';

const bags = ['A', 'B', 'C'];
function tickets(explore) {
  const wandering = Number(explore);
  return [15 - wandering, 0, 0].map(count => count + wandering / bags.length);
}
const gateAction = {cross: '橋を渡る', signal: '開ける合図を出す'};
const gateNames = {shut: '門が閉じている橋の手前', open: '門が開いている橋の手前', delivered: '橋の向こう'};
const stepBridge = (start, action) => {
  if (start === 'delivered') return {place: start, score: 0};
  if (action === 'signal') return {place: 'open', score: 0};
  return start === 'open' ? {place: 'delivered', score: 5} : {place: start, score: 0};
};
function compareBridgePlan(start, order) {
  let place = start, score = 0;
  for (const action of order) {
    const step = stepBridge(place, action);
    place = step.place;
    score += step.score;
  }
  return [gateNames[place], points(score)];
}
const exploration = changingConditions([
  measurement('袋は三つあります。今までの記録ではAが一番よく当たりました。選び方の札を15枚作り、決めた枚数だけ三つの袋へ同じ数ずつ配ります。その残りはAに置いて、どの袋が引かれやすいか確かめよう。',
    [['explore', '三つの袋に配り直す札', {0: '0枚', 3: '3枚', 15: '15枚'}]], ({explore}) =>
      tickets(explore).map((count, i) => [bags[i] + 'を選ぶ札', count + ' / 15枚']),
    [{explore: 0}, {explore: 3}, {explore: 15}],
    ({explore}) => chart(tickets(explore), 15, '上から袋A、B、Cを選ぶ札')),
  measurement('人形は橋の手前にいます。門が開いているかと、人形に何をさせるかを変えて、着く場所と得点を見てね。',
    [['gate', '橋の門', {shut: '閉じている', open: '開いている'}], ['action', '人形にさせること', gateAction]],
    ({gate, action}) => {
      const {place, score} = stepBridge(gate, action);
      return [['動いた後の場所と門', gateNames[place]], ['この手で得た点', points(score)]];
    }, [{gate: 'shut', action: 'cross'}, {gate: 'shut', action: 'signal'}, {gate: 'open', action: 'cross'}]),
  measurement('門は閉じています。橋の決まりを知る場合は、二手を出す前に帳面の上で結果を比べます。決まりを知らない場合は、まず人形に手を試させ、得た点だけで目印を動かそう。',
    [['method', '知らせを確かめる方法', {map: '橋の決まりから先を調べる', trial: '橋で二手を試す'}],
      ['first', '初めの手', gateAction]], ({method, first}) => {
      const order = [first, first === 'signal' ? 'cross' : 'signal'];
      if (method === 'map') {
        const result = compareBridgePlan('shut', order);
        return [['帳面で調べた行き先', result[0]], ['二手分の見込み', result[1]]];
      }
      let place = 'shut';
      const readings = order.map((action, i) => {
        const next = stepBridge(place, action);
        const estimate = next.score / 2;
        place = next.place;
        return ['試した手' + (i + 1), gateAction[action] + '、得た点 ' + points(next.score) + '、最初の目印を ' + numeric(estimate) + ' に直す'];
      });
      return [...readings, ['二手の後の場所', gateNames[place]]];
    }, [{method: 'map', first: 'cross'}, {method: 'map', first: 'signal'}, {method: 'trial', first: 'signal'}]),
]);

const choicesAtGate = {stop: 'その場で仕事を終える', move: '奥へ進む'};
const gateValues = (room, discount) => ({stop: 2, move: room * discount});
const farValue = 6;
function updateLook(history, discount) {
  let value = {door: 0, room: 0};
  for (let i = 0; i < history; i++) value = {door: Math.max(...Object.values(gateValues(value.room, discount))), room: farValue};
  return value;
}
const valueReadings = ({door, room}) => [['入口で見込める点', points(door)], ['奥で見込める点', points(room)]];
const bellman = changingConditions([
  measurement('入口には、ここで仕事を終えて2点を受け取る札と、何も受け取らず奥へ進む札があります。奥で終えると6点です。初めは奥も入口も見込みを0にして、奥の記録が入口に届くまでを追おう。',
    [['round', '帳面を書き直す回数', {0: 'まだ書き直さない', 1: '一回', 2: '二回'}]],
    ({round}) => valueReadings(updateLook(Number(round), .5)), [{round: 0}, {round: 1}, {round: 2}],
    ({round}) => {
      const {door, room} = updateLook(Number(round), .5);
      return chart([door, room], 6, '上が入口、下が奥から見込める点');
    }),
  measurement('奥で得られる6点のうち、今の帳面に何割を入れるかを変えます。今すぐ得る2点と、奥まで進んで得る点を比べよう。',
    [['discount', '奥でもらう点を今の帳面に入れる割合', {'0.25': '四分の一', '0.5': '半分'}]], ({discount}) => {
      const available = gateValues(farValue, Number(discount));
      return [['入口で終えると', points(available.stop)], ['奥へ進むと', points(available.move)],
        ['入口で選ぶ手', choicesAtGate[available.stop > available.move ? 'stop' : 'move']]];
    }, [{discount: .25}, {discount: .5}]),
  measurement('今の決まりでは、入口に着いたらそこで仕事を終えます。その決まりのまま点を数えた後、入口の札を見直した場合に何点になるか確かめよう。',
    [['rule', '入口で使う決まり', {hold: '先に決めた手を使う', improve: '点を比べて手を選び直す'}]], ({rule}) => {
      const values = gateValues(farValue, .5);
      const move = rule === 'improve' && values.move > values.stop;
      return [['入口で使う札', choicesAtGate[move ? 'move' : 'stop']],
        ...valueReadings({door: move ? values.move : values.stop, room: farValue})];
    }, [{rule: 'hold'}, {rule: 'improve'}]),
]);

const paints = ['blue', 'white'];
const gateColor = {blue: '青い扉', white: '白い扉'};
const expected = (p, reward) => p * reward.blue + (1 - p) * reward.white;
const rewardCase = {blue: {blue: 4, white: 1}, white: {blue: 1, white: 4}};
const chance = ['chance', '青い扉を選ぶ割合', {'0.25': '四分の一', '0.75': '四分の三'}];
const layouts = {
  practice: [{blue: 1, white: 0, route: 'blue'}, {blue: 0, white: 1, route: 'white'}],
  new: [{blue: 2, white: 1, route: 'blue'}, {blue: 2, white: 0, route: 'white'}],
};
function doorSigns(row) {
  const marks = paints.map(color => Math.max(0, row[color]));
  return {scores: marks.map(value => 1 + 3 * value), chances: [policyGradientProbability(marks[0] - marks[1]), policyGradientProbability(marks[1] - marks[0])]};
}
const stages = changingConditions([
  measurement('青い扉は4点、白い扉は1点です。青の札を増やすと、一回にもらう点の平均はどう変わるかな。',
    [chance], ({chance}) => [['青い扉を選ぶ割合', Number(chance) * 100 + '%'],
      ['一回にもらう平均点', points(expected(Number(chance), rewardCase.blue))]],
    [{chance: .25}, {chance: .75}],
    ({chance}) => chart([Number(chance) * 4, (1 - Number(chance)) * 4], 4, '上は青、下は白の扉を選ぶ札')),
  measurement('次は、どちらの扉の点が高いかを替えます。青を選ぶ割合は半分から始め、四分の一ずつ増やす場合と減らす場合で、平均点がどうなるか試そう。',
    [['reward', '4点を得られる扉', gateColor], ['direction', '青を選ぶ割合', {up: '増やす', down: '減らす'}]], ({reward, direction}) => {
      const scores = rewardCase[reward];
      const next = direction === 'up' ? .75 : .25;
      return [['変えた後の青の割合', next * 100 + '%'],
        ['平均点の変化', points(expected(.5, scores)) + ' → ' + points(expected(next, scores))],
        ['平均が上がるよう青の札を変えるなら', scores.blue > scores.white ? '増やす' : '減らす']];
    }, [{reward: 'blue', direction: 'up'}, {reward: 'blue', direction: 'down'},
      {reward: 'white', direction: 'up'}, {reward: 'white', direction: 'down'}]),
  measurement('二枚の扉の目印から、青と白に点をつける仕掛けと、その数から選びやすさを出す仕掛けがあります。練習した場所と、似た印でも通れる扉が違う場所で、二つの仕掛けを試そう。',
    [['output', '読み出すもの', {value: '行き先の点', policy: '選ぶ割合'}], ['layout', '調べる場所', {practice: '練習した場所', new: 'さらに先の場所'}]],
    ({output, layout}) => {
      const rows = layouts[layout];
      const readings = rows.map(row => doorSigns(row)[output === 'value' ? 'scores' : 'chances']);
      const selected = readings.map(([blue, white]) => blue >= white ? 'blue' : 'white');
      const hits = selected.filter((choice, i) => choice === rows[i].route).length;
      const amounts = readings[0];
      const text = output === 'value' ? amounts.map(points) : amounts.map(fraction => numeric(100 * fraction) + '%');
      return [['一か所目の青・白の数', text.join('、')], ['先に選びやすい扉', selected.map(color => gateColor[color]).join('、')],
        ['一番に選んだ扉が通れる場所', hits + ' / ' + rows.length]];
    }, [{output: 'value', layout: 'practice'}, {output: 'policy', layout: 'practice'},
      {output: 'policy', layout: 'new'}, {output: 'value', layout: 'new'}]),
]);

export const workshopRewardRouteExperiments = {
  'workshop-balance-exploration-and-exploitation-and-model-a-gate-state': exploration,
  'workshop-update-values-and-improve-a-policy-on-the-same-two-state-map': bellman,
  'workshop-use-expected-reward-to-improve-a-policy-and-handle-many-states': stages,
};
