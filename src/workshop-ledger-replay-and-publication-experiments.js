import {changingConditions,measurement,playEvents} from './workshop-measurements.js';

const sourceCards=[3,1,2];
const numberOrder=(a,b)=>a-b;
const rowText=values=>values?.join('・')??'まだない';
const benchStart=()=>({input:null,output:null,note:'',fresh:false,copy:false});
const benchControls={prepare:'三枚の札を机に出す',sort:'小さい順に並べて掲示する',append:'零の札を机に足す'};
function arrange(state,action){
  switch(action){
    case 'prepare':return {...state,input:sourceCards,fresh:false,note:'三枚の札を机に出した。'};
    case 'append':
      if(!state.input)return {...state,note:'最初の三枚を出してから足そう。'};
      return {...state,input:[...state.input,0],fresh:false,note:'机に零の札を足した。'};
    case 'sort':
      if(!state.input)return {...state,note:'机に札がないので並べ直せない。'};
      return {...state,output:[...state.input].sort(numberOrder),fresh:true,note:'机の札を小さい順に並べて掲示した。'};
  }
}
const benchRead=({input,output,note})=>[['机の札',rowText(input)],['掲示に残る札',rowText(output)],['したこと',note]];
const manual={
  prompt:'棚に三枚の札があります。机へ出して小さい順に並べ、その順を掲示しよう。机に零の札を一枚足した直後と、もう一度並べた後で、掲示が変わるか見比べます。',
  controls:benchControls,start:benchStart,send:arrange,read:benchRead,
  checks:{
    '最初の三枚を並べた掲示を記す':s=>rowText(s.input)==='3・1・2'&&rowText(s.output)==='1・2・3',
    '零を机に足しても前の掲示が残ることを記す':s=>rowText(s.input)==='3・1・2・0'&&rowText(s.output)==='1・2・3',
    '並べ直して零が先頭に来たことを記す':s=>rowText(s.input)==='3・1・2・0'&&rowText(s.output)==='0・1・2・3',
  },
};

const rebuild={
  prompt:'翌朝、机は片づけられていますが、昨日の掲示は残っています。先に並べようとするとどうなるか試し、三枚を出す、零を足す、並べる、の順で掲示を作り直そう。',
  controls:{clear:'机を片づける',...benchControls,seal:'札の用意と作業順を手引きに残す'},
  start:()=>({...benchStart(),output:[0,1,2,3]}),
  send(state,action){
    if(action==='clear')return {...state,input:null,fresh:false,copy:false,note:'机を空にした。掲示は昨日のまま残っている。'};
    if(action==='seal'){
      const copy=state.fresh&&rowText(state.input)==='3・1・2・0';
      return {...state,copy,note:copy?'三枚の札と、零を足して並べる順を手引きに残した。':'最初から同じ四枚を並べて確かめよう。'};
    }
    return {...arrange(state,action),copy:false};
  },
  read:benchRead,
  checks:{
    '机を空にしても掲示が残ることを記す':s=>!s.input&&rowText(s.output)==='0・1・2・3'&&s.note.startsWith('机を空にした'),
    '机に札がないと並べられないことを記す':s=>s.note==='机に札がないので並べ直せない。',
    '四枚を並べ直せる手引きを記す':s=>s.copy,
  },
};

const ledgers={
  morning:[{bank:'west',item:'barely',count:2},{bank:'west',item:'quick',count:8},{bank:'east',item:'barely',count:3},{bank:'east',item:'quick',count:7}],
  next:[{bank:'west',item:'barely',count:4},{bank:'west',item:'quick',count:8},{bank:'east',item:'barely',count:0},{bank:'east',item:'quick',count:6}],
  incomplete:[{bank:'west',item:'barely',count:4},{bank:'west',item:'quick',count:8},{bank:'east',item:'barely',count:null},{bank:'east',item:'quick',count:6}],
};
function tally(ledger,bank,scope){
  const selected=ledger.filter(row=>(bank==='all'||row.bank===bank)&&(scope==='all'||row.item==='barely'));
  return {rows:selected.length,total:selected.reduce((sum,row)=>sum+(row.count??0),0)};
}
const investigate=measurement('港の係が渡し舟の控えを持ってきました。西岸と東岸では、遅れた舟の数に違いがあるでしょうか。最初は全部の舟と、遅れた舟だけの場合を、両岸で見比べよう。',
  [['bank','読む岸',{all:'両岸',west:'西岸',east:'東岸'}],
   ['scope','数える舟',{all:'全部の舟',late:'遅れた舟だけ'}]],
  ({bank,scope})=>{
    const {rows,total}=tally(ledgers.morning,bank,scope);
    return [['読んだ控え',rows+'枚'],['当てはまる舟',total+'便']];
  },
  [{bank:'all',scope:'all'},{bank:'west',scope:'late'},{bank:'east',scope:'late'}]);

const morningReport=measurement('毎朝、両岸で遅れた舟の数を掲示します。手引き一番で、控え二番と、東岸の数が空欄の控え三番を読んでみよう。空欄を零として配ったときと、係に返したときで、掲示がどうなるか比べよう。',
  [['ledger','読ませる控え',{next:'控え二番（東岸は零と書いてある）',incomplete:'控え三番（東岸は空欄）'}],
   ['rule','使う手引き',{strict:'一番：空欄は係に返す',fill:'試し書き：空欄は零として数える'}]],
  ({ledger,rule})=>{
    const input=ledgers[ledger];
    const missing=input.some(row=>!Number.isInteger(row.count));
    const issue=missing?'東岸の遅れの数が空欄':'必要な数がそろっている';
    const {total}=tally(input,'all','late');
    const source=ledger==='next'?'控え二番':'控え三番', manual=rule==='strict'?'手引き一番':'試し書き';
    const result=missing&&rule==='strict'?'保留して係に返す':total+'便を掲示した'+(missing?'（東岸は未確認）':'');
    return [['確かめたこと',issue],['朝の掲示',result],['掲示を作る朝','舟祭りの翌朝'],['使った控えと手引き',source+'・'+manual]];
  },
  [{ledger:'next',rule:'strict'},{ledger:'incomplete',rule:'fill'},{ledger:'incomplete',rule:'strict'}]);

export const workshopLedgerReplayAndPublicationExperiments={
  'workshop-sort-a-notebook-cell-and-reproduce-its-result-after-restarting-the-kernel':playEvents([manual,rebuild]),
  'workshop-promote-an-interactive-data-check-to-an-automated-versioned-pipeline':changingConditions([investigate,morningReport]),
};
