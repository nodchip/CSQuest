import {playEvents} from './workshop-measurements.js';

const labels={west:'西',east:'東'};
const dock={
  prompt:'西の鈴が鳴りました。空の東を開け、次に西の荷の札を取って、どちらの帳面に何が載るか見ます。東から次の舟の札が届いたら、そちらも記録しましょう。',
  controls:{west:'西の伝言口を開く',east:'東の伝言口を開く',deliver:'東の舟の札が届く',reset:'最初から試す'},
  start:()=>({slots:{west:'荷の数7',east:null},records:{},last:null,note:''}),
  send(state,action){
    if(action==='reset')return dock.start();
    if(action==='deliver')return {...state,slots:{...state.slots,east:'次の舟は三刻み後'},last:null,note:'東の伝言口の鈴が鳴った。'};
    const card=state.slots[action];
    if(card===null)return {...state,last:action+'Empty',note:labels[action]+'にはまだ札がない。'};
    return {...state,slots:{...state.slots,[action]:null},records:{...state.records,[action]:card},last:action,
      note:labels[action]+'の帳面に'+card+(action==='east'?'と':'を')+'記した。'};
  },
  read:({slots,records,note})=>[
    ...Object.entries(slots).map(([side,card])=>[labels[side]+'の伝言口',card?'札がある':'今は空']),
    ...Object.keys(slots).map(side=>[labels[side]+'の帳面',records[side]??'未記入']),['今回の結果',note],
  ],
  checks:{
    '東にはまだ札がなく、西にはあると確認する':s=>s.last==='eastEmpty'&&s.slots.west!==null,
    '西から来た荷の数を西の帳面に記す':s=>s.records.west==='荷の数7',
    '東に届いた札を東の帳面に記す':s=>s.records.east==='次の舟は三刻み後',
  },
};

const changed={
  prompt:'西の鈴が鳴りました。別の係が先に札を取った後に開けると、何が読めるでしょう。そのあとに届く札も調べましょう。',
  controls:{other:'別の係が先に西の札を取る',west:'自分が西の伝言口を開く',deliver:'西から次の札が届く',reset:'最初から試す'},
  start:()=>({card:7,lastBell:1,removedByOther:false,read:null,result:null,note:''}),
  send(state,action){
    if(action==='reset')return changed.start();
    if(action==='other'){
      if(state.card===null)return {...state,note:'別の係が取れる札はない。'};
      return {...state,card:null,removedByOther:true,result:null,note:'別の係が先に札を取った。'};
    }
    if(action==='deliver')return {...state,card:9,lastBell:2,read:null,result:null,note:'次の札が届き、もう一度鈴が鳴った。'};
    if(state.card===null)return {...state,read:null,result:'empty',
      note:'鈴は鳴ったが、西には今は札がない。向こうの伝言口は使える。'};
    return {...state,read:state.card,card:null,result:'read',
      note:(state.lastBell===2?'次の札':'最初の札')+'から荷の数'+state.card+'を読んだ。'};
  },
  read:({card,lastBell,read,note})=>[['鈴が鳴った回数',lastBell+'回'],['西の口',card===null?'今は空':'札がある'],
    ['読んだ荷の数',read??'まだ読んでいない'],['今回の結果',note]],
  checks:{'鈴のあとで別の係が札を取り、開けても空だと確かめる':s=>s.lastBell===1&&s.removedByOther&&s.result==='empty',
    '次の札が来てから開け、荷の数9を記録する':s=>s.lastBell===2&&s.read===9},
};

const preparing={
  prompt:'西の倉への問い合わせには2刻みかかります。結果が届く前に記録しようとすると、何が分かるでしょう。待つ間に1刻みで見出しを書き、返事を受けてから数を記しましょう。',
  controls:{request:'西の倉へ荷の数を問い合わせる',heading:'荷の数を書く帳面に見出しを付ける',
    tick:'時を一刻み進める',read:'返事を受け取り、帳面に荷の数を書く',reset:'最初から試す'},
  start:()=>({time:0,due:null,headingAt:null,record:null,result:null,note:''}),
  send(state,action){
    if(action==='reset')return preparing.start();
    if(action==='request'){
      if(state.due!==null)return {...state,note:'西の倉への依頼はすでに出ている。'};
      return {...state,due:state.time+2,result:null,note:'西の倉へ頼んだ。返事は2刻み後の見込み。'};
    }
    if(action==='heading'){
      if(state.headingAt!==null)return {...state,note:'見出しは書いてある。'};
      const time=state.time+1;
      return {...state,time,headingAt:time,result:null,note:'帳面の見出しを書いた。'};
    }
    if(action==='tick')return {...state,time:state.time+1,result:null,note:'一刻み進めた。'};
    if(state.due===null)return {...state,note:'先に西の倉へ問い合わせよう。'};
    if(state.time<state.due)return {...state,result:'waiting',note:'依頼したが、返事はまだ来ていない。'};
    if(state.headingAt===null)return {...state,note:'西から荷の数7が届いた。先に帳面へ見出しを書こう。'};
    return {...state,record:7,result:'written',note:'見出しの下に荷の数7を書いた。'};
  },
  read:({time,due,headingAt,record,note})=>[['経過',time+'刻み'],['西からの返事',due===null?'まだ頼んでいない':time<due?'まだ待っている':'到着'],
    ['見出し',headingAt===null?'まだ書いていない':'書いた'],['帳面に載せた荷の数',record??'まだ書いていない'],['今回の結果',note]],
  checks:{
    '問い合わせのあと、まだ結果が届かないことを記録する':s=>s.result==='waiting',
    '見出しを待ち時間中に書き、返事が届いてから数を記録する':s=>s.result==='written'&&s.headingAt>s.due-2&&s.headingAt<=s.due,
  },
};

const messengerControls={step:'向かい合う二人が次の受け渡しを試す',reverse:'乙だけ先に受け取る順に替えて最初から試す',
  reset:'二人とも先に差し出す順に戻す',inspect:'渡した手紙と残りを数える'};
function messengerScene({prompt,actions,checks}){
  const start=(reverse=false)=>({reverse,position:0,mail:[],last:null,note:''});
  function tasks({reverse,position}){
    const first=['差し出す','受け取る'];
    const second=reverse?[...first].reverse():first;
    return {a:first[position],b:second[position]};
  }
  function condition(state){
    const {a,b}=tasks(state);
    if(a===undefined)return 'finished';
    return a===b?'stalled':'ready';
  }
  return {
    prompt,start,controls:Object.fromEntries(actions.map(action=>[action,messengerControls[action]])),
    send(state,action){
      if(action==='reverse'||action==='reset')return {...start(action==='reverse'),note:'二人の手順を決めて、まだ手紙を渡していない所へ戻した。'};
      const status=condition(state);
      if(action==='inspect'){
        const remaining=2-state.mail.length;
        const note=status==='finished'?'二通とも渡し終えている。':status==='stalled'?
          '手紙が'+remaining+'通残ったまま進めない。':'残りは'+remaining+'通。次の受け渡しができる。';
        return {...state,last:status,note};
      }
      if(status==='finished')return {...state,last:'none',note:'もう二通とも渡し終えた。'};
      if(status==='stalled')return {...state,last:'blocked',note:'二人が差し出し、どちらも受け取れない。'};
      const {a}=tasks(state);
      const from=a==='差し出す'?'甲':'乙';
      const to=from==='甲'?'乙':'甲';
      return {...state,position:state.position+1,mail:[...state.mail,from+'から'+to],last:'passed',note:from+'の手紙が'+to+'に渡った。'};
    },
    read(state){
      const {a,b}=tasks(state);
      return [['甲の次の作業',a??'済んだ'],['乙の次の作業',b??'済んだ'],['渡った手紙',state.mail.join('、')||'まだない'],
        ['まだ渡っていない手紙',(2-state.mail.length)+'通'],['今回の結果',state.note]];
    },
    checks,
  };
}
const stalled=messengerScene({
  prompt:'甲も乙も、先に手紙を差し出し、次に相手の手紙を取るつもりです。仕切りに手紙を置く場所はありません。二人を動かすとどうなるでしょう？ 残った手紙の数も調べましょう。',actions:['step','inspect'],
  checks:{'二人が差し出し、どちらも受け取れない状態を記録する':s=>s.last==='blocked'&&s.mail.length===0,
    'まだ手紙が二通残っていることを記録する':s=>s.last==='stalled'&&s.mail.length===0},
});
const repaired=messengerScene({
  prompt:'甲の順はそのままです。乙の順を入れ替え、二人が一通ずつ渡すところまで進めましょう。',actions:['reverse','step'],
  checks:{
    '乙が先に受け取り、甲の手紙が届くことを記録する':s=>s.position===1&&s.reverse,
    '次に甲が受け取り、乙の手紙が届くことを記録する':s=>s.position===2&&s.reverse,
  },
});
const endings=messengerScene({
  prompt:'二人とも先に差し出した場合と、乙が先に受け取った場合をもう一度試します。次にできる受け渡しがない時、手紙が残っているか確かめましょう。',
  actions:['step','inspect','reverse','reset'],
  checks:{
    '次へ進めず、手紙が残ったままと確かめる':s=>s.last==='stalled'&&s.mail.length===0,
    '次へ進む必要がなく、二通とも渡したと確かめる':s=>s.last==='finished'&&s.mail.length===2,
  },
});

export const workshopDeliverySlotsAndMessengersExperiments={
  'workshop-watch-two-delivery-slots-with-one-dispatcher':playEvents([dock,changed,preparing]),
  'workshop-find-where-two-blocking-messengers-stop':playEvents([stalled,repaired,endings]),
};
