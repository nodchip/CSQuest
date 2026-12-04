import {changingConditions,measurement} from './workshop-measurements.js';
import {colorGrid} from './workshop-graphics-experiments.js';

const empty=[35,47,61],wood=[196,145,90],blue=[117,184,230],green=[115,165,117],red=[225,109,91];
const amount=n=>Number(n.toFixed(2));
const pair=values=>'（'+values.join('、')+'）';
const rangeField=['width','元の型の横幅',{25:'25 mm',30:'30 mm'}];
function place([x,y],order){
  if(order==='home')return [x,y];
  if(order==='move')return [x+60,y];
  if(order==='moveTurn')return [-y,x+60];
  return [60-y,x];
}
function outline(width,order){
  const corners=[[0,0],[40,0],[0,width],[40,width]].map(point=>place(point,order));
  const values=axis=>corners.map(pos=>pos[axis]);
  const bounds=axis=>[Math.min(...values(axis)),Math.max(...values(axis))];
  return {x:bounds(0),y:bounds(1),hole:place([14,12],order)};
}
function visibleTrays(original,second){
  const cols=34,rows=35;
  const shape=({x,y,hole},px,py,color)=>{
    if(px<x[0]||px>=x[1]||py<y[0]||py>=y[1])return null;
    return Math.hypot(px-hole[0],py-hole[1])<=4?empty:color;
  };
  const cells=Array.from({length:cols*rows},(_,i)=>{
    const x=i%cols*4-29,y=(rows-Math.floor(i/cols))*3-4;
    return (second&&shape(second,x,y,blue))??shape(original,x,y,wood)??empty;
  });
  return colorGrid(cells,cols,'上から見た台。茶色は元の置き場所、青は置き直した台。',7);
}
const copyMode=['mode','置いた台の型',{linked:'元の型を共用する',copy:'先に型の写しを取る'}];
const placed=changingConditions([
  measurement(['同じ台を別の棚に置きます。台を動かしたときに、くぼみが棚のどこに来るか比べましょう。','元のくぼみは（14、12）にあります。','台を横へ60 mmずらすか、左へ直角に回してからずらします。','ずらしてから回すと、くぼみの場所が変わるか確かめます。'],
    [['order','台の置き方',{move:'横へずらすだけ',turnMove:'回す → ずらす',moveTurn:'ずらす → 回す'}]],({order})=>{
      const {hole,x,y}=outline(25,order);
      return [['くぼみの中心（横、縦、高さ）',pair([...hole,4])+' mm'],['横の端',x.join('〜')+' mm'],['縦の端',y.join('〜')+' mm']];
    },[{order:'move'},{order:'turnMove'},{order:'moveTurn'}],({order})=>visibleTrays(outline(25,'home'),outline(25,order))),
  measurement('台を二つの棚へ置いたあと、元の型の横幅を25 mmから30 mmに広げます。元の型を共用する場合と、最初に写しを取っておいた場合で、横向きの台の外寸を比べましょう。',
    [rangeField,copyMode],({width,mode})=>{
      const builtWidth=mode==='copy'?25:Number(width),position=outline(builtWidth,'turnMove');
      return [['元の型の横幅',width+' mm'],['棚に置いた台の横の端',position.x.join('〜')+' mm'],
        ['棚に置いた台のくぼみの中心',pair(position.hole)+' mm']];
    },[{width:25,mode:'linked'},{width:30,mode:'linked'},{width:30,mode:'copy'}],({width,mode})=>
      visibleTrays(outline(Number(width),'home'),outline(mode==='copy'?25:Number(width),'turnMove'))),
]);

function prototype({kind,size,depth}){
  const width=Number(size),pocket=Number(depth),desk=24;
  const fits=width<=desk;
  const usable=kind==='solid'?pocket>=3&&pocket<=5:null;
  return {width,desk,fits,usable};
}
function prototypePicture(settings){
  const {width,desk,fits}=prototype(settings);
  const cells=Array.from({length:30*10},(_,i)=>{
    const x=i%30,y=Math.floor(i/30);
    if(y>=2&&y<=7&&x<width)return fits?wood:red;
    return x<desk?green:empty;
  });
  return colorGrid(cells,30,'緑は使える机の幅。机からはみ出す試作品は赤。',8);
}
function estimate({support,setup,work}){
  const extra=support==='yes'?2:0,prep=setup==='after'?7:5,make=work==='after'?20:18;
  return {material:12+extra,prep,make,cost:(12+extra)*5,total:prep+make};
}
const trialPiece=changingConditions([
  measurement('同じ台を十個作る前に、空いた机の幅24 mmに置けるか試します。紙の外形で幅を調べ、くぼみのある試作品では札を入れて指で取れるかも確かめましょう。',
    [['kind','試す物',{paper:'紙の形',solid:'くぼみのある一個'}],
      ['size','台の横幅',{25:'25 mm',23:'23 mm'}],['depth','くぼみの深さ',{4:'4 mm',6:'6 mm'}]],settings=>{
      const {width,desk,fits,usable}=prototype(settings);
      return [['机の空きとの差',(desk-width)+' mm'],['机に置けるか',fits?'置ける':'はみ出す'],
        ['札を手で取れるか',usable===null?'紙の外形では確かめられない':usable?'つまめる':'指が届きにくい']];
    },[{kind:'paper',size:25},{kind:'paper',size:23},{kind:'solid',size:23,depth:6},{kind:'solid',size:23,depth:4}],
    prototypePicture),
  measurement('試作品一個分の記録では、支えに材料が2 g増え、準備と作業もそれぞれ長くなりました。材料1 gは銀貨5枚です。どの変更で費用が増え、どこで時間が増えたか、一つずつ確かめましょう。',
    [['support','材料',{no:'台だけ',yes:'支えの分も入れる'}],['setup','準備時間',{before:'最初の見込みの5分',after:'試作でかかった7分'}],
      ['work','作業時間',{before:'最初の見込みの18分',after:'試作でかかった20分'}]],settings=>{
      const {material,prep,make,cost,total}=estimate(settings);
      return [['材料の重さ',material+' g'],['材料の費用',cost+'枚'],['準備と作業の時間',prep+'分 ＋ '+make+'分'],
        ['合わせた時間',total+'分'],['最初の見込みとの差',(cost-60)+'枚、'+(total-23)+'分']];
    },[{support:'no',setup:'before',work:'before'},{support:'yes',setup:'before',work:'before'},
      {support:'yes',setup:'after',work:'before'},{support:'yes',setup:'after',work:'after'}]),
]);

const channel=[
  '...........',
  '.#########.',
  '.##...####.',
  '.##...####.',
  '.#########.',
  '...........',
];
function buildLayers({orientation,support,access}){
  const plan=access==='open'?channel.map((row,y)=>y===2||y===3?'...'+row.slice(3):row):channel;
  const shape=orientation==='side'?Array.from({length:plan[0].length},(_,x)=>plan.map(row=>row[x]).join('')):plan;
  const width=shape[0].length,height=shape.length;
  const cells=shape.join('').split('');
  let overhang=0;
  const stranded=[];
  for(let y=height-2;y>=0;y--)for(let x=0;x<width;x++){
    const i=y*width+x;
    if(cells[i]!=='#'||cells[i+width]!=='.')continue;
    if(!shape.slice(y+1).some(row=>row[x]==='#'))continue;
    overhang++;
    if(support==='add'){
      for(let next=i+width;cells[next]==='.';next+=width){
        cells[next]='s';
        stranded.push(next);
      }
    }
  }
  const reachable=new Set(),queue=[];
  function visit(x,y){
    if(x<0||x>=width||y<0||y>=height)return;
    const i=y*width+x;
    if(cells[i]==='#'||reachable.has(i))return;
    reachable.add(i);
    queue.push([x,y]);
  }
  for(let x=0;x<width;x++){visit(x,0);visit(x,height-1);}
  for(let y=0;y<height;y++){visit(0,y);visit(width-1,y);}
  for(let i=0;i<queue.length;i++){
    const [x,y]=queue[i];
    visit(x-1,y);visit(x+1,y);visit(x,y-1);visit(x,y+1);
  }
  return {width,cells,overhang,stranded:stranded.filter(i=>!reachable.has(i)).length};
}
const cutter=['radius','刃の丸み',{2:'半径2 mm',1:'半径1 mm'}];
function groove({radius,width}){
  const r=Number(radius),w=Number(width),fits=r*2<=w;
  return {r,w,fits,remainder:fits?amount((4-Math.PI)*r*r):null};
}
function groovePicture(settings){
  const {r,w,fits}=groove(settings);
  const cols=20,rows=24;
  const inset=Array.from({length:cols*rows},(_,i)=>{
    const x=w*(i%cols+.5)/cols,y=6*(Math.floor(i/cols)+.5)/rows;
    const distance=Math.hypot(x-Math.max(r,Math.min(w-r,x)),y-Math.max(r,Math.min(6-r,y)));
    return fits&&distance<=r?empty:wood;
  });
  return colorGrid(inset,cols,'上から見た溝。茶色は削れずに残る木。',6);
}
const molds={plain:[9,8,7,5],deep:[9,7,5,2],lip:[9,6,8,4]};
function form(mold){
  const widths=molds[mold],runs=widths.slice(1).map((n,i)=>Math.abs(widths[i]-n));
  const height=mold==='plain'?0.5:1.7;
  const length=widths.at(-1)+2*runs.reduce((sum,n)=>sum+Math.hypot(n/2,height),0);
  return {widths,averageThickness:amount(2*widths[0]/length),releasable:widths.every((n,i)=>i===0||n<=widths[i-1])};
}
function formPicture({mold}){
  const {widths}=form(mold);
  const cells=[...widths].reverse().flatMap(width=>Array.from({length:9},(_,x)=>Math.abs(x-4)+.5<=width/2?blue:empty));
  return colorGrid(cells,9,'型を横から切った図。青は型の断面。',13);
}
const methods=changingConditions([
  measurement('中に細い通り道がある飾り台を、下から一段ずつ重ねます。台の向きで足場がない所が変わるか見ましょう。支えを入れた場合は、横に口を開けると外から取り出せるかも試します。',
    [['orientation','飾り台の向き',{flat:'台を寝かせる',side:'横に立てる'}],['support','通り道の下の支え',{none:'支えを入れない',add:'支えを入れる'}],
      ['access','外側から通り道へ',{closed:'横に口を開けない',open:'横に口を開けておく'}]],settings=>{
      const {overhang,stranded}=buildLayers(settings);
      return [['真下に足場がない所',overhang+'か所'],['通り道の中に残る支え',stranded+'か所'],
        ['次に確かめること',settings.support==='none'&&overhang?'天井を作る時にたわまないか':stranded?'閉じた部分から支えを取り出せるか':'層どうしが十分にくっつくか']];
    },[{orientation:'flat',support:'none',access:'closed'},{orientation:'flat',support:'add',access:'closed'},
      {orientation:'side',support:'add',access:'closed'},{orientation:'flat',support:'add',access:'open'}],
    settings=>{
      const {width,cells}=buildLayers(settings);
      return colorGrid(cells.map(cell=>cell==='#'?wood:cell==='s'?red:empty),width,'断面の茶色は材料、赤はあとで外す支え。',15);
    }),
  measurement('木の台に、上から丸い刃を当てて四角い溝を削ります。幅の狭い溝に刃が入るかを調べ、刃の太さで角に残る木がどう変わるか比べましょう。',
    [cutter,['width','溝の幅',{6:'6 mm',3:'3 mm'}]],settings=>{
      const {fits,remainder}=groove(settings);
      return [['溝へ刃が入るか',fits?'入る':'刃が壁に当たる'],['四隅に残る木の面積',remainder===null?'刃が入らない':remainder+' mm²']];
    },[{radius:2,width:6},{radius:2,width:3},{radius:1,width:3}],groovePicture),
  measurement('厚さ2 mmの板を型に沿わせて、薄い覆いを作ります。浅い型、深い型、途中で横に張り出す型を比べ、上へ引き抜けるかと、伸ばした板の厚さの目安を見ましょう。',
    [['mold','覆いに使う型',{plain:'浅くなだらかな型',deep:'深い型',lip:'途中に張り出しのある型'}]],({mold})=>{
      const {averageThickness,releasable}=form(mold);
      return [['伸びた板の平均の厚さの目安',averageThickness+' mm'],['上へ引き抜けるか',releasable?'引き抜ける':'途中の張り出しに引っかかる']];
    },[{mold:'plain'},{mold:'deep'},{mold:'lip'}],formPicture),
]);

export const workshopFabricationExperiments={
  'workshop-rotate-and-place-an-instance-without-copying-its-cad-shape':placed,
  'workshop-plan-a-token-tray-prototype-and-reconcile-its-cost-and-time':trialPiece,
  'workshop-choose-which-shapes-to-build-by-layering-cutting-or-forming':methods,
};
