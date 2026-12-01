import {changingConditions, measurement} from './workshop-measurements.js';
import {coherentLineTrace} from './forge-smp-scheduling.js';
import {createReplica, replicaStep} from './replica-lag.js';
import {distributedAction, distributedCase, distributedCreate} from './distributed-file.js';

const localCopies = changingConditions([
  measurement('二台の計算台が、同じ数字を手元に控えます。先に西の台で「6」と書き、東の台で読みます。そのあと西で「7」と書くかを選び、東の控えと、次に読んだ数字を比べましょう。',
    [['update','西の台',{wait:'そのままにする',write:'「7」と書く'}]], ({update}) => {
      const steps = [['write','A',6],['read','B'],...(update === 'write' ? [['write','A',7]] : []),['read','B']];
      const trace = coherentLineTrace(steps);
      return [['東の台にあった控え',trace.at(-2).caches.B.value ?? '使えなくなった'],
        ['東の台が読み直した数字',trace.at(-1).read]];
    }, [{update:'wait'},{update:'write'}]),
  measurement('ノノは台帳の「6」を小さな札に写しました。リラが台帳を「7」に書き換えます。札を読む場合と、台帳を読み直す場合で、ノノが読む数字を比べましょう。',
    [['read','ノノが開くもの',{note:'手元の札',ledger:'台帳の同じ行'}]], ({read}) => {
      const ledger = {value:6};
      const note = ledger.value;
      ledger.value = 7;
      return [['台帳の数字',ledger.value],['ノノが読んだ数字',read === 'note' ? note : ledger.value]];
    }, [{read:'note'},{read:'ledger'}]),
  measurement('台帳の写しを開くと、そのとき確かめた版を最後まで読む決まりです。リラが正本を「7」に書き換えたあと、ノノが今の写しを読み続ける場合と、閉じて新しい写しを開く場合を比べましょう。',
    [['read','読み方',{same:'開いている写しを読む',again:'今の写しを閉じてから開き直す'}]], ({read}) => {
      const archive = [6];
      const opened = archive.length - 1;
      archive.push(7);
      return [['正本の数字',archive.at(-1)],['開いて読む数字',archive[read === 'same' ? opened : archive.length - 1]]];
    }, [{read:'same'},{read:'again'}]),
]);

const replicaControls = {
  write:'本館の在庫を3にする',readPrimary:'本館の台帳を読む',readReplica:'分館の台帳を読む',
  deliver:'更新を分館へ届ける',heal:'伝令の道を直す',
};
const copies = {
  prompts:[...localCopies.prompts,
    '本館と分館の台帳には「4」とありますが、伝令の道が途切れています。本館の台帳を「3」にして両方を読み、届けられるか試しましょう。道を直せたら、更新を届けて分館の台帳を読み直します。'],
  start(stage) {return stage === 3 ? createReplica() : localCopies.start(stage);},
  controls(stage) {return stage === 3 ? replicaControls : localCopies.controls(stage);},
  apply(state,action,stage) {
    if (stage !== 3) return localCopies.apply(state,action,stage);
    const next = replicaStep(state,action);
    return [next,next.message];
  },
  view(state,stage) {
    if (stage !== 3) return localCopies.view(state,stage);
    return [['伝令の道',state.partition ? '途切れている' : '通れる'],
      ['分館に届けていない更新',state.pending ? 'ある' : 'ない']];
  },
  pending(stage,state) {return stage === 3 ? [] : localCopies.pending(stage,state);},
  complete(stage,state) {return stage === 3 ? Object.values(state.flags).every(Boolean) : localCopies.complete(stage,state);},
};

const shared = changingConditions([
  measurement('谷の向こうの書庫で台帳の在庫が「5」になりました。こちらの控えに書いてあるのは「4」です。道が通れる日と途切れた日で、書庫へ尋ねる場合と控えを読む場合を試しましょう。',
    [['route','伝令の道',{open:'通れる',closed:'途切れている'}],['read','尋ねる先',{archive:'向こうの書庫',copy:'手元の控え'}]],
    ({route,read}) => [['読めた数字',read === 'copy' ? 4 : route === 'open' ? 5 : '返事なし'],
      ['使った版',read === 'copy' ? '控えを取ったときの版' : route === 'open' ? '書庫の版' : 'なし']],
    [{route:'open',read:'archive'},{route:'closed',read:'archive'},{route:'closed',read:'copy'}]),
  measurement('書庫に許可をもらうと、台帳の控えを使えます。向こうの職人が同じ台帳を書き換えると、書庫は控えの使用を取り消す知らせを送ります。その知らせを受けた控えで読もうとした場合と、書庫に尋ね直した場合を比べましょう。',
    [['changed','向こうの職人',{stay:'書き換えていない',update:'書き換えて知らせを送った'}],
     ['read','読みに行く先',{copy:'手元の控え',archive:'書庫へ尋ね直す'}]], ({changed,read}) => {
      const updated = changed === 'update';
      return [['控えを使う許可',updated ? '取り消された' : 'ある'],
        ['読めた数字',read === 'archive' ? updated ? 5 : 4 : updated ? '書庫に尋ね直す必要がある' : 4]];
    }, [{changed:'stay',read:'copy'},{changed:'update',read:'copy'},{changed:'update',read:'archive'}]),
  measurement('道が途切れている間に、両方の工房が同じ台帳を書きました。再び道が通れます。控えの版や更新の許可を照合する場合と、そのまま渡す場合で、どの数字が書庫に残るかを確かめましょう。',
    [['plan','控えを送る前',{blind:'確認せず書き換えを頼む',compare:'前に読んだ版と今の版を照合する'}],
     ['access','いまの許可',{editor:'書き換えられる',reader:'読むだけ'}]], ({plan,access}) => {
      const local = {base:1,value:2};
      const archive = {version:2,value:5};
      if (access === 'reader') return [['結果','書き換える許可がない'],['書庫の数字',archive.value]];
      if (plan === 'compare' && local.base !== archive.version) {
        return [['結果','両方の変更があるので保留した'],['書庫の数字',archive.value]];
      }
      return [['結果','向こうの変更を上書きした'],['書庫の数字',local.value]];
    }, [{plan:'blind',access:'editor'},{plan:'compare',access:'editor'},{plan:'compare',access:'reader'}]),
]);

const shareScene = stage => stage === 0 ? stage : stage - 1;
const requiredReads = ['initial','dirty','stale','fresh'];
const valley = {
  prompts:[shared.prompts[0],
    'ノノが開いた台帳は第1版です。向こうの職人は第2版を書こうとしています。書き始める前、書きかけ、書き手が閉じたあと、ノノが開き直したあとで、手元の版を確かめましょう。',
    ...shared.prompts.slice(1)],
  start(stage) {return stage === 1 ? distributedCreate() : shared.start(shareScene(stage));},
  controls(stage) {
    return stage === 1 ? {read:'ノノが開いている版を確かめる',write:'向こうで台帳を書き始める',
      close:'向こうで書き終えて閉じる',reopen:'ノノが台帳を開き直す'} : shared.controls(shareScene(stage));
  },
  apply(state,action,stage) {
    if (stage !== 1) return shared.apply(state,action,shareScene(stage));
    if (action === 'read') {
      const seen = [...new Set([...state.seen,distributedCase(state)])];
      return [{...state,seen},'ノノが開いているのは第' + state.reader + '版です。'];
    }
    const next = {...state};
    if (!distributedAction(next,action)) return [state,'書き手の作業の順を確かめましょう。'];
    return [next,{write:'向こうで台帳を書き始めました。',close:'書き手が台帳を閉じました。',reopen:'ノノが台帳を開き直しました。'}[action]];
  },
  view(state,stage) {
    if (stage !== 1) return shared.view(state,shareScene(stage));
    return [['書き手の作業',state.closed ? '書き終えて閉じた' : state.dirty ? '書きかけ' : 'まだ書いていない'],
      ['版を確かめた場面',state.seen.length + ' / 4']];
  },
  pending(stage,state) {return stage === 1 ? [] : shared.pending(shareScene(stage),state);},
  complete(stage,state) {
    return stage === 1 ? requiredReads.every(mark => state.seen.includes(mark)) : shared.complete(shareScene(stage),state);
  },
};

export const workshopLedgerCopyExperiments = {
  'workshop-which-copy-should-we-read':copies,
  'workshop-read-the-new-ledger-from-across-the-valley':valley,
};
