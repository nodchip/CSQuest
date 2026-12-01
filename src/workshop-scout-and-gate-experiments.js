import {changingConditions, measurement} from './workshop-measurements.js';
import {colorGrid} from './workshop-graphics-experiments.js';

const lit = [61, 117, 130];
const blank = [227, 219, 197];
const warning = [193, 119, 58];
const strip = (colors, caption) => colorGrid(colors, colors.length, caption, 36);
const count = (rows, condition) => rows.filter(condition).length;

const roads = {east: '東の道', west: '西の道'};
const route = ['route', '荷を運ぶ道', roads];
const trips = ['trips', '追加で荷を運ぶ回数', {1: '1回', 3: '3回'}];
const previous = {east: [8, 10], west: [2, 3]};
const newTrips = {east: [false, true, false], west: [true, true, true]};
function runDeliveries(road, total) {
  const attempts = newTrips[road].slice(0, Number(total));
  const [arrived, sent] = previous[road];
  return {attempts, arrived: arrived + count(attempts, Boolean), sent: sent + attempts.length};
}
const samples = [
  {stones: 1, label: '近道', choice: 'short', points: 4},
  {stones: 2, label: '近道', choice: 'long', points: 1},
  {stones: 6, label: '遠回り', choice: 'short', points: 2},
  {stones: 7, label: '遠回り', choice: 'long', points: 5},
];
function trainingReadings(mode) {
  if (mode === 'example') {
    const closest = samples.reduce((a, b) => Math.abs(a.stones - 3) <= Math.abs(b.stones - 3) ? a : b);
    return ['石が3個の道に付ける札', closest.label];
  }
  if (mode === 'shape') {
    const sorted = samples.map(row => row.stones).sort((a, b) => a - b);
    const split = sorted.slice(1).reduce((best, value, index) =>
      value - sorted[index] > sorted[best] - sorted[best - 1] ? index + 1 : best, 1);
    return ['いちばん広い間隔で分けた組', sorted.slice(0, split).join('、') + ' ／ ' + sorted.slice(split).join('、')];
  }
  const results = samples.filter(sample => sample.choice === 'short').map(sample => sample.points);
  return ['近道を選んだ便で得た点の平均', String(results.reduce((total, value) => total + value, 0) / results.length)];
}
const apprentice = changingConditions([
  measurement('東は10回中8回、西は3回中2回、荷が届いた記録があります。どちらかに追加の便を出し、選んだ道の記録だけを足そう。西の道は少ない記録で割合を出しているので、1回と3回でどう変わるか見てね。',
    [route, trips], ({route, trips}) => {
      const result = runDeliveries(route, trips);
      const other = route === 'east' ? 'west' : 'east';
      return [['追加の便', result.attempts.map(arrived => arrived ? '届いた' : '届かなかった').join('、')],
        [roads[route] + 'で届いた便', result.arrived + ' / ' + result.sent],
        [roads[other] + 'で届いた便', previous[other].join(' / ') + 'のまま']];
    }, [{route: 'east', trips: 1}, {route: 'west', trips: 1}, {route: 'west', trips: 3}],
    ({route, trips}) => strip(runDeliveries(route, trips).attempts.map(result => result ? lit : warning), '追加の便の結果')),
  measurement('今日の配達で1点もらいました。この手につけていた見込みは2点です。次に着く場所を変え、そこで見込める一番高い点の半分を今日の1点に足そう。目印をその合計に半分だけ近づけます。',
    [['place', '次に着く場所', {hub: '次の仕事がある広場', end: '仕事が終わる倉'}]], ({place}) => {
      const future = place === 'hub' ? Math.max(6, 3) : 0;
      const target = 1 + .5 * future;
      return [['その先で見込める最高の点', String(future)], ['近づける先の点', String(target)], ['新しい目印', String(2 + .5 * (target - 2))]];
    }, [{place: 'hub'}, {place: 'end'}]),
  measurement('道の石の数、見本に書かれた近道・遠回りの札、配達でもらった点を記録しています。見本の札を借りる、数の近い道をまとめる、自分が選んだ近道の点を数える、の三つを試そう。',
    [['mode', '使う記録', {example: '見本の札', shape: '石の数だけ', reward: '近道の便でもらった点'}]],
    ({mode}) => [trainingReadings(mode)], [{mode: 'example'}, {mode: 'shape'}, {mode: 'reward'}]),
]);

const reports = {
  oldBridge: {place: '橋', open: true, seen: 0, received: 13, source: '橋の見張り'},
  closedBridge: {place: '橋', open: false, seen: 10, received: 11, source: '橋の見張り'},
  ridge: {place: '峠', open: true, seen: 10, received: 11, source: '峠の見張り'},
  dispute: {place: '橋', open: true, seen: 10, received: 12, source: '橋にいた旅人'},
  verified: {place: '橋', open: false, seen: 15, received: 16, source: '橋の見張り'},
};
const roadStatus = report => report.open ? '通れる' : '閉まっている';
const newest = (entries, place, clock = 'seen') => {
  const rows = entries.filter(row => row.place === place);
  const latest = Math.max(...rows.map(row => row[clock]));
  return rows.filter(row => row[clock] === latest);
};
const logged = entries => entries.map(row => row.source + 'が' + row.place + 'を' + '9:' + String(row.seen).padStart(2, '0') + 'に確認').join('、');
function routeFromReports(entries, clock) {
  return ['橋', '峠'].find(place => {
    const candidates = newest(entries, place, clock);
    return candidates.length > 0 && candidates.every(report => report.open);
  }) ?? '確認待ち';
}
const currentReports = [reports.closedBridge, reports.ridge];
const scouts = changingConditions([
  measurement('橋と峠は、同じ場所からは見えません。橋の見張りだけに頼む、峠の見張りだけに頼む、二人へ手分けして頼む場合で、どの道の知らせが届くか試そう。',
    [['ask', '知らせを頼む相手', {bridge: '橋の見張り', ridge: '峠の見張り', both: '二人に頼む'}]], ({ask}) => {
      const entries = currentReports.filter((_, index) => ask === 'both' || index === (ask === 'bridge' ? 0 : 1));
      return [['届いた知らせ', logged(entries)], ['通れると確かめた道', routeFromReports(entries)]];
    }, [{ask: 'bridge'}, {ask: 'ridge'}, {ask: 'both'}],
    ({ask}) => strip([ask === 'ridge' ? blank : warning, ask === 'bridge' ? blank : lit], '橋と峠から届いた知らせ')),
  measurement('閉鎖の知らせが先に届き、昔の「通れる」の知らせが後から届きました。届いた順と、実際に見た時刻の順で橋の札を更新し、どちらを選ぶことになるか試そう。',
    [['clock', '新しい知らせを選ぶ基準', {received: '届いた時刻', seen: '見張りが見た時刻'}]], ({clock}) => {
      const entries = [...currentReports, reports.oldBridge];
      const selected = newest(entries, '橋', clock)[0];
      return [['採用した橋の知らせ', roadStatus(selected) + '（見た時刻9:' + String(selected.seen).padStart(2, '0') + '）'],
        ['出発に使う道', routeFromReports(entries, clock)]];
    }, [{clock: 'received'}, {clock: 'seen'}]),
  measurement('橋を同じ時刻に見た二人の知らせが食い違いました。二枚を残して出発する場合と、橋の見張りに聞き直す場合で、橋の扱いと通れる道を確認しよう。',
    [['check', '橋の見張りに', {later: 'まだ聞き直さない', now: '渡る前に聞き直す'}]], ({check}) => {
      const entries = [...currentReports, reports.dispute, ...(check === 'now' ? [reports.verified] : [])];
      const bridge = newest(entries, '橋');
      const consistent = bridge.every(report => report.open === bridge[0].open);
      return [['橋の扱い', consistent ? roadStatus(bridge[0]) : '開閉の知らせが食い違う'],
        ['根拠にした橋の知らせ', logged(bridge)], ['確かめた道で進むなら', routeFromReports(entries)]];
    }, [{check: 'later'}, {check: 'now'}]),
]);

const gate = ['gate', '人形が見た門', {unknown: 'まだ見ていない', shut: '閉まっている', open: '開いている'}];
const key = ['key', '手元の鍵', {yes: 'ある', no: 'ない'}];
const rules = [
  {when: state => state.gate === 'unknown', name: '開閉を聞く'},
  {when: state => state.gate === 'shut' && state.key === 'yes', name: '鍵で門を開ける', next: {gate: 'open'}},
  {when: state => state.gate === 'open', name: '門を通って荷を届ける', next: {delivered: true}},
];
const matchingRules = state => rules.filter(rule => rule.when(state));
function gateTrial(observed, key) {
  const state = {gate: observed, key, delivered: false};
  const actions = [];
  while (!state.delivered) {
    const [rule] = matchingRules(state);
    if (!rule) break;
    actions.push(rule.name);
    if (!rule.next) break;
    Object.assign(state, rule.next);
  }
  return [
    ['人形の足取り', actions.join(' → ') || '使える決まりがない'],
    ['最後の様子', state.delivered ? '荷が届いた' : state.gate === 'unknown' ? '知らせを待つ' : '鍵がなく止まった'],
  ];
}
const gateHelper = changingConditions([
  measurement('人形には「荷を届ける」という役目を渡してあります。門の様子と鍵の有無を渡し、帳面にあることと、今使える作業札を比べよう。',
    [gate, key], ({gate, key}) => {
      const available = matchingRules({gate, key}).map(rule => rule.name);
      return [['渡した役目', '荷を届ける'], ['今使える作業札', available.join('、') || 'なし']];
    }, [{gate: 'unknown', key: 'yes'}, {gate: 'shut', key: 'yes'}, {gate: 'shut', key: 'no'}],
    ({gate, key}) => strip([gate === 'unknown' ? blank : warning, key === 'yes' ? lit : blank, lit], '門の知らせ、鍵、届け物の札')),
  measurement('門が閉まっていることを知らせた上で、人形を動かします。鍵を渡した場合と渡さない場合で、荷に何が起きるかな。',
    [key], ({key}) => gateTrial('shut', key), [{key: 'no'}, {key: 'yes'}]),
  measurement('東と西、二つの開いた門が候補です。どちらを使うか人形には決められません。橋の係に聞いて、道に荷が置いてない方へ進むようにしよう。',
    [['note', '係の知らせ', {none: 'まだ聞かない', east: '東の通り道は空いている', west: '西の通り道は空いている'}]], ({note}) => {
      const available = ['east', 'west'];
      const preferred = available.filter(id => id === note);
      return [['門の候補', '東門、西門'], ['人形の次の動き', preferred.length === 1
        ? (preferred[0] === 'east' ? '東門' : '西門') + 'を通って荷を届ける' : '決め手がなく止まる。係に道の様子を聞く']];
    }, [{note: 'none'}, {note: 'east'}, {note: 'west'}]),
  measurement('仕上げに、門が開いている、閉まっていて鍵がある、まだ様子が分からない、の三つを試そう。荷が届かない場合は、待っているものを読んでね。',
    [gate], ({gate}) => gateTrial(gate, 'yes'), [{gate: 'open'}, {gate: 'shut'}, {gate: 'unknown'}]),
]);

export const workshopScoutAndGateExperiments = {
  'workshop-learn-from-the-route-you-chose-before-choosing-again': apprentice,
  'workshop-let-two-scouts-collect-different-facts-for-one-courier': scouts,
  'workshop-assemble-a-soar-style-gate-helper-from-observations-and-rules': gateHelper,
};
