import {changingConditions, measurement} from './workshop-measurements.js';
import {fsJournalDisk, fsJournalRecover} from './fs-journal.js';
import {checkpointRecover} from './log-checkpoint.js';
import {deviceRecoveryCases, deviceRecoveryStep, deviceRecoveryTrial} from './device-recovery.js';

const outcomes = {old:'変更前',partial:'空き表と巻物の行き先が食い違う',new:'変更後'};
const yesNo = value => value ? 'はい' : 'いいえ';
function shelfReadings(mode, step) {
  const state = fsJournalRecover(mode,step);
  return [['復旧後に棚を使用中と記す',yesNo(state.used)],['復旧後に巻物から棚をたどれる',yesNo(state.linked)],
    ['確定印のある変更をやり直した',yesNo(state.replayed)],['棚の状態',outcomes[state.outcome]]];
}

const backupTrial = measurement('新しい棚への変更を確かめたあとに灯りが消える場合と、元の保管棚そのものが使えなくなる場合を比べます。別の書庫に控えを置くかも選びましょう。',
  [['source','起きたこと',{halt:'作業だけ止まった',lost:'元の保管棚が使えなくなった'}],
   ['backup','別の書庫',{none:'控えなし',copy:'前の版の控えを置く'}]], ({source,backup}) =>
    [['戻せた台帳',source === 'halt' ? '変更後' : backup === 'copy' ? '変更前の控え' : '戻せない']],
  [{source:'halt',backup:'none'},{source:'lost',backup:'none'},{source:'lost',backup:'copy'}]);

const writing = changingConditions([
  measurement('巻物を置く棚を一つ増やします。まず空き表に「使用中」と書き、次に巻物に新しい棚の場所を書きます。途中で灯りが消えると、どちらの記録が残るでしょう？',
    [['stop','灯りが消えたとき',{'0':'書き始める前','1':'空き表を書いた直後','2':'両方を書いたあと'}]],
    ({stop}) => shelfReadings('plain',Number(stop)), [{stop:0},{stop:1},{stop:2}]),
  measurement('台帳の在庫は四つ、取り置きはゼロです。三つを取り置くと、在庫と取り置きを一緒に書き換えます。二つを一組で確かめる場合と別々に確かめる場合で、一方だけを書いたところで止めてみましょう。一組で最後まで書いた場合も試してください。',
    [['mode','記録に確定の印を押すとき',{together:'二つそろってから',separate:'一つ書くたび'}],
     ['stop','灯りが消えたとき',{first:'在庫を書いたあと',both:'取り置きも書いたあと'}]], ({mode,stop}) => {
      const afterFirst = mode === 'separate' || stop === 'both';
      return [['在庫',afterFirst ? 1 : 4],['取り置き',stop === 'both' ? 3 : 0],
        ['二つの合計',(afterFirst ? 1 : 4) + (stop === 'both' ? 3 : 0)]];
    }, [{mode:'together',stop:'first'},{mode:'separate',stop:'first'},{mode:'together',stop:'both'}]),
  backupTrial,
]);

const journalActions = {
  record:'これから変える内容を控える',seal:'控えに確定の印を押す',
  reserve:'空き表に使用中と書く',attach:'巻物に新しい棚の場所を書く',clear:'控えを片づける',
};
const journalOrder = Object.keys(journalActions);
const otherStage = stage => stage === 0 ? 0 : stage - 1;
const shelf = {
  prompts:[writing.prompts[0],
    '今度は変更の控えを先に作ります。一手ずつ作業し、確定の印を押す前と後で、灯りが消えたらどう戻せるか試しましょう。',
    ...writing.prompts.slice(1)],
  start(stage) {
    return stage === 1 ? {step:0,checked:[],readings:[]} : writing.start(otherStage(stage));
  },
  controls(stage) {
    return stage === 1 ? {...journalActions,probe:'ここで止まった場合を試す'} : writing.controls(otherStage(stage));
  },
  apply(state, action, stage) {
    if (stage !== 1) return writing.apply(state,action,otherStage(stage));
    if (action === 'probe') {
      const readings = shelfReadings('journal',state.step);
      return [{...state,readings,checked:[...state.checked,state.step]},'戻した棚の状態は「' + readings.at(-1)[1] + '」です。'];
    }
    const waiting = journalOrder[state.step];
    if (!waiting) return [state,'棚の更新はもう終わっています。'];
    if (action !== waiting) return [state,'今は「' + journalActions[waiting] + '」が先です。'];
    return [{...state,step:state.step + 1,readings:[]},journalActions[action] + '作業を終えました。'];
  },
  view(state, stage) {
    if (stage !== 1) return writing.view(state,otherStage(stage));
    const disk = fsJournalDisk('journal',state.step);
    return [['終えた手順',state.step + ' / 5'],['空き表に使用中と書いた',yesNo(disk.used)],
      ['巻物から棚をたどれる',yesNo(disk.linked)],...state.readings];
  },
  complete(stage,state) {
    return stage === 1 ? state.step === 5 && [1,2].every(step => state.checked.includes(step)) : writing.complete(otherStage(stage),state);
  },
  pending(stage,state) {
    return stage === 1 ? [] : writing.pending(otherStage(stage),state);
  },
};

const ledger = changingConditions([
  measurement('新しい棚の場所を書く前に、空き表だけ書き換えることがあります。変更の控えを使うか、いつ灯りが消えたかを変えて、再開後の空き表と巻物の行き先を比べましょう。',
    [['mode','棚の書き方',{plain:'空き表から直接書く',journal:'変更の控えを先に作る'}],
     ['stop','灯りが消えたとき',{'1':'最初の記録の直後','2':'二つ目の記録の直後','3':'次の記録まで進めたあと'}]], ({mode,stop}) => {
      const step = Math.min(Number(stop),mode === 'plain' ? 2 : 3);
      return [['止まる前に書いたもの',mode === 'plain' ? ['空き表','巻物の棚番号'][step - 1]
        : ['変更の控え','確定印','空き表'][step - 1]],...shelfReadings(mode,step)];
    }, [{mode:'plain',stop:1},{mode:'journal',stop:1},{mode:'journal',stop:2},{mode:'journal',stop:3}]),
  measurement('書庫では、新しい本文と、その棚の場所を別々に書き留めます。両方そろうと復旧のしおりを移せます。灯りが消える時点を替え、再開すると何を読めるか調べましょう。',
    [['stop','灯りが消えたとき',{'1':'本文を書いたあと','2':'棚の場所まで書いたあと','3':'しおりを移したあと'}]],
    ({stop}) => [['最初に開く版',checkpointRecover(Number(stop)) === 'new' ? '新しい版' : '変更前の版']],
    [{stop:1},{stop:2},{stop:3}]),
  measurement('棚の場所だけを書き直す書庫と、本文も棚の場所も新しく書き足す書庫があります。更新が済んだあとの古い控えを、すぐ片づけるか次の棚卸しまで残すか選んで比べましょう。',
    [['mode','書庫の決まり',{journal:'元の場所に本文を書き直す',append:'新しい場所に本文を書き足す'}],
     ['clear','使わない記録',{keep:'次の棚卸しまで残す',remove:'使わなくなった記録を片づける'}]], ({mode,clear}) => {
      const records = mode === 'journal'
        ? [{label:'元の棚にある新版',needed:true},{label:'済んだ変更の控え',needed:false}]
        : [{label:'新しく書き足した正本',needed:true},{label:'前の版',needed:false}];
      const kept = clear === 'remove' ? records.filter(record => record.needed) : records;
      return [['残った記録',kept.map(record => record.label).join('、')],['空けた棚の数',records.length - kept.length]];
    }, [{mode:'journal',clear:'keep'},{mode:'journal',clear:'remove'},{mode:'append',clear:'keep'},{mode:'append',clear:'remove'}]),
  backupTrial,
]);

const orderExperiments = changingConditions([
  measurement('受付に「注文七番」を届けましたが、返事が来ないので同じ札をもう一度送ります。札が来るたび品を出す受付と、注文番号を照合する受付を比べましょう。',
    [['mode','受付の決まり',{always:'札を受け取るたび品を出す',number:'注文番号を先に照合する'}],
     ['delivery','最初の札',{received:'受付まで届いた',lost:'受付まで届かなかった'}]], ({mode,delivery}) => {
      const requests = delivery === 'received' ? [7,7] : [7];
      const sent = mode === 'number' ? [...new Set(requests)] : requests;
      return [['届いた札',requests.length + '枚'],['品を出した回数',sent.length],['台帳に書いた番号',sent.join('、')]];
    }, [{mode:'always',delivery:'received'},{mode:'number',delivery:'received'},{mode:'number',delivery:'lost'}]),
  measurement('運搬台の仕事を打ち切りましたが、箱に返す札はもう運ばれています。箱をすぐ次の仕事に渡す場合と、前の仕事の返事を待ってから渡す場合を比べましょう。',
    [['order','箱を次へ渡すとき',{ahead:'古い返事が届く前',after:'古い返事を処理したあと'}]], ({order}) => {
      const steps = order === 'ahead' ? ['lend','reply'] : ['reply','lend'];
      let owner = '前の仕事';
      let reached;
      for (const step of steps) {
        if (step === 'lend') owner = '次の仕事';
        else reached = owner;
      }
      return [['古い返事が届いた先',reached],['次の仕事に古い返事が混ざった',yesNo(reached === '次の仕事')]];
    }, [{order:'ahead'},{order:'after'}]),
]);

const deviceOperations = {
  inspect:'状態を確かめる',quiesce:'他の仕事を受け付けないようにする',reset:'いったん止めて準備し直す',
  retry:'読取りをもう一度頼む',collect:'用意された答えを受け取る',report:'受付に知らせる',
};
const deviceScenarios = {late:'西の運搬台',stuck:'北の運搬台',broken:'東の運搬台',removed:'南の運搬台'};
const caseIds = stage => stage === 0 ? ['late','stuck'] : ['broken','removed'];
const messages = {
  assessed:'最初に頼んだ仕事の状態を確認しました。',quiesced:'他の札を受け付けないようにしました。',
  reset:'運搬台を準備し直しました。','retry-done':'読取りが終わりました。','retry-timeout':'読取りの返事が来ません。',
  'retry-assessed':'やり直しても返事がないことを確認しました。',success:'頼んでいた答えを受け取りました。',failure:'状態を受付に知らせました。',
};
const delivery = {
  prompts:['二つの運搬台に読取りを頼みましたが、返事が来ません。状態を調べてから、用意された答えを受け取るか、仕事を止めて準備し直すか決めましょう。',
    ...orderExperiments.prompts,
    '東と南の運搬台でも返事が遅れています。東はやり直しても返事が来ません。南は運搬台が外れています。それぞれを調べて受付へ知らせましょう。'],
  start(stage) {
    if (stage === 1 || stage === 2) return orderExperiments.start(stage - 1);
    const choices = caseIds(stage);
    return {selected:choices[0],trials:Object.fromEntries(choices.map(id => [id,deviceRecoveryTrial()]))};
  },
  controls(stage) {
    if (stage === 1 || stage === 2) return orderExperiments.controls(stage - 1);
    return {...Object.fromEntries(caseIds(stage).map(id => ['case:' + id,deviceScenarios[id] + 'を見る'])),...deviceOperations};
  },
  apply(state,action,stage) {
    if (stage === 1 || stage === 2) return orderExperiments.apply(state,action,stage - 1);
    if (action.startsWith('case:')) return [{...state,selected:action.slice(5)},'調べる台を替えました。'];
    const {selected,trials} = state;
    const current = trials[selected];
    const next = {...current,history:[...current.history]};
    if (!deviceRecoveryStep(selected,next,action)) {
      return [state,current.phase === 'timeout' ? 'まず運搬台の状態を確かめましょう。' :
        'いまの状態ではその作業を始められません。運搬台の様子を確かめましょう。'];
    }
    return [{...state,trials:{...trials,[selected]:next}},messages[next.phase]];
  },
  view(state,stage) {
    if (stage === 1 || stage === 2) return orderExperiments.view(state,stage - 1);
    const {selected,trials} = state;
    const phase = trials[selected].phase;
    const status = {done:'答えが用意してある',busy:'まだ作業中',absent:'台が外れている'};
    return [['選んだ台',deviceScenarios[selected]],['運搬台の様子',phase === 'timeout' ? 'まだ調べていない' :
      phase === 'assessed' ? status[deviceRecoveryCases[selected].status] : messages[phase]],
      ...caseIds(stage).map(id => [deviceScenarios[id],{success:'受取り済み',failure:'受付に連絡済み'}[trials[id].phase] ?? '確認中'])];
  },
  complete(stage,state) {
    if (stage === 1 || stage === 2) return orderExperiments.complete(stage - 1,state);
    return caseIds(stage).every(id => state.trials[id].phase === deviceRecoveryCases[id].expected);
  },
  pending(stage,state) {
    return stage === 1 || stage === 2 ? orderExperiments.pending(stage - 1,state) : [];
  },
};

export const workshopRecoveryExperiments = {
  'workshop-record-before-moving-the-shelf':shelf,
  'workshop-recover-the-last-committed-ledger':ledger,
  'workshop-recover-a-delivery-without-duplicating-it':delivery,
};
