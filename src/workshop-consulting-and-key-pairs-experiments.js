import {playEvents} from './workshop-measurements.js';

const departure={
  prompt:'鍵を取って帳面を開いたあと、仕事を途中でやめます。仕事が最後まで済んだ時だけ鍵を返す方法と、帳面の前を離れる時に返す方法を試しましょう。',
  controls:{manual:'仕事が最後まで済んだ時だけ鍵を返す',scope:'帳面の前を離れる時はいつも鍵を返す',take:'鍵を取って帳面を開く',interrupt:'仕事を途中でやめる'},
  start:()=>({mode:null,held:false,stopped:false,note:''}),
  send(state,action){
    if(action==='manual'||action==='scope')return {...departure.start(),mode:action,note:'帳面を開く前に戻して試す。'};
    if(!state.mode)return {...state,note:'鍵をいつ返すか決めよう。'};
    if(action==='take')return {...state,held:true,stopped:false,note:'鍵を持って帳面を開いた。'};
    if(!state.held||state.stopped)return {...state,note:'帳面は閉じている。'};
    const held=state.mode==='manual';
    return {...state,held,stopped:true,note:held?'仕事は途中で止まったが、鍵が手元に残ったまま。':'途中でやめても鍵が棚に戻った。'};
  },
  read:({held,stopped,note})=>[['仕事',stopped?'途中でやめた':held?'帳面を開いた':'まだ'],['鍵',held?'手元にある':'棚にある'],['今回の結果',note]],
  checks:{'途中でやめても鍵が残る場合を記録する':s=>s.stopped&&s.held,'途中でやめても鍵が戻る場合を記録する':s=>s.stopped&&!s.held},
};
const consultation={
  prompt:'帳面の数は42です。鍵を取って写し、外の係に相談します。外の係も同じ鍵で帳面を開きます。鍵を持ったまま呼んだ時と、返してから呼んだ時で返事を比べましょう。',
  controls:{take:'帳面の鍵を取る',copy:'帳面の42を控えに写す',release:'鍵を棚に返す',ask:'外の係に控えを見せ、返事を頼む'},
  start:()=>({held:false,copy:null,result:null,note:''}),
  send(state,action){
    if(action==='take'||action==='release')return {...state,held:action==='take',result:null,note:action==='take'?'鍵を取った。':'鍵を返した。'};
    if(action==='copy')return state.held?{...state,copy:42,result:null,note:'鍵を持って帳面の42を写した。'}:
      {...state,note:'先に鍵を取って帳面を開こう。'};
    if(state.copy===null)return {...state,note:'まず帳面の控えを取ろう。'};
    return {...state,result:state.held?'waiting':'answered',note:state.held?
      '外の係も鍵を使うので、返事を待ったまま。':'外の係が鍵を取り、返事をした。'};
  },
  read:({held,copy,result,note})=>[['鍵',held?'手元にある':'棚にある'],['写した数',copy??'まだない'],
    ['外の係',result==='waiting'?'鍵を待つ':result==='answered'?'返事をした':'まだ返事がない'],['今回の結果',note]],
  checks:{'鍵を持ったまま相談すると外の係も待つ':s=>s.result==='waiting',
    '鍵を返して相談すると外の係から返事が来る':s=>s.result==='answered'},
};
const latest={
  prompt:'帳面には42とあります。控えを取って鍵を返し、外の係に「この数に1を足す」案をもらいます。相談中に別の係が50と書いた場合、鍵を取り直して今の数を確かめ、古い案をそのまま書かずに相談し直しましょう。',
  controls:{copy:'鍵を持って今の数を控えに写す',release:'帳面の鍵を返す',ask:'外の係に控えの数を見せて相談する',
    change:'別の係が帳面を50に書き替える',take:'帳面の鍵を取り直す',apply:'今の帳面と照合してから案を使う',reset:'最初から試す'},
  start:()=>({held:true,value:42,snapshot:null,proposal:null,result:null,note:''}),
  send(state,action){
    if(action==='reset')return latest.start();
    if(action==='take'||action==='release')return {...state,held:action==='take',result:null,note:action==='take'?'鍵を取り直した。':'鍵を返した。'};
    if(action==='copy')return state.held?{...state,snapshot:state.value,proposal:null,result:null,note:'今の'+state.value+'を控えに写した。'}:
      {...state,note:'先に鍵を取り直そう。'};
    if(action==='change')return state.held?{...state,note:'鍵を持っている間、別の係は帳面を書き替えられない。'}:
      {...state,value:50,result:null,note:'別の係が帳面に50と書いた。'};
    if(action==='ask'){
      if(state.held||state.snapshot===null)return {...state,note:'控えを取って鍵を返してから相談しよう。'};
      return {...state,proposal:state.snapshot+1,result:null,note:'外の係から'+(state.snapshot+1)+'にする案をもらった。'};
    }
    if(!state.held||state.proposal===null)return {...state,note:'外の係の案をもらい、鍵を取り直そう。'};
    if(state.snapshot!==state.value)return {...state,result:'stale',note:'古い'+state.snapshot+'をもとにした返事では書き替えない。'};
    return {...state,value:state.proposal,result:'applied',note:'今の'+state.snapshot+'を確かめ、'+state.proposal+'にした。'};
  },
  read:({value,held,snapshot,proposal,note})=>[['鍵',held?'手元にある':'棚にある'],['帳面',String(value)],
    ['写した数',snapshot??'まだない'],['外の係の案',proposal??'まだない'],['今回の結果',note]],
  checks:{'相談している間に変わった数には古い案を使わない':s=>s.result==='stale'&&s.value===50,
    '今の数を使って相談し直し、51を書く':s=>s.result==='applied'&&s.value===51},
};

const firstOrders={
  prompt:'甲は赤、青の順に取りに行きます。乙が逆の順の場合と、甲と同じ順の場合を選んで、二人が一つ目、二つ目の鍵を取ろうとするところまで進めましょう。',
  controls:{reverse:'乙は青から、甲は赤から取る',ordered:'二人とも赤から取る',first:'二人が一つ目の鍵を取りに行く',
    second:'二人が続きの鍵を取りに行く'},
  start:()=>({mode:null,a:[],b:[],step:0,note:''}),
  send(state,action){
    if(action==='reverse'||action==='ordered')return {...firstOrders.start(),mode:action,note:'鍵をすべて棚に戻した。'};
    const {mode,step}=state;
    if(!mode)return {...state,note:'取る順を決めよう。'};
    if(action==='first')return {...state,a:['赤'],b:mode==='reverse'?['青']:[],step:1,
      note:'二人が一つ目の鍵を取りに行った。'};
    if(step!==1)return {...state,note:'はじめに一つ目の鍵を取りに行こう。'};
    const a=state.b.includes('青')?state.a:[...state.a,'青'];
    return {...state,a,step:2,note:a.length===2?'甲は二つそろい、乙は最初の鍵を待つ。':'二人が相手の鍵を待った。'};
  },
  read:({a,b,note})=>[['甲が持つ鍵',a.join('、')||'なし'],['乙が持つ鍵',b.join('、')||'なし'],['今回の結果',note]],
  checks:{'逆の順では二人が一つずつ持ったまま待つ':s=>s.mode==='reverse'&&s.step===2&&s.a.length===1&&s.b.length===1,
    '同じ順では先の係が二つ取れる':s=>s.mode==='ordered'&&s.step===2&&s.a.length===2&&s.b.length===0},
};

const competing=[['a',['赤']],['b',['青']],['a',['青']],['b',['赤']]];
const schedules={split:competing,same:competing,
  together:[['a',['赤','青']],['b',['赤','青']]],
  stagger:[['a',['赤']],['a',['青']],['b',['青']],['b',['赤']]],
};
function tryKeys(schedule){
  const held=new Map();
  for(const [person,keys] of schedule){
    if(keys.some(key=>held.has(key)))continue;
    for(const key of keys)held.set(key,person);
  }
  const red=held.get('赤');
  return red!==undefined&&red===held.get('青')?red:null;
}

function keyTrials({prompt,modes,checks}){
  const start=()=>({mode:null,times:0,opened:false,note:''});
  const labels={split:'別々に鍵を取り、そろわなければ返す',together:'係が鍵を二つまとめて貸す',
    same:'二人が同じ時刻に鍵を取り直す',stagger:'甲が先に、乙は少し後で取り直す'};
  return {
    prompt,controls:{...Object.fromEntries(modes.map(mode=>[mode,labels[mode]])),attempt:'次の一回を試す'},start,
    send(state,action){
      if(action!=='attempt')return {...start(),mode:action,note:'鍵を棚に戻し、やり方を変えた。'};
      if(!state.mode||state.opened)return {...state,note:state.mode?'甲が二つの鍵を使っている。':'取り方を決めてから試そう。'};
      const opened=tryKeys(schedules[state.mode])==='a';
      const times=state.times+1;
      const note=state.mode==='split'?'片方しか取れず、二人とも鍵を返した。':
        state.mode==='together'?'二つをそろえた甲だけが始めた。':
        opened?'甲はそろった。乙は次の機会を待つ。':'同じ取り直しが'+times+'回続き、仕事は進まない。';
      return {...state,opened,times,note};
    },
    read:({mode,times,opened,note})=>[['取り直した回数',times+'回'],['赤と青の鍵',opened?'二つとも甲が持つ':'二つとも棚にある'],
      ['仕事',opened?'甲が始めた':times?'始められなかった':'まだ試していない'],['今回の結果',note]],
    checks,
  };
}
const managed=keyTrials({
  prompt:'二人がまず別々の鍵を取る場合、どちらも二つそろわなければいったん返します。今度は係が二つを一組にして貸す方法も試しましょう。',
  modes:['split','together'],
  checks:{'二人が取れた鍵を返すところを記録する':s=>s.mode==='split'&&s.times>0&&!s.opened,
    '二つまとめて甲に貸して仕事を始められることを記録する':s=>s.mode==='together'&&s.opened},
});
const retry=keyTrials({
  prompt:'片方しか取れなければ鍵を返します。同じ時に取り直すと二人がいつも赤と青を一つずつ取る、という試しを二回行います。その後で、取り直す時をずらしましょう。',
  modes:['same','stagger'],
  checks:{'同じ時に取り直すと二回とも仕事が始まらないと確かめる':s=>s.mode==='same'&&s.times>=2&&!s.opened,
    'ずらした場合に甲が二つ取れると確かめる':s=>s.mode==='stagger'&&s.opened},
});

export const workshopConsultingAndKeyPairsExperiments={
  'workshop-return-the-key-before-asking-for-outside-help':playEvents([departure,consultation,latest]),
  'workshop-agree-how-to-take-both-keys-before-starting':playEvents([firstOrders,managed,retry]),
};
