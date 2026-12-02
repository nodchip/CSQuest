import {playEvents} from './workshop-measurements.js';

const named={west:'西',east:'東',shelf:'棚'};
const measureControls={move:'西が量りの管理を東へ渡す',west:'西の係が量りを使う',east:'東の係が量りを使う',
  borrow:'西が東に一時だけ使わせる',end:'東が借りた時間を終える',reset:'西に量りを戻して試す'};
function instrument({prompt,actions,checks}){
  const start=()=>({owner:'west',loan:'none',used:null,result:null,note:''});
  return {
    prompt,controls:Object.fromEntries([...actions,'reset'].map(key=>[key,measureControls[key]])),start,
    send(state,action){
      if(action==='reset')return start();
      if(action==='move')return {...state,owner:'east',loan:'none',used:null,result:null,note:'西は手放し、東が管理を引き受けた。'};
      if(action==='borrow'){
        if(state.owner!=='west')return {...state,note:'西はもう量りを管理していない。'};
        return {...state,loan:'active',used:null,result:null,note:'東が一時だけ使えることになった。'};
      }
      if(action==='end')return state.loan==='active'?{...state,loan:'ended',used:null,result:null,note:'東が一時の借り入れを終えた。'}:
        {...state,note:'今は一時の借り入れはない。'};
      const owns=action===state.owner;
      const borrows=action==='east'&&state.loan==='active';
      if(!owns&&!borrows){
        const note=action==='east'&&state.loan==='ended'?'借りる約束は終わり、東は使えない。':named[action]+'の手元には量りがない。';
        return {...state,used:null,result:'denied',note};
      }
      const note=borrows?'東は一時だけ使い、西が返す。':actions.includes('borrow')?'東が引き受け、使って返せる。':named[action]+'で荷を量った。';
      return {...state,used:action,result:'used',note};
    },
    read:({owner,loan,used,note})=>[['管理している係',named[owner]],['一時の借り入れ',loan==='active'?'東が借りている':loan==='ended'?'終わった':'なし'],
      ['直前に量った係',named[used]??'なし'],['今回の結果',note]],
    checks,
  };
}
const transfer=instrument({
  prompt:'西の係が一つの量りを持っています。管理を東へ渡した後で、西と東が同じ量りを使おうとしたらどうなるか調べましょう。',
  actions:['move','west','east'],
  checks:{'手放した西には量りがないと確かめる':s=>s.owner==='east'&&s.result==='denied',
    '引き受けた東が使えると確かめる':s=>s.owner==='east'&&s.used==='east'},
});
const interrupted={
  prompt:'東の係が量りを使っている途中で、仕事を続けられなくなりました。仕事が済んだ時だけ返す場合と、途中でも棚に戻す場合を比べましょう。',
  controls:{keep:'仕事が最後まで済んだ時だけ返す',return:'途中でやめても量りを棚に戻す',fail:'東で仕事が途中で止まる'},
  start:()=>({mode:null,owner:'east',failed:false,note:''}),
  send(state,action){
    if(action!=='fail')return {...interrupted.start(),mode:action,note:'東が仕事をしていた時から試す。'};
    if(!state.mode)return {...state,note:'量りをいつ返すか決めよう。'};
    const owner=state.mode==='return'?'shelf':'east';
    return {...state,owner,failed:true,note:owner==='shelf'?'仕事は中断したが、量りは棚に戻った。':'量りが東に残り、次の係は借りられない。'};
  },
  read:({owner,failed,note})=>[['量りの場所',named[owner]],['東の仕事',failed?'途中で止まった':'作業中'],['今回の結果',note]],
  checks:{'中断しても量りが手元に残る場合を記録する':s=>s.failed&&s.owner==='east',
    '途中でやめても棚に戻し、次の係に備える':s=>s.failed&&s.owner==='shelf'},
};
const borrowing=instrument({
  prompt:'量りを持つ西は、東に一時だけ使わせることも、管理を引き継いでもらうこともできます。借りている間と、その約束が終わった後で使える人を確かめましょう。',
  actions:['borrow','east','end','move'],
  checks:{'東が借りて使っている間も管理は西と確かめる':s=>s.owner==='west'&&s.loan==='active'&&s.used==='east',
    '借りる約束が終わると東は使えないと確かめる':s=>s.loan==='ended'&&s.result==='denied',
    '管理を引き継いだ東は使えると確かめる':s=>s.owner==='east'&&s.used==='east'},
});

const readers={
  prompt:'二人は同じ帳面を読めます。書き手は、読み手が全員閉じてから一人で書きます。二人に読み始めてもらい、書き手が開けるのはいつか調べましょう。',
  controls:{a:'甲が帳面を開いて読む',b:'乙が帳面を開いて読む',leaveA:'甲が読み終える',leaveB:'乙が読み終える',
    write:'丙が書き替えようとする',reset:'誰も開いていない時から試す'},
  start:()=>({reading:[],writing:false,result:null,note:''}),
  send(state,action){
    if(action==='reset')return readers.start();
    if(action==='a'||action==='b'){
      if(state.writing)return {...state,note:'書き手が使っている間は読めない。'};
      const reading=state.reading.includes(action)?state.reading:[...state.reading,action];
      return {...state,reading,result:null,note:reading.length+'人が帳面を読んでいる。'};
    }
    if(action==='leaveA'||action==='leaveB'){
      const who=action.at(-1).toLowerCase();
      return {...state,reading:state.reading.filter(person=>person!==who),result:null,note:(who==='a'?'甲':'乙')+'の読み取りを終えた。'};
    }
    if(state.reading.length)return {...state,result:'waiting',note:(state.reading.length===2?'二人':'一人')+'が読んでいるので書き手は待つ。'};
    return {...state,writing:true,result:'exclusive',note:'読み手がいなくなり、書き手が一人で使う。'};
  },
  read:({reading,writing,note})=>[['読み手',reading.map(person=>person==='a'?'甲':'乙').join('、')||'なし'],
    ['帳面を書ける人',writing?'丙':'まだいない'],['今回の結果',note]],
  checks:{'二人が同時に読む間は書き手を待たせる':s=>s.reading.length===2&&s.result==='waiting',
    '二人が閉じた後は書き手が一人で使う':s=>!s.reading.length&&s.result==='exclusive'},
};

const variants={
  prompt:'読んでいる途中で帳面を変えたら、控えを読み直す方法と前の控えを保つ方法を比べましょう。同じ係が鍵を持ち直す方法も試します。',
  controls:{sequence:'読む前後の番号を照合する方法にする',oldCopy:'今読んでいる控えは残す方法にする',reenter:'同じ係が鍵を取り直せる方法にする',
    start:'読み手が控えを開く・鍵を取る',change:'帳面を変える・同じ係が鍵を取り直す',check:'読める数・別の係が鍵を取れるかを確かめる'},
  start:()=>({mode:null,version:7,snapshot:null,owner:null,depth:0,result:null,note:''}),
  send(state,action){
    if(['sequence','oldCopy','reenter'].includes(action))return {...variants.start(),mode:action,note:'初めの状態から試す。'};
    if(!state.mode)return {...state,note:'先に方法を決めよう。'};
    if(action==='start')return state.mode==='reenter'?{...state,owner:'甲',depth:1,result:null,note:'甲が鍵を取った。'}:
      {...state,snapshot:state.version,result:null,note:'読み手が'+state.version+'番を開いた。'};
    if(action==='change'){
      if(state.mode==='reenter')return state.owner==='甲'?{...state,depth:state.depth+1,result:null,note:'甲が同じ鍵をもう一度取った。'}:
        {...state,note:'先に甲が鍵を取ろう。'};
      return {...state,version:9,result:null,note:'新しい9番が載った。'};
    }
    if(state.mode==='reenter')return state.depth>=2?{...state,result:'reentered',note:'同じ係はもう一度取れたが、別の係は待つ。'}:
      {...state,note:'甲が同じ鍵を二度取った時を確かめよう。'};
    if(state.snapshot===null)return {...state,note:'先に読み始めた控えを開こう。'};
    if(state.mode==='sequence'&&state.snapshot!==state.version)return {...state,result:'retry',note:'読む間に数が変わり、読み直す。'};
    return {...state,result:'kept',note:'読み手は前の控えの'+state.snapshot+'を使える。'};
  },
  read:({mode,version,snapshot,owner,depth,note})=>mode==='reenter'?
    [['鍵を持つ係',owner??'なし'],['同じ係が取った回数',depth+'回'],['今回の結果',note]]:
    [['いま開ける控え',version+'番'],['読み手の控え',snapshot===null?'まだ開いていない':snapshot+'番'],['今回の結果',note]],
  checks:{'読む間に書き替えがあれば読み直す':s=>s.result==='retry',
    '新しい控えが出ても前の7を読める':s=>s.mode==='oldCopy'&&s.version===9&&s.snapshot===7&&s.result==='kept',
    '同じ人だけが二度取れることを確かめる':s=>s.mode==='reenter'&&s.result==='reentered'},
};

const tickets=['一番','二番','三番'];
const busyUntil=3;
const waiting={
  prompt:'先に使っている係は3刻み後に鍵を返します。次の人は番号札で決まっています。毎刻み見に行く時と、返す合図で見に行く時に、何回見に行くか比べましょう。',
  controls:{spin:'毎刻み鍵が戻ったか見に行く',sleep:'戻ったと知らせが来た時だけ確認する',tick:'一刻み進める'},
  start:()=>({mode:null,time:0,visits:0,next:null,note:''}),
  send(state,action){
    if(action!=='tick')return {...waiting.start(),mode:action,note:'番号札を配り、待ち始めた所から試す。'};
    if(!state.mode||state.next)return {...state,note:state.mode?'次の係が決まった。':'待ち方を選ぼう。'};
    const time=state.time+1;
    const visits=state.visits+Number(state.mode==='spin'||time===busyUntil);
    const next=time===busyUntil?tickets[0]:null;
    return {...state,time,visits,next,note:next?next+'の係が次。確かめに行った回数は'+visits+'。':
      state.mode==='spin'?'まだ鍵は戻らず、もう一度待つ。':'知らせを待つ間はほかの支度ができる。'};
  },
  read:({time,visits,next,note})=>[['経過',time+'刻み'],['確かめに行った回数',visits+'回'],
    ['次に使う係',next??'まだ鍵が戻っていない'],['今回の結果',note]],
  checks:{'毎回確認しても番号札の一番が先と確かめる':s=>s.mode==='spin'&&s.next===tickets[0]&&s.visits===3,
    '知らせで確認すると回数が減り、一番が先と確かめる':s=>s.mode==='sleep'&&s.next===tickets[0]&&s.visits===1},
};

export const workshopInstrumentAndLedgerAccessExperiments={
  'workshop-pass-the-instrument-to-one-responsible-workbench':playEvents([transfer,interrupted,borrowing]),
  'workshop-choose-who-may-read-and-who-must-wait-to-write':playEvents([readers,variants,waiting]),
};
