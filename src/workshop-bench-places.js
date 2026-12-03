import {conditionReplay,conditionSequence} from './condition-recheck.js';
import {playEvents} from './workshop-measurements.js';

const names={A:'東の係',B:'西の係'};
const ledger={
  prompt:'貸出台帳は一冊。東が鍵を預かった間に西も鍵を借りてみてね。待った様子を記したら、東が貸出しを記して鍵を返し、西も同じように記します。',
  controls:{lockA:'東の係が台帳の鍵を借りる',lockB:'西の係が台帳の鍵を借りる',writeA:'東の係が記入して鍵を返す',writeB:'西の係が記入して鍵を返す',reset:'台帳と鍵を最初に戻す'},
  start:()=>({owner:null,entries:[],waited:false}),
  send(s,a){
    if(a==='reset')return {owner:null,entries:[],waited:false,note:'台帳と鍵を並べ直しました。'};
    const who=a.at(-1);
    if(a.startsWith('lock')&&!s.owner)return {...s,owner:who,note:names[who]+'が鍵を預かりました。'};
    if(a.startsWith('lock')&&s.owner!==who)return {...s,waited:true,note:names[who]+'は鍵が戻るのを待ちます。'};
    if(a.startsWith('write')&&s.owner===who)return {...s,owner:null,entries:[...new Set([...s.entries,who])],
      note:names[who]+'が貸出しを記し、鍵を返しました。'};
    return {...s,note:'どちらの係が鍵を持っているか確かめましょう。'};
  },
  read:s=>[['台帳の鍵',names[s.owner]??'棚にある'],['記した貸出し',s.entries.length+'件']],
  checks:{'東が鍵を預かり、西が待つ':s=>s.waited&&s.owner==='A'&&s.entries.length===0,
    '二人とも記入し、鍵を返す':s=>s.entries.length===2&&!s.owner},
};

const seats={
  prompt:'二つの台を、最初に来た二人に貸しましょう。三人目の西の係は台を使えるか確かめ、結果を記します。一人目が貸出札を返したあと、西の係にもう一度借りてもらいましょう。',
  controls:{A:'一人目が台を借りる',B:'二人目が台を借りる',C:'西の係が台を借りる',returnA:'一人目が台を返す',reset:'二つの台を空け直す'},
  start:()=>({using:[],waiting:false,returned:false}),
  send(s,a){
    if(a==='reset')return {using:[],waiting:false,returned:false,note:'二つの台を空けました。'};
    if(a==='returnA'&&s.using.includes('A'))return {...s,using:s.using.filter(who=>who!=='A'),returned:true,note:'一人目が台を返しました。'};
    if(a==='returnA'||s.using.includes(a))return {...s,note:'今、誰が台を使っているか確かめましょう。'};
    if(s.using.length===2)return {...s,waiting:s.waiting||a==='C',note:'二つの台はどちらも使用中です。'};
    return {...s,using:[...s.using,a],waiting:a==='C'?false:s.waiting,note:'空いている台の札を渡しました。'};
  },
  read:s=>[['空いている台',(2-s.using.length)+'台'],['西の係',s.using.includes('C')?'使用中':s.waiting?'順番待ち':'まだ借りていない']],
  checks:{'二つの台が埋まり西の係が待つ':s=>s.using.length===2&&s.waiting,
    '一人目が返し、西の係が使う':s=>s.returned&&s.using.includes('C')},
};

const sequence=conditionSequence('loop');
const shelf={
  prompt:'東と西の係が、同じ棚に記録が届くのを待ちます。最初は一件だけ置き、東の係が先に鍵を取り、記録を受け取ります。西の係も知らせを聞きました。鍵を取って棚を確かめたときの様子を記し、次の一件が着いたら西の係にも渡しましょう。',
  controls:{waitA:'東の係が棚を見てから待つ',waitB:'西の係が棚を見てから待つ',put:'棚に一件置いて知らせる',
    wakeA:'東の係が鍵を取る',takeA:'東の係が記録を取り鍵を返す',wakeB:'西の係が鍵を取る',
    checkB:'西の係が棚を確かめる',takeB:'西の係が記録を取り鍵を返す',reset:'棚を空にして試し直す'},
  start:()=>({history:[]}),
  send(s,a){
    if(a==='reset')return {history:[],note:'誰も棚を見ていないところへ戻しました。'};
    if(sequence[s.history.length]!==a)return {...s,note:'東が先に受け取り、西が続いて棚を確かめる順で試しましょう。'};
    const history=[...s.history,a];
    return {history,note:a==='checkB'&&conditionReplay('loop',history).items===0?'棚は空なので、西の係は鍵を返してまた待ちます。':'棚と二人の様子が変わりました。'};
  },
  read:s=>{
    const view=conditionReplay('loop',s.history);
    const progress=({'準備中':'準備中','待機中':'棚を待つ','通知済み・鍵待ち':'鍵を待つ','鍵を保持':'棚の鍵を預かる','完了':'受け取り済み',
      '再び待機中':'また棚を待つ','品を取れる':'記録を取れる'})[view.b];
    return [['棚の記録',view.items+'件'],['西の係',progress],['受け取った人',(Number(view.a==='完了')+Number(view.b==='完了'))+'人']];
  },
  checks:{'西が空の棚を確かめてまた待つ':s=>conditionReplay('loop',s.history).b==='再び待機中',
    '二つ目の記録を西が受け取る':s=>s.history.length===sequence.length},
};

const startLastSlot=guarded=>({guarded,free:1,owner:null,seen:[],using:[],waiting:false,returned:false});
const slots={
  prompt:'残り一台を東と西の係に貸します。まず二人とも空きを見てから貸すと、何人に渡るか試しましょう。次は、空きを調べて数を減らすまで鍵を預ける方法です。東が借りたあと、西が待つ様子を記し、東の返却後に西へ貸します。',
  controls:{checkA:'東の係が空きを調べる',checkB:'西の係が空きを調べる',claimA:'東の係が台を借りる',claimB:'西の係が台を借りる',
    releaseA:'東の係が台を返して西に知らせる',guarded:'鍵で空きの確認から守る',reset:'鍵を使わず最初から試し直す'},
  start:()=>startLastSlot(false),
  send(s,a){
    if(a==='guarded'||a==='reset')return {...startLastSlot(a==='guarded'),note:'残り一台から試し直します。'};
    const who=a.at(-1);
    if(a==='releaseA'&&s.using.includes('A')&&!s.owner){
      return {...s,free:s.free+1,using:s.using.filter(person=>person!=='A'),returned:true,note:'残りを一台増やし、待つ係へ知らせました。'};
    }
    if(s.using.includes(who)||s.owner&&s.owner!==who)return {...s,note:'今、この係は台帳を使えません。'};
    if(a.startsWith('check')){
      if(s.free===0)return {...s,owner:null,waiting:s.waiting||who==='B',note:'空きがないので鍵を使わず待ちます。'};
      return {...s,owner:s.guarded?who:null,seen:[...new Set([...s.seen,who])],note:'空きを見つけました。'};
    }
    if(a.startsWith('claim')&&s.seen.includes(who)){
      return {...s,owner:null,free:Math.max(0,s.free-1),using:[...s.using,who],seen:s.seen.filter(person=>person!==who),
        waiting:who==='B'?false:s.waiting,note:names[who]+'に台を渡しました。'};
    }
    return {...s,note:'貸す前に、台の空きを調べましょう。'};
  },
  read:s=>[['残り',s.free+'台'],['同じ台を借りた人数',s.using.length+'人'],
    ['西の係',s.using.includes('B')?'使用中':s.waiting?'空きを待つ':'まだ借りていない']],
  checks:{'鍵を使わず同じ一台を二人に貸す':s=>!s.guarded&&s.using.length===2,
    '鍵を使うと空きがなく西は待つ':s=>s.guarded&&s.using.includes('A')&&s.waiting,
    '一台返ったあと西だけが借りる':s=>s.guarded&&s.returned&&s.using.length===1&&s.using[0]==='B'},
};

export const workshopBenchPlaces={
  'workshop-share-the-workbench-slots':playEvents([ledger,seats,shelf,slots]),
};
