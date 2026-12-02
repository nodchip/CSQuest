import {playEvents} from './workshop-measurements.js';

const checked={
  prompt:'帳面は版0で数は10です。二人が版0を控えに取り、西が先に一つ足します。東がその控えのまま書けるか試し、その後で今の版を読み直しましょう。',
  controls:{west:'西が控えを照合して一つ足す',east:'東が控えを照合して一つ足す',reread:'東が帳面の今の版を読み直す',reset:'最初の控えに戻す'},
  start:()=>({version:0,value:10,east:0,done:[],result:null,note:''}),
  send(state,action){
    if(action==='reset')return checked.start();
    if(action==='reread')return {...state,east:state.version,result:null,note:'東が今の版'+state.version+'を控えに取った。'};
    if(state.done.includes(action))return {...state,note:'その係はもう一つ足した。'};
    const expected=action==='west'?0:state.east;
    if(expected!==state.version)return {...state,result:action+'Rejected',note:(action==='west'?'西':'東')+'の控えは古いので書き替えなかった。'};
    const version=state.version+1;
    const note=action==='west'?'西が版'+version+'に書き替えた。':'東が'+(expected>0?'読み直して':'控えを確かめて')+'版'+version+'に書き替えた。';
    return {...state,version,value:state.value+1,done:[...state.done,action],result:action+'Done',note};
  },
  read:({version,value,east,note})=>[['帳面','版'+version+'・'+value],['東の控え','版'+east],['今回の結果',note]],
  checks:{'西が先に書くと東の古い控えでは更新できない':s=>s.result==='eastRejected',
    '東が読み直し、二人が一つずつ足した数を残す':s=>s.result==='eastDone'&&s.version===2&&s.value===12},
};

const reserved={
  prompt:'一つの帳面に一人ずつ書くため、書く人は先に予約札を取ります。西が予約した後に東も予約を試し、西が終えてから、東が今の数を読んで書くようにしましょう。',
  controls:{reserveWest:'西が予約して今の数を読む',reserveEast:'東が予約して今の数を読む',
    commit:'予約した係が一つ足して予約札を返す',reset:'最初から試す'},
  start:()=>({value:10,holder:null,snapshot:null,done:[],result:null,note:''}),
  send(state,action){
    if(action==='reset')return reserved.start();
    if(action==='commit'){
      if(!state.holder)return {...state,note:'先に書く人が予約を取ろう。'};
      const value=state.snapshot+1;
      const note=state.holder==='west'?'西が書き、予約札を戻した。':'東が今の数から書き、帳面は'+value+'。';
      return {...state,value,done:[...state.done,state.holder],holder:null,snapshot:null,result:'written',note};
    }
    const who=action==='reserveWest'?'west':'east';
    if(state.done.includes(who))return {...state,note:'この係はすでに書き終えた。'};
    if(state.holder){
      if(state.holder==='west'&&who==='east')return {...state,result:'waiting',note:'西が先に予約しているので東は待つ。'};
      return {...state,note:'予約札はすでに使われている。'};
    }
    return {...state,holder:who,snapshot:state.value,result:null,note:(who==='west'?'西':'東')+'が予約し、今の'+state.value+'を読んだ。'};
  },
  read:({value,holder,snapshot,note})=>[['帳面',String(value)],['予約している係',holder==='west'?'西':holder==='east'?'東':'なし'],
    ['予約後に読んだ数',snapshot??'まだ'],['今回の結果',note]],
  checks:{'西の予約中は東が待つ':s=>s.result==='waiting','東が予約した後の数で書き、合計12になる':s=>s.done.length===2&&s.value===12},
};

const timeForDraft=3;
const cost={
  prompt:'下書きには各3刻みかかります。二人で同じ札を直す時、同時に下書きしてから版を照合する場合と、先に予約する場合を比べましょう。別々の札でも試します。',
  controls:{overlap:'二人とも同じ札を直す',separate:'二人は別々の札を直す',version:'版を確かめる方法で進める',reservation:'予約を先に取る方法で進める'},
  start:()=>({shared:true,result:null,note:''}),
  send(state,action){
    if(action==='overlap'||action==='separate')return {shared:action==='overlap',result:null,note:'二人が直す札を決めた。'};
    const overlap=state.shared?timeForDraft:0;
    const result={waiting:action==='reservation'?overlap:0,redo:action==='version'?overlap:0,mode:action};
    const note=result.redo?'東は作業を'+result.redo+'刻み分やり直す。':result.waiting?
      '東は'+result.waiting+'刻み待つが作業はやり直さない。':'別々の札なら書き直しは0刻み。';
    return {...state,result,note};
  },
  read:({shared,result,note})=>[['直す札',shared?'同じ一枚':'別々の二枚'],['東が作業をやり直す時間',result?result.redo+'刻み':'まだ試していない'],
    ['東が予約を待つ時間',result?result.waiting+'刻み':'まだ試していない'],['今回の結果',note]],
  checks:{'同じ札の版を照合する時にやり直す時間を数える':s=>s.result?.redo===timeForDraft,
    '同じ札を予約する時に待つ時間を数える':s=>s.result?.waiting===timeForDraft,
    '別の札を直す時は書き直しがないことを確かめる':s=>!s.shared&&s.result?.mode==='version'&&s.result.redo===0},
};

const tags={old:{token:10,value:8},new:{token:11,value:9}};
const rental={
  prompt:'西が借りた鍵の札は十番で、期限は次の刻みです。期限が来た後に貸し出し帳を開き、東に貸した後にも、どの番号が使えるか確かめましょう。',
  controls:{tick:'期限の刻みまで進める',loan:'空いた鍵を東へ貸す',inspect:'貸し出し帳を開いて有効な番号を読む',reset:'西の貸し出し中から試す'},
  start:()=>({time:0,token:10,lastIssued:10,result:null,note:''}),
  send(state,action){
    if(action==='reset')return rental.start();
    if(action==='tick')return state.time?{...state,note:'十番の期限は過ぎている。'}:{...state,time:1,token:null,result:null,note:'西の貸し出しが終わった。'};
    if(action==='loan'){
      if(state.token!==null)return {...state,note:'鍵はすでに貸し出している。'};
      const token=state.lastIssued+1;
      return {...state,token,lastIssued:token,result:null,note:'次の番号を付けて東に貸した。'};
    }
    const note=state.token===null?'十番は期限が切れ、鍵は空いている。':
      state.token===11?'東の十一番がいま有効。':'西の十番がまだ有効。';
    return {...state,result:'read',note};
  },
  read:({time,token,note})=>[['経過',time+'刻み'],['有効な札',token===null?'なし':token+'番'],['今回の結果',note]],
  checks:{'十番の期限が切れて、空いていると記録する':s=>s.result==='read'&&s.token===null,
    '東に新しく十一番で貸したと記録する':s=>s.result==='read'&&s.token===11},
};

function guarded({prompt,actions,checks}){
  const start=()=>({token:11,connected:true,value:7,result:null,note:''});
  const controls={old:'遅れて届いた西の十番の札を確認する',new:'東の十一番の札を確認する',
    cut:'貸し出し帳を確認できなくする',restore:'貸し出し帳をもう一度開けるようにする'};
  return {
    prompt,start,controls:Object.fromEntries(actions.map(action=>[action,controls[action]])),
    send(state,action){
      if(action==='cut'||action==='restore')return {...state,connected:action==='restore',result:null,
        note:action==='cut'?'貸し出し帳を開けない。':'貸し出し帳が開くようになった。'};
      if(!state.connected)return {...state,result:'deferred',note:'今の番号が分からないので保留。帳面の数は変えない。'};
      const entry=tags[action];
      if(entry.token!==state.token)return {...state,result:'denied',note:'十番は今の貸し出しと違う。帳面の数は変えなかった。'};
      return {...state,value:entry.value,result:'written',note:'貸し出しを照合し、十一番の書き込みを受け付けた。'};
    },
    read:({connected,value,note})=>[['貸し出し帳',connected?'十一番を確認できる':'いま確認できない'],['帳面の数',String(value)],['今回の結果',note]],
    checks,
  };
}
const delivery=guarded({
  prompt:'東が十一番を借りた後で、先に作られた西の十番の札と東の十一番の札が届きます。有効な番号を照合し、どちらが帳面に載るか確かめましょう。',
  actions:['old','new'],
  checks:{'遅れた十番には書き込ませない':s=>s.result==='denied','今の十一番で9を書き込む':s=>s.result==='written'&&s.value===9},
});
const unavailable=guarded({
  prompt:'貸し出し帳を開けない時にも十一番の札が届きます。番号が確認できない間にどう扱うか試し、開けるようになったら今の貸し出しを確かめ直しましょう。',
  actions:['cut','new','restore'],
  checks:{'番号を確かめられない時は保留する':s=>s.result==='deferred'&&!s.connected,
    '貸し出し帳が戻って確認した時に書く':s=>s.result==='written'&&s.connected&&s.value===9},
});

export const workshopReservationsAndLeasesExperiments={
  'workshop-choose-how-to-reserve-or-check-a-ledger-update':playEvents([checked,reserved,cost]),
  'workshop-check-that-a-borrowed-key-still-belongs-to-its-holder':playEvents([rental,delivery,unavailable]),
};
