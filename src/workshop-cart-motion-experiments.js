import {changingConditions,measurement} from './workshop-measurements.js';
import {workshopCanvasPicture as picture} from './workshop-observation-charts-experiments.js';

const pathOptions=[['path','通る道',{direct:'棚の間をまっすぐ',around:'棚の手前から回る'}],
  ['pace','着くまでの時間',{1:'1秒',3:'3秒'}]];
const shelf={left:131,right:189,top:70,bottom:109};
const route=row=>row.path==='direct'?[[30,90],[290,90]]:[[30,90],[98,46],[222,46],[290,90]];
function strikesShelf(row){
  return route(row).slice(1).some(([x,y],index)=>{
    const [startX,startY]=route(row)[index];
    const left=Math.max(startX,shelf.left-8),right=Math.min(x,shelf.right+8);
    if(left>right)return false;
    const heights=[left,right].map(at=>startY+(at-startX)*(y-startY)/(x-startX));
    return Math.min(...heights)<=shelf.bottom+8&&Math.max(...heights)>=shelf.top-8;
  });
}
const paths=measurement('棚の向こうへ荷を届けます。まっすぐな道と回り道を試そう。まっすぐな道をゆっくり進んだ場合も、棚に当たるか確かめてね。',
  pathOptions,row=>[['着くまでの時間',row.pace+'秒'],['荷車',strikesShelf(row)?'棚に当たる':'棚をよけて着く']],
  [{path:'direct',pace:1},{path:'direct',pace:3},{path:'around',pace:3}],
  row=>picture('棚と、荷車が通る線',ctx=>{
    ctx.fillStyle='#e3dbc5';ctx.fillRect(shelf.left,shelf.top,shelf.right-shelf.left,shelf.bottom-shelf.top);
    ctx.fillStyle='#29483c';ctx.fillText('棚',153,107);
    ctx.strokeStyle=strikesShelf(row)?'#974e36':'#487967';
    ctx.lineWidth=4;ctx.beginPath();
    for(const [i,[x,y]] of route(row).entries()) {
      if(i===0)ctx.moveTo(x,y);else ctx.lineTo(x,y);
    }
    ctx.stroke();
    ctx.fillText(strikesShelf(row)?'棚に当たる':'棚をよけて着く',103,151);
  }));
const duration=['time','着くまでの時間',{1:'1秒',2:'2秒',3:'3秒'}];
const round=n=>Number(n.toFixed(2));
function drive(row,limit){
  const time=Number(row.time);
  const speed=1.5/time,acceleration=6/(time*time);
  return [['途中で一番速いとき',round(speed)],['速さが一番大きく変わるとき',round(acceleration)],
    ['荷車',speed>1||acceleration>limit?'約束の範囲を超えた':'約束の範囲で着いた']];
}
const time=measurement('棚をよける道を使います。荷車は出発と到着で止まります。道に沿う速さを1以下、速さの変わり方を2以下にできる、一番短い時間を探そう。',
  [duration],row=>drive(row,2),[{time:1},{time:2},{time:3}]);
const heavy=measurement('今度は重くて傾きやすい品を運びます。速さの変わり方は1以下です。同じ道を2秒で通ったときと、3秒かけたときを比べてね。',
  [duration],row=>drive(row,1),[{time:2},{time:3}]);
const travel=changingConditions([paths,time,heavy]);

function margin(row){
  const seen={corner:1.5,open:2.5}[row.view];
  const stop={dry:1,wet:1.75}[row.surface];
  return {seen,stop,need:stop+1};
}
const approach=measurement('市場の角をまねた工房の模型です。荷車は、止まるまでに使う距離に加えて1 mの空きを残します。角で見える長さと、床がぬれたときに止まるまでの距離を比べよう。',
  [['view','先の見通し',{corner:'角で1.5 m見える',open:'広い道で2.5 m見える'}],
    ['surface','道の表面',{dry:'乾いている',wet:'ぬれている'}]],
  row=>{
    const {seen,stop,need}=margin(row);
    return [['確認できる距離',seen+' m'],['止まるまでに使う距離',stop+' m'],['空きも合わせた必要な距離',need+' m'],
      ['荷車',seen>=need?'見通しの条件を満たした':'手前で待つ']];
  },
  [{view:'corner',surface:'dry'},{view:'open',surface:'dry'},{view:'open',surface:'wet'}],
  row=>picture('見える距離と、荷車に必要な距離',ctx=>{
    const {seen,need}=margin(row);
    ctx.fillStyle='#c6decf';ctx.fillRect(31,43,seen*90,24);
    ctx.fillStyle='#e7bb95';ctx.fillRect(31,91,need*90,24);
    ctx.fillStyle='#29483c';
    ctx.fillText('見える '+seen+' m',35,60);
    ctx.fillText('必要 '+need+' m',35,108);
  }));
const clearance=measurement('角を抜けた先には、人も通ります。通り道が狭くなったり、見る道具が止まったりしても、荷車は道をふさがない所で待ちます。係が手元の札で止めた場合も、立て札で理由を確かめよう。',
  [['observation','道の様子',{open:'人が歩く幅も見える',crowded:'人が集まって幅が狭い',failed:'見る道具が止まった'}],
    ['keeper','係の指示',{auto:'状況を確かめる',pause:'手元の札で止める'}]],
  row=>{
    const reason=row.keeper==='pause'?'係が止めた':row.observation==='failed'?'通り道の様子が分からない':
      row.observation==='crowded'?'歩く人の幅が足りない':null;
    return [['荷車',reason?'よけ場所で待つ':'人の道を空けて進む'],['立て札',reason?reason+'。係に知らせる':'人の道を空けて運びます']];
  },
  [{observation:'open',keeper:'auto'},{observation:'crowded',keeper:'auto'},{observation:'failed',keeper:'auto'},
    {observation:'open',keeper:'pause'}]);
const publicRoad=changingConditions([approach,clearance]);
export const workshopCartMotionExperiments={
  'workshop-keep-a-carts-route-and-smooth-its-timing':travel,
  'workshop-review-clearances-stopping-margins-and-a-safe-pause-for-a-public-service-cart':publicRoad,
};
