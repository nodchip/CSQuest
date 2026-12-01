import {changingConditions, measurement} from './workshop-measurements.js';
import {colorGrid} from './workshop-graphics-experiments.js';

const teal = [61, 124, 136];
const ochre = [201, 148, 74];
const blank = [219, 213, 194];
const strip = (cells, caption) => colorGrid(cells, cells.length, caption, 36);

const methods = {
  deliver: [{steps: ['prepare', 'chooseRoad', 'load', 'travel']}],
  prepare: [
    {when: s => s.stock, steps: ['棚から品を出す']},
    {when: s => s.wood > 0, steps: ['板を一枚使って品を作る']},
  ],
  chooseRoad: [
    {when: s => s.bridge, steps: ['橋を通る札を付ける']},
    {when: s => s.ridge, steps: ['山道を通る札を付ける']},
    {when: s => s.ferry, steps: ['渡し船の札を付ける']},
  ],
  load: [
    {when: s => !s.brace, steps: ['荷を積む']},
    {when: s => s.wood > 0, steps: ['板を一枚使って荷を固定する', '荷を積む']},
  ],
  travel: [{steps: ['品を届ける']}],
};
const taskName = {deliver: '品を届ける', prepare: '荷の支度', chooseRoad: '使う道を選ぶ', load: '荷を積む支度', travel: '荷を運ぶ'};
const timberJobs = new Set(['板を一枚使って品を作る', '板を一枚使って荷を固定する']);
function unfold(tasks, conditions) {
  const world = {...conditions};
  const actions = [];
  const pending = [...tasks];
  while (pending.length) {
    const next = pending.shift();
    if (Object.hasOwn(methods, next)) {
      const method = methods[next].find(item => !item.when || item.when(world));
      if (!method) return {actions, blocked: next};
      pending.unshift(...method.steps);
    } else {
      actions.push(next);
      if (timberJobs.has(next)) world.wood--;
    }
  }
  return {actions};
}
const planned = (conditions, tasks = ['deliver']) => {
  const result = unfold(tasks, conditions);
  return [['できる作業の順', result.actions.join(' → ') || 'なし'],
    ['最後に残った仕事', result.blocked ? taskName[result.blocked] + 'で止まった' : 'なし']];
};
const stock = ['stock', '棚の品', {yes: 'ある', no: 'ない'}];
const packageDelivery = changingConditions([
  measurement('配達の札を開くと、荷の支度、道選び、荷積み、移動の札に分かれます。棚に品があるときとないときで、最初の支度の札を開いてみよう。材料の板はあります。',
    [stock], ({stock}) => planned({stock: stock === 'yes', wood: 1}, ['prepare']),
    [{stock: 'yes'}, {stock: 'no'}],
    ({stock}) => strip(stock === 'yes' ? [teal, blank] : [blank, ochre], '左は棚から取る札、右は作る札')),
  measurement('棚に品がない日は板から作れます。橋が閉じても山道を使えます。棚と橋を別々に変えて、配達のどの札を作り直すか確かめよう。',
    [stock, ['bridge', '橋', {yes: '通れる', no: '通れない'}]], ({stock, bridge}) =>
      planned({stock: stock === 'yes', bridge: bridge === 'yes', ridge: true, wood: 1}),
    [{stock: 'yes', bridge: 'yes'}, {stock: 'no', bridge: 'yes'}, {stock: 'no', bridge: 'no'}]),
  measurement('橋と山道が閉じました。船は通れますが、渡し船の札を用意しなければ配達の手順には出てきません。品を作るのにも荷を固定するのにも板を一枚使います。渡し船の札と板の枚数を変えよう。',
    [['ferry', '渡し船の札', {no: 'まだない', yes: '用意した'}], ['wood', '板の枚数', {1: '一枚', 2: '二枚'}]],
    ({ferry, wood}) => planned({stock: false, ferry: ferry === 'yes', wood: Number(wood), brace: true}),
    [{ferry: 'no', wood: 2}, {ferry: 'yes', wood: 1}, {ferry: 'yes', wood: 2}]),
]);

const places = {W: '西岸', C: '橋の中央', E: '東岸', S: '待避場所'};
const crossingRoads = {W: ['C'], C: ['W', 'E', 'S'], E: ['C'], S: ['C']};
function checkCrossing(from, next) {
  if (next.some((place, index) => place !== from[index] && !crossingRoads[from[index]].includes(place))) return 'その場所へ続く道がない';
  if (next[0] === next[1]) return '二台が' + places[next[0]] + 'に重なる';
  if (next[0] === from[1] && next[1] === from[0]) return '同じ道を逆向きに使ってすれ違えない';
  return '';
}
const location = (next, index) => ['荷車' + (index + 1), places[next[index]]];
const attempt = (from, next) => {
  const blocked = checkCrossing(from, next);
  return [['合図の結果', blocked || '二台とも安全'], ...[0, 1].map(i => location(blocked ? from : next, i))];
};
const crossingComparisons = changingConditions([
  measurement('一台目が西岸、二台目が東岸です。二台とも中央へ出る合図と、二台目を東岸で待たせる合図を試そう。',
    [['after', '二台目への合図', {C: '中央へ進む', E: '東岸で待つ'}]], ({after}) => attempt(['W', 'E'], ['C', after]),
    [{after: 'C'}, {after: 'E'}], ({after}) =>
      strip([blank, after === 'C' ? ochre : teal, after === 'E' ? ochre : blank], '左から西岸、橋の中央、東岸')),
  measurement('今度は一台目が西岸、二台目が中央にいます。一台目には中央へ進む合図を出します。二台目を西へ戻す場合と、東へ進める場合を比べてね。',
    [['after', '二台目への合図', {W: '西岸へ戻る', E: '東岸へ進む'}]], ({after}) => attempt(['W', 'C'], ['C', after]),
    [{after: 'W'}, {after: 'E'}]),
]);
const crossingControls = Object.fromEntries(['a', 'b'].flatMap((cart, i) => Object.entries(places).map(([id, label]) =>
  [cart + ':' + id, (i === 0 ? '一台目' : '二台目') + 'を' + label + 'へ'])));
const arrived = ({places}) => places[0] === 'E' && places[1] === 'W';
const crossing = {
  prompts: [...crossingComparisons.prompts, '中央の脇に一台が待てる場所があります。毎回、二台が次の合図でどこにいるか決めてください。行き先を選ばなければその場で待ちます。二台を反対側の岸へ渡そう。'],
  start: stage => stage < 2 ? crossingComparisons.start(stage) : {places: ['W', 'E'], next: ['W', 'E'], ticks: 0},
  controls: stage => stage < 2 ? crossingComparisons.controls(stage) : {...crossingControls, run: '二台に合図する'},
  apply(state, action, stage) {
    if (stage < 2) return crossingComparisons.apply(state, action, stage);
    if (action !== 'run') {
      const [cart, place] = action.split(':');
      const next = [...state.next];
      next[cart === 'a' ? 0 : 1] = place;
      return [{...state, next}, '次の合図の行き先を選んだ。'];
    }
    const error = checkCrossing(state.places, state.next);
    if (error) return [state, '旗を下ろした。' + error + '。'];
    const places = state.next;
    const progress = {places, next: places, ticks: state.ticks + 1};
    const positions = places.map((_, index) => location(places, index).join('は')).join('、');
    return [progress, '合図' + progress.ticks + '。' + positions + '。' + (arrived(progress) ? '二台が反対の岸に着いた。' : '')];
  },
  view: (state, stage) => stage < 2 ? crossingComparisons.view(state, stage) : [
    ['出した合図', state.ticks + '回'], ...state.places.map((_, index) => location(state.places, index)),
    ['次の合図で一台目は', places[state.next[0]]], ['次の合図で二台目は', places[state.next[1]]],
  ],
  complete: (stage, state) => stage < 2 ? crossingComparisons.complete(stage, state) : arrived(state),
  pending(stage, state) {
    if (stage < 2) return crossingComparisons.pending(stage, state);
    return arrived(state) ? [] : ['一台目を東岸へ、二台目を西岸へ'];
  },
  picture: (stage, state) => stage < 2 ? crossingComparisons.picture(stage, state) : undefined,
};

const point = {gate: '門', bridge: '橋', ridge: '峠', library: '書庫', yard: '中庭', tower: '塔'};
const roads = {gate: ['bridge', 'ridge'], bridge: ['tower'], ridge: ['tower', 'library'], library: ['tower', 'yard'], yard: ['tower']};
const onRoad = (closed, from, to) => (roads[from] || []).includes(to) && !closed.includes(from + ':' + to);
function pathFrom(start, closed) {
  const queue = [[start]];
  for (const path of queue) {
    const last = path.at(-1);
    if (last === 'tower') return path;
    queue.push(...(roads[last] ?? []).filter(next => !path.includes(next) && onRoad(closed, last, next)).map(next => [...path, next]));
  }
  return [];
}
const pathName = path => path.map(id => point[id]).join(' → ') || '通れる道がない';
const dispatch = changingConditions([
  measurement('塔へ出発する前に橋の知らせを開きます。橋が通れても閉じていても、峠は通れます。橋の知らせに応じて門からの道をたどってみよう。',
    [['report', '橋の見張りの知らせ', {open: '通れる', closed: '閉じている'}]],
    ({report}) => [['門からの道', pathName(pathFrom('gate', report === 'open' ? [] : ['gate:bridge']))]],
    [{report: 'open'}, {report: 'closed'}],
    ({report}) => strip(report === 'open' ? [teal, blank, teal] : [blank, ochre, teal], '左から橋、峠、塔')),
  measurement('峠まで来ました。塔へ直接向かう道が閉じたそうです。前に決めた道を試したとき、今いる峠から道を探し直したときで、何が起きるかな。',
    [['plan', '峠を出る前に', {old: '前の道を使う', new: '今いる峠から道を探す'}]], ({plan}) => {
      const closed = ['ridge:tower'];
      const path = plan === 'old' ? ['ridge', 'tower'] : pathFrom('ridge', closed);
      const blocked = path.slice(1).some((to, i) => !onRoad(closed, path[i], to));
      return [['選んだ道', pathName(path)], ['道をたどった結果', blocked ? '峠で止まる。塔への道は閉じている' : '塔に着く']];
    }, [{plan: 'old'}, {plan: 'new'}]),
  measurement('書庫では、塔への道が「通れる」と「通れない」の二通りの知らせが来ています。出発を急ぐ場合と、見張りに聞き直す場合を試そう。聞き直したときは、見張りの新しい知らせから道を探します。',
    [['check', '書庫での行動', {old: '前の道で出発する', open: '見張りに聞くと、道は通れる', closed: '見張りに聞くと、道は閉じている'}]],
    ({check}) => {
      if (check === 'old') return [['道をたどった結果', '書庫で止まる。どの知らせが今のものか分からない']];
      const closed = check === 'closed' ? ['library:tower'] : [];
      return [['書庫からの道', pathName(pathFrom('library', closed))], ['道をたどった結果', '塔に着く']];
    }, [{check: 'old'}, {check: 'open'}, {check: 'closed'}]),
]);

export const workshopRoutePlansExperiments = {
  'workshop-turn-a-delivery-job-into-smaller-conditional-tasks': packageDelivery,
  'workshop-let-one-cart-wait-off-the-bridge-while-the-other-crosses': crossing,
  'workshop-replan-from-the-ridge-when-the-next-road-closes': dispatch,
};
