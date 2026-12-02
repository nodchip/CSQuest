import {orderedInterleavings, playEvents} from './workshop-measurements.js';

const gateNames=['空','北','南','北と南','南（門が詰まった）'];
const entering={north:1,south:2};
function moves(inside,{limited,jam}){
  if(inside===4)return {wait:4};
  const available={};
  if(inside)available.exit=0;
  if(jam&&inside===2)available.jam=4;
  for(const [action,person] of Object.entries(entering)){
    if((limited&&inside!==0)||(inside&person))continue;
    available[action]=inside|person;
  }
  return available;
}
const gatePieces={
  prompt:'門の模型は空です。北の旅人の駒を中へ進め、次に南の旅人の駒を入れよう。そのつど門の中を記そう。',
  controls:{north:'北の旅人の駒を入れる',south:'南の旅人の駒を入れる',exit:'駒を門の外に出す',reset:'門の中を空にする'},
  start:()=>({inside:0,trail:[0]}),
  send(state,action){
    if(action==='reset')return gatePieces.start();
    const inside=moves(state.inside,{limited:false})[action];
    if(inside===undefined)return {...state,note:'その動きは今できない。'};
    return {inside,trail:[...state.trail,inside],note:gateNames[inside]+'になった。'};
  },
  read:s=>[['門の中',gateNames[s.inside]],['動かした順',s.trail.map(inside=>gateNames[inside]).join(' → ')]],
  checks:{'北の旅人だけが門に入ったことを記す':s=>s.inside===1,
    '二人とも門に入ったことを記す':s=>s.inside===3},
};
const policies={
  unlimited:{limited:false,fair:false,jam:false},
  limited:{limited:true,fair:false,jam:false},
  fair:{limited:true,fair:true,jam:false},
  jam:{limited:true,fair:true,jam:true},
};
function inspectGate(policy){
  const paths=new Map([[0,[0]]]);
  for(const [inside,path] of paths){
    for(const next of Object.values(moves(inside,policy))){
      if(!paths.has(next))paths.set(next,[...path,next]);
    }
  }
  function avoidingNorth(path){
    const tail=path.at(-1);
    for(const next of Object.values(moves(tail,policy))){
      if(next&1)continue;
      const first=path.indexOf(next);
      if(first<0){
        const found=avoidingNorth([...path,next]);
        if(found)return found;
        continue;
      }
      const cycle=path.slice(first);
      if(policy.fair&&cycle.some(inside=>Object.hasOwn(moves(inside,policy),'north')))continue;
      return {prefix:path.slice(0,first),cycle:[...cycle,next]};
    }
    return null;
  }
  return {count:paths.size,overflow:paths.get(3)??null,starvation:avoidingNorth([0])};
}
const formatPath=path=>path.map(inside=>gateNames[inside]).join(' → ');
function gateInspection(prompt,initial,controls,checks){
  const labels={unlimited:'人数を制限しない',limited:'一人まで・呼ぶ順の約束なし',
    fair:'一人まで・空くたび北にも順番を回す',jam:'北にも順番を回す・門が詰まる場合あり'};
  return {
    prompt,
    controls:{...controls,scan:'空の門から進める道筋をすべて調べる'},
    start:()=>({policy:initial,result:null}),
    send(s,action){
      if(action!=='scan')return {policy:action,result:null,note:'模型の約束を変えた。'};
      return {...s,result:inspectGate(policies[s.policy]),note:'門の中の状態と、そこへ進む順を調べた。'};
    },
    read(s){
      const rows=[['模型の約束',labels[s.policy]]];
      if(!s.result)return [...rows,['調べた結果','未確認']];
      const {count,overflow,starvation}=s.result;
      rows.push(['調べた門の状態',count+'通り'],
        ['人数の約束',overflow?'違反あり。'+formatPath(overflow):'調べた範囲に違反なし'],
        ['北の順番',starvation?'待ち続ける並びあり':'待ち続ける並びなし']);
      if(starvation)rows.push(['繰り返す場所',formatPath(starvation.cycle)],
        ['そこまでの道筋',formatPath([...starvation.prefix,starvation.cycle[0]])]);
      return rows;
    },
    checks,
  };
}
const counterexamples=gateInspection('人数を制限しないときに二人が入る順を探そう。一人までにして北が待ち続ける順を調べ、北にも順番を回す約束を足して比べよう。','unlimited',
  {unlimited:'人数を制限しない',limited:'門の中は一人までにする',fair:'一人までにして北にも順番を回す'},{
    '人数を制限しない模型で二人が入る順を見つける':s=>s.policy==='unlimited'&&Boolean(s.result?.overflow),
    '一人までの模型で北が待ち続ける順を見つける':s=>s.policy==='limited'&&Boolean(s.result?.starvation),
    '北にも順番を回す約束を足し、調べた道筋を確かめる':s=>s.policy==='fair'&&s.result?.starvation===null,
  });
const scope=gateInspection('北にも順番を回す模型を調べよう。次は、南の旅人を案内した時に扉が引っかかって出られない場合も起きる模型と比べよう。','fair',
  {fair:'扉は引っかからずに開く',jam:'扉が引っかかる場合を加える'},{
    '扉が引っかからない模型の範囲を記す':s=>s.policy==='fair'&&s.result?.count===3,
    '扉が引っかかると北に順番が回らないことを記す':s=>s.policy==='jam'&&Boolean(s.result?.starvation),
  });

const shelfLabels={eastCheck:'東が空きを見る',westCheck:'西が空きを見る',eastPlace:'東が札を置こうとする',westPlace:'西が札を置こうとする'};
const orders=orderedInterleavings(['eastCheck','eastPlace'],['westCheck','westPlace']);
const emptyShelf=()=>({count:0,checks:{},trail:[]});
function stepShelf(s,action,together=false){
  const checking=action.endsWith('Check'), clerk=action.slice(0,4);
  if(s.trail.includes(action))return {...s,note:'その係はその作業を済ませた。'};
  if(!checking&&!Object.hasOwn(s.checks,clerk))return {...s,note:'先に空きを見よう。'};
  const trail=[...s.trail,action];
  if(checking)return {...s,checks:{...s.checks,[clerk]:s.count===0},trail,note:s.count===0?'棚が空いている。':'棚に札がある。'};
  const canPlace=together?s.count===0:s.checks[clerk];
  return {...s,count:s.count+Number(canPlace),trail,note:canPlace?'札を置いた。':'札は置かずに待つ。'};
}
const trialShelf=(order,together=false)=>order.reduce((s,a)=>stepShelf(s,a,together),emptyShelf()).count;
const formatOrder=order=>order.map(a=>shelfLabels[a]).join(' → ');
const manual={
  prompt:'先に東が空きを見て置き、その後で西が空きを見て置こうとします。棚を空にしたら、二人が先に空きを見てしまう順を試そう。',
  controls:{...shelfLabels,reset:'棚を空に戻す'},
  start:emptyShelf,
  send:(s,action)=>action==='reset'?emptyShelf():stepShelf(s,action),
  read:s=>[['棚にある札',s.count+'枚'],['動かした順',s.trail.length?formatOrder(s.trail):'まだ動かしていない'],['今の様子',s.note??'棚は空。']],
  checks:{'一人ずつ受け付けた場合を記す':s=>s.trail.length===4&&s.count===1,
    '二人が先に空きを見て棚からあふれた場合を記す':s=>s.trail.length===4&&s.count===2},
};
const allOrders={
  prompt:'二人とも空きを見る方が先です。その約束を守る順をすべて試そう。札を置く直前に空きを確かめ直す方法でも同じ順を試そう。',
  controls:{separate:'先に見た空きだけで決める',together:'空きを確かめ直してすぐ置く',scan:'二人の動きの順をすべて試す'},
  start:()=>({together:false,cases:null}),
  send(s,action){
    if(action!=='scan')return {together:action==='together',cases:null,note:'棚の使い方を変えた。'};
    return {...s,cases:orders.map(order=>({order,count:trialShelf(order,s.together)})),note:'順番を変えて棚に残る枚数を調べた。'};
  },
  read(s){
    const first=s.cases?.find(result=>result.count>1);
    return [['調べた並び',s.cases?s.cases.length+'通り':'未確認'],
      ['あふれた並び',s.cases?s.cases.filter(result=>result.count>1).length+'通り':'未確認'],
      ['あふれた一例',first?formatOrder(first.order):s.cases?'なし':'未確認']];
  },
  checks:{'空きを確かめ直さない時の結果を記す':s=>!s.together&&s.cases!==null,
    '空きを確かめ直した時の結果を記す':s=>s.together&&Boolean(s.cases?.every(result=>result.count<=1))},
};
const repeat={
  prompt:'棚からあふれた最初の手順を控え、同じ並びで試そう。次は札を置く直前に空きを確かめ直す方法に変え、控えた順でもう一度試そう。',
  controls:{save:'あふれた手順を帳面に控える',replay:'控えた手順で棚を動かす',together:'空きを確かめ直してすぐ置く',reset:'棚と帳面を空にする'},
  start:()=>({saved:null,together:false,count:null}),
  send(s,action){
    if(action==='reset')return repeat.start();
    if(action==='save')return {...s,saved:orders.find(order=>trialShelf(order)>1),count:null,note:'あふれた一例を控えた。'};
    if(action==='together')return {...s,together:true,count:null,note:'置く直前に空きを確かめ直す。'};
    if(!s.saved)return {...s,note:'先に手順を控えよう。'};
    return {...s,count:trialShelf(s.saved,s.together),note:'帳面に控えた手順で動かした。'};
  },
  read:s=>[['控えた並び',s.saved?formatOrder(s.saved):'まだ控えていない'],
    ['棚にある札',s.count===null?'未確認':s.count+'枚'],['今の様子',s.note??'まだ試していない。']],
  checks:{'控えた順であふれたことを確かめる':s=>!s.together&&s.count>1,
    '使い方を変え、同じ順でも一枚に収まることを確かめる':s=>s.together&&s.count===1},
};
export const workshopGateAndShelfExperiments={
  'workshop-read-the-checkers-evidence-for-the-guild-gate':playEvents([gatePieces,counterexamples,scope]),
  'workshop-generate-orders-that-might-overfill-the-waiting-shelf':playEvents([manual,allOrders,repeat]),
};
