import {fullAdder, testAdder} from './adder.js';
import {shiftRegisterNext} from './shift-register.js';
import {hlsScheduleState} from './hls-schedule.js';
import {createInstructionTrial, tickInstruction} from './instruction-pipeline.js';
import {changingConditions, measurement} from './workshop-measurements.js';

const bits = {'0': '消灯（0）', '1': '点灯（1）'};
const wires = {p: 'XOR', sum: 'XOR', ab: 'AND', pc: 'AND', carry: 'OR'};
const readBits = text => [...text].map(Number);
const bin4 = value => (value & 15).toString(2).padStart(4, '0');
const ns = value => Number(value.toFixed(2)) + ' ns';

const circuit = [
  measurement('三つの入力灯を切り替えよう。点灯が一つ、二つ、三つのとき、この桁と次の桁に何が出るか比べます。',
    [['input', '入力 A・B・繰り上がり', {'001': '001', '011': '011', '111': '111', '000': '000', '100': '100', '101': '101', '010': '010', '110': '110'}]],
    ({input}) => {
      const {sum, carry} = fullAdder(wires, ...readBits(input));
      return [['この桁の出力', sum], ['次の桁への繰り上がり', carry]];
    }, [{input: '001'}, {input: '011'}, {input: '111'}]),
  measurement('二つの信号が一方では0、もう一方では1です。選ぶ位置を替えて、どの信号が届くか見よう。次は四つの灯りがある台で、選んだ番号だけを光らせます。',
    [['device', '計算台', {select: '二つの信号から一つ選ぶ台', decode: '四つの灯りから一つ点ける台'}],
      ['input', '番号の印', {'00': '00', '01': '01', '10': '10', '11': '11'}]],
    ({device, input}) => {
      const index = parseInt(input, 2);
      return device === 'select' ? [['届いた信号', [0, 1][index & 1]]] :
        [['四つの出力（番号0〜3）', Array.from({length: 4}, (_, n) => Number(n === index)).join('')]];
    }, [{device: 'select', input: '00'}, {device: 'select', input: '01'}, {device: 'decode', input: '10'}]),
  measurement('最初の板で「片方だけが点灯」を調べ、許可の灯りが点いたときだけ次の板へ通します。入力と許可を替え、どこで信号が止まるか確かめてね。',
    [['input', '二つの入力', {'01': '片方だけ点灯', '11': '両方点灯'}], ['enable', '許可の灯り', bits]],
    ({input, enable}) => {
      const [a, b] = readBits(input), first = a ^ b;
      return [['最初の板の出力', first], ['次の板の出力', first & Number(enable)]];
    }, [{input: '01', enable: 0}, {input: '01', enable: 1}, {input: '11', enable: 1}]),
  measurement('繰り上がりを出す部品を二種類試します。八通りの入力をまとめて流し、どの組み合わせで足し算と違う結果になるか調べよう。',
    [['gate', '繰り上がりの部品', {OR: 'いずれかで通す', AND: '両方のときだけ通す'}]],
    ({gate}) => {
      const failed = testAdder({...wires, carry: gate}).filter(row => !row.correct);
      return [['足し算と一致', (8 - failed.length) + ' / 8'],
        ['一致しなかった入力', failed.map(({a, b, c}) => '' + a + b + c).join('、') || 'なし']];
    }, [{gate: 'AND'}, {gate: 'OR'}]),
];

function runBench(value, steps) {
  let next = 0, register = 0, shelf = 0, carry = 0;
  const instructions = [
    () => { register = value; },
    () => { carry = Number(register + 5 > 15); register = (register + 5) & 15; },
    () => { shelf = register; },
    () => { if (register === 0) next = 6; },
  ];
  for (let i = 0; i < steps; i++) instructions[next++]();
  return {next, register, shelf, carry};
}
const benchTrace = (value, steps) => {
  const {next, register, shelf, carry} = runBench(value, steps);
  return [['次に読む札', next], ['作業の数', register], ['棚2にある数', shelf], ['繰り上がり', carry]];
};
const bench = [
  measurement('三つの記憶石をつなぎます。入力を点けた直後、鐘を一度鳴らしたあと、入力を消して二度目を鳴らしたあとで、光の場所を比べよう。',
    [['bells', '進める時点', {'0': '入力を点けた直後', '1': '一度目の鐘のあと', '2': '入力を消し、二度目の鐘のあと'}]],
    ({bells}) => {
      let state = [0, 0, 0];
      for (let i = 0; i < Number(bells); i++) state = shiftRegisterNext(state, Number(i === 0));
      return [['三つの記憶石', state.join(' → ')]];
    }, [{bells: 0}, {bells: 1}, {bells: 2}]),
  measurement('四桁の計算台で13と5を入れます。足す場合と、同じ桁が両方点いている灯りを調べる場合で、出力を比べよう。',
    [['work', '計算の札', {add: '足す', both: '同じ桁が両方点灯'}], ['right', '二つ目の数', {'5': '5', '1': '1'}]],
    ({work, right}) => {
      const b = Number(right), value = work === 'add' ? 13 + b : 13 & b;
      return [['四桁の灯り', bin4(value)], ['繰り上がり', work === 'add' ? Number(value > 15) : '加算時だけ']];
    }, [{work: 'add', right: 5}, {work: 'both', right: 5}]),
  measurement('数を置く、5を足す、棚に置く、次の札を決める。この順で試し、作業の数が0になる場合とならない場合の行き先を比べよう。',
    [['initial', '最初に置く数', {'13': '13', '11': '11'}], ['steps', '進める所', {'2': '足すまで', '3': '棚に置くまで', '4': '次の札を決めるまで'}]],
    row => benchTrace(Number(row.initial), Number(row.steps)),
    [{initial: 13, steps: 2}, {initial: 13, steps: 3}, {initial: 13, steps: 4}, {initial: 11, steps: 4}]),
  measurement('計算台を使う前に、置いた直後・足した直後・棚に置いたあとを別々に確かめよう。次の札が分かれるところも試してね。',
    [['steps', '止める場所', {'0': '初めの状態', '1': '13を置いたあと', '2': '5を足したあと', '3': '棚に置いたあと', '4': '次の札を決めたあと'}]],
    ({steps}) => benchTrace(13, Number(steps)), [0, 1, 2, 3, 4].map(steps => ({steps}))),
];

const stages = {logic: '入力と出力の検査', shape: '部品の組み立て', wiring: '部品の配置と配線', machine: '実機に載せる準備'};
function checkSignal({mapping, bell}) {
  const sequence = bell === 'first' ? [1, 0, 0] : [0, 1, 1];
  let first = 0, second = 0;
  const observed = sequence.map(input => {
    [first, second] = [input, first];
    return mapping === 'right' ? second : 0;
  });
  return [['鐘ごとの読み取り', observed.join(' → ')], ['最後の読み取り', observed.at(-1)],
    ['調べた番地', mapping === 'right' ? '0x20' : '0x21']];
}
const wiring = [
  measurement('設計図を渡す段階、部品を選ぶ段階、配線する段階で、何を渡せば作業が始まるか試そう。',
    [['stage', '頼む工程', stages], ['have', '渡す資料', {design: '設計図', parts: '部品と接続の一覧', report: '配線と測定の報告'}]],
    ({stage, have}) => {
      const required = {logic: 'design', shape: 'design', wiring: 'parts', machine: 'report'}[stage];
      const outcome = {logic: '入出力を照合', shape: '部品とつなぐ場所を決定', wiring: '配線と遅れを見積もる', machine: '基板で確認する項目を用意'}[stage];
      return [['工程', have === required ? outcome : '資料が足りず待機']];
    }, [{stage: 'logic', have: 'design'}, {stage: 'shape', have: 'design'}, {stage: 'wiring', have: 'design'}, {stage: 'wiring', have: 'parts'}, {stage: 'machine', have: 'report'}]),
  measurement('配線する前と後の見積もりを読みます。同じ速さでも、配線のあとで間に合わなくなることがあるか試してね。',
    [['phase', '測り台', {placed: '配置直後の見積もり', wired: '配線後の見積もり'}], ['speed', '目標の周波数', {'25': '25 MHz', '380': '380 MHz'}]],
    row => {
      const limit = row.phase === 'placed' ? 392.77 : 365.36;
      return [['この模型の見積もり上限', limit + ' MHz'], ['目標', Number(row.speed) <= limit ? '間に合う' : '間に合わない']];
    }, [{phase: 'placed', speed: 380}, {phase: 'wired', speed: 380}, {phase: 'wired', speed: 25}]),
  measurement('別の鐘で動く二つの台をつなぎ、警報を読みます。読み先を変えたり、警報を長く保ったりして、いつ信号が届くか確かめよう。',
    [['mapping', '読む入口', {right: '警報の番地 0x20', other: '隣の番地 0x21'}],
      ['bell', '送る側', {first: '一刻だけ点灯して消す', hold: '二刻にわたり点灯を保つ'}]],
    checkSignal, [{mapping: 'right', bell: 'first'}, {mapping: 'right', bell: 'hold'}, {mapping: 'other', bell: 'hold'}]),
  measurement('工房の基板で使う前に、置ける部品の数と外へ出す信号も点検しよう。設定を変えて、どの条件で作業が止まるか試してね。',
    [['space', '空いている置き場', {'12': '12か所', '20': '20か所'}],
      ['pins', '端子の準備', {automatic: '仮の端子', assigned: '基板に合わせた端子'}]],
    row => [['必要な部品の置き場', 14], ['点検', Number(row.space) < 14 ? '置き場が足りない' :
      row.pins === 'automatic' ? '基板の端子を確認する必要がある' : 'この模型の事前確認を通過。実機で測定する']],
    [{space: 12, pins: 'assigned'}, {space: 20, pins: 'automatic'}, {space: 20, pins: 'assigned'}]),
];

function exchange(mode, clocks) {
  let a = 3, b = 5;
  for (let i = 0; i < clocks; i++) {
    if (mode === 'same') [a, b] = [b, a];
    else { a = b; b = a; }
  }
  return [['Aの値', a], ['Bの値', b]];
}
const schedule = (mode, arrange) => {
  const actions = arrange === 'together' ? ['left', 'right', 'tick', 'sum', 'tick'] :
    ['left', 'tick', 'right', 'tick', 'sum', 'tick'];
  try {
    const state = hlsScheduleState(mode, actions);
    return [['終えた刻', state.cycles.length], ['二つの積の合計', state.completed.sum]];
  } catch (error) {
    if (!(error instanceof RangeError) || mode !== 'one' || arrange !== 'together') throw error;
    return [['工房の状況', '同じ刻に使える掛け算の台が足りない']];
  }
};
const planFields = [['count', '掛け算の台', {one: '1台', two: '2台'}], ['arrange', '積を作る順', {serial: '別々の刻', together: '同じ刻'}]];
const transfers = [
  measurement('二つの記憶石には3と5が書いてあります。一緒に写す場合と、手元で一つずつ上書きする場合で、鐘のあとに残る数を試してね。',
    [['mode', '写し方', {same: '先に両方を読み、鐘で一緒に写す', serial: '一つずつ上書きする'}], ['clocks', '鳴らす鐘', {'1': '一度', '2': '二度'}]],
    row => exchange(row.mode, Number(row.clocks)), [{mode: 'same', clocks: 1}, {mode: 'serial', clocks: 1}, {mode: 'same', clocks: 2}]),
  measurement('合図を待たずに灯りをつける線と、合図のときだけ記憶する線を比べよう。入力を点けて、鐘を鳴らす前と鳴らしたあとを試してね。',
    [['mode', 'つなぐ線', {direct: 'そのまま灯りへつなぐ', memory: '記憶石を通す'}], ['bell', '鐘', {'0': 'まだ鳴らさない', '1': '一度鳴らす'}]],
    ({mode, bell}) => [['入力の灯り', 1], ['出口の灯り', mode === 'direct' ? 1 : shiftRegisterNext([0, 0, 0], 1)[0] * Number(bell)]],
    [{mode: 'direct', bell: 0}, {mode: 'memory', bell: 0}, {mode: 'memory', bell: 1}]),
  measurement('二つの掛け算のあとに合計を出します。台が1台のときと2台のときで、同じ刻に仕事を置くとどうなるか試そう。',
    planFields, row => schedule(row.count, row.arrange),
    [{count: 'one', arrange: 'together'}, {count: 'one', arrange: 'serial'}, {count: 'two', arrange: 'together'}]),
  measurement('工房から「二刻以内に合計を」と頼まれました。台の数と仕事の置き方を替えて、依頼に間に合う場合を見つけよう。',
    [...planFields, ['limit', '締切', {'2': '二刻', '3': '三刻'}]],
    row => {
      const observation = schedule(row.count, row.arrange);
      return [...observation, ['締切', typeof observation[0][1] !== 'number' ? '予定を組み直す' :
        observation[0][1] <= Number(row.limit) ? '間に合う' : '間に合わない']];
    }, [{count: 'one', arrange: 'serial', limit: 2}, {count: 'two', arrange: 'together', limit: 2}]),
];

function instruction(mode) {
  let state = createInstructionTrial(mode);
  while (!state.done) state = tickInstruction(state);
  return [['青に残った数', state.blue], ['待ち', state.stalls], ['刻の合計', state.cycle]];
}
const signals = [
  measurement('信号が次の鐘までに届くか確かめよう。一続きの線と、途中で信号を受け取る石を置いた線を比べてね。',
    [['path', '信号の道', {whole: '一続きの線', split: '途中に記憶石を置く'}], ['clock', '鐘の間隔', {'3.2': '3.2 ns', '4.5': '4.5 ns'}]],
    row => {
      const delays = row.path === 'whole' ? [3.8] : [2.5, 1.3];
      const slow = Math.max(...delays) + 0.3 + 0.2;
      return [['必要な間隔', ns(slow)], ['次の鐘に', slow <= Number(row.clock) ? '間に合う' : '間に合わない']];
    }, [{path: 'whole', clock: 3.2}, {path: 'split', clock: 3.2}, {path: 'whole', clock: 4.5}]),
  measurement('0.9メートル先の測り台へ合図を送り、返事を待ちます。伝わる速さを変え、往復8ナノ秒の約束に間に合うか調べよう。',
    [['medium', '信号が通るもの', {fast: '光と同じ速さ', slow: '光の6割の速さ'}]],
    ({medium}) => {
      const oneWay = 0.9 / (0.299792458 * (medium === 'fast' ? 1 : 0.6));
      return [['片道', ns(oneWay)], ['往復', ns(oneWay * 2)], ['約束', oneWay * 2 <= 8 ? '間に合う' : '間に合わない']];
    }, [{medium: 'fast'}, {medium: 'slow'}]),
  measurement('最初の札で赤を2にします。次の札は赤に1を足して青に置きます。札を続けて流す方法を三通り試してね。',
    [['mode', '流し方', {unsafe: '待たずに流す', stall: '赤の記録を待つ', forward: 'できたての数を次へ渡す'}]],
    ({mode}) => instruction(mode), ['unsafe', 'stall', 'forward'].map(mode => ({mode}))),
  measurement('仕事が一つのときと、同じ仕事を三つ続けるときで、途中に記憶石を置く効果を比べよう。',
    [['path', '信号の道', {whole: '一段を4.5 nsで進む', split: '二段を3.2 nsずつで進む'}], ['jobs', '続けて流す仕事', {'1': '一つ', '3': '三つ'}]],
    row => {
      const length = row.path === 'whole' ? 1 : 2;
      const cycle = row.path === 'whole' ? 4.5 : 3.2;
      return [['最初の仕事が終わるまで', ns(length * cycle)], ['最後の仕事が終わるまで', ns((length + Number(row.jobs) - 1) * cycle)]];
    }, [{path: 'whole', jobs: 1}, {path: 'split', jobs: 1}, {path: 'whole', jobs: 3}, {path: 'split', jobs: 3}]),
];

export const workshopCircuitExperiments = {
  'workshop-build-a-circuit-that-follows-the-inputs': changingConditions(circuit),
  'workshop-build-a-clocked-calculation-bench': changingConditions(bench),
  'workshop-check-the-circuit-after-wiring': changingConditions(wiring),
  'workshop-prepare-two-transfers-for-one-clock': changingConditions(transfers),
  'workshop-wait-until-the-signal-can-arrive': changingConditions(signals),
};
