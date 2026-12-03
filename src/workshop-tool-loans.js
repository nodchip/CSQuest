import {createPreventionTrial,replayPrevention,stepPrevention} from './deadlock-prevention.js';
import {completionOrder} from './workshop-lend-the-tools-in-a-safe-order.js';
import {changingConditions,measurement,playEvents} from './workshop-measurements.js';

const names={A:'東',B:'西'};
const steps={A:'東の職人を一手進める',B:'西の職人を一手進める'};
const stopped=()=>replayPrevention('opposing',['A','B','A','B']);

function readKeys(s){
  const waiting=Object.keys(names).filter(who=>s.workers[who].waiting).map(who=>names[who]);
  const completed=Object.values(s.workers).filter(worker=>worker.stage===3).length;
  return [['赤い鍵',names[s.owners.red]??'棚'],['青い鍵',names[s.owners.blue]??'棚'],
    ['待つ職人',waiting.join('、')||'いない'],['完了した職人',completed+'人']];
}

function move(s,a){
  const next=stepPrevention(s,a);
  if(!next)return {...s,note:'今はこの職人を進められません。'};
  const stage=next.workers[a];
  const note=stage.waiting?'次の鍵を待っています。':stage.stage===3?'仕事を終え、鍵を返しました。':'棚の鍵を借りました。';
  return {...next,note:names[a]+'の職人は'+note};
}

const conditions={
  prompt:'二人とも赤と青の鍵が要りますが、借りる順は逆です。先に東と西が一本ずつ借り、東が待った時点を記しましょう。そのあと西も次の鍵を借りようとしたら、鍵がどこにあり、誰が誰を待つか見てね。',
  controls:{...steps,reset:'二本の鍵を棚に戻す'},
  start:()=>createPreventionTrial('opposing'),
  send:(s,a)=>a==='reset'?{...createPreventionTrial('opposing'),note:'鍵を棚に戻して試し直します。'}:move(s,a),
  read:readKeys,
  checks:{'東が待ち、西はまだ待っていない':s=>s.workers.A.waiting&&!s.workers.B.waiting,
    '二人とも鍵を持ったまま相手を待つ':s=>s.status==='deadlocked'},
};

const recovery={
  prompt:'鍵を待ち合うところから始めます。西の仕事を区切りまで戻して青い鍵を返し、東、西の順に仕上げましょう。次は最初から、どちらも赤い鍵を先に借りる決まりで試します。一人が借りている間に、もう一人も借りに来ます。',
  controls:{...steps,rollback:'西の仕事を区切りへ戻して鍵を返す',ordered:'最初から二人とも赤い鍵を先に借りる',reset:'二人が待ち合うところに戻す'},
  start:stopped,
  send(s,a){
    if(a==='reset')return {...stopped(),note:'二人が鍵を待つところへ戻します。'};
    if(a==='ordered')return {...createPreventionTrial('ordered'),note:'どちらも赤い鍵から借りる決まりです。'};
    if(a==='rollback'){
      if(s.status!=='deadlocked')return {...s,note:'互いの鍵を待つときだけ、この区切りまで戻せます。'};
      return {...s,owners:{...s.owners,blue:null},workers:{...s.workers,B:{stage:0,waiting:false}},status:'playing',note:'西が青い鍵を返しました。東は青い鍵を借りられます。'};
    }
    return move(s,a);
  },
  read:readKeys,
  checks:{'西を戻して鍵を回し、二人が終わる':s=>s.mode==='opposing'&&s.status==='done',
    '最初から同じ順に借り、二人が終わる':s=>s.mode==='ordered'&&s.waited&&s.status==='done'},
};

const maxTools={east:3,west:2};
const toolNames={east:'東',west:'西'};
const startTools=()=>({held:{east:1,west:1},free:1,done:[]});
function remainingOrder(s){
  const jobs=Object.keys(maxTools).filter(who=>!s.done.includes(who)).map(who=>({
    name:toolNames[who],maximum:maxTools[who],held:s.held[who],
  }));
  return completionOrder(s.free,jobs);
}
const tools={
  prompt:'三本の工具のうち、二人に一本ずつ貸し、棚には一本残っています。東は三本、西は二本そろうと仕事を終えて返せます。残りを東に貸して記したあと、最初へ戻し、西に貸した場合も記しましょう。最後は西が返した工具を使って東も仕上げます。',
  controls:{east:'東に工具を一本貸す',west:'西に工具を一本貸す',finishEast:'東が仕事を終えて返す',finishWest:'西が仕事を終えて返す',reset:'二人に一本ずつ貸した状態へ戻す'},
  start:startTools,
  send(s,a){
    if(a==='reset')return {...startTools(),note:'残り一本の貸出前から試せます。'};
    const finish=a.startsWith('finish');
    const who=finish?a.slice(6).toLowerCase():a;
    if(s.done.includes(who))return {...s,note:'この仕事は終わっています。'};
    if(finish&&s.held[who]===maxTools[who])return {...s,held:{...s.held,[who]:0},free:s.free+s.held[who],
      done:[...s.done,who],note:'仕事が終わり、借りていた工具をすべて返しました。'};
    if(finish)return {...s,note:'この仕事を終えるには、もう少し工具が必要です。'};
    if(s.free===0||s.held[who]>=maxTools[who])return {...s,note:'これ以上は貸せません。棚と手元の本数を確かめましょう。'};
    return {...s,held:{...s.held,[who]:s.held[who]+1},free:s.free-1,note:'工具を一本貸しました。'};
  },
  read:s=>[['東が持つ工具',s.held.east+'本'],['西が持つ工具',s.held.west+'本'],[s.done.length===2?'返った工具':'棚の工具',s.free+'本'],
    ['終えられる順',s.done.length===2?'二人とも終了':remainingOrder(s)?.join(' → ')??'まだ見つからない']],
  checks:{'東に貸しても完了できる順は見つからない':s=>s.held.east===2&&s.done.length===0&&remainingOrder(s)===null,
    '西に貸すと西、東の順に終えられる':s=>s.held.west===2&&s.done.length===0&&remainingOrder(s)?.[0]==='西',
    '二人とも終え、三本が棚へ戻る':s=>s.done.length===2&&s.free===3},
};

const queue=changingConditions([measurement('道具が一つあり、最初の職人が並んだあとに毎刻一人が来ます。毎刻返るとき、後から来た職人を先にする場合と、先着順にする場合を五刻進めましょう。先着順でも、道具が返ってこないとどうなるか試してね。',
  [['rule','貸す順',{newest:'新しく来た人を先に',first:'先に来た人から'}],
    ['return','道具の返り方',{each:'毎刻返る',held:'五刻の間返ってこない'}]],
  ({rule,return:returned})=>{
    const waiting=[0],served=[];
    for(let tick=1;tick<=5;tick++){
      waiting.push(tick);
      if(returned==='each')served.push({arrival:rule==='first'?waiting.shift():waiting.pop(),tick});
    }
    const first=served.find(record=>record.arrival===0);
    return [['先に来た職人',first?first.tick+'刻目に借りた':'まだ借りられない'],
      ['次に貸した回数',served.length+'回'],['待っている職人',waiting.length+'人']];
  },[{rule:'newest',return:'each'},{rule:'first',return:'each'},{rule:'first',return:'held'}])]);

const events=playEvents([conditions,recovery,tools]);
const at=i=>i===3?queue:events;
const pos=i=>i===3?0:i;
export const workshopToolLoans={
  'workshop-lend-the-tools-in-a-safe-order':{
    prompts:[...events.prompts,...queue.prompts],
    start:i=>at(i).start(pos(i)),
    controls:i=>at(i).controls(pos(i)),
    apply:(s,a,i)=>at(i).apply(s,a,pos(i)),
    view:(s,i)=>at(i).view(s,pos(i)),
    complete:(i,s)=>at(i).complete(pos(i),s),
    pending:(i,s)=>at(i).pending(pos(i),s),
  },
};
