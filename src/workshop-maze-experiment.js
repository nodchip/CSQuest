import {changingConditions,measurement} from './workshop-measurements.js';
import {colorGrid} from './workshop-graphics-experiments.js';

const channel=[[4,4],[28,4],[28,20],[50,20],[50,34]];
const shortcut=[channel[0],channel.at(-1)];
const near=([x,y],route,radius)=>route.some(([ax,ay],i)=>{
  if(i===0)return false;
  const [bx,by]=route[i-1],dx=bx-ax,dy=by-ay;
  const t=Math.max(0,Math.min(1,((x-ax)*dx+(y-ay)*dy)/(dx*dx+dy*dy)));
  return (x-ax-t*dx)**2+(y-ay-t*dy)**2<=radius**2;
});
const palette={bare:[163,116,76],groove:[88,68,61],cut:[120,167,127],extra:[225,106,90]};
function cutAt(point,route,radius){
  const groove=near(point,channel,2),cut=near(point,route,radius);
  return cut?(groove?'cut':'extra'):groove?'groove':'bare';
}
function board(route,radius){
  const cells=Array.from({length:60*40},(_,i)=>palette[cutAt([i%60+.5,39.5-Math.floor(i/60)],route,radius)]);
  return colorGrid(cells,60,'緑は溝の中で削る所、赤は溝をはみ出して削る所。',5);
}
function sweptVolume(route,radius){
  let outside=0;
  const steps=4;
  for(let x=0;x<60*steps;x++)for(let y=0;y<40*steps;y++){
    if(cutAt([(x+.5)/steps,(y+.5)/steps],route,radius)==='extra')outside++;
  }
  return outside*2/(steps**2);
}
function follow({origin,ready}){
  let current=[0,0];
  const moves=[];
  for(const point of channel){
    current=origin==='origin'?point:current.map((n,i)=>n+point[i]);
    moves.push(current);
  }
  return {moves,clearance:ready==='high'?2:-2,inside:moves.every(([x,y])=>x<=60&&y<=40)};
}
function compareRecord(record){
  const expected=[['units','mm'],['origin','fixed'],['lift',8],['start',...channel[0]],['lower',4],
    ...channel.slice(1).map(point=>['move',...point,120]),['lift',8],['finish']];
  const reopened=JSON.parse(JSON.stringify(record==='units'?expected.slice(1):expected.filter((_,i)=>i!==5)));
  const working=list=>list.filter(([key])=>key!=='units');
  const a=working(expected),b=working(reopened);
  return {expected,reopened,agrees:JSON.stringify(a)===JSON.stringify(b)};
}
const routeFor=path=>path==='groove'?channel:shortcut;
export const workshopMazeExperiment=changingConditions([
  measurement('木の台に迷路の溝を彫ります。溝に沿う道と、始めの印から終わりの印まで真っすぐ進む道を比べましょう。同じ道でも、刃を太くしたら溝に収まるでしょうか。',
    [['path','刃を動かす道',{groove:'溝に沿って曲がる',straight:'真っすぐ進む'}],
      ['radius','刃の半径',{1:'1 mm',3:'3 mm'}]],({path,radius})=>{
      const volume=sweptVolume(routeFor(path),Number(radius));
      return [['溝の外を削る量の目安',volume+' mm³'],['溝の外を削るか',volume>0?'削る':'削らない']];
    },[{path:'groove',radius:1},{path:'straight',radius:1},{path:'groove',radius:3}],
    ({path,radius})=>board(routeFor(path),Number(radius))),
  measurement('進む先の札には、台の角を基準にした位置が書かれています。そのまま読んだ時と、今いる場所からの距離として足した時を比べます。最初の印へ向かう間、刃が台の上に出ているかも確かめましょう。',
    [['origin','位置の読み方',{origin:'台の角からの位置',previous:'今いる所から進む距離'}],
      ['ready','最初の印に向かうとき',{high:'刃を上げておく',low:'刃を下げたまま'}]],settings=>{
      const {moves,clearance,inside}=follow(settings);
      return [['最後に向かう所',moves.at(-1).join('、')+' mm'],['台の中で進めるか',inside?'進める':'途中で台の外を指す'],
        ['最初の移動で刃が台に触れるか',clearance>0?'触れない':'触れる']];
    },[{origin:'origin',ready:'high'},{origin:'previous',ready:'high'},{origin:'origin',ready:'low'}]),
  measurement('しまった道順を読み直します。工房の目盛りで読むので、単位を伝える札は抜いても通る場所が変わりません。角を曲がる札を一枚抜いた場合も、順と位置が合うか調べましょう。',
    [['record','読み直す道順',{units:'単位を伝える札を抜いた控え',turn:'角を曲がる札を抜いた控え'}]],({record})=>{
      const {expected,reopened,agrees}=compareRecord(record);
      return [['初めの札の枚数',expected.length+'枚'],['読み直した札の枚数',reopened.length+'枚'],
        ['刃を動かす順と行き先',agrees?'元の道順と一致':'元の道順と違う']];
    },[{record:'units'},{record:'turn'}]),
]);
