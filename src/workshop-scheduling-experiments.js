import {createSchedule, jobs, runJob} from './scheduling.js';
import {createStarvationTrial, starvationNext, starvationStep} from './starvation.js';
import {osCostMetrics} from './os-tradeoff.js';
import {changingConditions, measurement} from './workshop-measurements.js';

const orders = ['赤','青','緑','白'];
const finishTimes = times => times.map((time,i) => orders[i] + ' ' + time + '拍').join('、');
const jobName = id => jobs[id].name;
const policy = {fcfs:'前の仕事が終わるまで待つ',rr:'一拍ずつ交代する'};
const priority = {fixed:'急ぎを常に先にする',aging:'待ち続ける修理の順を上げる'};
const switching = {finish:'今の作業を終えてから',interrupt:'今の作業を中断する'};

function counters(boards, workers, layout) {
  const clock = Array(boards * workers).fill(0);
  return orders.map((_,i) => {
    const worker = layout === 'first' ? 0 : i % clock.length;
    clock[worker] += 4;
    return clock[worker];
  });
}

function pipeline(shared, workTime) {
  const free = [0,0,0];
  return orders.map(() => {
    let finished = shared ? 0 : free.at(-1);
    for (const [i, time] of [2,workTime,1].entries()) {
      finished = Math.max(free[i],finished) + time;
      free[i] = finished;
    }
    return finished;
  });
}

const orderStages = changingConditions([
  measurement('赤・青・緑・白の注文が同時に届きました。一件に四拍かかります。受付が一つで係も一人のとき、何件目まで待たせるかを調べ、二人で手分けした場合と比べましょう。',
    [['workers','受付の係',{'1':'一人','2':'二人'}]], ({workers}) => [
      ['各注文が終わる時刻',finishTimes(counters(1,Number(workers),'spread'))],
    ], [{workers:1},{workers:2}]),
  measurement('受付を増やしても、全部の注文を同じ係に渡せば、その係が手一杯になります。受付を二つにし、渡す先と各受付の係の数を変えて、最後の注文がいつ終わるか確かめましょう。',
    [['workers','各受付の係',{'1':'一人ずつ','2':'二人ずつ'}],
     ['layout','注文札を渡す先',{first:'先頭の係に全部渡す',spread:'空いている係に順に渡す'}]], ({workers,layout}) => [
      ['各注文が終わる時刻',finishTimes(counters(2,Number(workers),layout))],
    ], [{workers:1,layout:'first'},{workers:1,layout:'spread'},{workers:2,layout:'spread'}]),
  measurement('同じ受付に、赤の注文が時刻0、青の注文が時刻1に来ます。赤の加工は時刻4まで続きます。加工中に青を受け取る場合と、赤が済んでから青を受け取る場合を比べましょう。',
    [['accept','青を受け取るとき',{wait:'赤が終わってから',soon:'青が届いたとき'}]], ({accept}) => {
      const arrival = 1;
      const firstDone = 4;
      const accepted = accept === 'soon' ? arrival : firstDone;
      return [['青を受け取った時刻',accepted],['二件を預かっている時間',firstDone - accepted],
        ['青の加工',firstDone + '〜' + (firstDone + 4) + '拍'],['同時に加工した件数の最大',1]];
    }, [{accept:'wait'},{accept:'soon'}]),
  measurement('注文を読んでから加工し、最後に返事を渡します。同じ係が一件を最後まで担当する場合と、工程ごとに係を置いて次の注文を読み始める場合を試しましょう。加工に時間がかかる日も比べてください。',
    [['layout','係の置き方',{single:'一人が最後まで担当',stages:'工程ごとに一人ずつ'}],
     ['work','加工にかかる時間',{'3':'三拍','5':'五拍'}]], ({layout,work}) => [
      ['返事を渡し終える時刻',finishTimes(pipeline(layout === 'stages',Number(work)))],
    ], [{layout:'single',work:3},{layout:'stages',work:3},{layout:'stages',work:5}]),
]);

const resources = ['作業台の枠','控えを置く棚','台帳をしまう棚','一拍に送れる札'];
const capacity = [4,8,12,6];
const inUse = [2,3,5,3];

function allocate(need, used = inUse) {
  const total = need.map((amount,i) => amount + used[i]);
  const missing = resources.filter((_,i) => total[i] > capacity[i]);
  return [...resources.map((name,i) => [name,total[i] + ' / ' + capacity[i]]),
    ['足りないもの',missing.join('、') || 'なし']];
}

const resourceStages = changingConditions([
  measurement('工房には作業台の枠、一時の控えを置く棚、完成した台帳をしまう棚、伝令が一拍で運べる札の数にそれぞれ限りがあります。数を集計する仕事と、札を送る仕事で、どの空きが減るか見ましょう。',
    [['job','仕事',{tally:'札の数を集計して控える',store:'完成した台帳をしまう',send:'伝令に札を渡す'}]], ({job}) => [
      ...allocate({tally:[2,2,0,0],store:[0,0,4,0],send:[0,0,0,3]}[job]),
    ], [{job:'tally'},{job:'store'},{job:'send'}]),
  measurement('新しい集計は控えを六枚置く必要がありますが、控えを置く棚には五枚分しか空きがありません。控えを一枚減らす場合や、台帳をしまう棚を空ける場合を試し、どれなら仕事を始められるか確かめましょう。',
    [['plan','先にすること',{none:'そのまま始める',short:'控えを一枚減らす',shelf:'台帳をしまう棚を空ける'}]], ({plan}) =>
      allocate([2,plan === 'short' ? 5 : 6,4,1],plan === 'shelf' ? [2,3,0,3] : inUse),
    [{plan:'none'},{plan:'short'},{plan:'shelf'}]),
  measurement('伝令が一拍に運べる札は六枚です。その拍には、すでにほかの仕事の札が三枚あります。新しい四枚をまとめて送る場合と、次の拍にも分けて送る場合を試しましょう。',
    [['send','新しい札の送り方',{whole:'四枚を一拍で送る',split:'三枚を先に、一枚を次の拍に送る'}]], ({send}) => {
      const portions = send === 'whole' ? [4] : [3,1];
      return [...allocate([1,1,0,portions[0]]),
        ['送り終えるまで',portions[0] + inUse[3] <= capacity[3] ? portions.length + '拍' : 'まだ送れない']];
    }, [{send:'whole'},{send:'split'}]),
  measurement('新しい台帳が完成しました。作業が終わったあとに何が空くでしょう？ 台帳を棚に残した場合と、保管が終わって棚から下ろした場合を比べましょう。',
    [['stage','工房の様子',{working:'作業中',saved:'作業を終えて台帳を保管',cleared:'保管を終えて台帳を下ろす'}]], ({stage}) => [
      ...allocate({working:[2,5,4,3],saved:[0,0,4,0],cleared:[0,0,0,0]}[stage]),
    ], [{stage:'working'},{stage:'saved'},{stage:'cleared'}]),
]);

function scheduleReadings({order}) {
  let state = createSchedule(order);
  while (!state.done) state = runJob(state,state.queue[0]);
  return [['各拍に炉を使った仕事',state.history.map(jobName).join(' → ')],
    ['最初に順が来るまでの最長',Math.max(...Object.values(state.firstRun)) + '拍'],
    ['ランプが終わる時刻',state.completion.A],['鈴が終わる時刻',state.completion.C],['全体が終わる時刻',state.time]];
}

function pressureReadings({order}) {
  let state = createStarvationTrial(order);
  while (starvationNext(state)) state = starvationStep(state,starvationNext(state));
  return [['炉を使った順',state.history.map(job => job === 'low' ? '修理' : '急ぎ').join(' → ')],
    ['後回しの修理',state.lowDone ? '完了' : 'まだ待っている'],['待っている急ぎ',state.backlog + '件']];
}

function interruptReadings({choice,cost}) {
  const result = osCostMetrics(Number(cost))[choice];
  return [['急ぎが終わる時刻',result.urgentCompletion],['全体が終わる時刻',result.total]];
}

const orderField = ['order','炉を渡す順',policy];
const priorityField = ['order','順の決め方',priority];
const switchField = ['choice','急ぎが届いたときの進め方',switching];
const costField = ['cost','道具を交換する時間',{'1':'一拍','2':'二拍','3':'三拍'}];
const compareSchedule = [{order:'fcfs'},{order:'rr'}];
const comparePriority = [{order:'fixed'},{order:'aging'}];
const costs = [{choice:'finish',cost:1},{choice:'interrupt',cost:1},{choice:'interrupt',cost:2},{choice:'interrupt',cost:3}];

const comparisons = changingConditions([
  measurement('ランプに三拍、鍵に二拍、鈴に一拍かかります。三件とも同時に届きました。一件ずつ終える場合と、一拍ごとに交代する場合を試し、いつ順が来るかと終わる時刻を比べましょう。',
    [orderField],scheduleReadings,compareSchedule),
  measurement('急ぎの仕事が毎拍届き、古い道具の修理が待っています。急ぎを必ず先にする場合と、二拍待った修理に順を渡す場合で、五拍後に何が終わり何が残るか比べましょう。',
    [priorityField],pressureReadings,comparePriority),
  measurement('長い仕事の一拍目を終えたところで、急ぎが届きました。長い仕事を続ける場合と、炉の道具を交換して急ぎを先に終える場合を比べましょう。元に戻るときも交換に同じ時間がかかります。',
    [switchField,costField],interruptReadings,costs),
]);

const clockStages = {
  prompts:[comparisons.prompts[0],
    '炉は一拍ごとに次の仕事へ渡します。終わっていない仕事は列の最後へ戻ります。今の列の先頭に炉を渡し、三つを最後まで進めましょう。',
    ...comparisons.prompts.slice(1)],
  start(stage) {
    return stage === 1 ? createSchedule('rr') : comparisons.start(stage === 0 ? 0 : stage - 1);
  },
  controls(stage) {
    return stage === 1 ? Object.fromEntries(Object.keys(jobs).map(id => [id,jobName(id) + 'を一拍進める']))
      : comparisons.controls(stage === 0 ? 0 : stage - 1);
  },
  apply(state, action, stage) {
    if (stage !== 1) return comparisons.apply(state,action,stage === 0 ? 0 : stage - 1);
    if (!state.queue.includes(action)) return [state,jobName(action) + 'はもう終わっています。'];
    if (action !== state.queue[0]) return [state,'今は' + jobName(state.queue[0]) + 'が列の先頭です。'];
    const result = runJob(state,action);
    return [result,jobName(action) + (result.remaining[action] ? 'を一拍進め、列の最後へ戻しました。' : 'が時刻' + result.time + 'に終わりました。')];
  },
  view(state, stage) {
    if (stage !== 1) return comparisons.view(state,stage === 0 ? 0 : stage - 1);
    return [['時刻',state.time],['待っている順',state.queue.map(jobName).join(' → ') || 'なし'],
      ...Object.entries(state.remaining).map(([id,count]) => [jobName(id),count ? 'あと' + count + '拍' : '時刻' + state.completion[id] + 'に完了'])];
  },
  complete(stage, state) {
    return stage === 1 ? state.done : comparisons.complete(stage === 0 ? 0 : stage - 1,state);
  },
  pending(stage, state) {
    return stage === 1 ? [] : comparisons.pending(stage === 0 ? 0 : stage - 1,state);
  },
};

const tradeoffs = changingConditions([
  measurement('長いランプの仕事と短い鈴の仕事で、待つ時間と終わり方がどう違うでしょう？ 先に並んだ順と、一拍ずつ交代する順を試しましょう。',
    [orderField],scheduleReadings,compareSchedule),
  measurement('道具の交換に時間がかかるときも、急ぎを先にしたほうが早く終わるでしょうか？ 一拍から三拍まで変えて、急ぎと全体の終わりを確かめましょう。',
    [switchField,costField],interruptReadings,costs),
  measurement('急ぎを先にする決まりでは、後から来た札が修理の前に入り続けます。修理にも順を渡した場合と、五拍続けて急ぎを先にした場合を比べましょう。',
    [priorityField],pressureReadings,comparePriority),
  measurement('工房は、急ぎの知らせを三拍以内に終えたいそうです。別の日には、全体を五拍以内に終えたいと言っています。道具の交換には一拍かかります。目的と順を変え、間に合う方法を一つずつ見つけましょう。',
    [['goal','今日の締切',{urgent:'急ぎを三拍以内',all:'全体を五拍以内'}],switchField], ({goal,choice}) => {
      const result = osCostMetrics(1)[choice];
      const time = goal === 'urgent' ? result.urgentCompletion : result.total;
      return [...interruptReadings({choice,cost:1}),['今日の締切',time <= (goal === 'urgent' ? 3 : 5) ? '間に合った' : '間に合わなかった']];
    }, [{goal:'urgent',choice:'interrupt'},{goal:'all',choice:'finish'},{goal:'urgent',choice:'finish'},{goal:'all',choice:'interrupt'}]),
]);

export const workshopSchedulingExperiments = {
  'workshop-four-orders-at-the-counters':orderStages,
  'workshop-give-each-job-enough':resourceStages,
  'workshop-make-a-clock-for-jobs':clockStages,
  'workshop-choose-what-the-queue-should-protect':tradeoffs,
};
