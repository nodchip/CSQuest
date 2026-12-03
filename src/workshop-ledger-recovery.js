import {backupStep,createBackupTrial} from './backup-restore.js';
import {changingConditions,measurement,playEvents} from './workshop-measurements.js';

const tools={records:'記録棚の台',print:'印刷の受付',start:'開店前に動かす装置'};
const shops={counter:['records','start'],print:['print','start']};
const notices=measurement('記録棚の台と印刷の受付について、別々の手入れの知らせが来ました。注文の窓口と印刷の部屋の道具札を調べ、知らせに書かれた道具をどちらが使っているか確かめよう。',
  [['notice','知らせ',{records:'記録棚の台を手入れする',print:'印刷の受付を手入れする'}],
    ['shop','調べる場所',{counter:'注文の窓口',print:'印刷の部屋'}]],
  ({notice,shop})=>shops[shop].includes(notice)?[['見つかった道具',tools[notice]+'を使用中'],['照合','手入れの対象']]:
    [['照合','この窓口では使っていない']],
  [{notice:'records',shop:'counter'},{notice:'print',shop:'counter'},{notice:'print',shop:'print'}]);

const dependencies={受付:['records','start'],集計:['records','start'],印刷:['print','start'],起動:['start']};
const parts=measurement('開店前に、記録棚の台、印刷の受付、工房を開ける装置のどれかを一つ休ませます。どの仕事なら始められるか、それぞれ確かめましょう。',
  [['route','一度休ませる道具',tools]],
  ({route})=>[...Object.entries(dependencies).map(([work,parts])=>[(work==='受付'?'注文の':'')+work,parts.includes(route)?'休止':'続けられる']),
    ['修理を確かめる担当',({records:'棚の台の作り手',print:'印刷の受付の作り手',start:'開店前の装置の作り手'})[route]]],
  Object.keys(tools).map(route=>({route})));

const saved=[['copy'],['update'],['copy'],['damage'],['copy']].reduce(backupStep,createBackupTrial('corrupted'));
const copies={old:0,good:1,bad:2};
function restoreCopy(choice){
  return backupStep(saved,['restore',copies[choice]]).live;
}

const recovery={
  prompt:'戸棚には、最近の注文を記す前、最近の注文を記した直後、台帳が壊れたあとに取った控えがあります。元の台帳には手を付けず、別の机で一冊ずつ開いて、読めるか、最後の注文があるかを記してください。',
  controls:{old:'最近の注文を書く前の控えを開く',good:'最近の注文を書いた直後の控えを開く',bad:'台帳が壊れたあとの控えを開く'},
  start:()=>({copy:null,restored:null}),
  send(s,copy){
    const restored=restoreCopy(copy);
    const note=restored==='new'?'読める控えで、最近の注文も見つかりました。':restored==='old'?'読めますが、最近の注文はありません。':'控えを開きましたが、台帳の文字は読めません。';
    return {copy,restored,note};
  },
  read:s=>[['控えの状態',s.restored==='corrupt'?'読めない':s.restored?'読める':'まだ開いていない'],
    ['最近の注文',s.restored==='new'?'見つかった':s.restored==='old'?'見つからない':'確認できない']],
  checks:{'古い正常な控えには最近の注文がない':s=>s.copy==='old'&&s.restored==='old',
    '壊れたあとの控えは読めない':s=>s.copy==='bad'&&s.restored==='corrupt',
    '最近の注文を含む正常な控えを見つける':s=>s.copy==='good'&&s.restored==='new'},
};

const startRecovery=()=>({isolated:false,installed:false,active:false,restored:null,checked:false,probe:false,opened:false,tried:false});
const reopen={
  prompt:'壊れた道具を分けて修理し、まず受付を開けられるか調べましょう。修理した道具で台を動かし、正常な控えを試験机に戻してからも確認してね。最後の注文を照らし、見本の注文を通してから受付を開けます。',
  controls:{isolate:'具合の悪い道具を受付から外す',install:'作り手が用意した修理を施す',activate:'修理した道具で台を動かす',
    restore:'最近の注文を含む控えを試験机に戻す',inspect:'最後の注文と台帳を照らす',probe:'見本の注文を一件通す',open:'受付を開けられるか調べる',reset:'受付を開ける前に戻す'},
  start:startRecovery,
  send(s,a){
    if(a==='reset')return {...startRecovery(),note:'受付を止めたところへ戻しました。'};
    if(s.opened)return {...s,note:'受付は再開しています。'};
    if(a==='isolate')return {...s,isolated:true,note:'具合の悪い道具を受付から外しました。'};
    if(a==='install'&&s.isolated)return {...s,installed:true,tried:false,note:'修理を施しました。まだこの道具で台は動かしていません。'};
    if(a==='activate'&&s.installed)return {...s,active:true,tried:false,note:'修理した道具で試験机の台を動かしました。'};
    if(a==='restore')return {...s,restored:restoreCopy('good'),tried:false,note:'正常な控えを試験机に戻しました。'};
    if(a==='inspect'&&s.restored==='new')return {...s,checked:true,note:'最後の注文があることを照合しました。'};
    if(a==='probe'&&s.active&&s.checked)return {...s,probe:true,note:'試験机で見本の注文が通りました。'};
    if(a==='open'){
      const opened=s.active&&s.checked&&s.probe;
      return {...s,opened,tried:true,note:opened?'新しい注文を受けられます。':'まだ受付を開ける支度がそろっていません。'};
    }
    return {...s,note:'必要な前の作業から進めましょう。'};
  },
  read:s=>[['受付',s.opened?'再開':'休止中'],['修理した道具',s.active?'動かした':s.installed?'まだ動かしていない':'修理前'],
    ['台帳',s.checked?'照合した':s.restored?'試験机へ戻した':'まだ戻していない'],['見本の注文',s.probe?'通った':'まだ試していない']],
  checks:{'修理しただけではまだ開けない':s=>s.tried&&s.installed&&!s.active,
    '道具と控えを戻しても見本の注文が要る':s=>s.tried&&s.active&&s.restored==='new'&&!s.probe,
    '最後の注文と見本を確かめて再開する':s=>s.opened},
};

const checks=changingConditions([notices,parts]);
const events=playEvents([recovery,reopen]);
const at=i=>i<2?checks:events;
const pos=i=>i%2;
export const workshopLedgerRecovery={
  'workshop-restore-after-a-maintenance-notice':{
    prompts:[...checks.prompts,...events.prompts],
    start:i=>at(i).start(pos(i)),
    controls:i=>at(i).controls(pos(i)),
    apply:(s,a,i)=>at(i).apply(s,a,pos(i)),
    view:(s,i)=>at(i).view(s,pos(i)),
    complete:(i,s)=>at(i).complete(pos(i),s),
    pending:(i,s)=>at(i).pending(pos(i),s),
  },
};
