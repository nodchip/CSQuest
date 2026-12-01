import {changingConditions, measurement} from './workshop-measurements.js';
import {colorGrid} from './workshop-graphics-experiments.js';

const blue = [69, 119, 151], ochre = [209, 152, 71], pale = [233, 220, 193];
const strip = (cells, caption) => colorGrid(cells, cells.length, caption, 35);
const samples = [{marks: 1, keeper: '門番'}, {marks: 2, keeper: '門番'}, {marks: 6, keeper: '書庫の係'},
  {marks: 7, keeper: '書庫の係'}];
const nearest = (rows, marks) => rows.reduce((a, b) => Math.abs(a.marks - marks) <= Math.abs(b.marks - marks) ? a : b);
function groupMarks(rows) {
  const sorted = rows.map(row => row.marks).sort((a, b) => a - b);
  const split = sorted.slice(1).reduce((best, marks, i) =>
    marks - sorted[i] > sorted[best] - sorted[best - 1] ? i + 1 : best, 1);
  return [sorted.slice(0, split), sorted.slice(split)].map(group => group.join('、')).join(' ／ ');
}
const ways = {labels: '届け先が書かれた見本', drawings: '名前のない図札', reward: '灯りを運んだ時の点'};
const routeReward = {forest: [0, 4], bridge: [1, 1]};
const knownRoads = {門: ['井戸', '広場'], 井戸: ['倉'], 広場: ['書庫'], 倉: ['書庫']};
function closestArchive() {
  const paths = [['門']];
  for (const path of paths) {
    if (path.at(-1) === '書庫') return path.join(' → ');
    paths.push(...(knownRoads[path.at(-1)] ?? []).map(next => [...path, next]));
  }
}
function fitThreshold(rows) {
  const guesses = rows.map(row => row.marks + .5);
  const mistakes = threshold => rows.filter(row => (row.marks < threshold ? '門番' : '書庫の係') !== row.keeper).length;
  return guesses.reduce((best, threshold) => mistakes(threshold) < mistakes(best) ? threshold : best);
}
const generated = {
  塔は: [{text: '青い', weight: 5}, {text: '白い', weight: 2}],
  青い: [{text: '灯りで', weight: 2}],
  白い: [{text: '灯りで', weight: 1}],
  灯りで: [{text: '輝く', weight: 3}],
};
function writeNotice(initialChoice) {
  const words = ['塔は'];
  for (let step = 0; step < 3; step++) {
    const choices = generated[words.at(-1)];
    const index = step === 0 && initialChoice === 'other' ? 1 : 0;
    words.push([...choices].sort((a, b) => b.weight - a.weight)[index].text);
  }
  return words;
}

const workshop = changingConditions([
  measurement('工房には届け先の見本、名前のない図、灯りを運んでもらった点があります。どの記録を机に広げるか選び、そこから何が分かるか確かめよう。',
    [['mode', '使う記録', ways]], ({mode}) => {
      if (mode === 'labels') return [['三つ印のある札を届ける先', nearest(samples, 3).keeper]];
      if (mode === 'drawings') return [['印の数が近い図札の組', groupMarks(samples)]];
      return Object.entries(routeReward).map(([road, scores]) => [
        road === 'forest' ? '森の道で得た点' : '橋の道で得た点', String(scores.reduce((total, points) => total + points, 0)),
      ]);
    }, [{mode: 'labels'}, {mode: 'drawings'}, {mode: 'reward'}],
    ({mode}) => strip(Object.keys(ways).map(key => key === mode ? blue : pale), '届け先、図、灯りを運んだ記録')),
  measurement('机の三つの仕掛けを動かそう。道の仕掛けは地図をたどり、仕分けは見本から分け目を探し、絵の仕掛けは一段ずつ印を読みます。',
    [['tool', '試す仕掛け', {map: '地図から道を探す', sorter: '見本から札を分ける', picture: '絵を何段かに分けて読む'}]],
    ({tool}) => {
      if (tool === 'map') return [['書庫までの道', closestArchive()]];
      if (tool === 'sorter') {
        const cut = fitThreshold(samples);
        return [['見本から決めた分け目', String(cut)], ['三つ印のある札', 3 < cut ? '門番' : '書庫の係']];
      }
      const tile = [[1, 1], [0, 1]];
      const pairSums = tile.map(row => row[0] + row[1]);
      const edges = pairSums.map(value => Math.max(0, value - 1));
      return [['一段目の横並びの印', pairSums.join('、')], ['二段目のそろった線', edges.join('、')],
        ['三段目で付けた札', edges.some(Boolean) ? '横線あり' : '横線なし']];
    }, [{tool: 'map'}, {tool: 'sorter'}, {tool: 'picture'}]),
  measurement('書きかけの「塔は」に、続く言葉を選んで一語ずつ足します。よく続く言葉と次によく続く言葉を試し、できた知らせを、塔の灯りを白だと記した見張り帳と照らそう。',
    [['word', '最初に足す言葉', {common: '候補の中でよく続く言葉', other: '次によく続く言葉'}]],
    ({word}) => {
      const sentence = writeNotice(word);
      return [['できた知らせ', sentence.join('')], ['見張り帳と照らした結果', sentence.includes('白い') ? '色が合う' : '帳面には白とある']];
    }, [{word: 'common'}, {word: 'other'}]),
]);

const patterns = {plain: value => value, square: value => value ** 2};
function findFits(rows, order, budget) {
  return order.slice(0, budget).filter(name => rows.every(([input, output]) => patterns[name](input) === output));
}
const guesses = changingConditions([
  measurement('見本は、名前札の0には0、1には1の光を返します。見本を読ませてから、0の札と2の札を二つの仕掛けに差し込み、返ってくる光の数を調べよう。',
    [['input', '差し込む札', {0: '0の札', 2: '2の札'}]], ({input}) => {
      const [plain, squared] = Object.values(patterns).map(predict => predict(Number(input)));
      return [['第一の仕掛け', String(plain)], ['第二の仕掛け', String(squared)], ['二つの予想', plain === squared ? '同じ' : '違う']];
    }, [{input: 0}, {input: 2}],
    ({input}) => strip(Object.values(patterns).map(predict => predict(Number(input)) === 4 ? ochre : blue), '二つの仕掛けが返した光')),
  measurement('川辺から、2の札で4つ光った記録が届きました。山の工房では2つ光ったそうです。使う記録と試す台数を変え、どちらが検査を通るか調べよう。',
    [['record', '読む見本', {old: '0と1だけ', added: '川辺で2を試した記録も読む', ridge: '山で2を試した記録も読む'}],
      ['search', '仕掛けを調べる順', {short: '第一だけ試す', both: '第一と第二を試す', reversed: '第二だけ試す'}]],
    ({record, search}) => {
      const rows = [[0, 0], [1, 1], ...(record === 'old' ? [] : [[2, record === 'added' ? 4 : 2]])];
      const order = search === 'reversed' ? ['square', 'plain'] : ['plain', 'square'];
      const fits = findFits(rows, order, search === 'both' ? 2 : 1);
      return [['記録に合った仕掛け', fits.map(name => name === 'plain' ? '第一' : '第二').join('、') || '見つからない']];
    }, [{record: 'old', search: 'both'}, {record: 'added', search: 'short'}, {record: 'added', search: 'both'},
      {record: 'ridge', search: 'both'}]),
  measurement('手順の札が止まるか、鐘の回数を決めて試します。四つ目で終わる札と、同じ動きを続ける札を使い、三つ目までの見張りで区別できるか調べよう。',
    [['script', '手順の札', {late: '四つ目の鐘で終わる札', repeat: '同じ動きを繰り返す札'}],
      ['budget', '見張る回数', {3: '三つ目まで', 5: '五つ目まで'}]],
    ({script, budget}) => {
      const observed = Array.from({length: Number(budget)}, (_, index) => index + 1);
      const stop = observed.find(tick => script === 'late' && tick === 4);
      return [['見張りの結果', stop ? '鐘4で終わった' : '見張った間は続いた。先は未確認']];
    }, [{script: 'late', budget: 3}, {script: 'repeat', budget: 3}, {script: 'late', budget: 5}]),
]);

const routeRule = (mend, gate) => {
  if (mend === 'yes') return ['つなぎ直しの印あり', '設備係'];
  if (gate === 'unknown') return ['つなぎ直しの印なし → 通り道が未確認', '確認の机'];
  return ['つなぎ直しの印なし → 通り道は' + (gate === 'open' ? '開いている' : '閉じている'),
    gate === 'open' ? '案内係' : '門番'];
};
const notices = [
  [{place: '門', opens: true}, {place: '倉', opens: false}],
  [{place: '倉', opens: true}, {place: '門', opens: false}],
];
const readingsOf = notice => notice.map(({place, opens}) => place + (opens ? 'を開ける' : 'は開けない')).join('、');
const shelf = [
  {mend: 'yes', gate: 'open', intended: '設備係', personal: false},
  {mend: 'no', gate: 'open', intended: '案内係', personal: false},
  {mend: 'no', gate: 'unknown', intended: '門番', personal: true},
];
const sorter = changingConditions([
  measurement('知らせを渡して、どの札を読んで送り先を決めたかたどります。「つなぎ直し」の印と、通り道が開いているかを変えて試そう。',
    [['mend', 'つなぎ直しの印', {no: 'ない', yes: 'ある'}],
      ['gate', '通り道', {unknown: 'まだ確かめていない', open: '開いている', shut: '閉じている'}]], ({mend, gate}) => {
      const [trace, place] = routeRule(mend, gate);
      return [['通った決まり', trace], ['送る先', place]];
    }, [{mend: 'no', gate: 'unknown'}, {mend: 'yes', gate: 'unknown'},
      {mend: 'no', gate: 'open'}, {mend: 'no', gate: 'shut'}],
    ({mend, gate}) => strip([mend === 'yes' ? blue : pale, gate === 'unknown' ? ochre : blue], 'つなぎ直しの印と通り道の札')),
  measurement('門と倉を扱う二枚の伝言があります。言葉の数だけ残す場合と、「開ける」がどちらにかかるか残す場合で、開ける場所を読み取れるか試そう。',
    [['method', '伝言から残すもの', {bag: '言葉の数', links: '場所と頼まれたことの組'}]],
    ({method}) => notices.flatMap((notice, index) => {
      const view = method === 'bag' ? [...notice.map(item => item.place), ...notice.map(item => item.opens ? '開ける' : '開けない')].sort().join('、')
        : readingsOf(notice);
      return [['札' + (index + 1) + 'に残ったもの', view],
        ['札' + (index + 1) + 'を読んで開ける場所', method === 'links' ? notice.find(item => item.opens).place : 'どちらか分からない']];
    }), [{method: 'bag'}, {method: 'links'}]),
  measurement('三枚の知らせを仕分けます。一枚には宛先を確かめるまで見せたくない私事が書いてあります。通り道が分からないとき、そのまま案内係へ回す場合と、確認の机で止める場合を比べよう。',
    [['rule', '通り道が分からない札', {forward: '開いているものとして回す', hold: '確認の机に残す'}]],
    ({rule}) => {
      let mistakes = 0, privateNotes = 0, held = 0;
      for (const note of shelf) {
        const [, destination] = routeRule(note.mend, note.gate === 'unknown' && rule === 'forward' ? 'open' : note.gate);
        if (destination === '確認の机') {
          held++;
        } else if (destination !== note.intended) {
          mistakes++;
          if (note.personal) privateNotes++;
        }
      }
      return [['違う係に渡った札', mistakes + '枚'], ['違う係に渡った私事の札', privateNotes + '枚'], ['送り先の確認を待つ札', held + '枚']];
    }, [{rule: 'forward'}, {rule: 'hold'}]),
]);

export const workshopLearningNoticesExperiments = {
  'workshop-choose-the-learning-style-and-tell-ai-from-deep-learning': workshop,
  'workshop-test-competing-hypotheses-and-know-when-a-prediction-cannot-be-guaranteed': guesses,
  'workshop-trace-a-readable-model-and-find-what-it-cannot-see': sorter,
};
