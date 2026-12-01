import {changingConditions, measurement} from './workshop-measurements.js';
import {colorGrid} from './workshop-graphics-experiments.js';

const rounded = value => Number(value.toFixed(2));
const gold = [246,194,91], blue = [95,183,217], red = [199,107,86], dark = [39,52,68];
function bars(readings, caption) {
  const pixels = readings.flatMap(([value,budget]) => Array.from({length:12},(_,i) =>
    i<Math.ceil(12 * value/budget) ? value<=budget ? blue : red : dark));
  return colorGrid(pixels,12,caption,12);
}
const screen = ['screen','絵の細かさ',{full:'細かな絵',half:'縦と横を半分にする'}];
const pace = ['pace','一秒に絵を替える回数',{'30':'30枚','60':'60枚'}];
function load({screen,pace}) {
  const cells = screen==='full' ? 640*480 : 320*240;
  const frames = Number(pace);
  return {traffic:cells*(4+1)*4*frames,operations:cells*8*frames,interval:1000/frames};
}
const layout = ['layout','色の控えの並び',{close:'同じ列は続けて並べる',spread:'離した棚へ並べる'}];
const marks = ['marks','模様の並べ方',{same:'同じ模様をまとめる',mix:'二つの模様を交互に並べる'}];
function bench({layout,marks}) {
  const positions = layout==='close' ? [0,1,2,3] : [0,4,8,12];
  const patterns = marks==='same' ? ['A','A','A','A'] : ['A','B','A','B'];
  return {fetches:new Set(positions.map(position => Math.floor(position/4))).size,
    turns:new Set(patterns).size};
}
const frame = changingConditions([
  measurement('絵の明かりを塗るため、一つの点につき色の控えを四回読み、結果を一回書きます。絵の細かさと替わる速さを変えて、一秒に運ぶ量を見比べましょう。',
    [screen,pace],settings => [['一秒に運ぶ量',rounded(load(settings).traffic/1e6)+' MB']],
    [{screen:'full',pace:60},{screen:'half',pace:60},{screen:'full',pace:30}],
    settings => bars([[load(settings).traffic,368640000]],'運ぶ量。細かな絵を毎秒60枚描くと右端まで埋まる。')),
  measurement('一つの点の明るさを決めるには八回数えます。絵を一秒に60枚と30枚で替え、一秒に数える回数と、一枚を仕上げる猶予を比べましょう。',
    [screen,pace],settings => {
      const result = load(settings);
      return [['一秒に数える回数',result.operations],['一枚を仕上げる猶予',rounded(result.interval)+' ms']];
    }, [{screen:'full',pace:60},{screen:'full',pace:30}],
    settings => {const result=load(settings);return bars([[result.operations,147456000],[result.interval,1000/30]],
      '上が一秒に数える回数、下が一枚を仕上げる猶予。');}),
  measurement('四つの持ち場で一枚の絵を描きます。色の控えは同じ棚からまとめて運べます。一度に出せる指図は一種類なので、持ち場ごとに模様が違うと順番待ちが起きます。控えと模様の並びを一方ずつ変えてみましょう。',
    [layout,marks],settings => {
      const {fetches,turns}=bench(settings);
      return [['色の控えを棚から運んだ回数',fetches],['持ち場へ指図を出した回数',turns]];
    }, [{layout:'close',marks:'same'},{layout:'spread',marks:'same'},{layout:'close',marks:'mix'}],
    settings => {const {fetches,turns}=bench(settings);return bars([[fetches,4],[turns,2]],'上は棚の読み出し、下は指図の回数。');}),
]);

const boxes = [
  {name:'北の箱',start:2,range:[2,3],objects:[{x:2.5,y:2},{x:5,y:3}]},
  {name:'手前の箱',start:2,range:[-1,1],objects:[{x:2.5,y:1},{x:3,y:0}]},
  {name:'奥の箱',start:5,range:[-1,1],objects:[{x:5.5,y:0},{x:6.5,y:-1}]},
];
function trace({beam,policy,method,move=false}) {
  const y = Number(beam);
  let nearest = Infinity, checked = 0, testedBoxes = 0;
  const visited = [];
  for (const box of boxes) {
    let objects = box.objects;
    if (move && box===boxes[0]) objects = [{...objects[0],y:0},objects[1]];
    const low = move && box===boxes[0] && method==='fresh' ? 0 : box.range[0];
    if (method!=='direct') {
      testedBoxes++;
      if (y<low || y>box.range[1] || (policy==='prune' && box.start>=nearest)) {
        continue;
      }
    }
    visited.push(box.name);
    for (const object of objects) {
      checked++;
      if (object.y===y) nearest = Math.min(nearest,object.x);
    }
  }
  return {nearest,checked,testedBoxes,visited};
}
const distance = value => Number.isFinite(value) ? value : '当たらない';
const tracePicture = (result,caption) => colorGrid(boxes.map(box =>
  result.visited.includes(box.name) ? gold : dark),3,caption,26);
const bounds = changingConditions([
  measurement('光の筋を同じ高さのまま右へ伸ばします。箱に入らなければ、中の置物は調べずにすみます。高さを0と2に変え、どの箱まで調べるか比べましょう。',
    [['beam','光の高さ',{'0':'目盛り0','2':'目盛り2'}]],({beam}) => {
      const result=trace({beam,method:'boxes'});
      return [['中まで調べた箱',result.visited.join('、')],['最初に当たった距離',distance(result.nearest)]];
    }, [{beam:0},{beam:2}],({beam}) => tracePicture(trace({beam,method:'boxes'}),'左から北・手前・奥の箱。明るい箱は中まで調べた箱。')),
  measurement('高さ0で手前の置物に当たったあと、奥の箱がその距離より先にしかないことが分かりました。そこも開ける場合と、そのまま見送る場合で、確かめる置物の数を比べましょう。',
    [['policy','奥の箱の扱い',{keep:'光が入る箱はすべて開ける',prune:'当たった場所より遠ければ見送る'}]],({policy}) => {
      const result=trace({beam:0,policy,method:'boxes'});
      return [['中まで調べた置物',result.checked+'個'],['最初に当たった距離',distance(result.nearest)]];
    }, [{policy:'keep'},{policy:'prune'}],({policy}) => tracePicture(trace({beam:0,policy,method:'boxes'}),
      '左から北・手前・奥の箱。明るい箱は中まで調べた箱。')),
  measurement('北の箱の置物が一つ、光の高さまで落ちました。古い箱の記録を使うと何を見落とすでしょう。置物を直接調べ、箱を広げてから調べた結果とも比べましょう。',
    [['method','置物の探し方',{old:'古い箱の記録を使う',direct:'全部の置物を調べる',fresh:'箱を広げてから探す'}]],({method}) => {
      const result=trace({beam:0,policy:'prune',method,move:true});
      return [['最初に当たった距離',distance(result.nearest)],['調べた箱',result.testedBoxes+'個'],
        ['中まで調べた置物',result.checked+'個'],['調べ直した箱',method==='fresh' ? '1個' : '0個']];
    }, [{method:'old'},{method:'direct'},{method:'fresh'}],({method}) =>
      tracePicture(trace({beam:0,policy:'prune',method,move:true}),'左から北・手前・奥の箱。明るい箱の置物を調べた。')),
]);

const device = ['device','遊ぶ板',{small:'持ち歩く小さな板',hall:'広間の大きな板'}];
const art = ['art','絵札',{rich:'細かな絵札',simple:'小さな絵札'}];
const fit = (used,cap,unit) => used+' / '+cap+unit+(used<=cap ? '（足りる）' : '（不足）');
function stand({device,art}) {
  const small = device==='small';
  const limits = small ? [32,5] : [120,12];
  const used = art==='rich' ? [56,8] : [24,4];
  return {small,limits,used};
}
function delivery({place,signal}) {
  const link=signal==='near' ? {rate:12,trip:28} : {rate:3,trip:100};
  return place==='hall' ? {rate:8,limit:link.rate,delay:link.trip+24} : {rate:0,limit:link.rate,delay:38};
}
const deployment = changingConditions([
  measurement('灯を集める遊びを、広間の大きな板と持ち歩ける小さな板で開きます。絵札の大きさを変え、記録を置く棚と、熱を逃がせる量が足りるか比べましょう。',
    [device,art],settings => {
      const {small,used,limits}=stand(settings);
      return [['記録棚',fit(used[0],limits[0],'目盛り')],['逃がす熱',fit(used[1],limits[1],'目盛り')],
        ['遊び方',small ? '板に触れて選ぶ' : '手元の押し板で選ぶ']];
    }, [{device:'small',art:'rich'},{device:'small',art:'simple'},{device:'hall',art:'rich'}],settings => {
      const {used,limits}=stand(settings);
      return bars(used.map((value,i) => [value,limits[i]]),'上は記録棚、下は熱。赤い帯は上限を超えた項目。');
    }),
  measurement('広間で絵を描いて小さな板へ送り続けるか、小さな板に置いた絵札で手元の絵を描くか選べます。伝書の道が混む日にも、操作してから絵が変わるまでの目安を比べましょう。',
    [['place','絵を描く場所',{local:'遊ぶ人の手元',hall:'広間から絵を送る'}],['signal','伝書の道',{near:'すいている',crowded:'混んでいる'}]],settings => {
      const {rate,limit,delay}=delivery(settings);
      return [['絵を送る量',fit(rate,limit,'目盛り')],['操作から絵が変わるまで',delay+' ms'],
        ['遊びに間に合うか',rate<=limit && delay<=80 ? '間に合う' : '間に合わない']];
    }, [{place:'hall',signal:'near'},{place:'hall',signal:'crowded'},{place:'local',signal:'crowded'}],settings => {
      const {rate,limit,delay}=delivery(settings);
      return bars([[rate,limit],[delay,80]],'上は絵を送る量、下は操作への応答。赤い帯は上限を超えた項目。');
    }),
]);

export const workshopRenderingLimits = {
  'workshop-estimate-the-frame-time-and-memory-traffic-of-a-lantern-shader':frame,
  'workshop-skip-enclosed-objects-that-cannot-be-the-first-ray-hit':bounds,
  'workshop-compare-game-platforms-by-memory-heat-display-and-network-budgets':deployment,
};
