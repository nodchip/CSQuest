import {changingConditions,measurement} from './workshop-measurements.js';
import {workshopCanvasPicture} from './workshop-observation-charts-experiments.js';
import {budPoseAt,paintBud} from './workshop-read-the-bud-spirits-poses-and-stage-a-clear-jump.js';

const readPose=({frame})=>budPoseAt(Number(frame));
const showPose=({frame})=>workshopCanvasPicture(frame+'枚目の人形の姿勢',ctx=>{
  ctx.save();ctx.scale(320/276,176/212);paintBud(ctx,readPose({frame}));ctx.restore();
});
const jump=measurement('芽の精霊が跳ぶ前、跳んでいる間、着地するときの絵を見ます。一枚ずつ送り、胴の高さと形がどう変わったか調べよう。',
  [['frame','見たい絵',{1:'跳ぶ前',5:'体を縮めたところ',9:'床を離れたところ',19:'着地したところ'}]],({frame})=>{
    const pose=readPose({frame}),height=pose.body.map(([,z])=>z);
    return [['胴の根元の高さ',pose.joints[0][1]],['胴の上下の長さ',Number((Math.max(...height)-Math.min(...height)).toFixed(3))]];
  },[{frame:'1'},{frame:'5'},{frame:'9'},{frame:'19'}],showPose);
const comparePaces=measurement('跳ぶ前、跳んでいる間、着地前のうち、絵四枚の間にどれだけ動いたかを比べます。床に沿った向きも帳面に書こう。',
  [['slice','確かめる四枚分',{first:'一枚目から五枚目',mid:'五枚目から九枚目',last:'十七枚目から二十一枚目'}]],({slice})=>{
    const [a,b]=slice==='first'?[1,5]:slice==='mid'?[5,9]:[17,21];
    const [x,y]=budPoseAt(a).joints[0], [a2,b2]=budPoseAt(b).joints[0];
    return [['床に沿って動いた距離',Number((a2-x).toFixed(2))],['高さの変化',y+' → '+b2]];
  },[{slice:'first'},{slice:'mid'},{slice:'last'}]);
const tailMotion=measurement('地面に足が戻ったあと、胴の根元が止まっても、葉は揺れています。三枚の絵を続けて見よう。',
  [['frame','着地してからの絵',{19:'着地した瞬間',21:'葉が戻っているところ',25:'揺れがおさまったところ'}]],({frame})=>{
    const {joints}=readPose({frame});
    return [['胴の根元の横位置',joints[0][0]],['葉の先の横位置',joints[2][0]]];
  },[{frame:'19'},{frame:'21'},{frame:'25'}],showPose);
const stageDesign=measurement('客席からどこに着地したか分かるよう、精霊の形を整えます。着地場所と背景を替えて絵で確かめよう。',
  [['background','舞台の背景',{clear:'明るい幕の前',busy:'背の高い道具が精霊の後ろに重なる'}],['plan','原画を作る順',{all:'跳ぶ姿勢を一枚ずつ',landing:'着地の位置を先に決める'}]],({background,plan})=>{
    const planKnown=plan==='landing';
    return [['着地する場所',planKnown?'先に床の印と合わせた':'描きながら決める'],
      ['客席から見た形',background==='clear'?'胴と葉の輪郭を追える':'葉の輪郭に舞台の道具が重なる']];
  },[{background:'clear',plan:'all'},{background:'busy',plan:'all'},{background:'clear',plan:'landing'}],({background})=>
    workshopCanvasPicture('舞台の前にいる人形の輪郭',ctx=>{
      ctx.save();ctx.scale(320/276,176/212);paintBud(ctx,budPoseAt(19));
      if(background==='busy'){ctx.fillStyle='#53805c';ctx.fillRect(199,66,20,100);}
      ctx.restore();
    }));

const outline=measurement('舞台の人形の向きを変えて見ます。一枚の絵と、奥行きのある人形で、横の面を見せられるか比べよう。',
  [['type','舞台に置くもの',{drawing:'正面から描いた絵',shape:'厚みのある人形'}],['side','見る位置',{front:'正面',side:'横'}]],({type,side})=>{
    return [['見える幅',side==='front'?8:type==='shape'?4:0],
      ['横からの形',type==='drawing'?'別の絵を用意する':'見る位置から見える面を描き直せる']];
  },[{type:'drawing',side:'front'},{type:'drawing',side:'side'},{type:'shape',side:'side'}],({type,side})=>
    workshopCanvasPicture('舞台に置いた正面の絵と人形',ctx=>{
      const w=side==='front'?134:type==='shape'?67:1;
      ctx.fillStyle='#91592e';ctx.fillRect(160-w/2,42,w,95);
      ctx.fillStyle='#48665b';ctx.fillRect(8,138,304,4);
    }));
const sign=measurement('星の印が出たあと、開演時刻を知らせます。星と文字を動かしたままにする場合と、時刻を読むあいだに止める場合を比べよう。',
  [['board','時刻の出しかた',{flow:'時刻も印も動かす',stay:'印を見せたあと、時刻は同じ位置に置く'}],
   ['beat','読む時刻',{first:'印が出たとき',second:'時刻が出たとき',third:'時刻を見直したとき'}]],({board,beat})=>{
    return [['読めるもの',beat==='first'?'星の印だけ':'時刻と星の印'],['時刻の位置',beat==='first'?'まだ出ていない':board==='flow'&&beat==='third'?'ひとつ前と違う':'前と同じ欄にある']];
  },[{board:'flow',beat:'first'},{board:'flow',beat:'second'},{board:'flow',beat:'third'},{board:'stay',beat:'third'}]);
const puppetFrames=measurement('人形を少しずつ動かして十二枚を撮りました。二十四枚ずつ映す台で、一枚の写真を一度、二度、三度と続けて見せ、長さを比べよう。',
  [['hold','一枚の写真を映す回数',{once:'一度',twice:'二度',three:'三度'}]],({hold})=>{
    const total=12*(hold==='once'?1:hold==='twice'?2:3);
    return [['流した絵の枚数',total],['長さ',total/24+'秒'],['違う姿勢の数',12]];
  },[{hold:'once'},{hold:'twice'},{hold:'three'}]);

const binding=measurement('葉の骨を胴に結ぶと、胴が進んだぶん葉の位置も動きます。葉だけを台に固定したときと比べ、土台がどう変わったか見よう。',
  [['body','胴の位置',{old:'元の位置',move:'右へ二つ動かす'}],['chain','葉の根元を置く場所',{floor:'舞台に直接固定',body:'胴の骨につなぐ'}]],({body,chain})=>{
    const shift=body==='move'?2:0;
    return [['胴の位置',shift],['葉の位置',chain==='body'?shift+1:1]];
  },[{body:'old',chain:'floor'},{body:'move',chain:'floor'},{body:'move',chain:'body'}]);
const weights=measurement('葉と胴の境目に印をつけました。一方の骨だけに結んだ場合と、双方から動きを受ける場合を試して、印がどこへ行くか見よう。',
  [['weight','胴と葉から受ける力',{body:'胴だけ',leaf:'葉だけ',half:'半分ずつ',mostly:'胴を四分の一、葉を四分の三'}]],({weight})=>{
    const w=weight==='body'?1:weight==='leaf'?0:weight==='half'?.5:.25;
    return [['境目の印の横位置',w*3+(1-w)],['見本の位置と合うか',w===.5?'合う':'合わない']];
  },[{weight:'body'},{weight:'leaf'},{weight:'mostly'},{weight:'half'}]);
const copyStage=measurement('別の舞台に、人形の形、葉と胴のつながり、動きの札を写します。舞台を開いたあと、一枚目と最後の姿勢を見比べよう。',
  [['copy','渡す内容',{shape:'形だけ',bones:'形と骨のつながり',all:'形、骨のつながり、動きの札'}]],({copy})=>{
    const saved=JSON.stringify({silhouette:true,joints:copy!=='shape'?['胴','葉']:[],positions:copy==='all'?[budPoseAt(1).joints[0][0],budPoseAt(25).joints[0][0]]:[]});
    const view=JSON.parse(saved);
    return [['人形が見えるか',view.silhouette?'見える':'見えない'],['読み直した骨',view.joints.length],
      ['一枚目から最後までの胴の移動',view.positions.length===2?view.positions[1]-view.positions[0]:'動きの札がない']];
  },[{copy:'shape'},{copy:'bones'},{copy:'all'}]);

export const workshopPuppetStage={
  'workshop-read-the-bud-spirits-poses-and-stage-a-clear-jump':changingConditions([jump,comparePaces,tailMotion,stageDesign]),
  'workshop-choose-how-to-make-a-stage-picture-a-moving-sign-and-a-puppet-film':changingConditions([outline,sign,puppetFrames]),
  'workshop-build-bind-and-export-a-small-leaf-spirit-rig':changingConditions([binding,weights,copyStage]),
};
