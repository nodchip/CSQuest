import {experimentFields} from './replay-workshop-trial.js';

const options = entries => Object.fromEntries(entries.map(([value, label]) => [value, label]));
const format = value => String(Number(value.toFixed(4)));
const numberOf = (row, key) => Number(row[key]);

export function measurement(prompt, fields, measure, required, illustrate) {
  return {prompt, fields, measure, required, illustrate};
}

export function changingConditions(scenes) {
  const missing = (stage, state) => scenes[stage].required.filter(expected => !state.trials.some(trial =>
    Object.entries(expected).every(([name, value]) => trial[name] === String(value))));

  return {
    prompts: scenes.map(scene => scene.prompt),
    start(stage) {
      return {
        values: Object.fromEntries(scenes[stage].fields.map(([name, , choices]) => [name, Object.keys(choices)[0]])),
        trials: [],
      };
    },
    controls(stage) {
      const {fields} = scenes[stage];
      return {
        [experimentFields]: fields.length > 1 ? {options: fields, values: state => state.values} : undefined,
        ...Object.fromEntries(fields.flatMap(([name, label, choices]) =>
          Object.entries(choices).map(([value, text]) => [name + ':' + value, label + '：' + text]))),
        run: 'この条件で試す',
      };
    },
    apply(state, action, stage) {
      if (action !== 'run') {
        const [name, value] = action.split(':');
        return [{...state, values: {...state.values, [name]: value}, readings: []}, '条件を変えました。'];
      }
      const scene = scenes[stage];
      const readings = scene.measure(state.values);
      const labels = scene.fields.map(([name, , choices]) => choices[state.values[name]]);
      const result = readings.map(([label, value]) => label + ' ' + value).join('、');
      const message = labels.join('・') + ' → ' + result;
      const summary = /[。！？]$/u.test(message) ? message : message + '。';
      const required=scene.required.some(expected=>Object.entries(expected).every(([name,value])=>state.values[name]===String(value)));
      const inputs=scene.fields.map(([, label],index)=>[label,labels[index]]);
      return [{...state, trials: [...state.trials, state.values], readings}, summary, {type:'measurement',required,inputs,readings}];
    },
    view(state, stage) {
      return [
        ...scenes[stage].fields.map(([name, label, choices]) => [label, choices[state.values[name]]]),
        ...(state.readings ?? []),
      ];
    },
    complete(stage, state) {
      return missing(stage, state).length === 0;
    },
    pending(stage, state) {
      return missing(stage, state).map(expected => scenes[stage].fields
        .filter(([name]) => Object.hasOwn(expected, name))
        .map(([name, label, choices]) => label + '：' + choices[expected[name]])
        .join('、'));
    },
    picture(stage, state) {
      return state.readings?.length ? scenes[stage].illustrate?.(state.values) : undefined;
    },
  };
}

export function orderedInterleavings(east,west){
  if(!east.length||!west.length)return [[...east,...west]];
  return [...orderedInterleavings(east.slice(1),west).map(rest=>[east[0],...rest]),
    ...orderedInterleavings(east,west.slice(1)).map(rest=>[west[0],...rest])];
}

export function playEvents(scenes) {
  const remaining = (stage,state) => Object.keys(scenes[stage].checks).filter(label=>!state.done.includes(label));
  const completed = (stage,state,event) => remaining(stage,state).filter(label=>scenes[stage].checks[label](event));
  return {
    prompts:scenes.map(scene=>scene.prompt),
    controls(stage){
      const scene=scenes[stage];
      if(scene.disclosure)return scene.controls;
      return {
        ...scene.controls,
        [experimentFields]:scene.fields?{options:scene.fields,values:state=>scene.values(state.event)}:undefined,
        run:'今の結果を記す',
      };
    },
    start:stage=>({event:scenes[stage].start(),done:[],show:false}),
    apply(state,action,stage){
      const scene=scenes[stage];
      if(action!=='run'){
        const event=scene.send(state.event,action);
        const checks=scene.disclosure?completed(stage,state,event):[];
        const done=checks.length?[...state.done,...checks]:state.done;
        const evidence=checks.length?{type:'check',checks,readings:scene.read(event)}:undefined;
        return [{...state,event,done,show:true},event.note,evidence];
      }
      const checks=completed(stage,state,state.event), readings=scene.read(state.event);
      return [{...state,done:[...state.done,...checks],show:true},readings.map(([key,value])=>key+' '+value).join('、'),{type:'check',checks,readings}];
    },
    complete:(stage,state)=>remaining(stage,state).length===0,
    pending:remaining,
    view:(state,stage)=>scenes[stage].read(state.event),
    disclosure:(stage,state)=>scenes[stage].disclosure?.(state.event),
    picture:(stage,state)=>state.show?scenes[stage].draw?.(state.event):undefined,
  };
}
export function followWith(first, second) {
  const split = first.prompts.length;
  return {
    prompts: [...first.prompts, ...second.prompts],
    start: stage => stage < split ? first.start(stage) : second.start(stage - split),
    controls: stage => stage < split ? first.controls(stage) : second.controls(stage - split),
    apply: (state, action, stage) => stage < split ? first.apply(state, action, stage) : second.apply(state, action, stage - split),
    view: (state, stage) => stage < split ? first.view(state, stage) : second.view(state, stage - split),
    complete: (stage, state) => stage < split ? first.complete(stage, state) : second.complete(stage - split, state),
    pending: (stage, state) => stage < split ? first.pending(stage, state) : second.pending(stage - split, state),
  };
}

function turnJoint(total, target) {
  let angle = 0, speed = 0, maximum = 0, clipped = false;
  for (let step = 0; step < 12; step++) {
    const request = 2 * (target - angle) - speed;
    const delivered = Math.max(-2, Math.min(2, request));
    clipped ||= request !== delivered;
    speed += (delivered / total) / 4;
    angle += speed / 4;
    maximum = Math.max(maximum, angle);
  }
  return [['最後の角度', format(angle)], ['最後の速さ', format(speed)],
    ['最も進んだ角度', format(maximum)], ['力の上限', clipped ? '達した' : '達していない']];
}

const joint = [
  measurement('荷を取り替え、回す力を4にそろえて腕の動き始めを比べよう。',
    [['load', '荷', options([[2, '軽い荷'], [4, '重い荷']])], ['push', '回す力', options([[2, '弱い力2'], [4, '強い力4']])]],
    row => [['動き始めの加速', format(numberOf(row, 'push') / numberOf(row, 'load'))]],
    [{load: 2, push: 4}, {load: 4, push: 4}]),
  measurement('目印まであと一目盛りのときに、静止中と回転中を比べよう。回転したまま目印を通るときも試してね。',
    [['gap', '目印まで', {'1': 'あと一目盛り', '0': '目印に着いた'}], ['speed', '腕の速さ', {'0': '止まっている', '1': '近づいている'}]],
    row => [['腕に加える力', format(2 * numberOf(row, 'gap') - numberOf(row, 'speed'))]],
    [{gap: 1, speed: 0}, {gap: 1, speed: 1}, {gap: 0, speed: 1}]),
  measurement('重い荷を付けたまま、近い目印と遠い目印へ動かそう。力の上限は2。試運転の最後の角度と速さを比べてね。',
    [['target', '目印', {'1': '近くの目印', '3': '遠くの目印'}], ['load', '荷', {'2': '軽い荷', '4': '重い荷'}]],
    row => turnJoint(numberOf(row, 'load'), numberOf(row, 'target')), [{target: 1, load: 4}, {target: 3, load: 4}]),
];

function poseByAxes(order, mark) {
  // A 90-degree turn around each axis, applied in the selected order.
  const turns = {x: ([x, y, z]) => [x, -z, y], y: ([x, y, z]) => [z, y, -x]};
  const vector = [...order].reduce((point, axis) => turns[axis](point), mark === 'beam' ? [0, 0, 1] : [1, 0, 0]);
  return [['目印の向き', '（' + vector.join(', ') + '）']];
}
const rotation = [
  measurement('灯りを二つの軸のまわりに直角ずつ回そう。同じ印を見ながら、軸を回す順だけ入れ替えて比べてね。',
    [['order', '回す順番', {xy: '横の軸から', yx: '縦の軸から'}], ['mark', '観察する印', {beam: '灯りの先', side: '側面の矢印'}]],
    row => poseByAxes(row.order, row.mark), [{order: 'xy', mark: 'beam'}, {order: 'yx', mark: 'beam'}]),
  measurement('灯りを350°から10°へ向けます。目盛りをそのままたどる場合と、境目を越えて短く回る場合で、途中の向きを比べよう。',
    [['route', '回り方', {raw: '目盛りをそのままたどる', short: '短い道を選ぶ'}], ['part', '観察する位置', {'0': '出発', '0.5': '半分', '1': '到着'}]],
    row => {
      const arc = row.route === 'raw' ? 10 - 350 : (10 - 350 + 540) % 360 - 180;
      return [['観察した向き', (350 + arc * numberOf(row, 'part') + 360) % 360 + '°'], ['回る角度', Math.abs(arc) + '°']];
    }, [{route: 'raw', part: 0.5}, {route: 'short', part: 0.5}]),
];

function spin(row) {
  const steps = numberOf(row, 'steps'), angle = 0.003;
  const [targetX, targetY] = [Math.cos(angle * steps), Math.sin(angle * steps)];
  let x = 1, y = 0;
  if (row.method === 'direct') {
    for (let step = 1; step <= steps; step++) {
      x = Math.fround(Math.cos(angle * step));
      y = Math.fround(Math.sin(angle * step));
    }
  } else {
    const cos = Math.fround(Math.cos(angle)), sin = Math.fround(Math.sin(angle));
    for (let step = 1; step <= steps; step++) {
      [x, y] = [Math.fround(x * cos - y * sin), Math.fround(y * cos + x * sin)];
      if (row.method === 'correct' && step % 256 === 0) {
        const length = Math.hypot(x, y);
        [x, y] = [Math.fround(x / length), Math.fround(y / length)];
      }
    }
  }
  return [['角度から向きを計算した回数', row.method === 'direct' ? steps : 1],
    ['長さのずれ', Math.abs(Math.hypot(x, y) - 1).toExponential(2)],
    ['位置のずれ', Math.hypot(x - targetX, y - targetY).toExponential(2)]];
}
const spinFields = [
  ['method', '回し方', {direct: '角度から毎回求める', repeat: '前の向きから進める', correct: '途中で長さを戻す'}],
  ['steps', '回数', {'64': '64回', '1024': '1024回'}],
];
const repeatedRotation = [
  measurement('同じ小さな回転を64回繰り返そう。角度から毎回求める場合と、前の向きから進める場合で、計算の回数とずれを比べてね。',
    spinFields, spin, [{method: 'direct', steps: 64}, {method: 'repeat', steps: 64}]),
  measurement('今度は1024回。前の向きから進めた場合と、ときどき矢印の長さを1に戻した場合で、ずれがどうなるか見よう。',
    spinFields, spin, [{method: 'repeat', steps: 1024}, {method: 'correct', steps: 1024}]),
];

const angles = [
  ['shoulder', '肩', {'0': '水平', '90': '真上'}],
  ['elbow', 'ひじ', {'0': 'まっすぐ', '90': '左へ直角', '-90': '右へ直角'}],
];
export function armPose(row, [inner, outer] = [1, 1]) {
  const shoulder = numberOf(row, 'shoulder') * Math.PI / 180;
  const forearm = shoulder + numberOf(row, 'elbow') * Math.PI / 180;
  const elbow = [inner * Math.cos(shoulder), inner * Math.sin(shoulder)];
  const hand = [elbow[0] + outer * Math.cos(forearm), elbow[1] + outer * Math.sin(forearm)];
  return {elbow, hand, readings: [['手先の位置', '（' + hand.map(format).join(', ') + '）']]};
}
export function touchesShelf(a, b) {
  const vector = [b[0] - a[0], b[1] - a[1]];
  const squaredLength = vector[0] ** 2 + vector[1] ** 2;
  const projection = ((1 - a[0]) * vector[0] - a[1] * vector[1]) / squaredLength;
  const along = Math.max(0, Math.min(1, projection));
  return Math.hypot(1 - a[0] - along * vector[0], a[1] + along * vector[1]) < 1e-8;
}
const arm = [
  measurement('肩とひじを動かし、腕を伸ばしたときと、手先が（1, 1）に届く二通りの曲げ方を試そう。',
    angles, row => armPose(row).readings, [{shoulder: 0, elbow: 0}, {shoulder: 0, elbow: 90}, {shoulder: 90, elbow: -90}]),
  measurement('棚は（1, 0）にあります。手先を（1, 1）に届かせる二通りを試して、棚に当たるほうを見つけよう。もっと遠い目印にも手を伸ばしてみてね。',
    [...angles, ['target', '目印', {near: '近く（1, 1）', far: '遠く（3, 0）'}]],
    row => {
      const {elbow, hand, readings} = armPose(row);
      const target = row.target === 'near' ? [1, 1] : [3, 0];
      const reach = Math.hypot(target[0] - hand[0], target[1] - hand[1]) < 1e-8;
      return [...readings, ['目印', reach ? '届いた' : Math.hypot(...target) > 2 ? '腕の長さでは届かない' : 'この曲げ方では届かない'],
        ['棚', touchesShelf([0, 0], elbow) || touchesShelf(elbow, hand) ? '腕が触れた' : '腕が触れなかった']];
    }, [{shoulder: 0, elbow: 90, target: 'near'}, {shoulder: 90, elbow: -90, target: 'near'}, {shoulder: 0, elbow: 0, target: 'far'}]),
  measurement('壺の重さは6。片方の指で7より強く押すと割れてしまいます。弱く、中くらい、強く持ったときの結果を比べよう。',
    [['force', '片方の指で押す力', {'5': '弱く押す5', '7': '中くらいで押す7', '9': '強く押す9'}]],
    row => {
      const force = numberOf(row, 'force'), support = 2 * 0.5 * force;
      return [['支えられる重さ', support], ['壺', force > 7 ? '割れた' : support < 6 ? '滑った' : '支えられた']];
    }, [{force: 5}, {force: 7}, {force: 9}]),
];

const cargo = [
  measurement('球の表面を境に、外側と内側で距離がどう変わるか、二つの印で測ろう。',
    [['mark', '測る印', {outside: '横1・高さ2・奥行き2', inside: '横1・高さ0・奥行き0'}]],
    row => {
      const distance = Math.hypot(1, row.mark === 'outside' ? 2 : 0, row.mark === 'outside' ? 2 : 0) - 2;
      return [['表面からの距離', (distance > 0 ? '+' : '') + distance], ['印', distance > 0 ? '球の外' : '球の内']];
    }, [{mark: 'outside'}, {mark: 'inside'}]),
  measurement('二つの丸い荷を置こう。甲の半径は1、中心どうしの距離は3です。乙の大きさを変え、離れる・触れる・重なる場合を試してね。',
    [['radius', '乙の半径', {'1': '小さい荷1', '2': '中くらいの荷2', '3': '大きい荷3'}]],
    row => {
      const distance = Math.hypot(1, 2, 2);
      const gap = distance - (1 + numberOf(row, 'radius'));
      return [['中心どうしの距離', distance], ['表面', gap === 0 ? '触れ合った' : gap < 0 ? '重なった' : '離れている']];
    }, [{radius: 1}, {radius: 2}, {radius: 3}]),
  measurement('同じ重さの二つの球を一直線に置きます。甲を速度2で当て、弾み方を変えたときの二球の速度を比べよう。',
    [['bounce', '弾み方', {'0': '弾まない', '0.5': '半分だけ弾む', '1': 'よく弾む'}], ['speed', '甲の速さ', {'2': '速度2', '4': '速度4'}]],
    row => {
      const speed = numberOf(row, 'speed'), separation = speed * numberOf(row, 'bounce');
      return [['甲の速度', format((speed - separation) / 2)], ['乙の速度', format((speed + separation) / 2)],
        ['離れていく速さ', format(separation)]];
    }, [{bounce: 0, speed: 2}, {bounce: 0.5, speed: 2}, {bounce: 1, speed: 2}]),
];

const marks = {left: [2, 3, 3], middle: [1, 2, 7], right: [2, 7, 3]};
const reference = [2, 7, 3];
const difference = sample => sample.reduce((sum, value, i) => sum + Math.abs(value - reference[i]), 0);
const cart = [
  measurement('前の絵にあった三つの印「2・7・3」を探します。次の絵の左・中央・右を見比べ、どこで三つともそろうか調べよう。',
    [['position', '照らす場所', {left: '左へ一つ', middle: '同じ場所', right: '右へ一つ'}]],
    row => [['見つかった印', marks[row.position].join('・')], ['前の絵との差の合計', difference(marks[row.position])]],
    [{position: 'left'}, {position: 'middle'}, {position: 'right'}]),
  measurement('二枚の絵で荷台の印は右へ3ずれました。柵を基準にする場合と、絵の端だけを基準にする場合を比べてみよう。',
    [['frame', '位置を測る基準', {border: '絵の端', fence: '地面に固定された柵'}]],
    row => {
      const background = row.frame === 'fence' ? 1 : 0;
      return [['背景のずれとして引く量', background], ['荷台のずれ', '右へ' + (3 - background)]];
    }, [{frame: 'border'}, {frame: 'fence'}]),
  measurement('荷台の印を追い、柵に隠れる前、隠れたとき、また見えたときの記録を比べよう。',
    [['time', '見る絵', {before: '柵の手前', hidden: '柵の後ろ', after: '柵を出た後'}]],
    row => {
      const seen = row.time === 'hidden' ? [[7, 1, 4], [1, 1, 1], [6, 0, 3]] : Object.values(marks);
      const best = Math.min(...seen.map(difference));
      return [['最も似た印との差', best], ['記録', best <= 1 ? '印を見つけた' : '印が見つからない。位置は未確認']];
    }, [{time: 'before'}, {time: 'hidden'}, {time: 'after'}]),
];

export const workshopMeasurements = {
  'workshop-adjust-a-joint-for-inertia-and-speed': changingConditions(joint),
  'workshop-choose-a-rotation-for-a-lantern-between-two-key-poses': changingConditions(rotation),
  'workshop-accelerate-a-repeated-small-rotation-and-check-its-numerical-drift': changingConditions(repeatedRotation),
  'workshop-place-a-two-joint-arm-and-hold-a-fragile-jar': changingConditions(arm),
  'workshop-judge-when-round-cargo-touches-and-predict-its-rebound': changingConditions(cargo),
  'workshop-track-a-cart-in-two-frames-and-remove-background-motion': changingConditions(cart),
};
