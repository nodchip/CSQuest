import {changingConditions, measurement} from './workshop-measurements.js';

const totalTags = 80;
const perBench = 10;
function elapsed(benches) {
  return Math.ceil(totalTags / (perBench * benches));
}

const energy = [
  measurement('八十枚です。一台なら1刻に10枚を数えます。三台を並べた場合と比べ、何刻で終わり、灯りに油がどれくらい要るか確かめよう。',
    [['benches', '使う台', {'1': '一台だけ', '3': '三台を同時に使う'}]],
    ({benches}) => {
      const count = Number(benches);
      const time = elapsed(count);
      const oil = count === 1 ? 7 : 20;
      return [['数え終わるまで', time + '刻'], ['1刻あたりの油', oil + '目盛り'], ['使った油', time * oil + '目盛り']];
    }, [{benches: 1}, {benches: 3}]),
  measurement('作業台は四台あります。八十枚を何枚ずつ束ねるか変えて、束を渡す回数と使える台の数を比べよう。',
    [['bundle', '一束の枚数', {'1': '一枚ずつ', '20': '二十枚ずつ', '40': '四十枚ずつ'}]],
    ({bundle}) => {
      const batches = Math.ceil(totalTags / Number(bundle));
      const active = Math.min(batches, 4);
      return [['束を渡す回数', batches + '回'], ['仕事を受け取った台', active + '台'], ['空いた台', 4 - active + '台']];
    }, [{bundle: 1}, {bundle: 40}, {bundle: 20}]),
  measurement('三台で数え終えたら、記録所に使いを出します。返事が届いてから帳面を閉じます。使いが近い道と遠回りを通った場合を比べよう。',
    [['reply', '使いの往復', {'1': '近い道を1刻', '4': '遠回りを4刻'}]],
    ({reply}) => {
      const counted = elapsed(3);
      return [['数え終わった時刻', counted + '刻'], ['返事を待つ時間', reply + '刻'],
        ['記録を確定できる時刻', counted + Number(reply) + '刻']];
    }, [{reply: 1}, {reply: 4}]),
];

const tagWidth = {small: 64, large: 256};
const toolWidth = 24;
const benchWidth = kind => tagWidth[kind] + toolWidth;
const space = [
  measurement('札を広げる幅と、道具を置くのに要る24目盛りを合わせます。小さい札と大きい札で、台一つの幅を確かめよう。',
    [['kind', '台に広げる札', {small: '小さい札', large: '大きい札'}]],
    ({kind}) => [['札だけの幅', tagWidth[kind] + '目盛り'], ['道具の幅', toolWidth + '目盛り'], ['合わせた幅', benchWidth(kind) + '目盛り']],
    [{kind: 'small'}, {kind: 'large'}]),
  measurement('棚の幅は1000目盛りです。四台とも大きい札を使う場合と、一台を小さい札に替えた場合で収まるか確かめよう。',
    [['large', '大きい札を使う台', {'3': '三台を大きい札、一台を小さい札にする', '4': '四台とも大きい札にする'}]],
    ({large}) => {
      const largeCount = Number(large);
      const total = benchWidth('large') * largeCount + benchWidth('small') * (4 - largeCount);
      return [['全部の幅', total + '目盛り'], ['棚の幅', '1000目盛り'],
        ['収まり方', total > 1000 ? total - 1000 + '目盛りはみ出す' : 1000 - total + '目盛り余る']];
    }, [{large: 4}, {large: 3}]),
  measurement('荷を一つずつ扱う台です。最初の荷は0刻に着き、調べるのに3刻かかります。次の荷が同じ時に届く場合と、3刻たってから届く場合を比べよう。',
    [['arrival', '次の荷の到着', {spread: '3刻たってから', together: '最初の荷と同じ時'}]],
    ({arrival}) => {
      const nextArrival = arrival === 'spread' ? 3 : 0;
      const nextStart = Math.max(3, nextArrival);
      return [['台一つの幅', benchWidth('large') + '目盛り'], ['二番目の荷が着く時刻', nextArrival + '刻'],
        ['二番目の荷が待つ時間', nextStart - nextArrival + '刻']];
    }, [{arrival: 'spread'}, {arrival: 'together'}]),
];

export const workshopBenchBudgetExperiments = {
  'workshop-compare-the-time-and-energy-of-many-calculating-benches': changingConditions(energy),
  'workshop-estimate-workbench-space-before-running-the-jobs': changingConditions(space),
};
