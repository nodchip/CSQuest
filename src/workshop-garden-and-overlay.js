import {changingConditions,measurement} from './workshop-measurements.js';
import {workshopCanvasPicture} from './workshop-observation-charts-experiments.js';
import {lifeCases,lifeNext} from './life-garden.js';

function pathInstructions(generations,branching){
  let letters='F';
  const rule=branching==='one'?'F[+F]F':'F[-F][+F]F';
  for(let i=0;i<generations;i++)letters=letters.replaceAll('F',rule);
  return letters;
}
function branches(letters,generations){
  const paths=[],stack=[];
  let x=158,y=161,heading=-Math.PI/2;
  const length=126/2**generations;
  for(const token of letters){
    if(token==='F'){
      const nx=x+length*Math.cos(heading),ny=y+length*Math.sin(heading);
      paths.push([x,y,nx,ny]);x=nx;y=ny;
    }else if(token==='[')stack.push([x,y,heading]);
    else if(token===']')[x,y,heading]=stack.pop();
    else heading+=(token==='+'?1:-1)*Math.PI/5;
  }
  return paths;
}
const wood=measurement('「ひとつ進む」を枝の規則に置き換え、一本から次の枝を描きます。元の位置に戻る印を使い、枝の数と広がりを比べよう。',
  [['times','書き替える回数',{1:'一度',2:'二度'}],['shape','枝を出す向き',{one:'横へ一方だけ',two:'横へ両方から'}]],
  ({times,shape})=>{
    const commands=pathInstructions(Number(times),shape);
    return [['描いた枝の線の数',branches(commands,Number(times)).length],['枝に分かれる印の数',commands.split('[').length-1]];
  },[{times:'1',shape:'one'},{times:'2',shape:'one'},{times:'2',shape:'two'}],
  ({times,shape})=>workshopCanvasPicture('始めの幹から小枝を伸ばした絵',ctx=>{
    ctx.strokeStyle='#445742';ctx.lineWidth=3;ctx.beginPath();
    for(const [x,y,nx,ny] of branches(pathInstructions(Number(times),shape),Number(times))){ctx.moveTo(x,y);ctx.lineTo(nx,ny);}
    ctx.stroke();
  }));
const starts=[[1,0],[0,2]];
const attractors=[[2,0],[0,3]];
function growNear(increase){
  const dist=(left,right)=>Math.hypot(left[0]-right[0],left[1]-right[1]);
  const touched=attractors.map(p=>{
    const [x,y]=[...starts].sort((a,b)=>dist(p,a)-dist(p,b))[0];
    const distance=dist(p,[x,y]);
    const end=[x+(p[0]-x)*increase/distance,y+(p[1]-y)*increase/distance];
    return {end,remaining:dist(p,end)>.6};
  });
  return touched;
}
const guideGrowth=measurement('実をならせたい場所に目印を付けました。一番近い枝先から、その印まで少し伸ばします。届いた印を抜く前に、枝先がどこまで近づいたか見よう。',
  [['growth','枝を伸ばす距離',{short:'四分の一',enough:'半分',whole:'一つ'}]],({growth})=>{
    const ends=growNear(growth==='short'?.25:growth==='enough'?.5:1);
    return [['枝先の位置',ends.map(n=>n.end.join('、')).join('／')],['まだ残る実の目印',ends.filter(n=>n.remaining).length]];
  },[{growth:'short'},{growth:'enough'},{growth:'whole'}]);
function afterGeneration(seed,n){
  let current=lifeCases[seed].initial;
  for(let turn=0;turn<n;turn++)current=lifeNext(current);
  return current;
}
const spots=measurement('庭の印は隣にいくつ芽があるかで、次の刻に一斉に変わります。並び方を替え、二刻後まで芽の場所を見てみよう。',
  [['seed','はじめに芽のある場所',{blinker:'横一列に三つ',block:'四角に四つ',glider:'端近くに五つ'}],['turns','進める長さ',{1:'ひと刻',2:'ふた刻'}]],({seed,turns})=>{
    const cells=afterGeneration(seed,Number(turns));
    return [['芽の残った数',cells.length],['芽のある区画',cells.map(i=>(Math.floor(i/5)+1)+'行'+(i%5+1)+'列').join('、')]];
  },[{seed:'blinker',turns:'1'},{seed:'blinker',turns:'2'},{seed:'block',turns:'2'},{seed:'glider',turns:'2'}],
  ({seed,turns})=>workshopCanvasPicture('五行五列の小さな庭。色のついたところに芽がある。',ctx=>{
    const alive=new Set(afterGeneration(seed,Number(turns)));
    for(let i=0;i<25;i++){
      ctx.fillStyle=alive.has(i)?'#4a7155':'#ded7b2';
      ctx.fillRect(85+i%5*29,12+Math.floor(i/5)*29,27,27);
    }
  }));

const displays={puppet:'人形の訓練で位置を示す',room:'廊下での避難の稽古',bridge:'橋を作る前に形を見る'};
const purpose=measurement('広間に三つの模型を置きます。人形の訓練、避難の稽古、橋の形を調べる仕事では、何を確かめたら模型が役に立つでしょう。',
  [['show','模型を使う仕事',displays]],({show})=>{
    return [['欲しい結果',show==='puppet'?'目印が人形の場所に合う':show==='room'?'通れる道を選び直せる':'回り込んで橋の高さや形を確かめられる']];
  },[{show:'puppet'},{show:'room'},{show:'bridge'}]);
const readings={true:{pos:[0,0],show:true},offset:{pos:[2,1],show:true},lost:{pos:[2,1],show:false}};
function markerState({pose,setting}){
  const source=readings[pose];
  const good=source.show&&Math.hypot(...source.pos)<=1;
  if(setting==='off')return {label:'表示を消した',coords:null};
  if(setting==='safe'&&!good)return {label:'目印を消して、位置の確認を待つ',coords:null};
  return {label:good?'人形に印を合わせた':'違う場所に古い印を残した',coords:source.pos};
}
const showMarker=measurement('練習用の人形に目印を重ねます。人形が目印からずれたり、幕の後ろに隠れたりするとどうなるでしょう。目印を消す仕掛けも試そう。',
  [['pose','人形の見え方',{true:'人形が基準に合って見える',offset:'人形が基準の位置からずれた',lost:'幕の後ろに隠れた'}],
   ['setting','目印の扱い',{stay:'前の位置の印を残す',safe:'確かめられないときは消す',off:'係が印を消す'}]],({pose,setting})=>{
    const result=markerState({pose,setting});
    return [['目印の様子',result.label],['基準からのずれ',pose==='lost'?'場所が分からない':Number(Math.hypot(...readings[pose].pos).toFixed(2))]];
  },[{pose:'true',setting:'stay'},{pose:'offset',setting:'stay'},{pose:'offset',setting:'safe'},{pose:'lost',setting:'safe'},{pose:'true',setting:'off'}],
  values=>workshopCanvasPicture('人形の基準位置と重ねた目印',ctx=>{
    ctx.fillStyle='#97683d';ctx.beginPath();ctx.arc(140,79,23,0,2*Math.PI);ctx.fill();
    ctx.fillRect(119,107,42,51);
    if(values.pose==='lost'){ctx.fillStyle='#89755e';ctx.fillRect(90,48,93,111);}
    const {coords}=markerState(values);
    if(coords){
      const [x,y]=coords;
      ctx.strokeStyle='#1f6a67';ctx.lineWidth=4;
      ctx.strokeRect(124+x*28,62+y*24,32,32);
    }
  }));
const verifyMarker=measurement('人形を使った稽古で、目印を付けた方と付けない方を試します。幕が落ちたときでも、人形の場所を別の手がかりで読めるか見よう。',
  [['scene','見る場面',{clear:'人形が見えている',covered:'幕で人形が隠れた'}],['setting','使う案内',{marks:'目印と確認用の帳面',paper:'確認用の帳面だけ'}]],({scene,setting})=>{
    const hidden=scene==='covered';
    return [['目印',setting==='paper'?'この練習では使わない':hidden?'消えた':'人形に合っている'],
      ['係が続けること',hidden?'帳面を見て、見えるところで確かめ直す':'確認できた位置へ印を置いて練習を続ける']];
  },[{scene:'clear',setting:'marks'},{scene:'covered',setting:'marks'},{scene:'covered',setting:'paper'}]);

export const workshopGardenAndOverlay={
  'workshop-grow-branches-and-step-a-cell-garden-using-local-rules':changingConditions([wood,guideGrowth,spots]),
  'workshop-write-display-requirements-for-a-healers-synthetic-training-room':changingConditions([purpose,showMarker,verifyMarker]),
};
