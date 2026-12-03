import {changingConditions,measurement} from './workshop-measurements.js';
import {workshopCanvasPicture} from './workshop-observation-charts-experiments.js';
import {createParticleTrial,particleNext} from './particle-integration.js';
import {fluidGridResult} from './fluid-particle-grid.js';
import {advanceSmoke,initialSmokeState} from './workshop-move-smoke-through-a-grid-and-correct-the-flow-in-each-cell.js';

const methodOptions={old:'初めの速さで位置を進める',fresh:'終わりの速さで位置を進める',mid:'中ほどの速さで位置を進める'};
const spanOptions={half:'半拍ずつ',quarter:'四分の一拍ずつ'};
function dropletHistory(mode,span){
  const dt=span==='half'?.5:.25;
  const initial={position:0,velocity:2};
  const steps=[initial];
  for(let i=0;i<.5/dt;i++){
    const prev=steps.at(-1),velocity=prev.velocity-4*dt;
    const speed=mode==='old'?prev.velocity:mode==='fresh'?velocity:(prev.velocity+velocity)/2;
    steps.push({position:prev.position+dt*speed,velocity});
  }
  return steps;
}
function dropletPicture({mode,span}){
  return workshopCanvasPicture('水滴が進んだ印。横の線は高さを比べる目盛り。',ctx=>{
    const {width:w,height:h}=ctx.canvas;
    ctx.strokeStyle='#8c7b69';ctx.strokeRect(w*.18,12,w*.63,h-29);
    const trail=dropletHistory(mode,span);
    trail.forEach(({position},i)=>{
      const x=w*(.24+.46*i/(trail.length-1)),y=h*(.82-.65*position);
      ctx.fillStyle=i===trail.length-1?'#24738f':'#7dc5cf';ctx.beginPath();ctx.arc(x,y,8,0,2*Math.PI);ctx.fill();
    });
  });
}
const drop=measurement('上へはねた水滴を、半拍ぶん追いかけます。位置を動かすときに使う速さを替え、半拍の終わりの高さを見よう。',
  [['mode','位置を進める速さ',methodOptions]],({mode})=>{
    const point=dropletHistory(mode,'half').at(-1);
    return [['半拍後に上がった高さ',point.position],['半拍後の速さ',point.velocity]];
  },['old','fresh','mid'].map(mode=>({mode})),({mode})=>dropletPicture({mode,span:'half'}));
const timeMarks=measurement('水滴をもっと細かく見てみます。同じ半拍の間に何度位置を動かすかを替え、正確な高さとの差を数えよう。',
  [['mode','位置を進める速さ',methodOptions],['span','しるしをつける間隔',spanOptions]],({mode,span})=>{
    const history=dropletHistory(mode,span),position=history.at(-1).position;
    return [['印をつけた回数',history.length-1],['半拍後に上がった高さ',position],['計算した基準との差',Math.abs(position-.5)]];
  },[{mode:'old',span:'half'},{mode:'old',span:'quarter'},{mode:'fresh',span:'quarter'},{mode:'mid',span:'quarter'}],dropletPicture);
const physicalSpring=measurement('ばねにつないだ灯りは、つり合う場所から離れるほど強く戻ります。最初と中ほどで働く力を試し、位置の動かし方を比べよう。',
  [['mode','次の位置に使う速さ',{euler:'初めの速さ',middle:'中ほどの速さ',half:'前後に分けた半拍の速さ'}],
   ['n','繰り返す回数',{one:'一拍後',two:'二拍後'}]],({mode,n})=>{
    let state=createParticleTrial(mode==='euler'?'springEuler':mode==='middle'?'springMidpoint':'springLeapfrog');
    for(let i=0;i<(n==='one'?1:2);i++)state={...state,...particleNext(state)};
    return [['灯りの位置',state.position],['灯りの速さ',state.velocity]];
  },[{mode:'euler',n:'one'},{mode:'euler',n:'two'},{mode:'middle',n:'two'},{mode:'half',n:'two'}]);

const windSample=measurement('風に流されてきた霧の濃さを知るには、風の向きと逆にたどります。風が運んだ距離を替え、前にいた場所と濃さを確かめよう。',
  [['wind','霧が運ばれた距離',{flat:'動かなかった',small:'右に四分の三',wide:'右に一つ'}],
   ['cell','今いる場所',{two:'二番の目印',three:'三番の目印'}]],({wind,cell})=>{
    const next=cell==='two'?2:3;
    const before=next-(wind==='flat'?0:wind==='small'?.75:1);
    const density=[.1,.4,.8,.2],left=Math.floor(before),right=Math.ceil(before);
    const fraction=before-left;
    const value=(1-fraction)*density[left]+fraction*density[right];
    return [['前にいた位置',before],['そこにあった霧の濃さ',Number(value.toFixed(3))]];
  },[{wind:'flat',cell:'two'},{wind:'small',cell:'two'},{wind:'wide',cell:'two'},{wind:'small',cell:'three'}]);
const gridDrops=measurement('水滴を二つ落とします。風を近くの目印に書き写し、その新しい速さを水滴に渡す場合と、変わった分だけ渡す場合を比べよう。',
  [['change','風の変わり方',{push:'右へ変わる',pull:'左へ変わる'}],
   ['take','水滴に知らせる量',{pic:'新しい速さそのもの',flip:'速さが変わった量'}]],({change,take})=>{
    const result=fluidGridResult(change,take);
    return [['風の新しい速さ',result.gridAfter],['二つの水滴の速さ',result.velocities.join('、')]];
  },[{change:'push',take:'pic'},{change:'push',take:'flip'},{change:'pull',take:'flip'},{change:'pull',take:'pic'}]);
const waterSource=measurement('同じ舞台で、一滴のしずく、流れる霧、まとまった水を使いたいと頼まれました。それぞれ何を追いかければ欲しい見え方が分かるでしょう。',
  [['effect','舞台に出すもの',{drop:'ひとつのしずく',mist:'薄い霧が通る道',water:'器にたまる水'}]],({effect})=>{
    return [['帳面に残したいもの',effect==='drop'?'一滴の位置と速さ':effect==='mist'?'場所ごとの濃さと風':'水の粒の位置と互いに押し合った動き']];
  },[{effect:'drop'},{effect:'mist'},{effect:'water'}]);

function drawSmoke(state){
  return workshopCanvasPicture('舞台の煙の濃さ。濃い水色のマスに煙が多い。',ctx=>{
    const {width:w,height:h}=ctx.canvas,cell=18,offset=(w-8*cell)/2;
    ctx.fillStyle='#30384c';ctx.fillRect(0,0,w,h);
    for(let i=0;i<64;i++){
      const strength=state.density[i];
      ctx.fillStyle='rgba(142,237,230,'+Math.max(.025,strength)+')';
      ctx.fillRect(offset+i%8*cell,h-14-(Math.floor(i/8)+1)*cell,cell-1,cell-1);
    }
  });
}
const sources={west:'左手から煙を入れる',east:'右手から煙を入れる'};
const theatricalWinds={flat:'風を送らない',right:'右へ風を送る',left:'左へ風を送る'};
function stepSmoke({source,wind,turns}){
  const amount=wind==='right'?1:wind==='left'?-1:0;
  const location=source==='west'?2:5;
  let state=initialSmokeState();
  for(let i=0;i<Number(turns);i++)state=advanceSmoke(state,location,amount);
  return state;
}
function smokeFacts(state){
  const flows=state.density.reduce((s,v,i)=>s+v*(i%8),0);
  const total=state.density.reduce((s,v)=>s+v,0);
  return [['煙の中心の横位置',Number((flows/total).toFixed(3))],['煙の濃さの合計',Number(total.toFixed(3))],
    ['流れを直す前の差',state.initialDivergence.toFixed(6)],['流れを直した後の差',state.projectedDivergence.toFixed(6)]];
}
const correctSmoke=measurement('煙を一度出すと、いくつかのマスで入った流れと出た流れの量が合いません。舞台の台を動かして、直す前と後の差を比べよう。',
  [['source','煙を出す場所',sources]],({source})=>smokeFacts(stepSmoke({source,wind:'flat',turns:1})),
  [{source:'west'},{source:'east'}],({source})=>drawSmoke(stepSmoke({source,wind:'flat',turns:1})));
const moveSmoke=measurement('煙を何度か出しながら、風を送ります。煙が集まる場所を比べて、風向きの変化を確かめよう。',
  [['source','煙を出す場所',sources],['wind','風の送り方',theatricalWinds]],({source,wind})=>smokeFacts(stepSmoke({source,wind,turns:6})),
  [{source:'west',wind:'flat'},{source:'west',wind:'right'},{source:'east',wind:'right'},{source:'east',wind:'left'}],
  ({source,wind})=>drawSmoke(stepSmoke({source,wind,turns:6})));
function afterSmoke({wind,turns}){
  let state=stepSmoke({source:'west',wind:'flat',turns:3});
  for(let i=0;i<Number(turns);i++){
    state=advanceSmoke(state,wind==='again'?2:undefined,wind==='right'?1:0);
  }
  return state;
}
const followSmoke=measurement('煙を三度入れたところから続けます。次の拍で煙を足す場合、何も変えない場合、煙を足さずに風だけを入れる場合を比べよう。',
  [['wind','次の拍で行うこと',{hold:'しばらく手を加えない',again:'煙を左から足す',right:'煙を足さず右へ風を送る'}],
   ['turns','続ける長さ',{1:'一拍',3:'三拍'}]],options=>{
    const state=afterSmoke(options);
    return [['進めた拍',state.iteration],...smokeFacts(state)];
  },[{wind:'hold',turns:'1'},{wind:'again',turns:'1'},{wind:'right',turns:'1'},{wind:'right',turns:'3'}],
  options=>drawSmoke(afterSmoke(options)));

export const workshopThreeMovingElements={
  'workshop-calculate-a-moving-particle-with-three-update-orders':changingConditions([drop,timeMarks,physicalSpring]),
  'workshop-follow-a-smoke-grid-backward-and-compare-a-falling-water-drop':changingConditions([windSample,gridDrops,waterSource]),
  'workshop-move-smoke-through-a-grid-and-correct-the-flow-in-each-cell':changingConditions([correctSmoke,moveSmoke,followSmoke]),
};
