import {playEvents} from './workshop-measurements.js';

const opening={
  prompt:'駅の窓口を開けて朝の点検を始めると、一つ目の荷が届きます。窓口を開けた時と荷が届いた時、どの仕事が始まるか記録しよう。',
  controls:{morning:'窓口を開け、朝の点検を頼む',arrival:'松印の荷1箱が届く'},
  start:()=>({opened:false,arrived:false,note:''}),
  send(state,action){
    if(action==='morning')return {...state,opened:true,
      note:state.opened?'すでに朝の点検を頼んである。':'秤と荷台の点検を始めた。'};
    if(!state.opened)return {...state,note:'戸が閉まっている。先に窓口を開けよう。'};
    return {...state,arrived:true,note:state.arrived?'松印の荷は受付済み。':'松印の荷1箱の確認を始めた。'};
  },
  read:({opened,arrived,note})=>[['点検',opened?'秤と荷台を確認中':'まだ頼んでいない'],
    ['荷札',arrived?'松印の荷1箱を確認中':'まだ届いていない'],['今回の結果',note]],
  checks:{'朝の点検を頼んで記録する':s=>s.opened,'荷が届いて確認を始めたことを記録する':s=>s.arrived},
};

const tickets=[{mark:'松印',boxes:1,duration:1},{mark:'川印',boxes:2,duration:2},{mark:'鳥印',boxes:3,duration:2}];
const marks=items=>items.map(item=>item.mark).join('、')||'なし';
function fillTables(state){
  const waiting=[...state.waiting];
  const tables=state.tables.map(task=>task??waiting.shift()??null);
  return {...state,tables,waiting};
}
const tables={
  prompt:'三枚の荷札が順に届きました。空いた確認台に先頭から札を渡し、一刻み進めてどの札が待たなくなるか調べましょう。',
  controls:{fill:'空いた確認台へ荷札を渡す',tick:'確認を一刻み進める',reset:'最初から試す'},
  start:()=>({waiting:tickets,tables:[null,null],done:[],result:null,note:''}),
  send(state,action){
    if(action==='reset')return tables.start();
    if(action==='fill'){
      const next=fillTables(state);
      const used=next.tables.filter(Boolean).length;
      return {...next,result:used===2&&next.waiting.length===1?'filled':null,
        note:'台は'+used+'つ使用中。待っている札は'+marks(next.waiting)+'。'};
    }
    const finished=state.tables.filter(task=>task?.duration===1);
    const next=fillTables({...state,
      tables:state.tables.map(task=>task&&task.duration>1?{...task,duration:task.duration-1}:null),
      done:[...state.done,...finished],
    });
    const picked=state.waiting.slice(0,state.waiting.length-next.waiting.length);
    return {...next,result:finished.length&&picked.length?'started':null,
      note:(finished.length?marks(finished)+'の確認が済んだ。':'この刻みに確認が済んだ札はない。')+
        (picked.length?marks(picked)+'が空いた台へ移った。':'')};
  },
  read:({waiting,tables,done,note})=>[['待っている札',marks(waiting)],['左の台',tables[0]?.mark??'空き'],
    ['右の台',tables[1]?.mark??'空き'],['済んだ札',marks(done)],['今回の結果',note]],
  checks:{'二つの台が埋まり、鳥印が待つことを記録する':s=>s.result==='filled',
    '先の札が終わり、鳥印の確認が始まったことを記録する':s=>s.result==='started'},
};

const completionOrder=[tickets[2],tickets[0],tickets[1]];
const replies={
  prompt:'別の便では確認が鳥、松、川の順に済みました。受付順に返事を出す方法と、荷札の印を手掛かりに出す方法を比べましょう。',
  controls:{order:'受付した順に送り手を選ぶ',marks:'荷札と同じ印の送り手を選ぶ',send:'次の返事を出す'},
  start:()=>({mode:null,sent:[],note:''}),
  send(state,action){
    if(action!=='send')return {mode:action,sent:[],note:'最初の返事から試し直す。'};
    const {mode,sent}=state;
    const result=completionOrder[sent.length];
    if(!mode||!result)return {...state,note:mode?'用意した返事は出し終えた。':'送り手の選び方を決めよう。'};
    const to=mode==='marks'?tickets.find(ticket=>ticket.mark===result.mark):tickets[sent.length];
    const next=[...sent,{result,to}];
    const note=result.mark+'の返事が'+to.mark+'の送り手に届いた。';
    return {...state,sent:next,note:next.length===3&&next.every(({result,to})=>result.mark===to.mark)?
      note+'三通とも持ち主に届いた。':note};
  },
  read:({sent,note})=>[['次の返事',completionOrder[sent.length]?.mark??'なし'],
    ['出した返事',sent.map(({result,to})=>result.mark+'の荷'+result.boxes+'箱 → '+to.mark+'の送り手').join('、')||'なし'],
    ['今回の結果',note]],
  checks:{'受付順で返事が違う送り手に届くことを記録する':s=>s.sent.some(({result,to})=>result.mark!==to.mark),
    '荷札の印で三通とも持ち主に届ける':s=>s.sent.length===3&&s.sent.every(({result,to})=>result.mark===to.mark)},
};

const initial={west:9,east:7};
const balance=({west,east})=>'西'+west+'、東'+east;
const transferControls={
  direct:'表の帳面に直接書く',draft:'下書きに書いてから載せる',debit:'西から箱3つを出す',credit:'東に箱3つを加える',
  seal:'下書きの両方を表の帳面に載せる',read:'見に来た人が表の帳面を読む',reopen:'戸を閉じて開け直す',
};
function transferScene({prompt,actions,checks}){
  const start=(mode='draft')=>({public:initial,draft:initial,mode,step:0,seen:null,reopened:null,note:''});
  return {
    prompt,controls:Object.fromEntries(actions.map(action=>[action,transferControls[action]])),start,
    send(state,action){
      const {mode,step}=state;
      if(action==='direct'||action==='draft')return {...start(action),note:'最初の箱の数から試し直す。'};
      if(action==='read')return {...state,seen:state.public,note:'表の合計は'+(state.public.west+state.public.east)+'・'+balance(state.public)+'。'};
      if(action==='reopen'){
        const committed=state.public.west===6&&state.public.east===10;
        if(committed)return {...state,seen:null,reopened:'sealed',note:'西6、東10が残った。'};
        if(step===0)return {...state,note:'まだ下書きに何も書いていない。'};
        return {...start(),reopened:'unsealed',note:'下書きの途中の数は消え、西9、東7に戻った。'};
      }
      if(action==='seal'){
        if(step!==2||mode!=='draft')return {...state,note:'先に下書きの両方に数を書こう。'};
        return {...state,public:state.draft,step:3,seen:null,note:'東西の数を一緒に表の帳面に載せた。'};
      }
      if(action==='debit'&&(step!==0||state.public.west!==initial.west))return {...state,note:'西から出す操作は済んでいる。'};
      if(action==='credit'&&step!==1)return {...state,note:step===0?'まず西から出した数を書こう。':'東に加える操作は済んでいる。'};
      const next=action==='debit'?{...state.draft,west:state.draft.west-3}:{...state.draft,east:state.draft.east+3};
      return {...state,step:step+1,draft:next,public:mode==='direct'?next:state.public,seen:null,
        note:(action==='debit'?'西の数を3減らした。':'東の数を3増やした。')};
    },
    read:({public:published,draft,step,mode,note})=>[
      ['表の帳面',balance(published)],['作業中の下書き',mode==='draft'&&step>0&&step<3?balance(draft):'なし'],['今回の結果',note],
    ],
    checks,
  };
}
const transfer=transferScene({
  prompt:'表の帳面に直接書く場合と、下書きを使う場合を試します。西から箱を出したあとに誰かが帳面を読んだら、合計はいくつに見えるでしょう？',
  actions:['direct','draft','debit','credit','seal','read'],
  checks:{
    '直接書いた途中に帳面を読み、合計を確かめる':s=>s.step===1&&s.mode==='direct'&&s.seen?.west===6,
    '下書きの途中に表を読み、前の数が残ることを確かめる':s=>s.step===1&&s.mode==='draft'&&s.seen?.west===9,
    '東西を一緒に載せてから新しい合計を確かめる':s=>s.step===3&&s.seen?.west===6&&s.seen?.east===10,
  },
});
const reopen=transferScene({
  prompt:'下書きの途中で戸を閉じた時と、両方の数を表の帳面に載せてから戸を閉じた時を比べましょう。戸を開け直したら、表の帳面を読み返します。',
  actions:['debit','credit','seal','reopen','draft'],
  checks:{
    '途中で戸を閉め、開け直すと前の数に戻ることを確かめる':s=>s.reopened==='unsealed',
    '両方載せて戸を閉め、開け直しても新しい数が残ることを確かめる':s=>s.reopened==='sealed',
  },
});
const outgoing={
  prompt:'西の倉から一人が箱を3つ、もう一人が2つ出します。同じ最初の数を写す場合と、前の人が出してから残りを読む場合を試しましょう。帳面を失くしても、別の棚に置いた控えがあれば戻せます。',
  controls:{copy:'二人が最初に同じ残り数を写す',serial:'二人が順番に残り数を読む',
    advance:'次の人が箱を出し、残りの数を書く',backup:'別の棚にも新しい数を写す',lose:'新しい帳面を失くし、控えを探す'},
  start:()=>({mode:null,balance:initial.west,step:0,backup:false,snapshot:null,restored:null,note:''}),
  send(state,action){
    if(action==='copy'||action==='serial')return {...outgoing.start(),mode:action,note:'最初の9箱から試し直す。'};
    if(action==='backup')return {...state,backup:true,snapshot:state.balance,note:'別の棚に帳面の数を写すようにした。'};
    if(action==='lose'){
      if(state.step!==2)return {...state,note:'二人が箱を出してから、帳面を失くした時のことを試そう。'};
      const restored=state.snapshot??initial.west;
      return {...state,balance:restored,restored:state.backup?'saved':'old',
        note:state.backup?'保管した控えから'+restored+'に戻った。':'新しい控えがなければ元の9に戻る。'};
    }
    if(!state.mode||state.step>=2)return {...state,note:state.mode?'二人とも仕事を終えている。':'先に残り数を読む順を決めよう。'};
    const before=state.mode==='copy'?initial.west:state.balance;
    const balance=before-[3,2][state.step];
    return {...state,balance,step:state.step+1,snapshot:state.backup?balance:null,note:'西の残りは'+balance+'と帳面に書いた。'};
  },
  read:({balance,step,snapshot,note})=>[['箱を出した人',step+'人'],['帳面の西の残り',String(balance)],
    ['別の棚にある控え',snapshot===null?'最初に数えた9の控えだけ':String(snapshot)],['今回の結果',note]],
  checks:{
    '二人が同じ数を写すと残りが7と記録されることを確かめる':s=>s.mode==='copy'&&s.step===2&&s.restored===null&&s.balance===7,
    '順番に数を読むと残りが4になることを確かめる':s=>s.mode==='serial'&&s.step===2&&s.restored===null&&s.balance===4,
    '新しい控えがない時に帳面を失くす':s=>s.restored==='old',
    '別の棚の控えを使い、正しい4箱の記録に戻る':s=>s.restored==='saved'&&s.balance===4,
  },
};

export const workshopIntakeAndLedgerExperiments={
  'workshop-start-the-right-work-when-a-request-arrives':playEvents([opening,tables,replies]),
  'workshop-keep-both-ledgers-correct-when-a-room-closes':playEvents([transfer,reopen,outgoing]),
};
