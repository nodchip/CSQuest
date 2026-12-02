import {playEvents} from './workshop-measurements.js';
import {workshopCanvasPicture} from './workshop-observation-charts-experiments.js';

const value=n=>String(Number(n.toFixed(3)));
const ink='#284853',cloth='#a34c28';
const circle=(ctx,x,y,r,color)=>{
  ctx.strokeStyle=color;
  ctx.beginPath();
  ctx.arc(x,y,r,0,2*Math.PI);
  ctx.stroke();
};
function sleevePoint(angle,left,method){
  const theta=angle*Math.PI/180;
  if(method==='points')return [Math.cos(theta),(2*left-1)*Math.sin(theta)];
  // With no translation, the real quaternion has only the scalar and shared axis components.
  const a=Math.cos(theta/2),b=(2*left-1)*Math.sin(theta/2);
  const unit=Math.hypot(a,b);
  return [(a/unit)**2-(b/unit)**2,2*(a/unit)*(b/unit)];
}
function sleeve(compare){
  return {
    prompt:compare?'同じ向きと重みで、印を動かしてから合わせる場合と、ひねりを先に合わせてから袖を動かす場合を比べよう。後の方法で左の芯だけを使ったときも試してね。':
      '二本の芯は袖口を互いに反対へ同じ角度だけひねります。両方に半分ずつ引っ張られる印を動かし、左の芯だけで動かす場合や、弱くひねる場合と比べてね。',
    controls:{
      half:'両方の芯を半分ずつ効かせる',left:'左の芯だけを効かせる',
      ...(compare?{turn:'ひねりを合わせてから印を動かす',points:'動かした先の印を結ぶ'}:
        {gentle:'両側の芯を30°ずつひねる',strong:'両側の芯を60°ずつひねる'}),
      apply:'袖口の印を動かして測る',
    },
    start:()=>({angle:60,left:0.5,method:'points',point:null}),
    send(s,a){
      if(a==='apply')return {...s,point:sleevePoint(s.angle,s.left,s.method),note:'袖口の印を動かし、中心から測った。'};
      const settings={half:{left:0.5},left:{left:1},gentle:{angle:30},strong:{angle:60},turn:{method:'turn'},points:{method:'points'}};
      return {...s,...settings[a],point:null,note:'芯と袖をもう一度つないだ。'};
    },
    read(s){
      const angle=s.point?Math.atan2(s.point[1],s.point[0])*180/Math.PI:null;
      return [['芯をひねる角度','左右へ '+s.angle+'°'],['左の芯の分',s.left===1?'全部':'半分'],
        ['合わせ方',s.method==='points'?'動かした印を結ぶ':'まずひねりを合わせる'],
        ['中心からの距離',s.point?value(Math.hypot(...s.point)):'未確認'],['縫い目の向き',angle===null?'未確認':value(angle)+'°']];
    },
    draw:s=>s.point?workshopCanvasPicture('薄い輪はもとの袖口。濃い輪は動かした後の袖口で、点は縫い目の印です。',ctx=>{
      const x=160,y=88,r=59;
      ctx.lineWidth=6;
      circle(ctx,x,y,r,'#d4c5a9');
      ctx.lineWidth=3;
      circle(ctx,x,y,r*Math.hypot(...s.point),ink);
      ctx.fillStyle=cloth;
      ctx.beginPath();
      ctx.arc(x+s.point[0]*r,y-s.point[1]*r,5,0,2*Math.PI);
      ctx.fill();
    }):undefined,
    checks:compare?{
      '二つの芯で動かしてから印を結ぶ':s=>s.point&&s.method==='points'&&s.left===0.5,
      'ひねりを先に合わせて、太さを測る':s=>s.point&&s.method==='turn'&&s.left===0.5,
      '左の芯だけで動かし、印の向きを確かめる':s=>s.point&&s.method==='turn'&&s.left===1,
    }:{
      '60°ずつひねった芯を半分ずつ使う':s=>s.point&&s.angle===60&&s.left===0.5,
      '60°ひねった左の芯だけを使う':s=>s.point&&s.angle===60&&s.left===1,
      '30°ずつひねった芯を半分ずつ使う':s=>s.point&&s.angle===30&&s.left===0.5,
    },
  };
}

const face={
  prompt:'もとの頬の印は1.0です。笑った顔を半分だけ混ぜると、印はどこに動くかな？ 口を開けた顔も四分の一だけ混ぜ、そのあと笑みだけを外して比べよう。',
  controls:{smile:'笑った顔を半分混ぜる',relax:'笑みの見本を外す',open:'口を開けた顔を四分の一混ぜる',close:'口を開けた見本を外す',apply:'二つの見本から顔を作る'},
  start:()=>({smile:0,mouth:0,result:null}),
  send(s,a){
    if(a==='apply'){
      const shift=s.smile*0.4+s.mouth*0.2;
      return {...s,result:{shift,smile:s.smile,mouth:s.mouth},note:'二つの見本で動く分を、元の顔に加えた。'};
    }
    const choices={smile:{smile:0.5},relax:{smile:0},open:{mouth:0.25},close:{mouth:0}};
    return {...s,...choices[a],result:null,note:'見本を混ぜる分を決めた。'};
  },
  read:s=>[['笑った顔を混ぜる割合',value(s.smile)],['口を開けた顔を混ぜる割合',value(s.mouth)],
    ['頬の印',s.result?value(1+s.result.shift):'未確認']],
  draw:s=>s.result?workshopCanvasPicture('頬にある濃い点は、今の表情で動いた印。口元の形も二つの見本に合わせて変わります。',ctx=>{
    const {smile,mouth,shift}=s.result;
    ctx.lineWidth=3;
    circle(ctx,160,88,60,ink);
    ctx.fillStyle=ink;
    for(const x of [139,181]){
      ctx.beginPath();
      ctx.arc(x,71,3,0,2*Math.PI);
      ctx.fill();
    }
    ctx.beginPath();
    ctx.moveTo(129,111-smile*22);
    ctx.quadraticCurveTo(160,111+mouth*38,191,111-smile*22);
    ctx.stroke();
    ctx.fillStyle=cloth;
    ctx.beginPath();
    ctx.arc(185+shift*43,92,5,0,2*Math.PI);
    ctx.fill();
  }):undefined,
  checks:{'笑みだけを混ぜ、頬の印を確かめる':s=>s.result?.smile===0.5&&s.result.mouth===0,
    '口を開ける形も混ぜて確かめる':s=>s.result?.smile===0.5&&s.result.mouth===0.25,
    '笑みを外し、口を開ける形を残す':s=>s.result?.smile===0&&s.result.mouth===0.25},
};

const elbow={
  prompt:'ひじを半分曲げると、袖が少しへこみます。曲げ方に合わせて布を押し戻そう。まっすぐ伸ばした腕に強い押し戻しを使うとどうなるかな？ 伸ばした姿勢と深く曲げた姿勢でも整えてね。',
  controls:{straight:'ひじをまっすぐ伸ばす',middle:'ひじを45°曲げる',bent:'ひじを90°曲げる',
    bare:'押し戻す仕掛けを外す',fixed:'どの姿勢でも強く押し戻す',follow:'曲げ方に合わせて押し戻す',apply:'袖を付けて布の形を調べる'},
  start:()=>({angle:45,setting:'bare',result:null}),
  send(s,a){
    if(a==='apply'){
      const dent=s.angle/90*0.4;
      const fix={bare:0,fixed:0.4,follow:dent}[s.setting];
      return {...s,result:{fix,leftover:dent-fix},note:'ひじの形に袖を沿わせ、布のふくらみを調べた。'};
    }
    const angles={straight:0,middle:45,bent:90};
    return {...s,...(a in angles?{angle:angles[a]}:{setting:a}),result:null,note:'ひじか袖の仕掛けを調整した。'};
  },
  read:s=>[['ひじの角度',s.angle+'°'],['押し戻した量',s.result?value(s.result.fix):'未確認'],
    ['へこみ',s.result?value(Math.max(s.result.leftover,0)):'未確認'],
    ['出っ張り',s.result?value(Math.max(-s.result.leftover,0)):'未確認'],
    ['布の形',s.result?.leftover===0?'へこみも出っ張りもない':s.result?.leftover>0?'内側にへこんだ':s.result?'外へ出っ張った':'未確認']],
  draw:s=>s.result?workshopCanvasPicture('袖を横から見た図。薄い線は袖をぴんと張ったときの形で、濃い線が調整した後の布です。',ctx=>{
    const theta=s.angle*Math.PI/180;
    const elbow=[156,110],hand=[elbow[0]+90*Math.cos(theta),elbow[1]-65*Math.sin(theta)];
    const hem=(offset,color,width)=>{
      ctx.lineWidth=width;
      ctx.strokeStyle=color;
      ctx.beginPath();
      ctx.moveTo(65,elbow[1]-12);
      ctx.lineTo(elbow[0]-35,elbow[1]-12);
      ctx.quadraticCurveTo(elbow[0],elbow[1]-12+offset,
        elbow[0]+(hand[0]-elbow[0])/2,elbow[1]+(hand[1]-elbow[1])/2-12);
      ctx.lineTo(hand[0],hand[1]-12);
      ctx.stroke();
    };
    hem(0,'#d4c5a9',7);
    hem(s.result.leftover*65,cloth,3);
  }):undefined,
  checks:{'ひじを半分曲げ、押し戻す前のへこみを測る':s=>s.angle===45&&s.setting==='bare'&&s.result!==null,
    'ひじを半分曲げたまま布を整える':s=>s.angle===45&&s.setting==='follow'&&s.result?.leftover===0,
    '伸ばした腕に強い押し戻しを付け、形を確かめる':s=>s.angle===0&&s.setting==='fixed'&&s.result?.leftover<0,
    '伸ばした腕の形に合わせて布を整える':s=>s.angle===0&&s.setting==='follow'&&s.result?.leftover===0,
    '深く曲げた腕の形に合わせて布を整える':s=>s.angle===90&&s.setting==='follow'&&s.result?.leftover===0},
};

export const workshopSleeveAndFaceExperiments={
  'workshop-keep-a-sleeve-round-while-two-joints-twist':playEvents([sleeve(false),sleeve(true)]),
  'workshop-blend-face-shapes-and-correct-an-elbow-by-its-pose':playEvents([face,elbow]),
};
