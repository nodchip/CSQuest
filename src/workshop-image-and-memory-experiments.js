import {changingConditions, measurement} from './workshop-measurements.js';
import {colorGrid} from './workshop-graphics-experiments.js';
import {digitCard, digitCardLabels, readDigitCard} from './workshop-digit-model.js';

const ink = [57, 107, 145], gold = [211, 155, 76], paper = [233, 223, 197];
const sum = values => values.reduce((total, value) => total + value, 0);
const percent = value => Number((100 * value).toFixed(1)) + '%';
const digits = ['digit', '数字ごとの記録', {3: '3の札', 5: '5の札', 8: '8の札'}];
const weaken = pixels => pixels.map(value => Math.max(0, value - 6));
function gradeCards(thin) {
  return digitCardLabels.flatMap(label => Array.from({length: 30}, (_, index) => {
    const card = digitCard(label, index);
    return {label, guess: readDigitCard(thin ? weaken(card) : card, 'after').label};
  }));
}
const accuracy = rows => rows.filter(row => row.guess === row.label).length;
const reportGrade = rows => accuracy(rows) + ' / ' + rows.length + '枚';
const strokes = ['strokes', '試験札の線', {normal: '元のまま', thin: '薄い線が消えるようにする'}];
const handwriting = changingConditions([
  measurement('工房の道具は3・5・8の札で練習しました。別の書き手の試験札を読ませる場合と、先にその試験札と答えを控えておく場合を比べよう。',
    [['test', '試験前の答えの扱い', {unseen: '控えない', copied: '試験札と一緒に控える'}]], ({test}) => {
      const rows = gradeCards(false);
      const assessed = test === 'copied' ? rows.map(row => ({...row, guess: row.label})) : rows;
      return [['試験で読めた札', reportGrade(assessed)], ['この成績で確かめられること',
        test === 'copied' ? '控えた答えを返せる' : '練習に使っていない札での成績']];
    }, [{test: 'unseen'}, {test: 'copied'}],
    ({test}) => colorGrid([ink, test === 'copied' ? gold : paper], 2, '左は練習用の札、右は試験札の答えの控え', 40)),
  measurement('試験に使う札は同じまま、薄い線を削って読み直します。三種類を合わせた数と、手元で選んだ数字の数を比べよう。',
    [strokes, digits], ({strokes, digit}) => {
      const rows = gradeCards(strokes === 'thin');
      return [['三種類全部で読めた札', reportGrade(rows)], ['選んだ数字で読めた札', reportGrade(rows.filter(row => row.label === Number(digit)))]];
    }, [{strokes: 'normal', digit: 3}, {strokes: 'thin', digit: 3},
      {strokes: 'thin', digit: 5}, {strokes: 'thin', digit: 8}]),
  measurement('札の数字で荷の行き先を決めます。道具の読みどおり送る場合と、係が元の控えと照らして行き先を直す場合を比べよう。',
    [['review', '荷を出す前の確認', {auto: '道具が読んだ数字で送る', hand: '係が札を一枚ずつ控えと照らす'}]], ({review}) => {
      const rows = gradeCards(true);
      const checked = review === 'hand';
      const errors = rows.length - accuracy(rows);
      return [['係が読み直した札', (checked ? rows.length : 0) + '枚'], ['読み直して直した送り先', (checked ? errors : 0) + '件'],
        ['行き先を取り違えた荷', (checked ? 0 : errors) + '件']];
    }, [{review: 'auto'}, {review: 'hand'}]),
]);

const vertical = [[-1, 0, 1], [-2, 0, 2], [-1, 0, 1]];
const horizontal = vertical.map((_, column) => vertical.map(row => row[column]));
const values = {rise: [0, 0, 4], fall: [4, 0, 0], even: [4, 4, 4]};
const repeats = (row, times) => Array.from({length: times}, () => row);
function readWindow(image, weights, x, y) {
  return sum(weights.map((row, dy) => sum(row.map((weight, dx) => weight * image[y + dy][x + dx]))));
}
function scan(image, weights) {
  return image.slice(2).map((_, y) => image[0].slice(2).map((_, x) => readWindow(image, weights, x, y)));
}
const rowText = rows => rows.map(row => row.join('、')).join(' ／ ');
const square = [[0, 0, 0, 0, 0], [0, 4, 4, 4, 0], [0, 4, 4, 4, 0], [0, 4, 4, 4, 0], [0, 0, 0, 0, 0]];
const shifted = {left: [0, 0, 4, 4], right: [0, 0, 0, 4]};
const layers = changingConditions([
  measurement('明るさの境目を拾う窓を絵に当てます。右が明るい絵、左が明るい絵、一面が同じ明るさの絵で、窓の返す数を比べよう。',
    [['image', '窓の下の絵', {rise: '右が明るい', fall: '左が明るい', even: '同じ明るさ'}]],
    ({image}) => [['上・中・下の明るさ', rowText(repeats(values[image], 3))],
      ['窓が返した数', String(readWindow(repeats(values[image], 3), vertical, 0, 0))]],
    [{image: 'rise'}, {image: 'fall'}, {image: 'even'}],
    ({image}) => colorGrid(repeats(values[image], 3).flat().map(value => value ? gold : ink), 3, '窓の下の絵', 34)),
  measurement('絵の境目を一目盛り動かします。同じ窓を四か所に当て、四つの数と、その中で一番大きい数を比べよう。',
    [['edge', '境目を置く場所', {left: '左寄り', right: '右寄り'}]], ({edge}) => {
      const response = scan(repeats(shifted[edge], 4), vertical);
      return [['二段の反応', rowText(response)], ['四か所で一番大きい反応', String(Math.max(...response.flat()))]];
    }, [{edge: 'left'}, {edge: 'right'}]),
  measurement('縦横の窓を当てて、拾った線を組み合わせます。縦じまの見本と四角の見本では、次の段に残る線がどう違うかな。',
    [['shape', '調べる絵', {stripe: '縦じま', square: '四角'}]], ({shape}) => {
      const image = shape === 'square' ? square : repeats([0, 0, 4, 4, 0], 5);
      const responds = weights => scan(image, weights).flat().some(value => value !== 0);
      const upright = responds(vertical), across = responds(horizontal);
      return [['縦の境目', upright ? 'あり' : 'なし'], ['横の境目', across ? 'あり' : 'なし'],
        ['二つを組み合わせた印', upright && across ? '縦と横がそろう' : '縦だけ残る']];
    }, [{shape: 'stripe'}, {shape: 'square'}]),
]);

const sequences = {early: [2, 0, 0], late: [0, 2, 0]};
function remember(numbers) {
  let memory = 0;
  return numbers.map(value => (memory = memory / 2 + value));
}
const tokens = [{name: '前の名前札', score: 0, value: 4}, {name: '近くの動きの札', score: Math.log(3), value: 8},
  {name: 'まだ出していない札', score: Math.log(9), value: 20}];
function look(includeFuture) {
  const visible = tokens.slice(0, includeFuture ? 3 : 2);
  const weights = visible.map(token => Math.exp(token.score));
  return {visible, weights, output: sum(visible.map((token, i) => token.value * weights[i])) / sum(weights)};
}
const memory = changingConditions([
  measurement('旅の巻物の印を一枚ずつ読み、前の控えを半分にして今の印の数を足します。最初に2を置く場合と、二枚目に2を置く場合で、三枚読み終えたときの数を比べよう。',
    [['row', '印の並び', {early: '2、0、0', late: '0、2、0'}]],
    ({row}) => [['一枚読むごとの控え', remember(sequences[row]).join(' → ')]],
    [{row: 'early'}, {row: 'late'}],
    ({row}) => colorGrid(remember(sequences[row]).flatMap(value => Array.from({length: 4}, (_, i) =>
      i < value * 2 ? ink : paper)), 4, '上から一枚目、二枚目、三枚目を読んだ控え', 19)),
  measurement('今度は、前に出た札を別々に見返します。これから出る札を伏せる場合と、先に表にしてしまう場合で、合わせた数がどう変わるか試そう。',
    [['scope', '見返せる札', {past: 'もう出た札だけ', all: '先に出る札まで見せる'}]], ({scope}) => {
      const {visible, weights, output} = look(scope === 'all');
      return [['参照した札', visible.map(card => card.name).join('、')],
        ['札ごとの割合', weights.map(value => percent(value / sum(weights))).join('、')],
        ['札から合わせた数', String(Number(output.toFixed(2)))]];
    }, [{scope: 'past'}, {scope: 'all'}]),
  measurement('二つの仕掛けで、巻物の続きに付ける一語を作ります。前の控えを順に渡す方法と、札を見返す方法を試し、印の順を入れ替えるとどうなるか比べよう。',
    [['device', '使う仕掛け', {memory: '控えを順につなぐ', refer: '前の札を見返す'}],
      ['row', '印の並び', {early: '2、0、0', late: '0、2、0'}]], ({device, row}) => {
      const marks = sequences[row];
      const computed = device === 'memory' ? remember(marks).at(-1) : (marks[0] + 3 * marks[1]) / 4;
      return [['一語を決める手掛かり', String(computed)], ['巻物に足した語', computed >= .75 ? 'ともる' : '消える']];
    }, [{device: 'memory', row: 'early'}, {device: 'refer', row: 'early'},
      {device: 'memory', row: 'late'}, {device: 'refer', row: 'late'}]),
]);

export const workshopImageAndMemoryExperiments = {
  'workshop-check-real-handwriting-data-for-bias-at-each-decision-stage': handwriting,
  'workshop-read-a-convolution-filter-and-reuse-it-across-an-image': layers,
  'workshop-compare-recurrent-memory-causal-attention-and-generative-output': memory,
};
