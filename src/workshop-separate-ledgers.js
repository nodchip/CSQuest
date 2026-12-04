import {coherenceActions,coherenceStep,createCoherenceTrial} from './coherence.js';
import {tlbSwitchState} from './tlb-switch.js';
import {changingConditions,measurement,playEvents} from './workshop-measurements.js';

const startCopies=mode=>({...createCoherenceTrial(mode),notes:{},added:[]});
const copies={
  prompt:'東と西が同じ帳面を一度ずつ読み、東が帳面を1に直し、西がもう一度読みます。西の古い写しを残す場合と、片づけてから読む場合を記しましょう。最後に二人が現在の数を控え、控えの数に一つ足して書き、二人分が残るか見てね。',
  controls:{next:'次の一手を進める',silent:'古い写しを残して試し直す',invalidate:'古い写しを片づけて試し直す',
    noteA:'東が今の帳面の数を控える',noteB:'西が今の帳面の数を控える',addA:'東が控えの数に一つ足して書く',addB:'西が控えの数に一つ足して書く'},
  start:()=>startCopies('silent'),
  send(s,a){
    if(a==='silent'||a==='invalidate')return {...startCopies(a),note:'共有の帳面と写しを最初に戻しました。'};
    const step=coherenceActions[s.index];
    if(a==='next'&&step){
      const value=s.caches[step.worker]??s.memory;
      const next=coherenceStep(s,step.kind==='write'?'write':'read'+value);
      return {...next,note:step.kind==='write'?'東が共有の帳面を1に直しました。':(step.worker==='A'?'東':'西')+'が数を読みました。'};
    }
    if(a==='next'||step||s.mode!=='invalidate')return {...s,note:'写しを片づける方法を最後まで試してから、二人で加えましょう。'};
    const who=a.at(-1);
    if(s.added.includes(who))return {...s,note:'この職人はすでに数を加えました。'};
    if(a.startsWith('note'))return {...s,notes:{...s.notes,[who]:s.memory},note:'手元の写しでなく、帳面の今の数を控えました。'};
    if(!Object.hasOwn(s.notes,who))return {...s,note:'書く前に数を控えましょう。'};
    return {...s,memory:s.notes[who]+1,added:[...s.added,who],note:'控えた数から一つ増やして書きました。'};
  },
  read:s=>[['西が読んだ数',s.history.findLast(row=>row.worker==='B')?.value??'まだ読んでいない'],['共有の帳面',s.memory],
    ['加えた職人',s.added.length+'人']],
  checks:{'写しが残り、西は古い数を読む':s=>s.mode==='silent'&&s.index===4,
    '写しを片づけると西は今の数を読む':s=>s.mode==='invalidate'&&s.index===4&&s.added.length===0,
    '二人が同じ数を控えると一件分が消える':s=>s.mode==='invalidate'&&s.added.length===2&&s.memory===2},
};

const maps=measurement('東、西、東の順に同じ番号の帳面を開きます。交代のたびに棚の案内の控えを捨てる方法と、職人の印をつけて残す方法で、棚を調べ直した回数を比べよう。',
  [['mode','案内の控え',{flush:'交代のたびに捨てる',tagged:'職人の印をつけて残す'}]],
  ({mode})=>{
    const s=tlbSwitchState(mode,5);
    return [['最後に開いた棚',s.last.frame+'番棚'],['棚を調べ直した回数',s.misses+'回'],['案内を使い直した回数',s.hits+'回']];
  },[{mode:'flush'},{mode:'tagged'}]);

const work=measurement('荷札を読む道具を東の部屋に置きます。東の荷札帳、東の別の係の帳面、西の部屋の帳面を順に頼み、どこで止まるか確かめましょう。',
  [['item','道具に読ませる帳面',{orders:'東の荷札帳',private:'東の係だけが使う帳面',other:'西の部屋の帳面'}]],
  ({item})=>{
    const inRoom=item!=='other';
    const allowed=item==='orders';
    return [['棚の場所',inRoom?'東の部屋':'西の部屋'],['帳面を読む許し',!inRoom?'確認しない':allowed?'ある':'ない'],
      ['道具の返事',!inRoom?'別の作業の棚です':allowed?'荷札を読んだ':'許しにない帳面です']];
  },['orders','private','other'].map(item=>({item})));

const start=()=>({eastAllowed:true,notes:[],outdated:false,obsoleteRemoved:false,last:null});
const refresh={
  prompt:'東と西が一度読んで棚の案内を控えます。東の読む許しを変えたあとに東の札を試し、古い案内では開けないことを記してください。東の案内を片づけて新しい許しを見てから、西が手元の案内を使えるか確かめましょう。',
  controls:{east:'東の案内で帳面を開く',west:'西の案内で帳面を開く',revoke:'東の読む許しを外す',
    discard:'東の古い案内を片づける',reset:'二人とも読む許しがある状態に戻す'},
  start,
  send(s,a){
    if(a==='reset')return {...start(),note:'二人の読む許しを元に戻しました。'};
    if(a==='revoke')return {...s,eastAllowed:false,outdated:s.notes.includes('east'),obsoleteRemoved:false,last:null,note:'東に渡した読む許しだけを外しました。'};
    if(a==='discard')return {...s,notes:s.notes.filter(who=>who!=='east'),outdated:false,obsoleteRemoved:s.outdated||s.obsoleteRemoved,last:null,note:'東の控えだけを片づけました。'};
    if(a==='east'&&!s.eastAllowed){
      const last=s.outdated?'stale':'denied';
      return {...s,last,note:s.outdated?'古い控えでは開けません。東の案内を片づけましょう。':'今の案内には東が読む許しがありません。'};
    }
    const seen=s.notes.includes(a);
    return {...s,notes:seen?s.notes:[...s.notes,a],last:a==='west'&&seen?'west-reused':'opened',note:seen?'有効な案内を使って帳面を読みました。':'今の棚の案内で帳面を読んで控えました。'};
  },
  read:s=>[['案内の控え',s.notes.map(who=>who==='east'?'東':'西').join('、')||'なし'],['今回の返事',
    ({stale:'古い案内では開けない',denied:'今は読む許しがない','west-reused':'西の案内を使って読んだ',opened:'帳面を読んだ'})[s.last]??'まだ調べていない']],
  checks:{'東と西の控えをそれぞれ用意する':s=>s.eastAllowed&&s.notes.length===2,
    '古い案内では開かない':s=>s.last==='stale',
    '東の案内を片づけて許しがないことを確かめる':s=>s.obsoleteRemoved&&s.last==='denied',
    '西の案内は残っていて使える':s=>s.obsoleteRemoved&&s.last==='west-reused'},
};

const conditions=changingConditions([maps,work]);
const events=playEvents([copies,refresh]);
const at=i=>i===0||i===3?events:conditions;
const pos=i=>[0,0,1,1][i];
export const workshopSeparateLedgers={
  'workshop-keep-only-authorized-pages':{
    prompts:[copies.prompt,maps.prompt,work.prompt,refresh.prompt],
    start:i=>at(i).start(pos(i)),
    controls:i=>at(i).controls(pos(i)),
    apply:(s,a,i)=>at(i).apply(s,a,pos(i)),
    view:(s,i)=>at(i).view(s,pos(i)),
    complete:(i,s)=>at(i).complete(pos(i),s),
    pending:(i,s)=>at(i).pending(pos(i),s),
  },
};
