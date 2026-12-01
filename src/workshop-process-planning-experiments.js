import {planningGraph} from './planning-graph.js';
import {changingConditions, measurement} from './workshop-measurements.js';
import {colorGrid} from './workshop-graphics-experiments.js';

const active = [68, 122, 132];
const resting = [229, 219, 198];
const lampTone = [225, 163, 67];
const show = (values, caption) => colorGrid(values, values.length, caption, 42);

const gate = ['gate', '出発前の門', {shut: '閉じている', open: '開いている'}];
const gateNames = {take: '鍵を拾う', open: '門を開ける', carry: '灯りを書庫へ運ぶ'};
const finished = {take: '鍵を拾った', open: '門が開いた', carry: '灯りが書庫に着いた'};
const gateRules = {
  take: {pre: ['atEntry', 'keyOnHook'], add: ['holdingKey'], del: ['keyOnHook']},
  open: {pre: ['atEntry', 'holdingKey', 'gateShut'], add: ['gateOpen'], del: ['gateShut']},
  carry: {pre: ['atEntry', 'lampAtEntry', 'gateOpen'], add: ['atArchive', 'lampAtArchive'], del: ['atEntry', 'lampAtEntry']},
};
const facts = {
  atEntry: '入口にいる', atArchive: '書庫にいる', keyOnHook: '鍵がフックにある', holdingKey: '鍵を持っている',
  gateShut: '門が閉じている', gateOpen: '門が開いている',
  lampAtEntry: '灯りは入口にある', lampAtArchive: '灯りは書庫にある',
};
const deliveryStart = gate => ['atEntry', 'keyOnHook', 'lampAtEntry', gate === 'open' ? 'gateOpen' : 'gateShut'];
function missing(state, rule) {
  return rule.pre.filter(fact => !state.includes(fact));
}
function apply(state, rule) {
  return [...new Set([...state.filter(fact => !rule.del.includes(fact)), ...rule.add])];
}
function deliveryPlan(start) {
  let choices = [{state: start, path: []}];
  for (let count = 0; count <= Object.keys(gateRules).length; count++) {
    const found = choices.find(({state}) => state.includes('lampAtArchive'));
    if (found) return found.path;
    choices = choices.flatMap(({state, path}) => Object.entries(gateRules)
      .filter(([, rule]) => missing(state, rule).length === 0)
      .map(([key, rule]) => ({state: apply(state, rule), path: [...path, key]})));
  }
  return [];
}
const archive = changingConditions([
  measurement('書庫へ灯りを運びます。門を開けておいた朝と、まだ閉じている朝の札を切り替え、出発前の帳面を確かめよう。最後に灯りを置く場所は同じです。',
    [gate], ({gate}) => [['はじめの帳面', deliveryStart(gate).map(fact => facts[fact]).join('、')],
      ['届け先の帳面に残したいこと', facts.lampAtArchive]],
    [{gate: 'shut'}, {gate: 'open'}], ({gate}) => show([lampTone, gate === 'open' ? active : resting, resting], '入口、門、書庫の順に並ぶ札')),
  measurement('門は閉じており、鍵は入口のフックにあります。先に門を開けようとする順と、鍵を拾ってから開ける順を組んで試そう。途中で止まったら、足りなかったものを読んでね。',
    [['first', '一手目', gateNames], ['second', '二手目', gateNames], ['third', '三手目', gateNames]],
    ({first, second, third}) => {
      let state = deliveryStart('shut');
      const trace = [];
      for (const step of [first, second, third]) {
        const rule = gateRules[step];
        const absent = missing(state, rule);
        if (absent.length) {
          trace.push(gateNames[step] + 'ところで止まった。足りない記録は「' + absent.map(fact => facts[fact]).join('」「') + '」');
          break;
        }
        state = apply(state, rule);
        trace.push(finished[step]);
      }
      return [['作業の足取り', trace.join(' → ')], ['最後の帳面', state.map(fact => facts[fact]).join('、')]];
    }, [{first: 'open', second: 'take', third: 'carry'}, {first: 'take', second: 'open', third: 'carry'}]),
  measurement('作業札は同じまま、門が閉じている朝と開いている朝を選びます。帳面を最初からたどり、書庫へ灯りを運べるいちばん短い順を探そう。',
    [gate], ({gate}) => {
      const path = deliveryPlan(deliveryStart(gate));
      return [['見つかった作業順', path.map(step => gateNames[step]).join(' → ')], ['手数', path.length + '手']];
    }, [{gate: 'shut'}, {gate: 'open'}]),
]);

const chores = {fetch: '灯りを取ってくる', clear: '道を片づける', hang: '灯りを飾る', light: '灯りをともす', lay: '通り道に布を置く'};
const preparations = ['fetch', 'clear', 'hang', 'light'];
const decorationRules = {
  fetch: {pre: [], add: ['fetched'], del: []},
  clear: {pre: [], add: ['clear'], del: []},
  hang: {pre: ['fetched', 'clear'], add: ['hung'], del: []},
  light: {pre: ['hung'], add: ['lit'], del: []},
  lay: {pre: [], add: [], del: ['clear']},
};
function settingUp(order) {
  let state = [];
  for (const step of order) {
    const absent = missing(state, decorationRules[step]);
    if (absent.length) {
      const why = {fetched: '灯りがまだない', clear: '道が通れない', hung: '灯りをまだ飾っていない'};
      return {done: false, text: chores[step] + 'ところで止まった。' + absent.map(fact => why[fact]).join('、')};
    }
    state = apply(state, decorationRules[step]);
  }
  return {done: state.includes('lit'), text: '灯りがともった'};
}
function ordersOf(steps) {
  if (!steps.length) return [[]];
  return steps.flatMap(step => ordersOf(steps.filter(other => other !== step)).map(order => [step, ...order]));
}
const readable = order => order.map(step => chores[step]).join(' → ');
const decorations = changingConditions([
  measurement('灯りを飾るには、灯りを持ってきて、道も通れるようにします。最初の作業札を選び、残りを取る・片づける・飾る・ともす順に並べます。何から始められるかな。',
    [['first', '最初に置く札', {hang: chores.hang, fetch: chores.fetch, clear: chores.clear}]], ({first}) => {
      const order = [first, ...preparations.filter(step => step !== first)];
      return [['作業の並び', readable(order)], ['最後の様子', settingUp(order).text]];
    }, [{first: 'hang'}, {first: 'fetch'}, {first: 'clear'}],
    ({first}) => show([first === 'fetch' ? active : resting, first === 'clear' ? active : resting,
      first === 'hang' ? resting : lampTone], '灯り、通り道、点灯の札')),
  measurement('布を道に置く係もいます。道を片づける前、片づけた直後、灯りを飾った後のどこで布を置くか動かし、灯りを飾るときの道を確かめよう。',
    [['when', '道に布を置く時', {before: '片づける前', middle: '片づけた直後', after: '飾った後'}]], ({when}) => {
      const order = [...preparations];
      order.splice({before: 1, middle: 2, after: 3}[when], 0, 'lay');
      return [['作業の並び', readable(order)], ['最後の様子', settingUp(order).text]];
    }, [{when: 'before'}, {when: 'middle'}, {when: 'after'}]),
  measurement('布は飾った後に置くことにします。灯りと道の準備をどちらから始めるかまで決めておく場合と、準備の順を現場に任せる場合を比べよう。',
    [['rule', '二つの準備の順', {fixed: '灯りを取る方を先にする', free: 'どちらからでもよい'}]], ({rule}) => {
      const valid = ordersOf([...preparations, 'lay']).filter(order => order.indexOf('lay') > order.indexOf('hang') &&
        order.indexOf('lay') < order.indexOf('light') && (rule === 'free' || order.indexOf('fetch') < order.indexOf('clear')) &&
        settingUp(order).done);
      return [['条件を守れる並び', valid.length + '通り'], ...valid.map((order, i) => ['並び' + (i + 1), readable(order)])];
    }, [{rule: 'fixed'}, {rule: 'free'}]),
]);

const lampOps = [
  {id: 'left', pre: ['charged'], add: ['leftLit', 'spent'], del: ['charged']},
  {id: 'right', pre: ['charged'], add: ['rightLit', 'spent'], del: ['charged']},
  {id: 'charge', pre: ['spent'], add: ['charged'], del: ['spent']},
];
const lampFacts = {charged: '石に力がある', spent: '石に力がない', leftLit: '左がともっている', rightLit: '右がともっている'};
const lampJobs = {left: '左の灯りをともす', right: '右の灯りをともす', charge: '石に力を戻す'};
const graph = planningGraph(['charged'], lampOps, 3);
const pairKey = (a, b) => [a, b].sort().join('|');
const lightPair = ['leftLit', 'rightLit'];
const layer = ['depth', '作業を進める回数', {1: '一回', 2: '二回', 3: '三回'}];
function supportPath(depth, goals) {
  if (depth === 0) return goals.every(goal => graph.layers[0].facts.includes(goal)) ? [] : null;
  const {specs, mutex} = graph.actionLayers[depth - 1];
  function choose(selected, unserved) {
    if (!unserved.length) {
      const previous = supportPath(depth - 1, [...new Set(selected.flatMap(action => action.pre))]);
      return previous && [...previous, selected];
    }
    return specs.filter(action => action.add.includes(unserved[0]) &&
      selected.every(other => !mutex.includes(pairKey(action.id, other.id))))
      .reduce((plan, action) => plan ?? choose([...selected, action],
        unserved.filter(fact => !action.add.includes(fact))), null);
  }
  return choose([], goals);
}

const twoLamps = changingConditions([
  measurement('光る石には灯り一つ分の力があります。先の段に置ける作業札を一段ずつ増やそう。最初からできることと、石の力を使った後にできることを比べます。',
    [layer], ({depth}) => {
      const step = graph.actionLayers[Number(depth) - 1];
      return [['新しい段に置ける作業札', step.actions.filter(id => Object.hasOwn(lampJobs, id)).map(id => lampJobs[id]).join('、')],
        ['前の段から残せる札', step.specs.filter(action => action.id.startsWith('keep-')).map(action => lampFacts[action.add[0]]).join('、')]];
    }, [{depth: 1}, {depth: 2}], ({depth}) => {
      const step = graph.actionLayers[Number(depth) - 1];
      return show(lampOps.map(operation => step.actions.includes(operation.id) ? active : resting), '左から左の点灯、右の点灯、石に力を戻す作業');
    }),
  measurement('候補の札に「左がともっている」「右がともっている」が別々にあっても、同じ一回の作業で両方できるとは限りません。回数を増やし、二枚の札を一緒に置けるか確かめよう。',
    [layer], ({depth}) => {
      const facts = graph.layers[Number(depth)];
      const candidates = lightPair.filter(fact => facts.facts.includes(fact));
      return [['灯りの候補札', candidates.map(fact => lampFacts[fact]).join('、')],
        ['二枚を同じ段に置けるか', facts.mutex.includes(pairKey(...lightPair)) ? '置けない' : '置ける']];
    }, [{depth: 1}, {depth: 3}]),
  measurement('最後の棚に二つの灯りを置くため、どの作業がその札を支えるか、前の棚へ戻って探します。二回で足りるか、三回ならどんな順でできるか見てね。',
    [layer], ({depth}) => {
      const path = supportPath(Number(depth), lightPair);
      return [['二つの灯りをともす順', path ? path.map(actions => actions.filter(action => Object.hasOwn(lampJobs, action.id))
        .map(action => lampJobs[action.id]).join('と') || 'そのまま保つ').join(' → ') : 'この回数では順が見つからない']];
    }, [{depth: 2}, {depth: 3}]),
]);

export const workshopProcessPlanningExperiments = {
  'workshop-describe-the-key-door-and-lamp-so-a-planner-can-order-them': archive,
  'workshop-protect-the-cleared-path-without-ordering-every-job': decorations,
  'workshop-build-the-planning-layers-before-lighting-both-lamps': twoLamps,
};
