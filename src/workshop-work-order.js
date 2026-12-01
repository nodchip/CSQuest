import {arrange, inspect} from './workshop-ordered-crafts.js';

const craft = {heat: '金具を温める', cool: '温めた金具を冷やす', hook: '留め具を作る'};
const arithmetic = {addTwo: '2を足す', addThree: '3を足す', setFour: '4と書く', double: '2倍にする'};
const samples = {first: '一つ目が不合格の品', second: '二つ目が不合格の品', pass: '二つとも合格する品'};
const sampleResults = {first: [false, true], second: [true, false], pass: [true, true]};
const policies = {stop: '不合格があれば止める', continue: '不合格でも検査を続ける'};
const planButtons = {remove: '最後の札を外す', run: 'この順で作業する'};
const craftComplete = attempt => ['heat', 'cool', 'hook'].every(id => attempt.plan.includes(id)) && !attempt.waited;
const planNames = (plan, labels) => plan.map(id => labels[id]).join(' → ');

function runPlan(stage, plan) {
  if (stage !== 2) {
    const rows = arrange(plan);
    const results = rows.map(([name, , result]) => name + 'は' + (result === '待つ' ? '材料待ち' : '完了'));
    return [{plan, waited: rows.some(row => row[2] === '待つ')}, results.join('、') + '。'];
  }
  const total = plan.reduce((count, action) => {
    if (action === 'addTwo') return count + 2;
    if (action === 'addThree') return count + 3;
    return action === 'setFour' ? 4 : count * 2;
  }, 0);
  return [{plan, total}, planNames(plan, arithmetic) + '。帳面は「' + total + '」になりました。'];
}

export const workshopWorkOrder = {
  prompts: [
    '作業札を並べてから動かしてね。まず冷やす札を先に置き、何が足りないか確かめよう。それから、温める札を前に入れて三つの作業を終わらせてください。',
    '留め具には別の材料を使います。留め具を最初に作る手順と、最後に作る手順を組み、どちらでも三つの作業が終わるか試しましょう。',
    '新しい帳面はいつも「0」から始まります。「2を足す」と「3を足す」を両方の順で試そう。「4と書く」と「2倍にする」も同じように試し、順番で結果が変わるか比べてね。',
    '出来上がった品は、二つの検査に通ってから届けます。三種類の品を取り替えて試し、不合格が出たところで手を止めてください。',
  ],
  start: () => ({plan: [], attempts: [], sample: 'first', policy: 'stop'}),
  controls(stage) {
    if (stage === 3) return {...samples, ...policies, run: 'この品を検査する'};
    return {...(stage === 2 ? arithmetic : craft), ...planButtons};
  },
  apply(state, action, stage) {
    if (stage === 3) {
      if (Object.hasOwn(samples, action)) return [{...state, sample: action}, samples[action] + 'に取り替えました。'];
      if (Object.hasOwn(policies, action)) return [{...state, policy: action}, policies[action] + '決まりにしました。'];
      const passed = sampleResults[state.sample];
      const [checked, delivery] = state.policy === 'stop' ? inspect(passed) :
        ['1、2', passed.every(Boolean) ? '届ける' : '届けない'];
      const attempt = {sample: state.sample, policy: state.policy};
      return [{...state, attempts: [...state.attempts, attempt]}, samples[state.sample] + '。検査した順は ' + checked + '。品は' + delivery + '。'];
    }
    if (action === 'remove') return [{...state, plan: state.plan.slice(0, -1)}, '最後の札を外しました。'];
    if (action !== 'run') {
      if (state.plan.length >= 4) return [state, '作業台に置ける札は四枚です。最後の札を外すか、この順で試しましょう。'];
      return [{...state, plan: [...state.plan, action]}, '札を並べました。'];
    }
    if (!state.plan.length) return [state, '先に作業札を並べましょう。'];
    const [attempt, report] = runPlan(stage, state.plan);
    return [{...state, plan: [], attempts: [...state.attempts, attempt]}, report];
  },
  view(state, stage) {
    if (stage === 3) return [['作業台の品', samples[state.sample]], ['検査の決まり', policies[state.policy]]];
    return [
      ['並べた作業札', planNames(state.plan, stage === 2 ? arithmetic : craft) || 'なし'],
      ['試した手順', state.attempts.length],
      ...(stage === 2 && state.attempts.length ? [['最後に試した帳面の数', state.attempts.at(-1).total]] : []),
    ];
  },
  complete(stage, {attempts}) {
    switch (stage) {
      case 0: return attempts.some(a => a.plan[0] === 'cool' && a.waited) && attempts.some(craftComplete);
      case 1: return attempts.some(a => craftComplete(a) && a.plan[0] === 'hook') &&
        attempts.some(a => craftComplete(a) && a.plan.at(-1) === 'hook');
      case 2: return [['addTwo', 'addThree'], ['addThree', 'addTwo'], ['setFour', 'double'], ['double', 'setFour']]
        .every(pair => attempts.some(a => a.plan.length === pair.length && a.plan.every((action, i) => action === pair[i])));
      case 3: return Object.keys(samples).every(sample => attempts.some(a => a.sample === sample && a.policy === 'stop'));
      default: return false;
    }
  },
};
