import {changingConditions, measurement} from './workshop-measurements.js';
import {colorGrid} from './workshop-graphics-experiments.js';

const showNumber = value => String(Number(value.toFixed(2)));
const blue = [50, 111, 141];
const cream = [235, 221, 192];
const ochre = [208, 143, 49];
const bar = (value, caption) => colorGrid(Array.from({length: 20}, (_, i) =>
  i < Math.round(20 * value) ? blue : cream), 20, caption, 10);

const stateOfBoat = ['state', '今の舟', {ready: 'すぐ出せる', worn: '整備が必要'}];
const work = ['action', '今日の仕事', {haul: '荷を運ぶ', repair: '舟を整備する'}];
const scores = {ready: {haul: 6, repair: 4}, worn: {haul: 0, repair: 1}};
const readyTomorrow = {haul: .25, repair: .75};
const lastDay = (state, adapt) => adapt ? Math.max(...Object.values(scores[state])) : scores[state].haul;
function nextDayValue(action, adapt) {
  const ready = readyTomorrow[action];
  return ready * lastDay('ready', adapt) + (1 - ready) * lastDay('worn', adapt);
}
const boats = changingConditions([
  measurement('渡し場では、今日済ませた仕事に点をつけます。荷を運ぶ日と舟を整備する日で、今日の点と翌日に舟を出せる見込みを比べよう。舟の傷みも切り替えられます。',
    [stateOfBoat, work], ({state, action}) => [['今日の点', scores[state][action] + '点'],
      ['翌日すぐ出せる見込み', readyTomorrow[action] * 100 + '%']],
    [{state: 'ready', action: 'haul'}, {state: 'ready', action: 'repair'},
      {state: 'worn', action: 'haul'}, {state: 'worn', action: 'repair'}],
    ({action}) => bar(readyTomorrow[action], '翌日すぐに舟を出せる見込み')),
  measurement('荷の受付は今日が最後です。明日の点は帳面に入りません。舟をすぐ出せるときと整備が必要なときで、今日の仕事を二つとも比べよう。',
    [stateOfBoat], ({state}) => [['荷を運ぶと', scores[state].haul + '点'], ['舟を整備すると', scores[state].repair + '点'],
      ['最後の日に多く点を取れる仕事', scores[state].haul > scores[state].repair ? work[2].haul : work[2].repair]],
    [{state: 'ready'}, {state: 'worn'}]),
  measurement('今は舟を出せます。受付が二日あるなら、明日できる仕事も点に入れます。今日の仕事を変え、明日は舟の具合を見て高い方の仕事を選んだときの合計を比べよう。',
    [work], ({action}) => {
      const next = nextDayValue(action, true);
      return [['今日の点', scores.ready[action] + '点'], ['翌日の平均点', showNumber(next) + '点'],
        ['二日を合わせた平均点', showNumber(scores.ready[action] + next) + '点']];
    }, [{action: 'haul'}, {action: 'repair'}]),
]);

const puppetNames = {reflex: '目の前の札で動く人形', paired: '止まる係と道を選ぶ係がいる人形', notes: '帳面を持つ人形'};
function courierTrial(style, sign) {
  const closed = sign === 'closed';
  const alternatives = ['門', '裏道'];
  if (style === 'reflex') return {route: [], result: closed ? '門の前で止まる' : '目の前の門を通る'};
  if (style === 'paired') {
    return {route: ['門'], result: closed ? '止まって道選びの係に知らせる' : '道順の札に従って門を通る'};
  }
  const route = alternatives.filter(next => !closed || next !== '門').slice(0, 1);
  return {route, result: route[0] === '門' ? '帳面を確かめて門を通る' : '帳面に閉鎖を書き、裏道を選ぶ'};
}
const signs = {none: 'まだ知らせがない', open: '見張りが通れると言う', shut: '見張りが通れないと言う'};
function bridgeBeliefs(report) {
  return ['open', 'shut'].filter(bridge => report === 'none' || bridge === report);
}
function runPuppet(priority, placed) {
  const clearAt = 3;
  const history = [];
  for (let bell = 1; bell <= clearAt; bell++) {
    const obstacle = placed === 'yes' && bell < clearAt;
    if (priority === 'plan' || !obstacle) {
      const result = obstacle ? '荷箱にぶつかる' : '配達へ進む';
      return [...history, result];
    }
    history.push('鐘' + bell + 'で待つ');
  }
  return history;
}
const puppets = changingConditions([
  measurement('三つの人形を同じ門に向かわせ、門が閉じたときの動きを比べよう。帳面を持つ人形は、門が開いているときにも試してね。',
    [['style', '試す人形', puppetNames], ['gate', '門', {closed: '閉じている', open: '開いている'}]], ({style, gate}) => {
      const {route, result} = courierTrial(style, gate);
      return [['門を前にした動き', result], ['道順の札', route.join(' → ') || '持っていない']];
    }, [{style: 'reflex', gate: 'closed'}, {style: 'paired', gate: 'closed'}, {style: 'notes', gate: 'closed'}, {style: 'notes', gate: 'open'}],
    ({style, gate}) => {
      const {route} = courierTrial(style, gate);
      return colorGrid([gate === 'closed' ? ochre : blue, style === 'paired' ? blue : cream,
        route.includes('裏道') ? blue : cream], 3, '門、道選びの係、裏道の札', 35);
    }),
  measurement('帳面を持つ人形は、橋が通れるかまだ知りません。見張りの知らせを渡し、人形があり得ると考える橋の様子を調べよう。',
    [['report', '人形に渡す知らせ', signs]], ({report}) => {
      const believed = bridgeBeliefs(report);
      return [['帳面に残る橋の様子', believed.map(state => state === 'open' ? '通れる' : '通れない').join('、')],
        ['人形の判断', believed.length === 2 ? 'どちらかまだ分からない' : believed[0] === 'open' ? '通れると考える' : '通れないと考える']];
    }, [{report: 'none'}, {report: 'open'}, {report: 'shut'}]),
  measurement('道順の札は先に進むよう指しています。目の前に荷箱が置かれ、三つ目の鐘で片づく場合を試します。道順を先にする場合と、目の前で止まる指図を先にする場合を比べよう。',
    [['priority', '先に聞く指図', {plan: '先に進む道順', stop: '目の前で止まる指図'}],
      ['placed', '一つ目と二つ目の鐘', {yes: '荷箱がある', no: '道は空いている'}]],
    ({priority, placed}) => [['人形の足取り', runPuppet(priority, placed).join(' → ')]],
    [{priority: 'plan', placed: 'yes'}, {priority: 'stop', placed: 'yes'}, {priority: 'stop', placed: 'no'}]),
]);

const routeCost = {short: {fog: 10, clear: 0}, long: {fog: 5, clear: 5}};
const fogChance = .6;
const routes = {short: '近道', long: '遠回り'};
const routeWeight = ({fog, clear}) => fogChance * fog + (1 - fogChance) * clear;
const mist = changingConditions([
  measurement('霧は十回に六回出ます。近道は霧だと十点分の手間、晴れていれば〇点。遠回りはどちらでも五点分です。見張りに聞かずに出るなら、どちらの道が平均して楽かな。',
    [['route', '出発する道', routes]], ({route}) => [['霧の日の手間', routeCost[route].fog + '点'],
      ['晴れの日の手間', routeCost[route].clear + '点'], ['一回あたりの平均の手間', routeWeight(routeCost[route]) + '点']],
    [{route: 'short'}, {route: 'long'}],
    ({route}) => bar(routeWeight(routeCost[route]) / 10, '霧の日と晴れの日を合わせた平均の手間')),
  measurement('見張りは霧があるか確かに知らせてくれます。聞いた後に道を替えるとき、聞いても遠回りするとき、見張りへの手間代が上がるときを試そう。',
    [['fee', '見張りへの手間代', {1: '1点分', 3: '3点分'}],
      ['response', '聞いた後の道', {adapt: '霧なら遠回り、晴れなら近道', fixed: 'いつも遠回り'}]],
    ({fee, response}) => {
      const weatherCosts = response === 'adapt'
        ? {fog: Math.min(routeCost.short.fog, routeCost.long.fog), clear: Math.min(routeCost.short.clear, routeCost.long.clear)}
        : routeCost.long;
      const total = Number(fee) + routeWeight(weatherCosts);
      const without = Math.min(...Object.values(routeCost).map(routeWeight));
      return [['聞いた後の道の手間', routeWeight(weatherCosts) + '点'], ['手間代を足した平均', total + '点'],
        ['聞かずに道を選ぶ場合と比べて', total < without ? '聞く方が少ない' : total > without ? '聞かない方が少ない' : '同じ']];
    }, [{fee: 1, response: 'adapt'}, {fee: 1, response: 'fixed'}, {fee: 3, response: 'adapt'}]),
  measurement('今度は渡し場で二日分の仕事を比べます。明日も必ず運ぶと決めた場合と、明日の舟の具合に合わせる場合です。今日運ぶ場合と整備する場合の両方で、二日分の仕事の点を確かめよう。',
    [work, ['tomorrow', '明日の仕事', {fixed: '舟の具合を見ずに運ぶ', adapt: '舟の具合を見て決める'}]],
    ({action, tomorrow}) => {
      const future = nextDayValue(action, tomorrow === 'adapt');
      return [['今日の点', scores.ready[action] + '点'], ['明日の平均点', showNumber(future) + '点'],
        ['二日分の平均点', showNumber(scores.ready[action] + future) + '点']];
    }, [{action: 'haul', tomorrow: 'fixed'}, {action: 'haul', tomorrow: 'adapt'},
      {action: 'repair', tomorrow: 'fixed'}, {action: 'repair', tomorrow: 'adapt'}]),
]);

export const workshopFerryHelperExperiments = {
  'workshop-plan-for-two-ferry-days-with-action-dependent-chances': boats,
  'workshop-choose-a-helper-that-can-react-and-remember': puppets,
  'workshop-pay-for-a-forecast-only-when-it-can-change-the-right-decision': mist,
};
