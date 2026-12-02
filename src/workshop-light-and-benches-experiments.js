import {playEvents} from './workshop-measurements.js';

const beamNames={center:'中央',near:'中央の隣',edge:'縁',outer:'外側'};
const positions={center:2,near:2.75,edge:3,outer:3.25};
const startDepth=3,radius=1;
const centerPosition=2;
function trace(offset){
  const gap=radius*radius-offset*offset;
  if(gap<0)return {kind:'miss',distance:null};
  return {kind:gap===0?'touch':'inside',distance:startDepth-Math.sqrt(gap)};
}
function reference(offset){
  const b=-2*startDepth,c=startDepth*startDepth+offset*offset-radius*radius;
  const discriminant=b*b-4*c;
  return discriminant<0?null:(-b-Math.sqrt(discriminant))/2;
}
const displayTrace=hit=>!hit?'未確認':hit.distance===null?'球に届かない':
  Number(hit.distance.toFixed(3))+'目盛り'+(hit.kind==='touch'?'、一点で触れる':'');
function beamRows(results){
  return Object.entries(beamNames).map(([id,label])=>[label+'の光',displayTrace(results[id])]);
}
function crossSection(center,results){
  const width=80,height=80,scale=16;
  const pixels=new Uint8ClampedArray(width*height*4);
  const beams=Object.entries(results);
  for(let y=0;y<height;y++){
    for(let x=0;x<width;x++){
      const across=(x+.5)/scale,depth=(y+.5)/scale;
      const distance=Math.hypot(across-center,depth-startDepth);
      const beam=beams.find(([id])=>Math.abs(across-positions[id])<0.05);
      const color=beam&&depth<=(beam[1].distance??height/scale)?[128,56,9]:
        Math.abs(distance-radius)<0.055?[30,67,92]:distance<radius?[190,222,230]:[248,244,231];
      pixels.set([...color,255],(y*width+x)*4);
    }
  }
  return {width,height,pixels,caption:'ガラス球を上から見た図。光は上から進み、球に届いた線は最初に触れた場所で止めています。'};
}
const coordinates={
  prompt:'工房の目盛りでは球の中心が2です。光を通す四つの位置を読み、球の中心を0として測り直そう。',
  controls:{world:'工房の目盛りから読む',relative:'球の中心から測る'},
  start:()=>({from:null}),
  send:(_,from)=>({from,note:'測る基準を替えた。'}),
  read:s=>[['球の中心','工房の目盛りで '+centerPosition],
    ['光の通る位置',s.from?Object.values(positions).map(x=>s.from==='relative'?x-centerPosition:x).join('、'):'未確認']],
  checks:{'工房の目盛りで四本の光の位置を読む':s=>s.from==='world','球の中心から四本の光の位置を測る':s=>s.from==='relative'},
};
const individual={
  prompt:'半径1の球に四本の光を当てます。中央、中央の隣、縁、外側を一つずつ照らして、どの距離で触れるか比べよう。',
  controls:Object.fromEntries(Object.entries(beamNames).map(([id,name])=>[id,name+'の光を当てる'])),
  start:()=>({results:{}}),
  send:(s,id)=>({results:{...s.results,[id]:trace(positions[id]-centerPosition)},note:beamNames[id]+'の光を調べた。'}),
  read:s=>beamRows(s.results),
  draw:s=>Object.keys(s.results).length?crossSection(centerPosition,s.results):undefined,
  checks:{'中央の光が球に届く距離を記す':s=>s.results.center?.distance===2,
    '中央の隣と、縁で一点だけ触れる光を調べる':s=>s.results.near?.kind==='inside'&&s.results.edge?.kind==='touch',
    '外側の光が球に届かないことを記す':s=>s.results.outer?.kind==='miss'},
};
const together={
  prompt:'四本を照らしたら、球を右へ0.25動かします。もう一度当て、外側の光が触れるか確かめよう。',
  controls:{scan:'四本を照らし、別の計算でも確かめる',slide:'球を0.25だけ右へ動かす',reset:'球を元の位置へ戻す'},
  start:()=>({center:centerPosition,results:null,verified:false}),
  send(s,action){
    if(action==='reset')return together.start();
    if(action==='slide')return {center:centerPosition+.25,results:null,verified:false,note:'球を右へ動かした。'};
    const results=Object.fromEntries(Object.entries(positions).map(([id,x])=>[id,trace(x-s.center)]));
    const verified=Object.entries(results).every(([id,hit])=>{
      const expected=reference(positions[id]-s.center);
      return expected===null?hit.distance===null:hit.distance!==null&&Math.abs(expected-hit.distance)<.000001;
    });
    return {...s,results,verified,note:'四本の光をそれぞれ調べ、別の計算と照らし合わせた。'};
  },
  read:s=>[['球の中心',String(s.center)],...beamRows(s.results??{}),['検算',!s.results?'未確認':s.verified?'四本とも一致':'合わない光がある']],
  draw:s=>s.results?crossSection(s.center,s.results):undefined,
  checks:{'動かす前に四本を調べ、外側の光は球に届かないことを確かめる':s=>s.center===2&&s.results?.outer.kind==='miss'&&s.verified,
    '球をずらすと外側の光が縁に触れることを確かめる':s=>s.center===2.25&&s.results?.outer.kind==='touch'&&s.verified},
};

const jobs={big:{name:'大きな箱',time:6},small:{name:'小さな荷',time:1},
  crate:{name:'木箱の札',time:1},rush:{name:'急ぎの札',time:1}};
const formatJobs=list=>list.map(id=>jobs[id].name).join('、')||'なし';
const settle=(time,id,travel=0)=>({id,finish:time+jobs[id].time+travel});
const deskStart=()=>({time:0,left:settle(0,'big'),right:settle(0,'small'),waiting:['crate','rush'],finished:{},moved:[],returned:false,note:''});
function tick(state){
  const time=state.time+1,finished={...state.finished};
  let {left,right,waiting}=state;
  if(left?.finish===time){
    finished[left.id]=time;
    left=null;
  }
  if(right?.finish===time){
    finished[right.id]=time;
    right=null;
  }
  if(!left&&waiting.length){
    left=settle(time,waiting[0]);
    waiting=waiting.slice(1);
  }
  return {...state,time,left,right,waiting,finished,note:'二つの作業台を1刻進めた。'};
}
function benches(prompt,checks,{travel=0,deadline=false,loan=false}={}){
  return {
    prompt,
    controls:{tick:'1刻進める',crate:'木箱の札を空いた右の台に渡す',rush:'急ぎの札を空いた右の台に渡す',
      ...(loan?{return:'借りた右の台を返す'}:{finish:'全部終わるまで今の割り振りで進める'}),reset:'作業を始めた時に戻る'},
    start:deskStart,
    send(s,a){
      if(a==='reset')return deskStart();
      if(a==='tick')return tick(s);
      if(a==='finish'){
        let next=s;
        while(next.left||next.right||next.waiting.length)next=tick(next);
        return next;
      }
      if(a==='return'){
        if(s.right)return {...s,note:'仕事の途中なので右の台はまだ返せない。'};
        return {...s,returned:true,note:'使い終わった右の台を返した。'};
      }
      if(s.right||s.returned)return {...s,note:s.returned?'右の台は返却済み。':'右の台が空くまで待とう。'};
      if(!s.waiting.includes(a))return {...s,note:'その札はもう左の待ち列にない。'};
      return {...s,waiting:s.waiting.filter(id=>id!==a),right:settle(s.time,a,travel),moved:[...s.moved,a],
        note:jobs[a].name+'を右の台に渡した。'+(travel?'運ぶのに1刻かかる。':'')};
    },
    read(s){
      const {finished}=s,all=Object.values(finished);
      return [['いまの時刻',s.time+'刻'],['左の台',s.left?jobs[s.left.id].name:'空き'],
        ['右の台',s.returned?'返却済み':s.right?jobs[s.right.id].name:'空き'],['左の待ち列',formatJobs(s.waiting)],
        ['右へ渡した札',formatJobs(s.moved)],['全部終わった時刻',all.length===4?Math.max(...all)+'刻':'まだ終わっていない'],
        ...(deadline?[['急ぎの札',finished.rush===undefined?'未完了':finished.rush+'刻に完了'+(finished.rush<=2?'（間に合った）':'（遅れた）')]]:[]),
        ...(loan?[['札を右へ運んだ時間',s.moved.length*travel+'刻']]:[]),['今の様子',s.note]];
    },
    checks,
  };
}
const distribute=benches('大きな箱の修理は6刻、ほかの仕事は1刻です。札を動かさずに時間を測ろう。やり直して、右の台が空くたびに左で待つ札を渡そう。',{
  '台を固定して、四件が8刻で終わることを記す':s=>s.moved.length===0&&Object.keys(s.finished).length===4&&s.finished.rush===8,
  '空いた台に二枚移し、四件が6刻で終わることを記す':s=>s.moved.length===2&&Object.keys(s.finished).length===4&&Math.max(...Object.values(s.finished))===6,
});
const rush=benches('急ぎの札は2刻までに返します。右の台で木箱の札を先に扱った場合と、急ぎの札を先に扱った場合を比べよう。',{
  '木箱の札を先に渡した時の遅れを記す':s=>s.moved.join()==='crate,rush'&&s.finished.rush===3,
  '急ぎの札を先に渡して2刻で終える':s=>s.moved[0]==='rush'&&s.finished.rush===2,
},{deadline:true});
const rental=benches('右の台を借りています。札を運ぶと1刻かかるので、急ぎの札を渡すときも時間を数えよう。仕事の途中で返せるか調べ、終えたら返そう。',{
  '運んだ仕事が終わるまで、右の台を返せない':s=>s.right?.id==='rush'&&s.note==='仕事の途中なので右の台はまだ返せない。',
  '運ぶ時間を含めて急ぎの札を終え、台を返す':s=>s.finished.rush===3&&s.moved.includes('rush')&&s.returned,
},{travel:1,deadline:true,loan:true});

export const workshopLightAndBenchesExperiments={
  'workshop-trace-four-rays-against-the-glass-sphere':playEvents([coordinates,individual,together]),
  'workshop-move-waiting-jobs-to-the-first-free-workbench':playEvents([distribute,rush,rental]),
};
