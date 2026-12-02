import {playEvents} from './workshop-measurements.js';

const availableAt=7;
const deadline=6;
const kilnControls={
  steady:'毎刻みに一回ずつ見に行く',backoff:'空くまで見に行く間隔を倍にする',
  ignore:'返事の期限を見ず、間隔を倍にして待つ',limit:'次に見る時と返事の期限を比べ、先に来た方を守る',runDay:'窯を見守る一日を進める',
};
function watching({prompt,actions,checks}){
  return {
    prompt,controls:Object.fromEntries(actions.map(key=>[key,kilnControls[key]])),
    start:()=>({mode:null,times:[],answered:null,ready:false,note:''}),
    send(state,action){
      if(action!=='runDay')return {mode:action,times:[],answered:null,ready:false,note:'見守り方を決めた。'};
      if(!state.mode)return {...state,note:'先に見守り方を決めよう。'};
      const {mode}=state;
      const times=[];
      let time=0,interval=1;
      while(time<availableAt){
        times.push(time);
        const next=time+interval;
        if(mode==='limit'&&next>deadline){
          return {...state,times,answered:deadline,ready:false,note:deadline+'刻みに、まだ確かめられていないと伝えた。'};
        }
        time=next;
        if(mode!=='steady')interval*=2;
      }
      times.push(time);
      const note=mode==='ignore'?'期限を'+(time-deadline)+'刻み過ぎてから返事した。':
        times.length+'回見て、'+time+'刻みに空いたと分かった。';
      return {...state,times,answered:time,ready:true,note};
    },
    read:({times,answered,ready,note})=>[['見に行った刻み',times.length?times.join('、'):'まだ進めていない'],
      ['確認した回数',times.length+'回'],['返事をした刻み',answered===null?'まだ返事をしていない':answered+'刻み'],
      ['返事の内容',answered===null?'まだ':ready?'窯が使える':'窯が使えるか未確認'],['今回の結果',note]],
    checks,
  };
}
const rounds=watching({
  prompt:'窯は7刻みに空きます。0刻みから毎回1刻み置きに見る方法と、空いていなければ次までの間隔を1、2、4刻みと広げる方法を比べましょう。',
  actions:['steady','backoff','runDay'],
  checks:{'毎回1刻み置きに見に行った回数を記録する':s=>s.mode==='steady'&&s.answered===7&&s.times.length===8,
    '間隔を広げて見に行った回数を記録する':s=>s.mode==='backoff'&&s.answered===7&&s.times.length===4},
});
const bell={
  prompt:'窯のそばから鈴が鳴ります。鈴は点検する合図で、まだ中に器が残っている場合もあります。まず器が残ったままの鈴を聞き、次は器を出した後で窯を見ましょう。',
  controls:{ring:'窯を点検する合図を鳴らす',clear:'窯番が器を運び出し、鈴を鳴らす',check:'窯の中が空か確かめる',reset:'最初から試す'},
  start:()=>({ringing:false,empty:false,checked:null,note:''}),
  send(state,action){
    if(action==='reset')return bell.start();
    if(action==='ring')return {...state,ringing:true,checked:null,note:'点検する合図が聞こえた。'};
    if(action==='clear')return {...state,ringing:true,empty:true,checked:null,note:'窯番が器を運び出した。再び鈴が鳴った。'};
    if(!state.ringing)return {...state,note:'まず窯のそばから合図を待とう。'};
    return {...state,ringing:false,checked:state.empty,note:state.empty?'窯が使えることを確かめた。':'鈴は鳴ったが窯はまだ使えない。'};
  },
  read:({ringing,checked,note})=>[['合図',ringing?'聞こえた':'新しい合図はない'],
    ['前回の点検',checked===null?'まだ確かめていない':checked?'使える':'まだ使えない'],['今回の結果',note]],
  checks:{'合図だけでは使えると決まらないことを確かめる':s=>s.checked===false,'器を出した後で、中が空いたことを確かめる':s=>s.checked===true},
};
const promised=watching({
  prompt:'見に行く間隔は1、2、4刻みと広げます。返事の期限は6刻みです。そのまま待った場合と、期限に確認できたことだけを伝える場合を比べましょう。',
  actions:['ignore','limit','runDay'],
  checks:{'間隔だけで待つと期限を過ぎることを確かめる':s=>s.mode==='ignore'&&s.answered>deadline,
    '期限の刻みに窯が使えるか未確認だと知らせる':s=>s.mode==='limit'&&s.answered===deadline&&!s.ready},
});

const setup={
  prompt:'配る係に合図を受ける用意を頼みます。北と南の札には別々の点検台があります。北だけを始めた後で、北の結果を待たずに南も始めてみましょう。',
  controls:{listen:'配る係に合図を待ってもらう',north:'北の札の点検を始める',south:'南の札の点検を始める',reset:'点検前から試す'},
  start:()=>({listening:false,north:false,south:false,note:''}),
  send(state,action){
    if(action==='reset')return setup.start();
    if(action==='listen')return {...state,listening:true,note:'配る係は合図を待つ。'};
    const next={...state,[action]:true};
    const note=next.north&&next.south?'北と南の点検が進んでいる。':(action==='north'?'北':'南')+'だけ点検を始めた。';
    return {...next,note};
  },
  read:({listening,north,south,note})=>[['配る係',listening?'合図を待っている':'まだ頼んでいない'],
    ['北の札',north?'点検中':'まだ'],['南の札',south?'点検中':'まだ'],['今回の結果',note]],
  checks:{'合図の用意をして北から先に始める':s=>s.listening&&s.north&&!s.south,
    '北が終わる前に南の点検も始める':s=>s.listening&&s.north&&s.south},
};
const timing={north:2,south:1};
const inspection={
  prompt:'二枚とも点検を始めました。南は1刻み、北は2刻みで終わります。片方だけ終わった時と両方終わった時で、どちらも配る係に渡せるか確かめましょう。',
  controls:{tick:'点検を一刻み進める',handoff:'点検の済んだ札を配る係に渡そうとする',reset:'点検開始の時から試す'},
  start:()=>({time:0,result:null,note:''}),
  send(state,action){
    if(action==='reset')return inspection.start();
    if(state.result==='ready')return {...state,note:'配る係は二枚とも受け取っている。'};
    if(action==='tick')return {time:state.time+1,result:null,note:'一刻み進めた。'};
    if(state.time<timing.south)return {...state,note:'まだどちらの点検も終わっていない。'};
    if(state.time<timing.north)return {...state,result:'wait',note:'南だけ済んだ。北を待つ。'};
    return {...state,result:'ready',note:'両方そろい、配る係に二枚を渡した。'};
  },
  read:({time,result,note})=>[['経過',time+'刻み'],['北の札',time>=timing.north?'点検済み':'点検中'],
    ['南の札',time>=timing.south?'点検済み':'点検中'],['配る係',result==='ready'?'二枚を受け取った':'待っている'],['今回の結果',note]],
  checks:{'南だけ済んだ時は北を待つ':s=>s.result==='wait','両方そろってから配る係へ渡す':s=>s.result==='ready'},
};

const delivery={
  prompt:'点検がそろいました。配る係が使いを出すと、南の倉へは1刻み、北の倉へは2刻みで着きます。窓を閉める前に、配り終えたことを確かめましょう。',
  controls:{start:'北と南へ荷札を届ける使いを出す',tick:'一刻み待って配達を進める',close:'配達を確かめて窓を閉める',reset:'配る前から試す'},
  start:()=>({sent:false,time:0,result:null,note:''}),
  send(state,action){
    if(action==='reset')return delivery.start();
    if(state.result==='closed')return {...state,note:'二枚の札が届き、窓は閉まっている。'};
    if(action==='start')return state.sent?{...state,note:'二人の使いはすでに出た。'}:
      {...state,sent:true,note:'北と南へ札を持つ使いが出た。'};
    if(!state.sent)return {...state,note:'先に荷札を届ける使いを出そう。'};
    if(action==='tick')return {...state,time:state.time+1,result:null,note:'配達に一刻み進んだ。'};
    if(state.time<Math.max(...Object.values(timing)))return {...state,result:'waiting',
      note:'使いは出たが、配達はまだ残っている。'};
    return {...state,result:'closed',note:'二枚の配達を確かめ、窓を閉めた。'};
  },
  read:({sent,time,result,note})=>[['北の札',!sent?'まだ出していない':time>=timing.north?'倉に届いた':'配達中'],
    ['南の札',!sent?'まだ出していない':time>=timing.south?'倉に届いた':'配達中'],['窓',result==='closed'?'閉めた':'開いている'],['今回の結果',note]],
  checks:{'配達が残っている時は窓を閉められない':s=>s.result==='waiting','二枚とも届けてから窓を閉める':s=>s.result==='closed'},
};

export const workshopKilnAndCheckedTagsExperiments={
  'workshop-check-the-kiln-without-keeping-the-attendant-busy':playEvents([rounds,bell,promised]),
  'workshop-let-checked-tags-start-the-next-work':playEvents([setup,inspection,delivery]),
};
