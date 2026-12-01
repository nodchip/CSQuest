import {changingConditions, measurement} from './workshop-measurements.js';
import {meanMemoryTime} from './forge-memory-latencies.js';
import {createWorkingTrial, workingNeedsVictim, workingPages, workingStep} from './working-set.js';
import {anomalySequence, simulatePages} from './page-lab.js';
import {traversalModes, traversalSnapshot} from './table-locality.js';
import {freeIndexChange, freeIndexCreate, freeIndexHasRun, freeIndexRestore} from './free-space-index.js';

const traversal = ['mode','表を読む順',traversalModes];
const byMode = Object.keys(traversalModes).map(mode => ({mode}));

function readTable({mode}) {
  const {history, faults, sum} = traversalSnapshot(mode,16);
  return [['最後に読んだ欄',(history.at(-1).row + 1) + '行 ' + (history.at(-1).column + 1) + '列'],
    ['開いたページの順',history.map(entry => entry.page).join(' → ')],
    ['取り寄せた回数',faults],['数字の合計',sum]];
}

const fastLedgers = changingConditions([
  measurement('机の控え、作業棚、保管庫の順に台帳を探します。同じ台帳をすぐ読み直すときと、机の控えを片づけたとき、作業棚からも片づけたときで、取りに行く場所を比べましょう。',
    [['place','台帳を探す前',{desk:'机に控えがある',shelf:'机の控えを片づけた',store:'机と作業棚を片づけた'}]], ({place}) => {
      const layers = ['机','作業棚','保管庫'];
      const target = {desk:0,shelf:1,store:2}[place];
      return [['調べた場所',layers.slice(0,target + 1).join(' → ')],['台帳を見つけた場所',layers[target]],
        ['かかった時間',[2,12,90][target] + '刻']];
    }, [{place:'desk'},{place:'shelf'},{place:'store'}]),
  measurement('机が大きいほど台帳を多く載せられます。小さな机では調べるのが早い代わりに、作業棚へ行くことが増えます。机の大きさと棚までの距離を変え、一回あたりの平均を比べましょう。',
    [['size','机',{small:'小',middle:'中',large:'大'}],['distance','作業棚',{near:'近い',far:'遠い'}]], ({size,distance}) => {
      const [lookup,miss] = {small:[2,.35],middle:[4,.10],large:[8,.02]}[size];
      const trip = distance === 'near' ? 24 : 80;
      return [['机を調べる時間',lookup + '刻'],['棚まで行く割合',Math.round(miss * 100) + '％'],
        ['一回あたりの平均',Number(meanMemoryTime(lookup,miss,trip).toFixed(2)) + '刻']];
    }, [{size:'small',distance:'near'},{size:'middle',distance:'near'},{size:'large',distance:'near'},
      {size:'large',distance:'far'},{size:'middle',distance:'far'}]),
  measurement('計算の道具を速くすれば、計算の時間が短くなります。机を広げれば、台帳を取りに行く回数が減ります。今の道具、速い道具、広い机を試し、終わるまでの時間を比べましょう。',
    [['speed','計算の道具',{normal:'いつもの道具',fast:'二倍速い道具'}],['space','机',{small:'小さい机',large:'広い机'}]], ({speed,space}) => {
      const compute = speed === 'normal' ? 50 : 25;
      const trips = space === 'small' ? 8 : 2;
      return [['計算',compute + '刻'],['台帳を取りに行く回数',trips],['取り寄せを待つ時間',trips * 80 + '刻'],['全体',compute + trips * 80 + '刻']];
    }, [{speed:'normal',space:'small'},{speed:'fast',space:'small'},{speed:'normal',space:'large'}]),
  measurement('四行四列の台帳を読みます。手元に置けるのは二ページで、一行が一ページにあります。すべて足した結果と、取りに行った回数を、行ごとと列ごとで確かめましょう。',
    [traversal],readTable,[{mode:'rows'},{mode:'columns'}]),
]);

function readWorkingPages(capacity) {
  let state = createWorkingTrial(capacity === 2 ? 'two' : 'three');
  while (state.index < workingPages.length) {
    state = workingStep(state,workingNeedsVictim(state) ? 'victim:' + state.order[0] : 'read');
  }
  return state;
}

const pageLedgers = changingConditions([
  measurement('赤・青・緑の札を順に三度読みます。一度手元に置いた札は、空きがなくなるまで残せます。置き台を二つと三つに変え、棚から取りに行った回数を比べましょう。',
    [['frames','手元の台',{'2':'二つ','3':'三つ'}]], ({frames}) => {
      const {order,faults} = readWorkingPages(Number(frames));
      return [['最後に台にある札',order.map(page => ({A:'赤',B:'青',C:'緑'})[page]).join('、')],['取り寄せた回数',faults]];
    }, [{frames:2},{frames:3}]),
  measurement('五種類の札を、作業札に書かれた順に十二回読みます。「先に置いた札を戻す」決まりで、台を増やすとどうなるでしょう？ 戻す決まりも変え、手元から棚へ戻した札を比べましょう。',
    [['frames','手元の台',{'3':'三つ','4':'四つ'}],
     ['rule','棚へ戻す札',{fifo:'先に置いた札',lru:'長く読んでいない札',optimal:'次に読むのが最も遅い札（先の順が分かる場合）'}]], ({frames,rule}) => {
      const {faults,steps} = simulatePages(anomalySequence,Number(frames),rule);
      return [['読んだ順',anomalySequence.join(' → ')],
        ['棚へ戻した札',steps.flatMap(item => item.victim ? [item.victim] : []).join(' → ') || 'なし'],['取り寄せた回数',faults]];
    }, [{frames:3,rule:'fifo'},{frames:4,rule:'fifo'},{frames:4,rule:'lru'},{frames:4,rule:'optimal'}]),
  measurement('二人の職人が、三種類ずつの札を繰り返し読みます。台は全部で五つです。三つの台を渡す相手を変えたり、片方を待たせたりして、どちらが札を何度も取り寄せるか確かめましょう。',
    [['plan','台の渡し方',{first:'ノノに三つ、リラに二つ',second:'ノノに二つ、リラに三つ',pause:'ノノに三つ渡し、リラは待つ'}]], ({plan}) => {
      const nono = readWorkingPages(plan === 'second' ? 2 : 3).faults;
      const lira = plan === 'pause' ? '作業を待っている' : readWorkingPages(plan === 'second' ? 3 : 2).faults;
      return [['ノノが取り寄せた回数',nono],['リラが取り寄せた回数',lira]];
    }, [{plan:'first'},{plan:'second'},{plan:'pause'}]),
  measurement('四行四列の台帳を合計します。一行で一ページを使い、手元には二ページまで置けます。読み方を変えて、合計と取り寄せた回数を記録しましょう。',
    [traversal],readTable,byMode),
]);

const spaceMeasurements = changingConditions([
  measurement('長さ十の台帳を、同じ幅の区画にしまいます。幅を二、四、六から選び、いくつ区画を使うかと、最後にどれだけ余るかを比べましょう。',
    [['size','区画の幅',{'2':'二','4':'四','6':'六'}]], ({size}) => {
      const width = Number(size);
      const used = Math.ceil(10 / width);
      return [['使う区画',used + '個'],['最後の区画の余り',used * width - 10]];
    }, [{size:2},{size:4},{size:6}]),
  measurement('三つ続く空きに台帳を置きたいそうです。空きが飛び飛びにある棚で、荷物を一つ動かして空きをまとめましょう。棚の番号の下に「空」が何個続くか確かめてください。',
    [['move','荷物',{none:'動かさない',join:'棚1の荷物を棚6へ移す'}]], ({move}) => {
      const before = [0,2,3,5,6];
      const free = move === 'none' ? before : [...before.filter(spot => spot !== 6),1];
      return [['棚0〜7',Array.from({length:8},(_,i) => free.includes(i) ? '空' : '荷').join(' ')],
        ['空きの合計',free.length],['三つ続く空き',freeIndexHasRun(free) ? 'ある' : 'ない']];
    }, [{move:'none'},{move:'join'}]),
  measurement('小さな札を三枚入れる仕事と、長い台帳を続きの棚へしまう仕事があります。区画の幅を変え、使う棚の数と棚に残る余りの両方を比べましょう。',
    [['job','しまうもの',{cards:'長さ一の札を三枚',ledger:'長さ十の台帳'}],
     ['size','区画の幅',{'2':'二','4':'四'}]], ({job,size}) => {
      const width = Number(size);
      const lengths = job === 'cards' ? [1,1,1] : [10];
      const slots = lengths.reduce((sum,length) => sum + Math.ceil(length / width),0);
      return [['探す区画の数',slots],['区画に残る余り',slots * width - lengths.reduce((sum,length) => sum + length,0)]];
    }, [{job:'cards',size:2},{job:'cards',size:4},{job:'ledger',size:2},{job:'ledger',size:4}]),
]);

const measurementStage = stage => stage === 3 ? 2 : stage;
const space = {
  prompts:[...spaceMeasurements.prompts.slice(0,2),
    '空いた順に棚の札をつないだひもがあります。先頭の棚を一つ使い、使った棚を返してから、もう一度先頭を使いましょう。返した棚を二度返すとどうなるかも試せます。',
    spaceMeasurements.prompts[2]],
  start(stage) {
    return stage === 2 ? {index:{...freeIndexCreate(),mode:'list'},last:undefined,returned:false,reused:false}
      : spaceMeasurements.start(measurementStage(stage));
  },
  controls(stage) {
    return stage === 2 ? {take:'ひもの先頭の棚を使う',give:'最後に借りた棚を返す'}
      : spaceMeasurements.controls(measurementStage(stage));
  },
  apply(state, action, stage) {
    if (stage !== 2) return spaceMeasurements.apply(state,action,measurementStage(stage));
    const {index,last,returned} = state;
    const take = action === 'take';
    const spot = take ? index.free.list[0] : last;
    if (spot === undefined) return [state,take ? '空いた棚がありません。' : '返せる棚がありません。'];
    if (!take && index.free.list.includes(spot)) return [state,'棚' + spot + 'はもう返してあります。'];
    const next = freeIndexRestore({...index,selected:spot});
    freeIndexChange(next,take ? 'allocate' : 'release');
    return [{index:next,last:spot,returned:returned || !take,
      reused:state.reused || (take && returned && spot === last)},'棚' + spot + (take ? 'を使いました。' : 'をひもの先頭に戻しました。')];
  },
  view(state,stage) {
    if (stage !== 2) return spaceMeasurements.view(state,measurementStage(stage));
    return [['ひもに並ぶ空き棚',state.index.free.list.join(' → ') || 'なし'],
      ['最後に使った棚',state.last ?? 'なし'],
      ['三つ続く空き',freeIndexHasRun(state.index.free.list) ? 'ある' : 'ない']];
  },
  complete(stage,state) {
    return stage === 2 ? state.reused : spaceMeasurements.complete(measurementStage(stage),state);
  },
  pending(stage,state) {
    return stage === 2 ? [] : spaceMeasurements.pending(measurementStage(stage),state);
  },
};

export const workshopMemoryExperiments = {
  'workshop-fit-the-busy-ledgers-in-fast-memory':fastLedgers,
  'workshop-finish-the-table-with-fewer-page-loads':pageLedgers,
  'workshop-make-room-for-the-next-ledger':space,
};
