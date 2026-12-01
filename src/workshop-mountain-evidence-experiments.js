import {changingConditions, measurement} from './workshop-measurements.js';
import {colorGrid} from './workshop-graphics-experiments.js';

const percent = value => (100 * value).toFixed(2).replace(/\.?0+$/, '') + '%';

function bars(values, caption) {
  const cells = values.flatMap(value => Array.from({length: 10}, (_, index) =>
    index < Math.round(value * 10) ? [47, 113, 121] : [229, 223, 199]));
  return colorGrid(cells, 10, caption, 14);
}

const reasons = ['鐘を鳴らす時刻が違った', '霧で合図が見えなかった', '見張りが持ち場を外していた'];
const counts = [8, 7, 5];
const fits = [1, .7, .2];
const causeScores = sheet => sheet === 'past' ? counts.map(count => count / 20) : fits;
const subset = ['subset', '調べる札', {fogOrLookout: '霧か見張り', time: '鐘の時刻だけ'}];
const fog = changingConditions([
  measurement('合図が届かなかった理由が札に三つあります。前の記録20回を数えた表と、今回の手掛かりにどれだけ合うかを記した表を比べよう。',
    [['sheet', '開く帳面', {past: '以前の記録20回', clues: '今回の手掛かり'}]],
    ({sheet}) => causeScores(sheet).map((value, index) => [reasons[index], percent(value)]),
    [{sheet: 'past'}, {sheet: 'clues'}],
    ({sheet}) => bars(causeScores(sheet), '上から鐘の時刻、霧、見張りの札')),
  measurement('今度は「霧か見張り」の二枚と、鐘の時刻の一枚を比べます。以前の記録をまとめるときと、今回の手掛かりを読むときで数字はどう変わるかな。',
    [subset], ({subset}) => {
      const selected = subset === 'time' ? [0] : [1, 2];
      const other = fits.filter((_, index) => !selected.includes(index));
      return [
        ['以前の記録に占める割合', percent(selected.reduce((total, index) => total + counts[index], 0) / 20)],
        ['選んだ札のうち手掛かりに最も合う度合い', percent(Math.max(...selected.map(index => fits[index])))],
        ['選ばなかった札を退けられる度合い', percent(1 - Math.max(...other))],
      ];
    }, [{subset: 'fogOrLookout'}, {subset: 'time'}]),
  measurement('明日の霧の見込みは、同じ空模様だった10日の記録から出します。いまの霧の濃さは別の物差しです。60歩先までと20歩先まで見える場合を比べよう。',
    [['distance', 'いま見える距離', {60: '60歩', 20: '20歩'}]], ({distance}) => [
      ['明日、霧が出る見込み', percent(4 / 10)],
      ['いまの眺めが「濃い霧」に当てはまる度合い', percent(1 - Number(distance) / 100)],
    ], [{distance: 60}, {distance: 20}]),
]);

function isOpen(path, arrows, observed) {
  const children = node => arrows.filter(([from]) => from === node).map(([, to]) => to);
  const reachesObservation = node => observed.includes(node) || children(node).some(reachesObservation);
  return path.slice(1, -1).every((node, index) =>
    children(path[index]).includes(node) && children(path[index + 2]).includes(node)
      ? reachesObservation(node)
      : !observed.includes(node));
}

const fork = ['F→A', 'F→B'];
const chain = ['A→X', 'X→C'];
const join = ['A→X', 'B→X', 'X→C'];
const whole = ['A→X', 'B→X', 'X→C', 'D→C', 'C→E'];
const arrowsOf = links => links.map(link => link.split('→'));
const condition = ['seen', '記録を開く場所', {none: 'まだ開かない', middle: '途中の一か所'}];
const firstPath = ({shape, seen}) => {
  const isFork = shape === 'fork';
  return isOpen(isFork ? ['A', 'F', 'B'] : ['A', 'X', 'C'],
    arrowsOf(isFork ? fork : chain), seen === 'none' ? [] : [isFork ? 'F' : 'X']);
};
const pathLabel = open => ['端の灯りを結ぶ道筋', open ? '通る' : '閉じる'];

const lamps = changingConditions([
  measurement('紐の形を取り替え、途中の記録を閉じたり開いたりします。端にある二つの灯りの、どちらかがもう一方の手掛かりになるか見てね。',
    [['shape', '紐の結び方', {fork: 'A←F→B', chain: 'A→X→C'}], condition],
    row => [pathLabel(firstPath(row))],
    [{shape: 'fork', seen: 'none'}, {shape: 'fork', seen: 'middle'},
      {shape: 'chain', seen: 'none'}, {shape: 'chain', seen: 'middle'}],
    row => bars([firstPath(row) ? 1 : 0], '道筋が通ると青く光る帯')),
  measurement('今度は A→X←B と、X→C の紐です。記録を開く場所を変え、A と B の間の道筋を見てね。',
    [['seen', '記録を開く場所', {none: 'まだ開かない', X: '紐が集まる X', C: 'その先の C'}]],
    ({seen}) => [pathLabel(isOpen(['A', 'X', 'B'], arrowsOf(join), seen === 'none' ? [] : [seen]))],
    [{seen: 'none'}, {seen: 'X'}, {seen: 'C'}]),
  measurement('紐は A→X、B→X、X→C、D→C、C→E。A、B の記録は開いてあります。C と D も開き、まだ X の判断に役立つ未開封の記録が残るか見てね。',
    [['child', 'Cの記録', {shut: '閉じたまま', open: '開く'}],
      ['other', 'Dの記録', {shut: '閉じたまま', open: '開く'}]],
    ({child, other}) => {
      const observed = ['A', 'B'];
      if (child === 'open') observed.push('C');
      if (other === 'open') observed.push('D');
      return [['まだ手掛かりになる未開封の記録',
        ['C', 'D', 'E'].filter(end => !observed.includes(end) &&
          isOpen(end === 'C' ? ['X', 'C'] : ['X', 'C', end], arrowsOf(whole), observed)).join('、') || 'なし']];
    }, [{child: 'shut', other: 'shut'}, {child: 'open', other: 'shut'}, {child: 'open', other: 'open'}]),
]);

// Represent each combination by its expected count in 10,000 comparable mornings.
const weather = [
  {rain: true, mornings: 2500, wet: .8, misted: .6},
  {rain: false, mornings: 7500, wet: .2, misted: .1},
];
const sum = values => values.reduce((total, value) => total + value, 0);
function traces(wet, misted, rows = weather) {
  return rows.map(row => row.mornings * (wet ? row.wet : 1) * (misted ? row.misted : 1));
}
const lens = ({sky}) => weather.filter(row => sky === 'all' || row.rain === (sky === 'rain'));
function rainClues(rows) {
  const total = sum(rows.map(row => row.mornings));
  return [sum(traces(true, false, rows)) / total, sum(traces(false, true, rows)) / total,
    sum(traces(true, true, rows)) / total];
}

function bannerRates({middle, left}) {
  const colors = ['gold', 'blue'];
  const weights = (first, center, last) => (first === center ? 3 : 1) * (center === last ? 3 : 1);
  const rates = (centers, firsts) => {
    const lastWeights = colors.map(last => sum(firsts.flatMap(first => centers.map(center => weights(first, center, last)))));
    return lastWeights[0] / sum(lastWeights);
  };
  const centers = middle === 'covered' ? colors : [middle];
  return rates(centers, left === 'covered' ? colors : [left]);
}

const rain = changingConditions([
  measurement('地面を濡らし、窓を曇らせることがある雨。雨の日だけと、天気を問わず朝を集めたときで、二つの跡が同時に出る割合を比べよう。',
    [['sky', '帳面に入れる朝', {all: 'すべての朝', rain: '雨の朝だけ', dry: '雨のない朝だけ'}]],
    row => {
      const [wet, misted, both] = rainClues(lens(row));
      return [['地面が濡れる割合', percent(wet)], ['窓が曇る割合', percent(misted)],
        ['二つの割合の掛け算', percent(wet * misted)], ['二つの跡がそろう割合', percent(both)]];
    }, [{sky: 'all'}, {sky: 'rain'}, {sky: 'dry'}],
    row => bars(rainClues(lens(row)), '上から濡れた地面、曇った窓、両方の割合')),
  measurement('朝の見張り帳を絞り、雨が降った朝の割合を出します。地面だけを見たときと、窓の跡も分かったときを比べよう。',
    [['wet', '地面', {unknown: 'まだ見ない', found: '濡れていた'}],
      ['misted', '窓', {unknown: 'まだ見ない', found: '曇っていた'}]],
    ({wet, misted}) => {
      const matching = traces(wet === 'found', misted === 'found');
      return [['跡が一致する雨の朝', matching[0] + '回'], ['跡が一致する雨のない朝', matching[1] + '回'],
        ['同じ跡が出た朝のうち雨だった割合', percent(matching[0] / sum(matching))]];
    }, [{wet: 'unknown', misted: 'unknown'}, {wet: 'found', misted: 'unknown'}, {wet: 'found', misted: 'found'}]),
  measurement('横に並ぶ三枚の旗のうち、隣どうしが同じ色になる組は三倍出やすくなります。真ん中を伏せたときと金色だと分かったとき、左の色を変え、右が金色になる割合を比べよう。',
    [['middle', '真ん中の旗', {covered: '色を伏せる', gold: '金色'}],
      ['left', '左の旗', {gold: '金色', blue: '青色'}]],
    row => [['右が金色の割合', percent(bannerRates(row))]],
    [{middle: 'covered', left: 'gold'}, {middle: 'covered', left: 'blue'},
      {middle: 'gold', left: 'gold'}, {middle: 'gold', left: 'blue'}]),
]);

export const workshopMountainEvidenceExperiments = {
  'workshop-choose-which-kind-of-uncertainty-the-mountain-record-describes': fog,
  'workshop-close-or-open-an-evidence-path-before-reading-the-lamps': lamps,
  'workshop-infer-a-hidden-cause-and-compare-two-probabilistic-graph-types': rain,
};
