import {changingConditions,measurement} from './workshop-measurements.js';
import {workshopCanvasPicture as picture} from './workshop-observation-charts-experiments.js';

const gap={narrow:1.5,wide:2.5};
const atlas=measurement('隣の部屋へ続く二つの戸口があります。人形の胴は二目盛りの幅です。部屋のつながりだけを記した地図と、戸口の広さも読める地図を替えて、通り抜けられるか確かめよう。',
  [['map','借りる見取り図',{links:'部屋のつながり',grid:'一目盛りずつ区切った地図',measure:'戸口の端の位置が分かる地図'}],
    ['door','調べる戸口',{narrow:'狭い戸口',wide:'広い戸口'}]],
  ({map,door})=>{
    const size=gap[door];
    const cleared=map==='grid'?Math.floor(size):size;
    return [['隣の部屋', '戸口でつながっている'],['地図で確かめた通れる幅',map==='links'?'幅の記録がない':cleared+'目盛り'],
      ['胴が通れるか',map==='links'?'この地図からは分からない':cleared>=2?'通れる':'通れない']];
  },
  [{map:'links',door:'narrow'},{map:'grid',door:'narrow'},{map:'measure',door:'wide'}],
  ({map,door})=>picture('地図に書かれた戸口の幅',ctx=>{
    const width=map==='links'?110:(map==='grid'?Math.floor(gap[door]):gap[door])*52;
    ctx.fillStyle='#a9c5b1';ctx.fillRect(33,57,115,65);ctx.fillRect(209,57,115,65);
    ctx.fillStyle='#c9a878';ctx.fillRect(178-width/2,88,width,23);
    ctx.fillStyle='#274337';ctx.fillText(map==='links'?'戸口でつながる':'戸口の幅を測る',99,45);
  }));

const shelf=[2,1];
const equal=(a,b)=>a[0]===b[0]&&a[1]===b[1];
const key=point=>point.join(',');
function body([x,y],direction){
  return [[x,y],direction==='east'?[x+1,y]:[x,y+1]];
}
const footprint=measurement('人形の軸は同じマスに置いたまま、胴を東と北に向けます。軸が棚に当たらなくても、胴の先まで通れるか見よう。',
  [['direction','人形の向き',{east:'東に向ける',north:'北に向ける'}]],
  ({direction})=>{
    const spots=body([1,1],direction);
    return [['人形が占めるマス',spots.map(point=>'（'+key(point)+'）').join('と')],
      ['棚',spots.some(point=>equal(point,shelf))?'胴の先が当たる':'胴は当たらない']];
  },
  [{direction:'east'},{direction:'north'}]);

const steps=[[0,-1],[0,1],[1,0],[-1,0]];
function visit(mode){
  const start=[0,1],end=[3,1];
  const paths=[[start]],seen=new Set([key(start)]);
  for(const path of paths){
    const last=path.at(-1);
    if(equal(last,end))return path;
    for(const [dx,dy] of steps){
      const point=[last[0]+dx,last[1]+dy];
      const occupied=mode==='pivot'?[point]:body(point,'north');
      if(seen.has(key(point))||occupied.some(([x,y])=>x<0||x>3||y<0||y>3||equal([x,y],shelf)))continue;
      seen.add(key(point));paths.push([...path,point]);
    }
  }
  return [];
}
const plan=measurement('棚をよけて東の戸口へ行きます。人形は北を向いたまま一マスずつ動きます。軸だけが通れるマスを近い順に調べる場合と、胴の先まで調べる場合を比べよう。',
  [['mode','通れるか調べる場所',{pivot:'軸のマスだけ',whole:'胴が占める二マス'}]],
  ({mode})=>{
    const path=visit(mode);
    return [['軸が通ったマス',path.map(point=>'（'+key(point)+'）').join(' → ')],['戸口まで',(path.length-1)+'歩'],
      ['胴と棚',path.some(point=>body(point,'north').some(cell=>equal(cell,shelf)))?'途中で胴が棚に当たる':'最後まで当たらない']];
  },
  [{mode:'pivot'},{mode:'whole'}]);

const spin=([x,y,...z],turn)=>turn==='none'?[x,y,...z]:turn==='left'?[-y,x,...z]:[y,-x,...z];
const add=(point,origin)=>point.map((value,i)=>value+origin[i]);
const print=point=>'（'+point.join('・')+'）';
const turns=['turn','人形の向き',{none:'見取り図と同じ',left:'左へ直角',right:'右へ直角'}];
const floor=measurement('人形は粉ひき場の見取り図の（3・2）にいます。人形から見て右へ一目盛りに灯があります。人形の向きを変え、見取り図のどこに灯の印を付けるか試そう。',
  [turns],
  ({turn})=>{
    const offset=spin([1,0],turn),world=add(offset,[3,2]);
    return [['向きを合わせた分',print(offset)],['見取り図に写した灯',print(world)]];
  },
  [{turn:'none'},{turn:'left'},{turn:'right'}],
  ({turn})=>picture('粉ひき場の見取り図に写した灯の位置',ctx=>{
    const world=add(spin([1,0],turn),[3,2]);
    const x=43+world[0]*54,y=173-world[1]*41;
    ctx.fillStyle='#a5c1ad';ctx.fillRect(39,23,271,120);
    ctx.strokeStyle='#736650';ctx.beginPath();ctx.moveTo(205,91);ctx.lineTo(x,y);ctx.stroke();
    ctx.fillStyle='#d4a360';ctx.fillRect(x-12,y-10,24,20);
    ctx.fillStyle='#274337';ctx.fillText(print(world),x-17,y+28);
  }));

const heights=measurement('今度は高い棚の灯を写します。人形は（2・5・1）、人形から見た灯は（1・2・3）です。上下の軸のまわりに向きを変えたとき、灯の高さも変わるか見よう。',
  [turns],
  ({turn})=>{
    const offset=spin([1,2,3],turn);
    return [['向きを合わせた灯',print(offset)],['見取り図に写した灯',print(add(offset,[2,5,1]))]];
  },
  [{turn:'none'},{turn:'left'},{turn:'right'}]);

const reverse=measurement('粉ひき場の見取り図で灯は（0・6・4）、人形は（2・5・1）にいます。人形は左へ直角に向いています。地図から人形の目盛りに戻すとき、向きを戻す順を替えて比べよう。',
  [['order','先に取り消すもの',{offset:'人形のいる場所のずれ',rotation:'人形の向き'}]],
  ({order})=>{
    const world=[0,6,4],negative=[-2,-5,-1];
    const first=order==='offset'?add(world,negative):spin(world,'right');
    const local=order==='offset'?spin(first,'right'):add(first,negative);
    return [['最初の作業のあと',print(first)],['人形から見た灯',print(local)]];
  },
  [{order:'offset'},{order:'rotation'}]);

export const workshopCartMapsAndLanternFramesExperiments={
  'workshop-choose-a-world-map-and-plan-for-the-whole-body':changingConditions([atlas,footprint,plan]),
  'workshop-move-a-lantern-between-body-and-workshop-coordinate-frames':changingConditions([floor,heights,reverse]),
};
