import {playEvents} from './workshop-measurements.js';
import {workshopCanvasPicture as picture} from './workshop-observation-charts-experiments.js';

function track(position,total,caption){
  return picture('道の上の荷車と現在の知らせ',ctx=>{
    ctx.fillStyle='#ccd9c4';
    ctx.fillRect(32,51,256,57);
    const step=216/total;
    for(let i=0;i<=total;i++){
      ctx.fillStyle='#455f52';
      ctx.fillText(String(i),48+i*step,126);
    }
    const x=49+position*step;
    ctx.fillStyle='#966b46';
    ctx.fillRect(x-14,63,28,22);
    ctx.fillStyle='#29493e';
    ctx.fillRect(x-11,85,6,7);
    ctx.fillRect(x+5,85,6,7);
    ctx.textAlign='center';
    ctx.fillText(caption,160,151,284);
  });
}

function sendReports(s,action){
  if(action==='ask')return {...s,map:'waiting',note:'地図係に道の図を頼んだ'};
  if(action==='reply'){
    if(s.map!=='waiting')return {...s,note:'先に地図係へ道の図を頼む'};
    return {...s,map:'delivered',note:'頼んだ係にだけ、四つの印のある道の図が届いた'};
  }
  if(action==='old'&&!s.stamp)return {...s,note:'先に今の見回り札を送る'};
  const stamp=action==='old'?s.stamp-1:s.stamp+1;
  if(stamp<=s.stamp)return {...s,discarded:true,note:'遅れて届いた古い札を使わなかった'};
  return {...s,stamp,inspections:s.inspections+1,plans:s.plans+1,note:'二人の係が同じ時刻の見回り札を受け取った'};
}
function reportsPicture(s){
  return picture('二人の係に届いた見回り札',ctx=>{
    for(const [i,[label,count]] of [['道を調べる係',s.plans],['荷車を見守る係',s.inspections]].entries()){
      const x=28+138*i;
      ctx.fillStyle='#d7dfcd';
      ctx.fillRect(x,28,126,88);
      ctx.fillStyle='#29493e';
      ctx.textAlign='center';
      ctx.fillText(label,x+63,58);
      ctx.fillText(count+'枚受け取った',x+63,89);
    }
    ctx.fillText(s.note,160,146,292);
  });
}
const reports={
  prompt:'見回り札は届くたびに、道を調べる係と荷車を見守る係の二人が読みます。道の図は、地図係に頼むと頼んだ相手にだけ届きます。見回り札を二枚送り、前の時刻の札が遅れて届く場合も試そう。',
  start:()=>({stamp:0,inspections:0,plans:0,map:'none',discarded:false,note:'まだ札は届いていない'}),
  controls:{report:'今の見回り札を送る',old:'前の時刻の札を届ける',ask:'道の図を地図係に頼む',reply:'頼んだ相手に道の図を返す'},
  send:sendReports,
  read:s=>[['一番新しい札の時刻',s.stamp],['道を調べる係が受け取った札',s.plans+'枚'],['荷車を見守る係が受け取った札',s.inspections+'枚'],
    ['道の図',{none:'頼んでいない',waiting:'地図係の返事を待つ',delivered:'頼んだ係に届いた'}[s.map]],['記録',s.note]],
  checks:{
    '二枚の見回り札が二人に届いたら記す':s=>s.inspections>=2&&s.plans>=2,
    '前の時刻の札が遅れて届いた場合を記す':s=>s.stamp>0&&s.discarded,
    '頼んだ係が地図を受け取って記す':s=>s.map==='delivered',
  },
  draw:reportsPicture,
};

const jobState={idle:'依頼を待つ',requested:'引き受けるか確認中',going:'運んでいる',stopping:'取り消しの返事を待つ',cancelled:'取り消して止まった',arrived:'荷を届けた'};
function ship(s,action){
  if(action==='request'){
    if(['requested','going','stopping'].includes(s.phase))return {...s,note:'今の運び仕事の結果を待つ'};
    const id=s.id+1;
    return {...s,id,phase:'requested',step:0,ignored:false,note:id+'番の届け先を荷車へ伝えた'};
  }
  if(action==='accept'&&s.phase==='requested')return {...s,phase:'going',note:s.id+'番の仕事を引き受けた'};
  if(action==='cancel'&&s.phase==='going')return {...s,phase:'stopping',note:'取り消しを頼んだ。停止の返事はまだ届いていない'};
  if(action==='stop'&&s.phase==='stopping')return {...s,phase:'cancelled',cancelled:s.id,note:s.id+'番は止まり、取り消しの結果が届いた'};
  if(action==='old'&&s.cancelled&&s.cancelled!==s.id&&s.phase==='going'){
    return {...s,ignored:true,note:'前の仕事の知らせなので、今の進み具合には使わなかった'};
  }
  if(action!=='move'||s.phase!=='going')return {...s,note:'今の仕事の状態では、この合図は使わない'};
  const step=s.step+1;
  return {...s,step,phase:step===3?'arrived':'going',note:step===3?s.id+'番の荷を届けた':s.id+'番の荷車が印を一つ進んだ'};
}
const deliveries={
  prompt:'届け先を渡し、荷車が引き受けたら一つずつ進めます。途中で取り消しを頼み、停止の返事を受け取ろう。次の仕事を始めたあとに前の知らせが戻ってきても、今の進み具合が変わらないことを確かめてね。',
  start:()=>({id:0,phase:'idle',step:0,cancelled:0,ignored:false,note:'まだ荷を届ける仕事がない'}),
  controls:{request:'届け先を渡す',accept:'荷車が引き受ける',move:'次の印まで進める',cancel:'取り消しを頼む',stop:'止まったという返事を受け取る',old:'前の仕事の進み具合を届ける'},
  send:ship,
  read:s=>[['仕事の番号',s.id||'なし'],['進み具合',s.step+' / 3'],['荷車',jobState[s.phase]],['記録',s.note]],
  checks:{
    '引き受けた荷車の途中経過を記す':s=>s.phase==='going'&&s.step===1,
    '取り消しを頼んで返事を待つ状態を記す':s=>s.phase==='stopping',
    '止まった返事を受け取って記す':s=>s.phase==='cancelled',
    '新しい仕事の途中で前の仕事の知らせを確かめる':s=>s.ignored&&s.phase==='going',
    '新しい仕事が終わり、荷が届いた結果を記す':s=>s.phase==='arrived'&&s.id>s.cancelled&&s.cancelled>0,
  },
  draw:s=>track(s.step,3,jobState[s.phase]),
};

const status={clear:'通れる',person:'人が横切っている',blind:'道を見通せない'};
const reasons={clear:'道の確認を待つ',person:'人が横切っているので待つ',blind:'道の様子が分からないので待つ',hand:'係が手元の札で止めた'};
const startPath=()=>({path:'clear',ready:false,position:0,reason:'clear',note:'係が道を確かめるまで待つ'});
function sharePath(s,action){
  if(action==='reset')return startPath();
  if(action==='hand')return {...s,ready:false,reason:'hand',note:reasons.hand};
  if(Object.hasOwn(status,action))return {...s,path:action,ready:false,reason:action,note:reasons[action]};
  if(s.path!=='clear')return {...s,ready:false,reason:s.path,note:reasons[s.path]};
  if(action==='verify')return {...s,ready:true,note:'係が道に人がいないことを確かめた'};
  if(!s.ready)return {...s,note:'道は見えるが、係が確かめるまで待つ'};
  if(s.position>=4)return {...s,note:'届け先に着いています'};
  return {...s,position:s.position+1,note:'確かめた道を次の印まで進んだ'};
}
const pathControls={move:'荷車を次の印へ進める',person:'旅人が道を横切る',blind:'道の向こうが見えなくなる',
  clear:'道が空いたことが見える',verify:'係が人のいないことを確かめる',hand:'手元の札で荷車を止める',reset:'初めから試す'};
const pathRead=s=>[['道の様子',status[s.path]],['荷車の位置',s.position],['立て札',s.position===4?'荷が到着した':s.ready?'係が確認した。発進できる':reasons[s.reason]],['記録',s.note]];
const pathDraw=s=>track(s.position,4,s.position===4?'荷が到着した':s.ready?'係が道を確認した':reasons[s.reason]);
const stopAtPeople={
  prompt:'人も荷車も通る道です。まず係が道を確かめて一つ目の印まで進もう。そのあとで旅人が道を横切る場合、遠くが見えなくなる場合、係が手元の札で止める場合を試します。',
  start:startPath,controls:pathControls,send:sharePath,read:pathRead,draw:pathDraw,
  checks:{
    '道を確かめて一つ目の印まで進んだら記す':s=>s.position>=1&&s.ready,
    '旅人が通ると荷車が待ったことを記す':s=>s.position>=1&&!s.ready&&s.reason==='person',
    '見通せないと荷車が待ったことを記す':s=>s.position>=1&&!s.ready&&s.reason==='blind',
    '手元の札で止めた理由を記す':s=>s.position>=1&&!s.ready&&s.reason==='hand',
  },
};
const resumePath={
  prompt:'旅人が横切ったあと、荷車は止まります。道が空いても、係が確かめるまでは発進しません。立て札を読み、係の確認の前と後で進み方を比べよう。',
  start:()=>sharePath(startPath(),'person'),controls:pathControls,send:sharePath,read:pathRead,draw:pathDraw,
  checks:{
    '旅人が通っているため待つと立て札に出たら記す':s=>s.reason==='person'&&!s.ready,
    '道が空いても係を待っているところを記す':s=>s.path==='clear'&&!s.ready&&s.note==='道は見えるが、係が確かめるまで待つ',
    '係が確かめたあと、荷車が進んだら記す':s=>s.position>=1&&s.ready,
  },
};

export const workshopCartSignalsExperiments={
  'workshop-connect-robot-nodes-with-topics-services-and-a-cancellable-movement-action':playEvents([reports,deliveries]),
  'workshop-make-a-model-cart-stop-and-communicate-its-state-when-people-share-the-path':playEvents([stopAtPeople,resumePath]),
};
