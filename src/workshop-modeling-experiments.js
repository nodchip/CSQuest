import {changingConditions,measurement} from './workshop-measurements.js';
import {colorGrid} from './workshop-graphics-experiments.js';
import {board} from './workshop-shape-experiments.js';
import {tessCross} from './tessellation.js';

const smooth = value => Number(value.toFixed(3));
const sky=[109,183,220], amber=[247,198,92], dim=[38,53,69], red=[204,110,91];
const trans = ([x,y])=>[16+17*x,75-17*y];
const location=([x,y])=>'（'+x+'、'+y+'）';
const floor=[[0,0],[4,0]];
function rod(x){return [[x,-1],[x,3]];}
const under=x=>[Math.max(floor[0][0],Math.min(floor[1][0],x)),0];
const cross=['rod','棒を置く場所',{'2':'目盛り2','5':'目盛り5'}];
const extend=['extend','床の印',{no:'印の端まで',yes:'右へ延ばす'}];
const floorPath=extended=>extended==='yes'?[floor[0],[6,0]]:floor;
const overlapStart = ({start})=>Math.max(floor[0][0],Number(start));
const overlapEnd = ({start})=>Math.min(floor[1][0],Number(start)+4);
const segments=changingConditions([
  measurement('床には目盛り0から4まで線を引きました。木の棒を目盛り2と5に立て、線が棒に届くか試しましょう。線を延ばした場合も比べます。',
    [cross,extend],({rod,extend})=>{
      const x=Number(rod),hit=x<=floorPath(extend)[1][0];
      return [['線と棒が交わる場所',hit?location([x,0]):'交わらない']];
    },[{rod:2,extend:'no'},{rod:5,extend:'no'},{rod:5,extend:'yes'}],({rod:spot,extend})=>{
      const x=Number(spot),hit=x<=floorPath(extend)[1][0];
      return board({paths:[floorPath(extend),rod(x)],dots:hit?[{point:[x,0]}]:[]},trans,'床の線と立てた棒。青い印は二つが交わる場所。');
    }),
  measurement('札から床の印に最も近い場所を探します。札を移し、真下にもう印がない場合に、どこが一番近くなるか比べましょう。',
    [['card','札を置く場所',{'2':'印の真上','5':'印の端より右'}]],({card})=>{
      const x=Number(card),closest=under(x);
      return [['札に一番近い場所',location(closest)],['札までの距離',smooth(Math.hypot(x-closest[0],2))]];
    },[{card:2},{card:5}],({card})=>{
      const x=Number(card),closest=under(x);
      return board({paths:[floor,[closest,[x,2]]],dots:[{point:closest}]},trans,'札から床の印までの最短の道。青い印は床の印の上で一番近い場所。');
    }),
  measurement('棒を床の印と同じ向きに寝かせ、左の端を目盛り2、4、5に移します。長い区間が重なる場合、端だけが触れる場合、離れる場合を比べましょう。',
    [['start','棒の左端',{'2':'目盛り2','4':'目盛り4','5':'目盛り5'}]],options=>{
      const left=overlapStart(options),right=overlapEnd(options);
      return [['接する範囲',left<right?left+'から'+right:left===right?'目盛り'+left+'だけ':'なし'],
        ['重なる長さ',Math.max(0,right-left)]];
    },[{start:2},{start:4},{start:5}],options=>{
      const left=overlapStart(options),right=overlapEnd(options),start=Number(options.start);
      return board({paths:[floor.map(([x])=>[x*.72,2]),[[start*.72,1],[(start+4)*.72,1]]],
        dots:left<=right?[{point:[left*.72,1.5]},{point:[right*.72,1.5]}]:[]},
        trans,'上が床の印、下が棒。青い印の間が重なる。');
    }),
]);

const quad=[[0,0],[1,0],[1,1],[0,1]];
const cuts={meet:[[0,1,2],[0,2,3]],cross:[[0,1,2],[1,2,3]],single:[[0,1,2]]};
function coverage(cut){
  const triangles=cuts[cut].map(face=>face.map(i=>quad[i]));
  return Array.from({length:256},(_,i)=>{
    const p=[(i%16+.25)/16,(Math.floor(i/16)+.5)/16];
    return triangles.filter(([a,b,c])=>tessCross(a,b,p)>=0&&tessCross(b,c,p)>=0&&tessCross(c,a,p)>=0).length;
  });
}
const corners=[[0,0,0],[1,0,0],[1,1,0],[0,1,0],[0,0,1],[1,0,1],[1,1,1],[0,1,1]];
const sides=[[0,3,2,1],[0,1,5,4],[1,2,6,5],[2,3,7,6],[3,0,4,7],[4,5,6,7]];
function cube(join) {
  const triangles=sides.flatMap((side,face)=>cuts.meet.map(indices =>
    indices.map(index=>join==='share'?side[index]:face*4+index)));
  const vertices=new Set(triangles.flat()), edges=new Map();
  for(const triangle of triangles){
    for(let i=0;i<3;i++){
      const edge=[triangle[i],triangle[(i+1)%3]].sort((a,b)=>a-b).join(',');
      edges.set(edge,(edges.get(edge)??0)+1);
    }
  }
  return {vertices:vertices.size,edges:edges.size,triangles:triangles.length,open:[...edges.values()].filter(count=>count===1).length};
}
const turn=({order})=>{
  const [a,b,c]=(order==='outer'?[4,5,6]:[4,6,5]).map(i=>corners[i]);
  return tessCross(a,b,c);
};
const cubeProjection=([x,y,z])=>[45+36*x-15*y,74-15*x-13*y-32*z];
const facePaths=sides.flatMap(side=>cuts.meet.map(indices=>{
  const polygon=indices.map(i=>corners[side[i]]);
  return [...polygon,polygon[0]];
}));
const tessellate=changingConditions([
  measurement('四角い枠を三角の板でふさぎます。対角線が同じ二枚、対角線がずれた二枚、一枚だけを試し、穴や重なりを確かめましょう。',
    [['cut','三角の板',{meet:'同じ対角線で二枚を合わせる',cross:'違う対角線の二枚を置く',single:'一枚だけ置く'}]],({cut})=>{
      const counts=coverage(cut);
      return [['すき間の目印',counts.filter(count=>count===0).length],['重なった目印',counts.filter(count=>count>1).length]];
    },[{cut:'meet'},{cut:'cross'},{cut:'single'}],({cut})=>
      colorGrid(coverage(cut).map(count=>count===0?dim:count===1?amber:red),16,'黄色は板一枚、赤は重なり、暗いところはすき間。',6)),
  measurement('六つの面を組みます。同じ場所にある角の印を面ごとに別々に持つ場合と、すべての面が同じ角の印を使う場合を比べましょう。',
    [['join','面の角の印',{apart:'面ごとに別の印を使う',share:'同じ場所は一つの印にまとめる'}]],({join})=>{
      const result=cube(join);
      return [['角の印',result.vertices],['結んだ辺',result.edges],['三角形',result.triangles],['隣とつながらない辺',result.open]];
    },[{join:'apart'},{join:'share'}],({join})=>board({paths:facePaths,
      dots:join==='share'?corners.map(point=>({point})):[]},cubeProjection,'組んだ立方体。角の印を共有したときは青く示す。')),
  measurement('上の板に、表がどちらか分かる矢を付けます。三つの角をたどる向きを逆にすると、矢は上と下のどちらを向くでしょう。',
    [['order','角をたどる順',{outer:'上から見て反時計回り',inner:'上から見て時計回り'}]],options=>
      [['上の板の表が向く方',turn(options)>0?'上へ。外を向いている':'下へ。内を向いている']],
    [{order:'outer'},{order:'inner'}],options=>board({paths:[...facePaths,[[.5,.5,1],[.5,.5,1+turn(options)*.42]]],
      dots:[{point:[.5,.5,1+turn(options)*.42]}]},cubeProjection,'上の面から伸びる線の先が、面の表が向く方。')),
]);

const polygon=(sides,radius)=>Array.from({length:sides+1},(_,i)=>{
  const angle=i/sides*Math.PI*2;
  return [radius*Math.cos(angle),radius*Math.sin(angle)];
});
const sidesFor=detail=>detail==='coarse'?8:24;
const radiusFor=distance=>distance==='near'?66:9.9;
const error=(sides,radius)=>radius*(1-Math.cos(Math.PI/sides));
const angleScale=detail=>polygon(sidesFor(detail),1);
const density=['size','一辺の区画',{'16':'16区画','32':'32区画'}];
const formats={surface:'表面の面を保存する',volume:'中まで区画に分ける',rule:'繰り返す作り方を保存する'};
function budget({method,detail}) {
  const sides=sidesFor(detail);
  const faces=2*sides;
  // Count records and work for the walls of a single section of the tower.
  // The grid is inspected before drawing the outside walls.
  const sections={surface:faces,volume:16**3,rule:[sides,1,1,0].length};
  const examined={surface:0,volume:sections.volume,rule:faces};
  return {stored:sections[method],generated:examined[method],faces};
}
const model=changingConditions([
  measurement('丸い塔の輪郭を直線で描きます。近くでは細かい輪郭が見えます。遠くに離れると、少ない線でも本来の輪郭から一目盛り以内に収まるか、描いてみましょう。',
    [['distance','塔を見る場所',{near:'近く',far:'遠く'}],['detail','輪郭に使う線',{coarse:'少ない線',fine:'細かい線'}]],({distance,detail})=>{
      const sides=sidesFor(detail),pixels=error(sides,radiusFor(distance));
      return [['使った辺',sides],['輪郭がずれる幅',smooth(pixels)],['一目盛りに収まるか',pixels<=1?'収まる':'収まらない']];
    },[{distance:'near',detail:'coarse'},{distance:'near',detail:'fine'},{distance:'far',detail:'coarse'}],({distance,detail})=>
      board({paths:[angleScale(detail)]},([x,y])=>[70+x*radiusFor(distance)*.65,48+y*radiusFor(distance)*.65],
        '選んだ本数の直線で描いた塔の輪郭。')),
  measurement('一辺の区画を倍に細かくします。平らな一面を三角形で張る場合と、中まで同じ細かさで仕切る場合で、記録の数を比べましょう。',
    [density],({size})=>[['表面を張る三角形',2*Number(size)**2],['中まで数えた区画',Number(size)**3]],
    [{size:16},{size:32}],({size})=>{
      const n=Number(size)/2;
      return colorGrid(Array.from({length:n*n},(_,i)=>(i+Math.floor(i/n))%2?sky:dim),n,
        '面の区切り方。中まで仕切る場合、奥にも同じ数の区画が続く。',size==='16'?12:6);
    }),
  measurement('塔の壁を、面の記録、中までの区画、繰り返す作り方の三通りから用意します。細かさをそろえて三通りを比べたあと、繰り返して作る場合の細かさを変えてみましょう。',
    [['method','用意する記録',formats],['detail','塔の壁',{fine:'細かい壁',coarse:'大まかな壁'}]],settings=>{
      const {stored,generated,faces}=budget(settings);
      return [['届ける記録',stored],['届いてから調べる項目',generated],['描く面',faces]];
    },[{method:'surface',detail:'fine'},{method:'volume',detail:'fine'},{method:'rule',detail:'fine'},{method:'rule',detail:'coarse'}],settings=>{
      const {stored,generated}=budget(settings);
      return colorGrid([stored,generated].flatMap(value=>Array.from({length:12},(_,i)=>i<Math.ceil(Math.log2(value+1))?amber:dim)),
        12,'上は届ける記録、下は届いてから調べる項目。量の差を縮めて表示。',12);
    }),
]);
export const workshopModelingExperiments = {
  'workshop-find-segment-crossings-and-nearest-points-on-the-workshop-floor':segments,
  'workshop-tessellate-six-faces-and-orient-the-triangles-outwards':tessellate,
  'workshop-choose-mesh-detail-from-screen-error-and-compare-modeling-costs':model,
};
