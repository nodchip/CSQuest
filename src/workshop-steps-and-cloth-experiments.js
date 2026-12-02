import {playEvents} from './workshop-measurements.js';
import {workshopCanvasPicture} from './workshop-observation-charts-experiments.js';

const average=(left,right,weight)=>left+(right-left)*weight;
const format=value=>String(Number(value.toFixed(3)));
const first={root:0,facing:1,feet:[[-0.45,0],[0.45,0.3]]};
const entrance={root:4,facing:-1,feet:first.feet};
const turn={root:0,facing:1,feet:[[-0.45,0.3],[0.45,0]]};
const placed=({root,facing,feet})=>feet.map(([x,y])=>[root+x*facing,y]);
const aligned={
  prompt:'一つ目の控えでは、舞台の左を出て左足が床に着きます。二つ目には、反対側から来て左足が着く場面と、同じ場所で右足が着く場面があります。重ねてから、場所と向きをそろえた場合も試そう。',
  controls:{left:'二つ目で左足が着くところを選ぶ',right:'二つ目で右足が着くところを選ぶ',
    original:'もとの場所と向きのまま使う',align:'出だしの場所と向きをそろえる',blend:'二つの足取りを半分ずつ重ねる'},
  start:()=>({left:true,aligned:false,result:null}),
  send(s,a){
    if(a==='blend'){
      const second=s.left?entrance:turn;
      const aFeet=placed(first),bFeet=placed(s.aligned?{...second,root:first.root,facing:first.facing}:second);
      const own=aFeet.map(([x,y],i)=>[average(x,bFeet[i][0],0.5),average(y,bFeet[i][1],0.5)]);
      return {...s,result:{own,gap:Math.abs(own[0][0]-aFeet[0][0]),facesMatch:s.aligned||first.facing===second.facing},
        note:'二つの足の高さと、床を踏む位置を比べた。'};
    }
    const changes={left:{left:true},right:{left:false},original:{aligned:false},align:{aligned:true}};
    return {...s,...changes[a],result:null,note:'足取りを重ねる下ごしらえを変えた。'};
  },
  read(s){
    const r=s.result;
    const outcome=!r?'未確認':r.own.every(([,height])=>height>0)?'両足が浮く':r.gap||!r.facesMatch?'位置と向きがずれる':'左足が着いたまま';
    return [['二つ目で床についた足',s.left?'左足':'右足'],['出だし',s.aligned?'場所と向きをそろえた':'控えのまま'],
      ['左足の位置のずれ',r?format(r.gap):'未確認'],['床についた足',outcome]];
  },
  checks:{'場所と向きをそろえず、左足接地の二場面を重ねる':s=>s.result?.gap>0&&s.left,
    '出だしをそろえ、左足が着く二場面を重ねる':s=>s.aligned&&s.left&&s.result?.gap===0,
    '出だしをそろえても、右足と左足の場面を重ねると足が浮くと確かめる':s=>s.aligned&&!s.left&&s.result?.own.every(([,height])=>height>0)},
};
const flourish={
  prompt:'足取りがそろったところで、腕を上げよう。二つ目の控えは四分の一だけ混ぜます。腕に仕草を加えるとき、うっかり足まで上げるとどうなるかな？',
  controls:{plain:'控えどおりに動かす',arm:'腕だけに手を振る仕草を足す',all:'腕と一緒に左足も上げる',blend:'いまの仕草で人形を動かす'},
  start:()=>({scope:'plain',result:null}),
  send(s,a){
    if(a!=='blend')return {scope:a,result:null,note:'仕草を足す場所を選び直した。'};
    const arm=average(20,60,0.25)+(s.scope==='plain'?0:10);
    const foot=s.scope==='all'?0.2:0;
    return {...s,result:{arm,foot},note:foot?'腕を上げたけれど、床についていた左足も離れた。':'腕の角度を測った。左足は床に残った。'};
  },
  read:s=>[['腕を上げた角度',s.result?s.result.arm+'°':'未確認'],['足を上げた高さ',s.result?format(s.result.foot):'未確認']],
  draw:s=>s.result?workshopCanvasPicture('人形の横姿。腕の角度と、左足が床についているかを描いています。',ctx=>{
    const arm=s.result.arm*Math.PI/180;
    const segment=(points,color)=>{
      ctx.strokeStyle=color;
      ctx.lineWidth=5;
      ctx.beginPath();
      ctx.moveTo(...points[0]);
      for(const point of points.slice(1))ctx.lineTo(...point);
      ctx.stroke();
    };
    segment([[56,147],[254,147]],'#baaa8c');
    segment([[192,147-s.result.foot*76],[160,106],[160,64],[160+63*Math.cos(arm),64-63*Math.sin(arm)]],'#244a57');
    segment([[133,128],[160,106]],'#244a57');
    ctx.fillStyle='#244a57';
    ctx.beginPath();
    ctx.arc(160,46,13,0,2*Math.PI);
    ctx.fill();
  }):undefined,
  checks:{'仕草を足す前に腕の角度を確かめる':s=>s.scope==='plain'&&s.result!==null,
    '足まで上げると左足が床を離れると確かめる':s=>s.result?.foot>0,
    '接地を保ったまま、腕だけに仕草を足す':s=>s.scope==='arm'&&s.result?.foot===0},
};

const net={
  prompt:'両端を固定しました。左右のひもは一目盛りを越えて伸びた分だけ強く引きます。中央の留め具を測り、真ん中へ動かして釣り合わせたあと、右へ寄せすぎたときも比べよう。',
  controls:{left:'中央の留め具を左寄りにする',balance:'中央の留め具を両端の真ん中に置く',right:'中央の留め具を右寄りにする',measure:'左右が引く力を量る'},
  start:()=>({center:1.5,forces:null}),
  send(s,a){
    if(a==='measure'){
      const left=-4*(s.center-1),right=4*(3.5-s.center-1);
      return {...s,forces:{left,right,total:left+right},note:'左右の伸びから、引く力を別々に量った。'};
    }
    return {center:{left:1.5,balance:1.75,right:2}[a],forces:null,note:'中央の留め具を動かした。'};
  },
  read(s){
    const force=n=>n===0?'釣り合う':(n<0?'左へ':'右へ')+format(Math.abs(n));
    return [['中央の位置',format(s.center)],['左のひも',s.forces?force(s.forces.left):'未確認'],
      ['右のひも',s.forces?force(s.forces.right):'未確認'],['合計の力',s.forces?force(s.forces.total):'未確認']];
  },
  checks:{'左寄りでは右へ引かれると確かめる':s=>s.forces?.total>0,
    '真ん中で釣り合わせる':s=>s.forces?.total===0,
    '右寄りでは左へ引かれると確かめる':s=>s.forces?.total<0},
};

const predicted=[0,2],previous=[0,2];
const pins={
  prompt:'二つの留め具の間には二目盛りあります。一緒に横へずらすだけで間隔は変わるかな？ 最初に戻して一目盛りに直そう。左を固定した場合も試してね。',
  controls:{reset:'留め具を最初の位置に戻す',pin:'左の留め具を固定する',unpin:'左の固定を外す',
    slide:'二つを同じだけ右へ動かす',fix:'間隔を一目盛りに戻す'},
  start:()=>({points:predicted,pinned:false,action:null,velocity:null}),
  send(s,a){
    if(a==='reset')return pins.start();
    if(a==='pin'||a==='unpin')return {...s,pinned:a==='pin',action:null,velocity:null,note:'左の留め具の固定を変えた。'};
    if(a==='slide'&&s.pinned)return {...s,action:null,velocity:null,note:'左が外れないので、二つを一緒には動かせない。'};
    const [left,right]=s.points;
    const change=right-left-1,leftShare=s.pinned?0:change/2;
    const points=a==='slide'?[left+1,right+1]:[left+leftShare,right-(change-leftShare)];
    const velocity=points.map((point,i)=>point-previous[i]);
    return {...s,points,velocity,action:a,note:a==='slide'?'二つを同じだけ右へずらした。':'一目盛りになるように開いた長さを詰めた。'};
  },
  read:s=>[['左の留め具',s.pinned?'固定':'動く'],['留め具の位置',s.points.map(format).join('、')],
    ['間隔',format(s.points[1]-s.points[0])],['一刻みで進んだ量',s.velocity?s.velocity.map(format).join('、'):'未確認']],
  draw:s=>workshopCanvasPicture('留め具の位置。二つの印の間の太い線は幕の幅を表します。',ctx=>{
    const max=Math.max(4,s.points[1]);
    const x=value=>38+244*value/max,y=83;
    ctx.strokeStyle='#c3b295';
    ctx.lineWidth=2;
    ctx.beginPath();
    ctx.moveTo(x(0),y+15);
    ctx.lineTo(x(max),y+15);
    for(let i=0;i<=max;i+=Math.ceil(max/4)){
      ctx.moveTo(x(i),y+12);
      ctx.lineTo(x(i),y+23);
    }
    ctx.stroke();
    ctx.strokeStyle='#a54b25';
    ctx.lineWidth=9;
    ctx.beginPath();
    ctx.moveTo(x(s.points[0]),y);
    ctx.lineTo(x(s.points[1]),y);
    ctx.stroke();
    ctx.fillStyle='#244a57';
    for(const point of s.points)ctx.fillRect(x(point)-4,y-14,8,28);
  }),
  checks:{'二つを同じだけずらし、間隔を測る':s=>s.action==='slide'&&s.points[1]-s.points[0]===2,
    '最初の位置から二つを均等に動かして直す':s=>s.action==='fix'&&!s.pinned&&s.points[0]===0.5&&s.points[1]===1.5,
    '最初の位置から左を固定して間隔を直す':s=>s.action==='fix'&&s.pinned&&s.points[0]===0&&s.points[1]===1},
};

export const workshopStepsAndClothExperiments={
  'workshop-line-up-two-step-recordings-and-add-a-keyframed-flourish':playEvents([aligned,flourish]),
  'workshop-balance-spring-forces-and-restore-the-distance-between-cloth-pins':playEvents([net,pins]),
};
