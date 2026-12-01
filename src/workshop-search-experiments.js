import {changingConditions, measurement} from './workshop-measurements.js';
import {mergeSide} from './merge-sort.js';
import {isSorted} from './sorting.js';

function searchShelf(shelf, target, method) {
  let low = 0;
  let high = shelf.length - 1;
  const visited = [];
  while (low <= high) {
    const index = method === 'middle' ? Math.floor((low + high) / 2) : low;
    const current = shelf[index];
    visited.push(current);
    if (current === target) return {found:true, visited};
    if (method === 'middle' && current > target) high = index - 1;
    else low = index + 1;
  }
  return {found:false, visited};
}

function searchTree(method) {
  const tree = {5:[3,8],3:[2,1],8:[4],2:[],1:[],4:[]};
  const pending = [5];
  const visited = [];
  while (pending.length) {
    const current = pending.shift();
    visited.push(current);
    if (current === 1) return {found:true,visited};
    if (method === 'near') pending.push(...tree[current]);
    else pending.unshift(...tree[current]);
  }
  return {found:false,visited};
}

function sortCards(cards, method, preferLeft, visits) {
  visits?.push(cards.length);
  if (method === 'insert') {
    const row = [];
    for (const card of cards) {
      const before = row.findIndex(other => other.value > card.value);
      row.splice(before < 0 ? row.length : before, 0, card);
    }
    return row;
  }
  if (cards.length < 2) return cards.slice();
  const middle = Math.floor(cards.length / 2);
  const left = sortCards(cards.slice(0, middle), 'merge', preferLeft, visits);
  const right = sortCards(cards.slice(middle), 'merge', preferLeft, visits);
  const output = [];
  let l = 0;
  let r = 0;
  while (l < left.length && r < right.length) {
    if (mergeSide(left[l], right[r], preferLeft) === 'left') output.push(left[l++]);
    else output.push(right[r++]);
  }
  return [...output, ...left.slice(l), ...right.slice(r)];
}

const archive = changingConditions([
  measurement('「1」の札を探します。二つの棚では、端から調べる方法と真ん中で範囲をしぼる方法を試します。枝分かれした棚では、入口から近い場所を先に見る場合と、一つの枝を奥までたどる場合を比べましょう。',
    [['shelf','札の置き方',{mixed:'棚に「3、4、1」と並べる',sorted:'棚に「1、3、4」と並べる',tree:'枝分かれした棚に置く'}],
     ['method','探し方',{edge:'端から一枚ずつ',middle:'真ん中を見て範囲をしぼる',near:'入口から近い場所を先に見る',deep:'一つの枝を奥までたどる'}]], ({shelf,method}) => {
      const branchSearch = ['near','deep'].includes(method);
      if ((shelf === 'tree') !== branchSearch) return [['探し方','選んだ棚ではこの探し方を使えません']];
      const {found,visited} = branchSearch ? searchTree(method)
        : searchShelf(shelf === 'sorted' ? [1,3,4] : [3,4,1], 1, method);
      return [['調べた札',visited.join(' → ')],['「1」の札',found ? '見つかった' : '見つからなかった']];
    }, [{shelf:'mixed',method:'edge'},{shelf:'mixed',method:'middle'},{shelf:'sorted',method:'middle'},
      {shelf:'tree',method:'near'},{shelf:'tree',method:'deep'}]),
  measurement('番号が同じ札は、棚に届いた順を保つ決まりです。「2」の札は赤、青の順に届きました。並べ方を変え、二組を合わせるときに同じ番号が出たらどちらを先に取るか試しましょう。',
    [['method','並べ方',{insert:'整った列に一枚ずつ差し込む',merge:'二組に分けてから合わせる'}],
     ['tie','同じ番号の取り方',{left:'左の組を先に取る',right:'右の組を先に取る'}]], ({method,tie}) => {
      const cards = [{value:2,mark:'赤'},{value:3,mark:'白'},{value:2,mark:'青'},{value:1,mark:'緑'}];
      const row = sortCards(cards, method, tie === 'left');
      const equal = row.filter(card => card.value === 2).map(card => card.mark);
      return [['番号の並び',row.map(card => card.value).join('、')],['「2」の札の順番',equal.join(' → ')]];
    }, [{method:'insert'},{method:'merge',tie:'left'},{method:'merge',tie:'right'}]),
  measurement('文庫から市場へは二刻で着きます。文庫から泉へは一刻、泉から市場へは二刻です。知らせを市場に運ぶときと、道を整備して三か所すべてを結ぶときで、選ぶ道を変えて費用を比べましょう。',
    [['well','文庫と泉の道',{skip:'使わない',use:'使う'}],
     ['square','泉と市場の道',{skip:'使わない',use:'使う'}],
     ['direct','文庫と市場の道',{use:'使う',skip:'使わない'}]], ({well,square,direct}) => {
      const through = well === 'use' && square === 'use';
      const journey = direct === 'use' ? 2 : through ? 3 : null;
      const selected = [well,square,direct].filter(choice => choice === 'use').length;
      const cost = (well === 'use' ? 1 : 0) + (square === 'use' ? 2 : 0) + (direct === 'use' ? 2 : 0);
      return [['市場までの最短時間',journey === null ? 'たどり着けない' : journey + '刻'],
        ['三か所を結べたか',selected >= 2 ? '結べた' : '結べていない'],['整備費',cost]];
    }, [{well:'skip',square:'skip',direct:'use'},{well:'use',square:'use',direct:'skip'},
      {well:'skip',square:'use',direct:'use'}]),
]);

const shelf = [12,16,21,27,31,36,42,49];
const searchVisits = target => searchShelf(shelf, target, 'edge').visited.length;

const bookOrders = changingConditions([
  measurement('棚には八冊の本が並んでいます。ノノが端から一冊ずつ背表紙を見ます。先頭の12番、最後の49番、棚にない50番を探して、何冊調べるか数えましょう。',
    [['book','探す本',{'12':'12番','49':'49番','50':'50番'}]], ({book}) => {
      const {found,visited} = searchShelf(shelf, Number(book), 'edge');
      return [['調べた本',visited.join(' → ')],['調べた回数',visited.length],['本を見つけたか',found ? '見つけた' : '棚になかった']];
    }, [{book:12},{book:49},{book:50}]),
  measurement('一日の8件の注文を調べましょう。すべて先頭の本を頼まれた場合と、棚の八冊を一冊ずつ頼まれた場合では、一件あたり何冊調べることになるでしょう？',
    [['orders','その日の注文',{front:'先頭の本を8件',every:'棚の八冊を1件ずつ'}]], ({orders}) => {
      const targets = shelf.map(book => orders === 'front' ? shelf[0] : book);
      const comparisons = targets.map(searchVisits);
      const total = comparisons.reduce((sum,count) => sum + count,0);
      return [['注文ごとの比較回数',comparisons.join('、')],['全体の比較回数',total],['一件あたりの平均',total / comparisons.length]];
    }, [{orders:'front'},{orders:'every'}]),
  measurement('今度は32件の注文が来ます。棚にある本への注文は、どの本も同じ件数です。棚にない本への注文を混ぜる割合を変え、平均と最も多く調べた回数を比べましょう。',
    [['missing','棚にない本の注文',{'0':'なし','8':'32件のうち8件','16':'32件のうち16件'}]], ({missing}) => {
      const absent = Number(missing);
      const present = (32 - absent) / shelf.length;
      const comparisons = shelf.flatMap(book => Array(present).fill(searchVisits(book)));
      comparisons.push(...Array(absent).fill(searchVisits(50)));
      const total = comparisons.reduce((sum,count) => sum + count,0);
      return [['全体の比較回数',total],['一件あたりの平均',total / comparisons.length],['最も多く比較した回数',Math.max(...comparisons)]];
    }, [{missing:0},{missing:8},{missing:16}]),
]);

const parcelCards = [7,2,5,3,1,6,4,8].map(value => ({value}));
const labels = cards => cards.map(card => card.value).join('、') || 'なし';
const leftGroup = parcelCards.slice(0, 4);
const rightGroup = parcelCards.slice(4);
const prepared = {
  left:sortCards(leftGroup, 'merge', true),
  right:sortCards(rightGroup, 'merge', true),
};

const splitAndCount = changingConditions([
  measurement('札が八枚あります。まず左右四枚ずつに分けます。左だけ、右だけ、両方を並べて、先頭から一枚ずつ取る準備ができるのはいつか比べましょう。',
    [['side','並べる組',{left:'左だけ',right:'右だけ',both:'両方'}]], ({side}) => {
      const left = side === 'right' ? leftGroup : sortCards(leftGroup, 'merge', true);
      const right = side === 'left' ? rightGroup : sortCards(rightGroup, 'merge', true);
      return [['左の組',labels(left)],['右の組',labels(right)],
        ['二組を合わせる準備',[left,right].every(cards => isSorted(cards.map(card => card.value))) ? 'できた' : 'もう一方を並べる']];
    }, [{side:'left'},{side:'right'},{side:'both'}]),
  measurement('番号順の棚から一枚を探すときは、真ん中の番号を見て片側を調べます。混ざった札を並べるときは、左右の組を両方とも並べます。札の枚数を変え、調べる範囲や手を入れた組を比べましょう。',
    [['task','作業',{find:'並んだ棚から一枚探す',sort:'ばらばらの札をそろえる'}],
     ['size','札の枚数',{'4':'四枚','8':'八枚'}]], ({task,size}) => {
      const cards = parcelCards.slice(0, Number(size));
      if (task === 'find') {
        const ordered = sortCards(cards, 'merge', true).map(card => card.value);
        const result = searchShelf(ordered, ordered.at(-1), 'middle');
        return [['調べた番号',result.visited.join(' → ')],['調べた札の枚数',result.visited.length]];
      }
      const visits = [];
      const row = sortCards(cards, 'merge', true, visits);
      return [['そろえた並び',labels(row)],['調べた組の枚数',visits.join(' → ')],['調べた組の数',visits.length]];
    }, [{task:'find',size:4},{task:'find',size:8},{task:'sort',size:4},{task:'sort',size:8}]),
]);

const divideAndMerge = {
  prompts:[splitAndCount.prompts[0],
    '並べた二組を合わせましょう。左右それぞれのいちばん手前の札を見比べて、一枚ずつ中央の列に置いてください。',
    splitAndCount.prompts[1]],
  start(stage) {
    return stage === 1 ? {...prepared, row:[]} : splitAndCount.start(stage === 0 ? 0 : 1);
  },
  controls(stage) {
    return stage === 1 ? {left:'左の組から一枚取る',right:'右の組から一枚取る'} : splitAndCount.controls(stage === 0 ? 0 : 1);
  },
  apply(state, action, stage) {
    if (stage !== 1) return splitAndCount.apply(state, action, stage === 0 ? 0 : 1);
    const {left,right,row} = state;
    const card = state[action][0];
    if (!card) return [state,'この組にはもう札がありません。'];
    if (left.length && right.length && action !== mergeSide(left[0], right[0])) {
      return [state,'「' + card.value + '」より小さい「' + Math.min(left[0].value,right[0].value) + '」が、もう一方の組の先頭にあります。'];
    }
    return [{...state,[action]:state[action].slice(1),row:[...row,card]},'「' + card.value + '」の札を中央の列に置きました。'];
  },
  view(state, stage) {
    if (stage !== 1) return splitAndCount.view(state, stage === 0 ? 0 : 1);
    return [['左の組',labels(state.left)],['右の組',labels(state.right)],['中央の列',labels(state.row)]];
  },
  complete(stage, state) {
    return stage === 1 ? state.row.length === parcelCards.length : splitAndCount.complete(stage === 0 ? 0 : 1, state);
  },
  pending(stage, state) {
    return stage === 1 ? [] : splitAndCount.pending(stage === 0 ? 0 : 1, state);
  },
};

export const workshopSearchExperiments = {
  'workshop-show-how-the-archive-solves-search-sort-and-route-tasks': archive,
  'workshop-count-the-search-when-some-orders-are-missing': bookOrders,
  'workshop-sort-two-small-piles-before-joining-the-whole-row': divideAndMerge,
};
