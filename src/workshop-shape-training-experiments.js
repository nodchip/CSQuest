import {tangentTrace} from './tangent-learning.js';
import {changingConditions, measurement} from './workshop-measurements.js';
import {colorGrid} from './workshop-graphics-experiments.js';

const ink = [55, 108, 145], warm = [201, 144, 65], paper = [232, 219, 190];
const sum = values => values.reduce((total, value) => total + value, 0);
const textNumber = value => String(Number(value.toFixed(5)));
const bars = (amounts, caption, width = 8) => colorGrid(amounts.flatMap((amount, row) =>
  Array.from({length: width}, (_, index) => index < amount ? [ink, warm][row % 2] : paper)), width, caption, 18);
const responses = {a: [1, 1], b: [1, -1]};
function pairedResponse(other) {
  return responses.a.map((value, i) => value * responses[other][i]);
}
const rate = ['rate', '一回に動かす幅', {small: '小さく動かす', large: '大きく動かす'}];
const tangent = changingConditions([
  measurement('二つの調整つまみがあります。Aの札と、もう一枚の札を差し込み、それぞれのつまみを少し動かしたときの反応を掛け合わせます。同じ方へ動く反応と、打ち消し合う反応を確かめよう。',
    [['other', 'Aと並べる札', {a: 'Aの札', b: 'Bの札'}]], ({other}) => {
      const products = pairedResponse(other);
      return [['つまみごとの積', products.join('、')], ['二つの積を足した数', String(sum(products))]];
    }, [{other: 'a'}, {other: 'b'}],
    ({other}) => colorGrid(pairedResponse(other).map(value => value > 0 ? ink : warm), 2, '二つのつまみの反応の向き', 37)),
  measurement('札を読んだときの数は、二つのつまみの値を掛けると出ます。初めはどちらも1、目標は2です。つまみを小さく一回動かし、最初の反応だけを使って見込んだ数と比べよう。',
    [['steps', '試す回数', {0: 'まだ動かさない', 1: '一回動かす'}]], ({steps}) => {
      const result = tangentTrace('small', Number(steps)).at(-1);
      return [['二つのつまみ', textNumber(result.a) + '、' + textNumber(result.b)],
        ['動かしたつまみから出た数', textNumber(result.actual)], ['最初の反応から見込んだ数', textNumber(result.linear)]];
    }, [{steps: 0}, {steps: 1}]),
  measurement('次は二回動かします。一回に動かす幅を変え、動かした後の反応と、最初の反応のまま見込んだ数を比べよう。',
    [rate], ({rate}) => {
      const result = tangentTrace(rate, 2).at(-1);
      return [['今の反応を掛けて足した数', textNumber(result.kernel)], ['最初の反応を掛けて足した数', String(result.frozenKernel)],
        ['動かしたつまみから出た数', textNumber(result.actual)], ['最初の反応から見込んだ数', textNumber(result.linear)]];
    }, [{rate: 'small'}, {rate: 'large'}]),
]);

const panels = {left: [3, 1], right: [1, 3], even: [2, 2]};
const panel = ['panel', '左と右の明るさ', {left: '左が3、右が1', right: '左が1、右が3', even: '左も右も2'}];
const restore = ([left, right], ratio) => [(left + right) * ratio, (left + right) * (1 - ratio)];
const error = (start, rewritten) => sum(start.map((value, i) => (value - rewritten[i]) ** 2));
const marks = changingConditions([
  measurement('二つの石の明るさを足し、一枚の札に写します。左が明るいとき、右が明るいとき、同じ明るさのときで、札に何が残るか比べよう。',
    [panel], ({panel}) => [['元の石', panels[panel].join('、')], ['札に写った数', String(sum(panels[panel]))]],
    [{panel: 'left'}, {panel: 'right'}, {panel: 'even'}],
    ({panel}) => bars(panels[panel], '上が左の石、下が右の石', 4)),
  measurement('一枚の札から二つの石の明るさを作り直します。半分ずつに分ける場合と、左へ多く分ける場合を試し、元の石との差を調べよう。',
    [panel, ['split', '数の分け方', {even: '半分ずつ', left: '左に四分の三'}]], ({panel, split}) => {
      const input = panels[panel];
      const reconstructed = restore(input, split === 'even' ? .5 : .75);
      return [['作り直した石', reconstructed.join('、')], ['それぞれの差を二乗して足した数', String(error(input, reconstructed))]];
    }, [{panel: 'left', split: 'even'}, {panel: 'even', split: 'even'},
      {panel: 'left', split: 'left'}, {panel: 'even', split: 'left'}]),
  measurement('五つの像を見比べます。一つだけ、右の石の光がわずかに欠けています。左右を別々に残す場合と、一枚に足してから半分ずつに戻す場合で、欠けた像を見つけられるか試そう。',
    [['keep', '像を札に写す方法', {sum: '一枚に足す', sides: '左右を別々に残す'}]], ({keep}) => {
      const inputs = [[2, 2], [2, 2], [2, 1.5], [2, 2], [2, 2]];
      const outputs = keep === 'sum' ? inputs.map(input => restore(input, .5)) : inputs;
      const spotted = outputs.filter(([left, right]) => left !== right).length;
      return [['明るさが左右で違うと分かった像', spotted + '体'],
        ['元との差を二乗して足した数の平均', textNumber(sum(inputs.map((input, i) => error(input, outputs[i]))) / inputs.length)]];
    }, [{keep: 'sum'}, {keep: 'sides'}]),
]);

const shapes = ['丸', '三角', '四角'];
const real = [2, 2, 2];
const runs = {one: [6, 0, 0], mixed: [2, 2, 2], rough: [2, 2, 2]};
const approval = drawn => real.map((count, i) => count / (count + drawn[i]));
const patterns = [
  [0, 1, 0, 1, 0, 1, 0, 1, 0], [0, 1, 0, 1, 0, 1, 1, 1, 1], [1, 1, 1, 1, 0, 1, 1, 1, 1],
];
function nextSample(draw) {
  const chances = approval(draw);
  const best = Math.max(...chances);
  return chances.flatMap((value, i) => value === best ? [i] : []);
}
function practiceShapes(style, steps) {
  const counts = [...runs[style]];
  for (let turn = 0; turn < steps; turn++) {
    const source = counts.indexOf(Math.max(...counts));
    const [chosen] = nextSample(counts);
    if (counts[source] > counts[chosen]) {
      counts[source]--;
      counts[chosen]++;
    }
  }
  return counts;
}
function generatedBatch(style) {
  return runs[style].flatMap((count, category) => Array.from({length: count}, (_, index) => {
    const outline = patterns[category];
    const faded = style === 'rough' && category > 0 && index === 0;
    return {category, marks: faded ? outline.map((value, offset) => offset < 3 ? 0 : value) : outline};
  }));
}
const style = ['style', '絵を作る仕掛け', {one: 'いつも丸を作る', mixed: '形を三つとも作る', rough: '形を三つとも作るが、二枚かすれる'}];
const examples = [10, 4, 16];
function classScores(fadeTraining, fadeExam) {
  const train = examples.flatMap((marks, index) =>
    (fadeTraining ? [marks, marks - 2 - index] : [marks]).map(value => ({index, marks: value})));
  const test = fadeExam ? [6, 0, 13] : [11, 5, 15];
  return test.map((marks, index) => {
    const nearest = train.reduce((best, current) =>
      Math.abs(current.marks - marks) < Math.abs(best.marks - marks) ? current : best);
    return nearest.index === index;
  });
}
const makers = changingConditions([
  measurement('模様を作る仕掛けと、手本かどうかを見分ける仕掛けを並べます。見分け役が手本に似ていると判断しやすい形で、多すぎる形を一枚入れ替えます。練習する前と二回練習した後を比べよう。',
    [['style', '初めに作った絵', {one: 'いつも丸を作る', mixed: '形を三つとも作る'}],
      ['steps', '絵を入れ替える回数', {0: 'まだ入れ替えない', 2: '二回入れ替える'}]], ({style, steps}) => {
      const counts = practiceShapes(style, Number(steps));
      return [['作った枚数（丸・三角・四角）', counts.join('、')], ['見分け役が手本とみなす割合', approval(counts).map(value => Math.round(100 * value) + '%').join('、')],
        ['次の一枚で試す形', nextSample(counts).map(i => shapes[i]).join('、')]];
    }, [{style: 'one', steps: 0}, {style: 'one', steps: 2}, {style: 'mixed', steps: 0}],
    ({style, steps}) => {
      const counts = practiceShapes(style, Number(steps));
      const tiles = patterns.map((pattern, i) => pattern.map(value => value && counts[i] ? ink : paper));
      return colorGrid(tiles[0].flatMap((_, i) => i % 3 === 0 ? tiles.flatMap(tile => tile.slice(i, i + 3)) : []),
        9, '左から丸、三角、四角の見本。作っていない形は空欄', 22);
    }),
  measurement('作った六枚を並べ、形の種類と輪郭が読める枚数を数えます。いつも丸のとき、三つの形がそろうとき、三つあるけれど二枚かすれたときを比べよう。',
    [style], ({style}) => {
      const batch = generatedBatch(style);
      const complete = batch.filter(({category, marks}) => marks.every((value, i) => value === patterns[category][i]));
      return [['形の種類', new Set(batch.map(shape => shape.category)).size + '種類'],
        ['輪郭が読める絵', complete.length + ' / ' + batch.length + '枚']];
    },
    [{style: 'one'}, {style: 'mixed'}, {style: 'rough'}]),
  measurement('別の仕掛けに、印の数が近い見本を探させます。くっきりした見本だけで覚えさせる場合と、かすれた見本を混ぜる場合で、練習に使っていない試験札の結果を比べよう。',
    [['train', '練習に使う見本', {clean: 'くっきりした見本だけ', mixed: 'かすれた見本を混ぜる'}],
      ['test', '試験で出す札', {clean: 'くっきりした札', faint: 'かすれた札'}]], ({train, test}) => {
      const result = classScores(train === 'mixed', test === 'faint');
      return [['読めた札', result.filter(Boolean).length + ' / 3枚'],
        ['読み違えた形', shapes.filter((_, i) => !result[i]).join('、') || 'なし']];
    }, [{train: 'clean', test: 'clean'}, {train: 'clean', test: 'faint'},
      {train: 'mixed', test: 'faint'}, {train: 'mixed', test: 'clean'}]),
]);

export const workshopShapeTrainingExperiments = {
  'workshop-compare-a-frozen-neural-tangent-with-a-changing-training-path': tangent,
  'workshop-compress-two-values-and-see-what-an-autoencoder-cannot-reconstruct': marks,
  'workshop-train-a-shape-generator-and-check-its-variety': makers,
};
