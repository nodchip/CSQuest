import {playEvents} from './workshop-measurements.js';
import {workshopCanvasPicture as picture} from './workshop-observation-charts-experiments.js';
import {cartMaze,traceCartMaze} from './workshop-plan-a-route-for-a-model-arduino-cart-and-stop-when-the-way-is-blocked.js';

const sameCell=(a,b)=>a[0]===b[0]&&a[1]===b[1];
const goal=[5,2];
const startMaze=()=>({cell:[1,1],blocked:[],route:null,steps:0,note:'出発の場所で待っている'});
const mazeControls={find:'今の位置から道を探す',move:'次の一マスへ進む'};
function navigate(state,action){
  if(action==='reset')return startMaze();
  if(action==='block-east'||action==='block-north'){
    const blocked=action==='block-east'?'4,3':'3,2';
    if(state.cell.join(',')===blocked)return {...state,note:'荷車がいるので、ここには荷を置けない'};
    return {...state,blocked:[...new Set([...state.blocked,blocked])],note:'道に荷が置かれた'};
  }
  if(action==='find'){
    const route=traceCartMaze(false,state.cell,state.blocked);
    const note=!route?'荷の向こうへ通れる道がない。ここで待つ':
      route.length===1?'もう着きました':(route.length-1)+'歩で着く道を見つけた';
    return {...state,route,event:route?'found':'no-route',note};
  }
  if(sameCell(state.cell,goal))return {...state,note:'もう着きました'};
  if(!state.route?.[1])return {...state,note:'道順を確かめてから進む'};
  const next=state.route[1];
  if(state.blocked.includes(next.join(',')))return {...state,route:null,event:'stopped',note:'次の一マスがふさがっている。荷車は止まった'};
  return {...state,cell:next,steps:state.steps+1,route:state.route.slice(1),event:sameCell(next,goal)?'arrived':'moved',
    note:sameCell(next,goal)?'荷を届ける場所に着いた':'道順どおり一マス進んだ'};
}
const mazeRead=s=>[['荷車の位置',s.cell.join('、')],['進んだ歩数',s.steps],['残りの道順',s.route?s.route.map(c=>'（'+c.join('、')+'）').join(' → '):'道順なし'],['荷車',s.note]];
function mazeDraw(state){
  return picture('荷車の現在地、通る道、行き止まり',ctx=>{
    for(const [y,row] of cartMaze.entries()){
      for(const [x,cell] of [...row].entries()){
        const left=71+25*x,top=15+25*y;
        const at=state.cell[0]===x&&state.cell[1]===y;
        const blocked=state.blocked.includes(x+','+y);
        const route=state.route?.some(c=>c[0]===x&&c[1]===y);
        ctx.fillStyle=at?'#e9bd73':blocked?'#944c39':cell==='#'?'#52655c':route?'#a4c59f':'#ddd9bc';
        ctx.fillRect(left,top,24,24);
        ctx.fillStyle=blocked?'#fff':'#24382e';
        const label=at?'車':blocked?'荷':cell==='G'?'着':cell==='S'?'発':'';
        ctx.fillText(label,left+5,top+17);
      }
    }
    ctx.fillStyle='#24382e';
    ctx.fillText('荷車の位置 （'+state.cell.join('、')+'）',99,156);
  });
}
const maze=playEvents([
  {
    prompt:'荷車は縦か横に一マスずつ進めます。道を探し、荷車を一マス動かしてみよう。あとは一マスずつ進めて、荷を届ける場所までたどり着こう。',
    start:startMaze,controls:{...mazeControls,reset:'出発に戻る'},send:navigate,read:mazeRead,draw:mazeDraw,
    checks:{
      '出発の場所で見つけた道を記す':s=>s.event==='found'&&!s.steps&&s.route?.length===8,
      '一マス進んで現在地を記す':s=>s.steps===1,
      '荷を届ける場所に着いたら記す':s=>sameCell(s.cell,goal),
    },
  },
  {
    prompt:'今度は、横3・縦3の分かれ道で、右の道に荷を置いてみよう。次の一マスへ進めなかったら、上を回る道を探します。着いたら最初に戻り、今度は右と上の両方をふさいで、届け先まで通れなくなることも確かめよう。',
    start:startMaze,controls:{...mazeControls,'block-east':'分かれ道の右に荷を置く','block-north':'分かれ道の上に荷を置く',reset:'荷を片づけて出発に戻る'},
    send:navigate,read:mazeRead,draw:mazeDraw,
    checks:{
      '次の一マスがふさがって止まったら記す':s=>s.event==='stopped',
      '荷をよけて届け先に着いたら記す':s=>sameCell(s.cell,goal)&&s.steps>7&&s.blocked.includes('4,3'),
      '右と上をふさぎ、届け先への道がなくなったら記す':s=>s.event==='no-route'&&s.blocked.length===2,
    },
  },
]);

const floorNames={clear:'何もない床',mark:'白い印',dark:'暗くてよく見えない床'};
const outcomes={clear:'一マス進む',mark:'止まって白い灯りを点ける',dark:'待って橙の灯りを点ける'};
const startSensor=()=>({floor:'clear',seen:null,order:null,sent:null,light:null,steps:0,note:'床を読む準備ができた'});
const sensorControls={look:'床に光を当てて読む',decide:'読んだ結果から動きを決める',send:'車輪と灯りに知らせる',reset:'最初に戻して試す'};
function sense(state,action){
  if(action==='reset')return startSensor();
  if(Object.hasOwn(floorNames,action))return {...state,floor:action,seen:null,order:null,sent:null,stale:Boolean(state.order),rejected:false,note:'床の様子が変わった。もう一度読んでください'};
  if(action==='look')return {...state,seen:state.floor,order:null,sent:null,stale:false,rejected:false,note:floorNames[state.floor]+'と読み取った'};
  if(action==='decide'){
    if(!state.seen)return {...state,note:'先に今の床を読む'};
    return {...state,order:state.seen,note:'荷車の動きを決めた。車輪と灯りはまだ動かしていない'};
  }
  if(!state.order)return {...state,rejected:state.stale,note:'今の床を読み直し、動きを決めてから知らせる'};
  const sent=state.order;
  const steps=state.steps+Number(sent==='clear');
  return {...state,seen:null,order:null,sent,steps,light:sent==='mark'?'白い灯り':sent==='dark'?'橙の灯り':null,note:outcomes[sent]};
}
const senseRead=s=>[['今の床',floorNames[s.floor]],['読み取り',floorNames[s.seen]??'新しく読んでいない'],['決めた動き',outcomes[s.order]??'まだ決めていない'],
  ['進んだ歩数',s.steps],['荷車の灯り',s.light??'消えている'],['記録',s.note]];
function senseDraw(s){
  return picture('床と荷車の位置、荷車の灯り',ctx=>{
    ctx.fillStyle=s.floor==='dark'?'#718078':'#d4dbc6';
    ctx.fillRect(24,81,272,46);
    if(s.floor==='mark'){ctx.fillStyle='#fdfcf1';ctx.fillRect(205,88,54,34);}
    const x=38+43*Math.min(s.steps,4);
    ctx.fillStyle='#976646';
    ctx.fillRect(x,57,49,32);
    ctx.fillStyle='#30493e';
    ctx.fillRect(x+5,88,9,9);
    ctx.fillRect(x+35,88,9,9);
    ctx.fillStyle=s.light==='白い灯り'?'#fff9e1':s.light==='橙の灯り'?'#f7a259':'#516458';
    ctx.fillRect(x+18,61,13,13);
    ctx.fillStyle='#314941';
    ctx.fillText('進んだ歩数 '+s.steps+'、'+(s.light??'灯りなし'),70,150);
  });
}
const sensor=playEvents([
  {
    prompt:'床に何もないと、荷車は一マス進みます。床を読み、動きを決め、最後に車輪と灯りへ知らせよう。知らせる前と後で、位置を比べてね。',
    start:startSensor,controls:sensorControls,send:sense,read:senseRead,draw:senseDraw,
    checks:{
      '今の床を読んだところを記す':s=>s.seen==='clear'&&!s.order,
      '動きを決め、まだ車輪が動いていないところを記す':s=>s.order==='clear'&&!s.steps,
      '車輪に知らせて一マス進んだら記す':s=>s.sent==='clear'&&s.steps===1,
    },
  },
  {
    prompt:'何もない床を読んだあとで、灯りを落とします。前に決めた動きを車輪に知らせようとしてみてね。暗い床を読み直し、止まって知らせる場合と、白い印を見つけて止まる場合も試そう。',
    start:startSensor,controls:{...sensorControls,clear:'何もない床に戻す',dark:'粉ひき場の灯りを落とす',mark:'よく見える床に白い印を置く'},
    send:sense,read:senseRead,draw:senseDraw,
    checks:{
      '床が暗くなり、前の決めごとでは動かないところを記す':s=>s.floor==='dark'&&!s.steps&&s.rejected,
      '暗い床を読み直し、待って橙の灯りを点けたら記す':s=>s.sent==='dark'&&s.light==='橙の灯り',
      '白い印を読み、止まって白い灯りを点けたら記す':s=>s.sent==='mark'&&s.light==='白い灯り',
    },
  },
]);
export const workshopCartNavigationExperiments={
  'workshop-plan-a-route-for-a-model-arduino-cart-and-stop-when-the-way-is-blocked':maze,
  'workshop-connect-sensor-controller-and-indicator-for-a-small-cart-application':sensor,
};
