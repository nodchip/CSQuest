import {playEvents} from './workshop-measurements.js';
import {workshopCanvasPicture} from './workshop-observation-charts-experiments.js';

const triangle={
  prompt:'三角の飾りを水平に置いたよ。糸先を輪郭の内側に合わせてすき間を測ろう。同じ位置で糸先だけを上げたときと、輪郭の外へ移したときも測ってね。',
  controls:{inside:'輪郭の内側に糸先を戻す',raise:'その場で糸先を0.1上げる',outside:'飾りと同じ高さで輪郭の外へ移す',measure:'輪郭と糸先の高さを調べる'},
  start:()=>({point:[0.5,0.5,0],result:null}),
  send(s,action){
    if(action!=='measure'){
      const [x,y,z]=s.point;
      const positions={inside:[0.5,0.5,0],raise:[x,y,z+0.1],outside:[1.5,1,0]};
      return {point:positions[action],result:null,note:'糸先を動かした。'};
    }
    // The triangular decoration has vertices (0,0), (2,0), (0,2) at height 0.
    const [x,y,height]=s.point;
    const inside=x>=0&&y>=0&&x+y<=2;
    return {...s,result:{inside,height,contact:inside&&height===0},note:'真上から見た位置と、飾りから糸先までの高さを測った。'};
  },
  read(s){
    const {result:r}=s;
    return [['糸先の高さ',s.point[2].toFixed(1)],['輪郭',r?(r.inside?'内側':'外側'):'未確認'],
      ['高さのすき間',r?r.height.toFixed(1):'未確認'],['接触',r?(r.contact?'触れた':'離れている'):'未確認']];
  },
  checks:{'輪郭の内側で糸先を飾りに当てる':s=>s.result?.contact,
    '上からは重なっても高さにすき間があると確かめる':s=>s.result?.inside&&s.result.height===0.1,
    '高さを合わせて輪郭の外で測る':s=>s.result&&!s.result.inside&&s.result.height===0},
};

const edges={
  prompt:'真上から見ると二本の糸が十字に重なります。二本の間を測り、次に高さをそろえよう。高さをそろえたまま縦の糸を縮め、十字の真ん中に届かないときも測ってね。',
  controls:{lower:'縦の糸を横の糸と同じ高さまで下ろす',lift:'縦の糸を横の糸より0.2高くする',
    shorten:'縦の糸を真ん中の0.5手前まで縮める',stretch:'縦の糸を真ん中の先まで伸ばす',measure:'二本の間が最も近い所を測る'},
  start:()=>({height:0.2,end:1,gap:null}),
  send(s,a){
    if(a==='measure'){
      // The fixed line crosses y=0. The second spans [-1, end] at x=0.
      return {...s,gap:Math.hypot(Math.max(0,-s.end),s.height),note:'糸同士が最も近い所で測った。'};
    }
    const changes={lower:{height:0},lift:{height:0.2},shorten:{end:-0.5},stretch:{end:1}};
    return {...s,...changes[a],gap:null,note:'縦の糸を動かした。間を測ってみよう。'};
  },
  read:s=>[['真上から',s.end>=0?'十字に重なる':'縦の糸が横の糸に届かない'],
    ['高さの差',s.height.toFixed(1)],['すき間',s.gap===null?'未確認':String(Number(s.gap.toFixed(2)))],
    ['接触',s.gap===null?'未確認':s.gap===0?'触れた':'離れている']],
  draw:s=>workshopCanvasPicture('左は真上から、右は横から見た図。縦の糸を縮めたり高さを変えたりすると、二つの図に違う変化が出ます。',ctx=>{
    const {width,height}=ctx.canvas;
    const line=(x1,y1,x2,y2,color)=>{
      ctx.strokeStyle=color;
      ctx.lineWidth=4;
      ctx.beginPath();
      ctx.moveTo(x1,y1);
      ctx.lineTo(x2,y2);
      ctx.stroke();
    };
    const top=width/4,side=width*3/4,mid=height/2;
    const scale=Math.min(width/8,height/4);
    line(top-scale,mid,top+scale,mid,'#243b4f');
    line(top,mid+scale,top,mid-s.end*scale,'#a13e1c');
    line(side-scale,mid,side+scale,mid,'#243b4f');
    ctx.fillStyle='#a13e1c';
    ctx.beginPath();
    ctx.arc(side,mid-s.height*scale,4,0,2*Math.PI);
    ctx.fill();
  }),
  checks:{'十字に見えても二本が離れていると確かめる':s=>s.gap===0.2&&s.end===1,
    '高さをそろえて二本を触れさせる':s=>s.gap===0,
    '高さをそろえても短い糸が届かないと確かめる':s=>s.gap===0.5&&s.height===0},
};

const pushLabel={1:'右',[-1]:'左'};
const placements={above:1,middle:0,below:-1};
const placeLabel={above:'真ん中の上',middle:'真ん中',below:'真ん中の下'};
function lantern(offset){
  return {
    prompt:offset?'同じ強さで右へ押します。押す所を上、下、真ん中に変え、進む速さと回る向きを比べよう。':'まず真ん中を右にひと押ししよう。押す強さを二倍にしたときと、強さを保って左に押したときも比べてね。',
    controls:{...(offset?{above:'真ん中より上に手を置く',below:'真ん中より下に手を置く',middle:'真ん中に手を戻す'}:
      {light:'軽く押すよう力を加減する',strong:'二倍の強さで押すよう力を込める',right:'右に押す向きに構える',left:'左に押す向きに構える'}),
      push:'止まったランタンをひと押しする'},
    start:()=>({place:offset?'above':'middle',direction:1,strength:2,result:null}),
    send(s,a){
      if(a==='push'){
        const impulse=s.direction*s.strength;
        const torque=-placements[s.place]*impulse;
        return {...s,result:{speed:impulse/2,torque},note:'滑り出したランタンの進み方と回り方を測った。'};
      }
      const changes={...Object.fromEntries(Object.keys(placements).map(place=>[place,{place}])),
        light:{strength:2},strong:{strength:4},right:{direction:1},left:{direction:-1}};
      return {...s,...changes[a],result:null,note:'ランタンを止め、次のひと押しに備えた。'};
    },
    read(s){
      const r=s.result;
      return [['手を置く所',placeLabel[s.place]],['押す向き',pushLabel[s.direction]],['押す強さ',s.strength===2?'軽く':'二倍'],
        ['進む速さ',r?(r.speed>0?'右':'左')+'へ'+Math.abs(r.speed):'未確認'],
        ['回る速さ',r?r.torque===0?'回らない':(r.torque<0?'時計回り':'反時計回り')+' '+Math.abs(r.torque)+'/3':'未確認']];
    },
    draw:s=>s.result?workshopCanvasPicture('左は押す前、右は押した直後から少し経ったところ。灯りの向きと、台の目印からどちらへ進んだかを比べます。',ctx=>{
      const {width,height}=ctx.canvas;
      const {speed,torque}=s.result;
      const center=height/2;
      const scale=Math.min(width/18,height/10);
      const at=width*3/4+speed*scale;
      ctx.fillStyle='#b0a38a';
      ctx.fillRect(width*3/4-1,center+24,2,8);
      for(const [x,angle] of [[width/4,0],[at,-torque/6]]){
        ctx.save();
        ctx.translate(x,center);
        ctx.rotate(angle);
        ctx.fillStyle='#d09836';
        ctx.beginPath();
        ctx.moveTo(-8,0);
        ctx.lineTo(-20,-14);
        ctx.lineTo(-20,14);
        ctx.closePath();
        ctx.fill();
        ctx.fillStyle='#243b4f';
        ctx.fillRect(-8,-12,16,24);
        ctx.restore();
      }
    }):undefined,
    checks:offset?{'真ん中より上を押し、時計回りを記す':s=>s.result?.torque===-2,
      '真ん中より下を押し、反時計回りを記す':s=>s.result?.torque===2,
      '真ん中を押し、灯りの向きを保つ':s=>s.result?.torque===0}:
      {'右へ軽く押し、速さを記す':s=>s.result?.speed===1,
        '右へ二倍の強さで押し、速さの変化を記す':s=>s.result?.speed===2,
        '左へ二倍の強さで押し、進む向きの変化を記す':s=>s.result?.speed===-2},
  };
}

export const workshopLinesAndLanternExperiments={
  'workshop-see-whether-a-point-or-two-edges-really-touch-in-three-dimensions':playEvents([triangle,edges]),
  'workshop-move-a-rigid-lantern-and-calculate-its-twist':playEvents([lantern(false),lantern(true)]),
};
