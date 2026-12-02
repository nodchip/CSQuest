import {changingConditions, measurement} from './workshop-measurements.js';
import {workshopCanvasPicture as picture} from './workshop-observation-charts-experiments.js';
import {paintBridgeSupport} from './workshop-select-and-move-a-bridge-support-in-a-virtual-exhibit.js';

const ink='#244b46', clay='#9b542b', pale='#ead7ac';
const coordinates = (x,z) => '右 '+x+'、奥 '+z;
const headingNames = ['奥','右','手前','左'];
function turn(state) {
  return {...state, revision:state.revision+1, heading:(state.heading+1)%4};
}
function advance(state, heading=state.heading) {
  const [x,z]=[[0,1],[1,0],[0,-1],[-1,0]][heading];
  return {...state, revision:state.revision+1, x:state.x+x, z:state.z+z};
}
const initialState = {revision:5,x:0,z:0,heading:0};
function simultaneous(order,rule) {
  if(order==='move')return {state:turn(advance(initialState)),note:'先に動かし、そのあと回した'};
  const rotated=turn(initialState);
  if(rule==='check')return {state:rotated,note:'動かす前に、いまの向きを知らせた'};
  return {state:advance(rotated),note:'古い知らせのまま、回した後の正面へ進んだ'};
}
function planPicture(state) {
  return picture('方眼の上に模型の場所を点で示し、向きを矢印で示す',ctx=>{
    ctx.strokeStyle='#a48865';
    for(let i=0;i<5;i++){
      ctx.beginPath();
      ctx.moveTo(86+37*i,14);
      ctx.lineTo(86+37*i,162);
      ctx.moveTo(86,14+37*i);
      ctx.lineTo(234,14+37*i);
      ctx.stroke();
    }
    const x=160+37*state.x,y=88-37*state.z;
    const [dx,dy]=[[0,-1],[1,0],[0,1],[-1,0]][state.heading];
    ctx.fillStyle=ink;
    ctx.beginPath();
    ctx.arc(x,y,8,0,2*Math.PI);
    ctx.fill();
    ctx.strokeStyle=clay;
    ctx.lineWidth=3;
    ctx.beginPath();
    ctx.moveTo(x,y);
    ctx.lineTo(x+29*dx,y+29*dy);
    ctx.lineTo(x+20*dx-5*dy,y+20*dy+5*dx);
    ctx.moveTo(x+29*dx,y+29*dy);
    ctx.lineTo(x+20*dx+5*dy,y+20*dy-5*dx);
    ctx.stroke();
  });
}
const methods = ['rule','届いた知らせの扱い',{all:'届いたまま使う',check:'番号と印を確かめる'}];
function deliver(events,rule) {
  let client={...initialState};
  const seen=new Set();
  const log=[];
  for(const event of events){
    if(event.kind==='state'){
      if(rule==='check'&&event.state.revision<=client.revision){log.push('古い知らせを保留');continue;}
      client=event.state;
    }else{
      if(rule==='check'&&seen.has(event.id)){log.push('同じ印は二度使わない');continue;}
      if(rule==='check'&&event.base!==client.revision){log.push('途中の記録がなく適用を保留');continue;}
      client=event.apply(client);
      seen.add(event.id);
    }
    log.push('第'+client.revision+'の様子を記録');
  }
  return {client,log};
}
const rotated = turn(initialState);
const server = advance(advance(rotated));
const late = [{kind:'state',state:rotated},{kind:'state',state:initialState}];
const step = {kind:'delta',id:'north-room-1',base:6,apply:advance};
const duplicate = [{kind:'state',state:rotated},step,step];
const missing = [{kind:'delta',id:'north-room-2',base:7,apply:advance}];
const deliveries = {late,duplicate,missing,recover:[...missing,{kind:'state',state:server}]};
const shared = changingConditions([
  measurement('二人とも同じ向きの模型を見ています。甲は右に回し、乙は模型の正面へ進めます。回す知らせが先に着く場合と、進める知らせが先に着く場合を試そう。古い向きを見て出した知らせを受け取ったときには、いったん止めて向きを伝えることもできます。',
    [['order','先に着く知らせ',{turn:'甲が右へ回す',move:'乙が正面へ動かす'}],methods],
    ({order,rule})=>{const {state,note}=simultaneous(order,rule);return [['模型の場所',coordinates(state.x,state.z)],['模型の向き',headingNames[state.heading]],['受付の記録',note]];},
    [{order:'turn',rule:'all'},{order:'move',rule:'all'},{order:'turn',rule:'check'}],
    ({order,rule})=>planPicture(simultaneous(order,rule).state)),
  measurement('知らせが遅れたり、同じ印が二度届いたりしました。連絡が途切れたときの記録も試します。番号と印を確かめるかを替え、展示室の帳面がどこまで進むか比べよう。',
    [['events','試す知らせ',{late:'新しい後に古い知らせ',duplicate:'同じ印を再送',missing:'途中がない変更だけ',recover:'その後に全部の記録を受け取る'}],methods],
    ({events,rule})=>{const {client,log}=deliver(deliveries[events],rule);return [
      ['受付の記録',log.join('、')],['最後に見た記録','第'+client.revision],['模型の場所',coordinates(client.x,client.z)]];},
    [{events:'late',rule:'all'},{events:'late',rule:'check'},{events:'duplicate',rule:'check'},
      {events:'missing',rule:'check'},{events:'recover',rule:'check'}]),
]);

const operations = {
  right:['x',.5,1],up:['y',.5,1],back:['z',.5,2],turn:['angle',45,90],
};
const empty = () => ({x:0,y:0,z:0,angle:0,held:false});
function moveSupport(pose,action) {
  if(action==='reset')return empty();
  if(action==='hold')return {...pose,held:true};
  if(action==='release')return {...pose,held:false};
  if(!pose.held)return pose;
  const [key,value,limit]=operations[action];
  return {...pose,[key]:Math.min(limit,pose[key]+value)};
}
const valueOf = pose => [['位置','右 '+pose.x+'、上 '+pose.y+'、奥 '+pose.z],['向き',pose.angle+'度'],
  ['手の状態',pose.held?'つかんだまま':'手を放している']];
function supportReadings(state){
  const result=valueOf(state.pose);
  if(state.blocked)result.push(['直前の動き','支えをつかんでいないため動かなかった']);
  if(state.restored)result.push(['直前の動き','支えが元に戻った']);
  return result;
}
const supportPicture = pose => picture('模型の斜め上は奥。位置と向きは数でも読める',ctx=>paintBridgeSupport(ctx,pose));
const pieces = [{name:'手前の支え',distance:2},{name:'奥の梁',distance:4}];
const selection = changingConditions([
  measurement('立っても腕は１歩まで。正面には２歩先の支えと４歩先の梁が重なっています。手を伸ばす、光で指す、札から梁を選ぶ、の三通りを試そう。',
    [['tool','部品を選ぶ方法',{hand:'腕を伸ばす',ray:'正面に光を向ける',list:'札から奥の梁を選ぶ'}]],
    ({tool})=>{
      const target=tool==='hand'?pieces.find(part=>part.distance<=1):
        tool==='ray'?[...pieces].sort((a,b)=>a.distance-b.distance)[0]:pieces.find(part=>part.name==='奥の梁');
      return [['つかんだ部品',target?.name??'届かなかった'],['部品まで',target?target.distance+'歩':'未選択']];
    },[{tool:'hand'},{tool:'ray'},{tool:'list'}]),
]);
const movements = {hold:'つかむ',release:'手を放す',right:'右へ動かす',up:'上へ動かす',back:'奥へ動かす',turn:'右に回す',reset:'元の位置に戻す',run:'今の位置を記す'};
const supportChecks = {
  0:{
    '奥へ半歩動かして記す':s=>s.pose.z===.5&&!s.pose.x&&!s.pose.y&&!s.pose.angle,
    '右へ半歩動かして記す':s=>s.pose.x===.5&&!s.pose.z&&!s.pose.y&&!s.pose.angle,
    '上へ半歩動かして記す':s=>s.pose.y===.5&&!s.pose.z&&!s.pose.x&&!s.pose.angle,
    '奥へ半歩動かして右へ45度回した姿を記す':s=>s.pose.z===.5&&s.pose.angle===45&&!s.pose.x&&!s.pose.y,
  },
  2:{
    'つかむ前に奥へ動かそうとして記す':s=>s.blocked==='back'&&!s.pose.z,
    '奥へ動かしてから放し、回そうとして記す':s=>s.blocked==='turn'&&s.pose.z===.5&&!s.pose.angle,
    '動かして回した模型を元に戻して記す':s=>s.restored,
  },
};
const incomplete = (stage,state) => Object.keys(supportChecks[stage]).filter(check=>!state.checked.includes(check));
const supports = {
  prompts:[
    '展示台の支えをつかみ、右、上、奥へ動かします。奥へ動かしてから右へ回した姿も記そう。元の位置に戻すと、別の動きを試せます。',
    selection.prompts[0],
    'つかむ前、手を放した後、やり直したときの動きを確かめよう。模型の向きや奥の位置が残る場合と、元に戻る場合を比べます。',
  ],
  controls:stage=>stage===1?selection.controls(0):movements,
  start:stage=>stage===1?selection.start(0):{pose:empty(),checked:[],blocked:null,restored:false,show:false},
  apply(state,action,stage){
    if(stage===1)return selection.apply(state,action,0);
    if(action==='run'){
      const confirmed=incomplete(stage,state).filter(check=>supportChecks[stage][check](state));
      const readings=supportReadings(state).map(([label,value])=>label+' '+value).join('、');
      return [{...state,checked:[...state.checked,...confirmed],show:true},readings+'。'];
    }
    const blocked=Object.hasOwn(operations,action)&&!state.pose.held;
    const restored=action==='reset'&&state.pose.angle!==0&&Boolean(state.pose.x||state.pose.y||state.pose.z);
    return [{...state,pose:moveSupport(state.pose,action),blocked:blocked?action:null,restored,show:true},
      blocked?'支えをつかんでから動かせます。':movements[action]+'。'];
  },
  view:(state,stage)=>stage===1?selection.view(state,0):supportReadings(state),
  complete:(stage,state)=>stage===1?selection.complete(0,state):incomplete(stage,state).length===0,
  pending:(stage,state)=>stage===1?selection.pending(0,state):incomplete(stage,state),
  picture:(stage,state)=>stage!==1&&state.show?supportPicture(state.pose):undefined,
};

const visitor = ['guest','来客の条件',{seat:'座って展示を見る',read:'声の案内が聞こえにくい',small:'腕を大きく動かしづらい'}];
const boards = ['board','展示で使えるもの',{old:'元の案内だけ',list:'手元の一覧も置く',words:'案内を文字にもする',buttons:'押せる操作札も置く',all:'一覧・文字・操作札を置く'}];
const goalTasks = {
  choose:'奥の展示品を選ぶ',open:'説明を開く',read:'案内を読む',close:'説明を閉じて展示から出る',
};
function guestTasks(guest,board) {
  const has = support => board===support||board==='all';
  return {
    choose:guest!=='seat'||has('list'),
    open:guest!=='small'||has('buttons'),
    read:guest!=='read'||has('words'),
    close:guest!=='small'||has('buttons'),
  };
}
function guestResults(guest,board) {
  return Object.entries(guestTasks(guest,board)).map(([task,passed])=>[goalTasks[task],passed?'できた':'今の方法ではできない']);
}
const devices = changingConditions([
  measurement('三人に同じ展示を頼まれました。座って見る人、声の案内を聞き取りにくい人、腕を大きく動かしづらい人です。一覧、文字、押せる札を置いたとき、どの作業ができるか試そう。',
    [visitor,boards],({guest,board})=>guestResults(guest,board),
    [{guest:'seat',board:'old'},{guest:'seat',board:'list'},{guest:'read',board:'old'},{guest:'read',board:'words'},
      {guest:'small',board:'old'},{guest:'small',board:'buttons'}],
    ({guest,board})=>picture('上から、選ぶ、開く、読む、出る。丸はできた作業、横線はできなかった作業',ctx=>{
      Object.values(guestTasks(guest,board)).forEach((ok,i)=>{
        const y=26+i*37;ctx.fillStyle=pale;ctx.fillRect(52,y,215,28);
        ctx.fillStyle=ok?ink:clay;ctx.font='20px sans-serif';
        ctx.fillText(String(i+1),73,y+22);ctx.fillText(ok?'○':'―',230,y+22);
      });
    })),
  measurement('一覧と文字と操作札をすべて置きました。そのあと三人が同じ品を選び、説明を開いて、案内を読んで帰れるか、一人ずつ確認しよう。',
    [visitor],({guest})=>[...guestResults(guest,'all'),['試した作業','４件']],
    [{guest:'seat'},{guest:'read'},{guest:'small'}]),
]);

export const workshopSharedModelAndAccessExperiments = {
  'workshop-agree-on-a-shared-model-when-two-visitors-act-at-once': shared,
  'workshop-select-and-move-a-bridge-support-in-a-virtual-exhibit': supports,
  'workshop-check-whether-each-visitor-can-complete-the-same-exhibit-task': devices,
};
