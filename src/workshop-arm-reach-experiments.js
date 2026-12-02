import {armPose,changingConditions,measurement,playEvents,touchesShelf} from './workshop-measurements.js';
import {workshopCanvasPicture as picture} from './workshop-observation-charts-experiments.js';

const lengths=[2,1];
const root=[0,0];
const targets={near:[2,1],far:[4,0]};
const round=n=>Number(n.toFixed(2));
const point=coords=>'（'+coords.map(round).join('、')+'）';
const bends=[
  ['shoulder','根元の棒',{0:'右へ水平',90:'真上'}],
  ['elbow','二本目の棒',{0:'まっすぐ伸ばす',90:'左へ直角に曲げる','-90':'右へ直角に曲げる'}],
];
function drawArm(pose,target){
  return picture('二本の棒の位置と、腕を伸ばす目印',ctx=>{
    const px=x=>72+x*46;
    const py=y=>119-y*37;
    ctx.strokeStyle='#becbbf';
    ctx.beginPath();
    ctx.moveTo(px(-1),py(0));ctx.lineTo(px(4.5),py(0));
    ctx.moveTo(px(0),py(-1));ctx.lineTo(px(0),py(2.5));ctx.stroke();
    if(target){
      ctx.fillStyle='#a47c49';
      ctx.fillRect(px(1)-5,py(0)-12,10,25);
      ctx.fillStyle='#b66a53';
      ctx.fillRect(px(target[0])-5,py(target[1])-5,10,10);
    }
    if(pose){
      let prev=root;
      for(const [i,next] of [pose.elbow,pose.hand].entries()){
        ctx.strokeStyle=i===0?'#3b655b':'#b58051';
        ctx.lineWidth=6;
        ctx.beginPath();ctx.moveTo(px(prev[0]),py(prev[1]));ctx.lineTo(px(next[0]),py(next[1]));ctx.stroke();
        prev=next;
      }
      ctx.fillStyle='#254437';
      ctx.fillText('先端 '+point(pose.hand),109,153);
    }else{
      ctx.fillStyle='#254437';
      ctx.fillText('目印 '+point(target)+' には届かない',85,153);
    }
  });
}
const position=measurement('長さ2の棒の先に、長さ1の棒をつなぎます。根元を回し、二本目は一本目の向きから曲げてね。まっすぐ伸ばしたときと、曲げたときの先端を見比べよう。',
  bends,
  row=>{
    const {elbow,hand}=armPose(row,lengths);
    return [['二本の棒のつなぎ目',point(elbow)],['先端',point(hand)]];
  },
  [{shoulder:0,elbow:0},{shoulder:0,elbow:90},{shoulder:90,elbow:-90}],
  row=>drawArm(armPose(row,lengths)));

function reach(target,bend){
  const [long,short]=lengths;
  const [x,y]=target;
  const cosine=(x*x+y*y-long*long-short*short)/(2*long*short);
  if(Math.abs(cosine)>1)return null;
  const elbow=Math.acos(cosine)*(bend==='left'?1:-1);
  const shoulder=Math.atan2(y,x)-Math.atan2(short*Math.sin(elbow),long+short*Math.cos(elbow));
  const degrees=radians=>radians*180/Math.PI;
  return armPose({shoulder:degrees(shoulder),elbow:degrees(elbow)},lengths);
}
const find=measurement('棚の支えが、根元から右へ1のところにあります。近い目印へ届く二通りの曲げ方を試し、どちらなら支えをよけられるか調べよう。遠い目印にも届くか確かめてね。',
  [['target','届け先',{near:'近い目印（2、1）',far:'遠い目印（4、0）'}],['bend','二本目の曲げ方',{left:'左へ曲げる',right:'右へ曲げる'}]],
  row=>{
    const target=targets[row.target];
    const pose=reach(target,row.bend);
    if(!pose)return [['先端','伸ばしても目印には届かない']];
    const hit=touchesShelf(root,pose.elbow)||touchesShelf(pose.elbow,pose.hand);
    return [['先端',point(pose.hand)],['二本の棒のつなぎ目',point(pose.elbow)],['棚の支え',hit?'棒が当たった':'棒が当たらずに届いた']];
  },
  [{target:'near',bend:'left'},{target:'near',bend:'right'},{target:'far'}],
  row=>drawArm(reach(targets[row.target],row.bend),targets[row.target]));
const arm=changingConditions([position,find]);

const gripPoints={middle:'真ん中の平らな所',edge:'端の出っ張り'};
function grasp({place,force}){
  if(!place)return 'まだつかむ場所を選んでいない';
  if(force>4)return '柔らかい模型にへこみができた';
  if(place==='edge')return '片側が浮いて模型が傾いた';
  return force>=2?'両側から安定して支えた':'軽く持ちすぎて模型がずれた';
}
const grip={
  prompt:'柔らかい模型を二つの指ではさみます。つかむ場所と押す強さを変えて、模型が傾いたりへこんだりしない持ち方を探そう。',
  start:()=>({place:'middle',force:'1',tried:false,note:'条件を決めて模型をはさんでください'}),
  controls:{middle:'真ん中の平らな所を選ぶ',edge:'端の出っ張りを選ぶ',1:'弱く（1）',3:'中くらい（3）',5:'強く（5）',try:'この持ち方で模型をはさむ'},
  send(state,action){
    if(action==='try')return {...state,tried:true,note:grasp({...state,force:Number(state.force)})};
    const setup=Object.hasOwn(gripPoints,action)?{place:action}:{force:action};
    return {...state,...setup,tried:false,note:'条件を変えました。模型をはさんでください'};
  },
  read:s=>[['つかむ場所',gripPoints[s.place]],['押す強さ',s.force],['模型',s.note]],
  checks:{
    '端をはさみ、模型の傾きを記す':s=>s.tried&&s.place==='edge'&&s.force==='3',
    '強くはさんだときのへこみを記す':s=>s.tried&&s.place==='middle'&&s.force==='5',
    '弱くはさんだときのずれを記す':s=>s.tried&&s.place==='middle'&&s.force==='1',
    '模型を両側から支えたら記す':s=>s.tried&&s.place==='middle'&&s.force==='3',
  },
  draw:row=>picture('模型をはさむ指と、模型の傾きやへこみ',ctx=>{
    ctx.fillStyle='#776349';
    ctx.fillRect(32,115,256,16);
    ctx.save();
    ctx.translate(160,88);
    if(row.tried&&row.place==='edge')ctx.rotate(.25);
    ctx.fillStyle='#e8c384';
    ctx.fillRect(-54,row.tried&&row.force==='5'?-20:-34,108,row.force==='5'?31:44);
    ctx.restore();
    ctx.fillStyle='#44675b';
    const x=row.place==='edge'?198:160;
    ctx.fillRect(x-62,71,9,30);
    ctx.fillRect(x+53,71,9,30);
    ctx.fillStyle='#254437';
    ctx.fillText(row.note,65,153,234);
  }),
};
const lift={
  prompt:'真ん中をはさんで持ち上げたら、動かす速さを変えよう。滑ったときは台に戻します。つかみ直してから、今度はゆっくり運んでみてね。',
  start:()=>({held:false,position:'台の上',slipped:false,returned:false,note:'模型は台にあります'}),
  controls:{grasp:'台の上で真ん中をはさむ',fast:'腕を素早く動かす',slow:'腕をゆっくり動かす',lower:'台に戻す'},
  send(state,action){
    if(action==='lower'){
      if(!state.held)return {...state,note:'模型は台にあります'};
      return {...state,position:'台の上',held:false,returned:state.slipped||state.returned,note:'台に戻してから指を開いた'};
    }
    if(action==='grasp'){
      if(state.held||state.position!=='台の上')return {...state,note:'模型を台に戻してからつかみ直す'};
      return {...state,held:true,slipped:false,position:'台のすぐ上',note:'真ん中をはさみ、台のすぐ上まで持ち上げた'};
    }
    if(!state.held)return {...state,note:'模型を台の上ではさむ'};
    if(state.slipped)return {...state,note:'模型がずれているので、先に台へ戻す'};
    return action==='fast'
      ?{...state,slipped:true,note:'模型が指の間で少し滑った。腕を止めた'}
      :{...state,position:'受け渡しの場所',note:'模型をずらさず、となりまで運んだ'};
  },
  read:s=>[['模型の位置',s.position],['記録',s.note]],
  checks:{
    '素早く動かして滑った場合を記す':s=>s.slipped&&s.held,
    '滑った模型を台に戻して記す':s=>s.returned&&!s.held,
    'つかみ直し、ゆっくり運んだ結果を記す':s=>s.returned&&!s.slipped&&s.position==='受け渡しの場所',
  },
};

const grasping=playEvents([grip,lift]);

export const workshopArmReachExperiments={
  'workshop-compute-the-end-of-a-two-link-arm-and-find-two-ways-to-reach-it':arm,
  'workshop-pick-up-a-light-model-block-and-respond-to-slip-without-squeezing-harder':grasping,
};
