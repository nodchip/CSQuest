import {changingConditions, measurement} from './workshop-measurements.js';
import {colorGrid} from './workshop-graphics-experiments.js';

const dark = [34,47,61], gold = [255,202,96], blue = [103,179,224], slate = [71,92,108];
const number = value => Number(value.toFixed(3));
const position = point => '（' + point.map(number).join('、') + '）';
const strip = (colors, caption) => colorGrid(colors,colors.length,caption,23);
function mapGrid(width,height,paint,caption) {
  return colorGrid(Array.from({length:width * height},(_,i) =>
    paint(i % width,height - 1 - Math.floor(i / width))),width,caption);
}

function hanging({arm,base}) {
  const x = Number(base);
  return {lamp:arm === 'up' ? [x,2] : [x+2,0],flag:[x+1,0]};
}
const windowBounds = [[0,4],[0,3]];
function clipLine(start,end) {
  let enter = 0, exit = 1;
  const delta = end.map((value,i) => value - start[i]);
  for (const [axis,[low,high]] of windowBounds.entries()) {
    if (!delta[axis]) {
      if (start[axis] < low || start[axis] > high) return [];
      continue;
    }
    const crossings = [(low-start[axis])/delta[axis],(high-start[axis])/delta[axis]];
    enter = Math.max(enter,Math.min(...crossings));
    exit = Math.min(exit,Math.max(...crossings));
  }
  return enter <= exit ? [enter,exit].map(t => start.map((value,i) => value + delta[i] * t)) : [];
}
const modelLines = {across:[[-1,1],[5,1]],above:[[-1,4],[5,4]],diagonal:[[-1,0],[5,3]]};
function moveLine(line) {
  return line.map(([x,y]) => [x+1,y]);
}
function lineReadings(line) {
  const [start,end] = line;
  return [['描かれた線',start ? position(start) + ' から ' + position(end) : 'なし'],
    ['窓の外にはみ出す端',line.filter(point => point.some((value,i) =>
      value < windowBounds[i][0] || value > windowBounds[i][1])).length]];
}
function linePicture(line) {
  const points = new Set();
  if (line.length) {
    const [start,end] = line;
    for (let i=0;i<=32;i++) {
      points.add(start.map((value,j) => Math.round(value + (end[j]-value)*i/32)).join(','));
    }
  }
  return mapGrid(8,6,(x,y) => points.has([x-1,y-1].join(',')) ? gold :
    x >= 1 && x <= 5 && y >= 1 && y <= 4 ? slate : dark,'明るい線が描画結果。灰色の範囲が窓の内側。');
}
const order = mode => mode === 'move' ? clipLine(...moveLine(modelLines.across)) : moveLine(clipLine(...modelLines.across));
const windowExperiment = changingConditions([
  measurement('台座に旗を立て、台座の腕に灯をつるしました。台座を動かさずに腕だけを回し、そのあと台座ごと一目盛り動かしましょう。',
    [['arm','腕',{flat:'横に伸ばす',up:'上へ回す'}],['base','台座',{'3':'目盛り3','4':'目盛り4'}]],
    settings => [['灯の位置',position(hanging(settings).lamp)],['旗の位置',position(hanging(settings).flag)]],
    [{arm:'flat',base:3},{arm:'up',base:3},{arm:'up',base:4}],settings => {
      const {lamp,flag} = hanging(settings);
      return mapGrid(7,3,(x,y) => [x,y].join(',') === lamp.join(',') ? gold :
        [x,y].join(',') === flag.join(',') ? blue : dark,'金の印が灯、青い印が旗。');
    }),
  measurement('窓の外から外まで伸びる線を、窓の内側だけに描きます。窓を横切る線、上を通り過ぎる線、斜めの線をそれぞれ通してみましょう。',
    [['line','模型の線',{across:'左右を結ぶ線',above:'窓より上の線',diagonal:'斜めの線'}]],
    ({line}) => lineReadings(clipLine(...modelLines[line])),
    [{line:'across'},{line:'above'},{line:'diagonal'}],({line}) => linePicture(clipLine(...modelLines[line]))),
  measurement('模型を右に一目盛り動かします。動かす前に線を窓の枠で切る場合と、動かしたあとに切る場合を比べ、窓の外に出た端を確かめましょう。',
    [['method','順番',{move:'動かしてから切る',cut:'切ってから動かす'}]],({method}) => lineReadings(order(method)),
    [{method:'move'},{method:'cut'}],({method}) => linePicture(order(method))),
]);

const panels = [{name:'遠い板',depth:5,cells:[1,2],color:blue},
  {name:'窓の後ろの板',depth:-1,cells:[1],color:slate},{name:'近い板',depth:2,cells:[1],color:gold}];
function firstHit(cell,setup) {
  let closest;
  for (const panel of panels) {
    if (panel.depth <= 0 || !panel.cells.includes(cell) || (panel.depth===2 && setup==='far')) continue;
    if (!closest || panel.depth < closest.depth) closest = panel;
  }
  return closest;
}
function coverage() {
  const depths = Array(4).fill(Infinity), colors = Array(4).fill(dark);
  for (const panel of panels) {
    if (panel.depth <= 0) continue;
    for (const cell of panel.cells) if (panel.depth < depths[cell]) {
      depths[cell] = panel.depth;
      colors[cell] = panel.color;
    }
  }
  return colors;
}
const bounceCards = ['wall','miss','miss','wall','miss','miss','wall','miss'];
const stages = {raster:'板の形から塗る',ray:'窓の目盛りから追う',paths:'壁を経由する光も追う'};
function renderPanels({way,hops}) {
  const direct = way === 'raster' ? coverage() : Array.from({length:4},(_,cell) => firstHit(cell,'both')?.color ?? dark);
  const sampled = way === 'paths' ? bounceCards.slice(0,Number(hops)) : [];
  const mean = sampled.length ? sampled.filter(card => card === 'wall').length * 2 / sampled.length : 0;
  const colors = direct.map((color,i) => i===2 ? color.map(value => Math.min(255,value + Math.round(mean*36))) : color);
  return {colors,mean,work:sampled.length};
}
const rays = changingConditions([
  measurement('のぞき窓の前に板が二枚、後ろにも一枚あります。窓の正面に見える板を調べ、手前の板だけを横へよけた場合と比べましょう。',
    [['setup','板',{both:'手前の板を置く',far:'手前の板をよける'}]],({setup}) => {
      const panel = firstHit(1,setup);
      return [['窓から最初に見える板',panel.name],['窓から板までの距離',panel.depth]];
    }, [{setup:'both'},{setup:'far'}],({setup}) => strip(Array.from({length:4},(_,i) =>
      firstHit(i,setup)?.color ?? dark),'窓から見た板。金色が近い板、青色が遠い板。')),
  measurement('灯の光をたどると、窓へ届く筋と脇へそれる筋があります。窓から逆にたどると、どの筋だけを調べることになるでしょう？',
    [['origin','調べ始める場所',{light:'灯',window:'窓の中央'}]],({origin}) => {
      const branches = ['窓の中央へ','脇の壁へ','床へ'];
      const examined = origin === 'window' ? branches.filter(branch => branch === '窓の中央へ') : branches;
      return [['調べた光の筋',examined.join('、')],['中央に届く筋',examined.filter(branch => branch === '窓の中央へ').length]];
    }, [{origin:'light'},{origin:'window'}],({origin}) => strip([gold,origin === 'light' ? blue : dark,origin === 'light' ? blue : dark],
      '左から窓の中央、脇の壁、床へ向かう筋。明るい印が調べた筋。')),
  measurement('同じ窓を、板の形から塗る方法と、窓から目盛りごとに調べる方法で描きます。最後に、壁を跳ね返った光を二筋と八筋追い、遠い板の明るさを比べましょう。',
    [['way','調べ方',stages],['hops','壁の光を調べる回数',{'2':'二筋','8':'八筋'}]],settings => {
      const result = renderPanels(settings);
      return [['壁を経由する筋を調べた回数',result.work],['遠い板に壁から届く光の見積もり',result.mean]];
    }, [{way:'raster'},{way:'ray'},{way:'paths',hops:2},{way:'paths',hops:8}],
    settings => strip(renderPanels(settings).colors,'窓から見た板。壁を経由した光が加わると、右の青い板が明るくなる。')),
]);

function highlight(angle,power) {
  return Math.max(0,Math.cos(angle*Math.PI/180))**power;
}
function polish(finish) {
  const facets = finish === 'smooth' ? [0,0,0] : [-20,0,20];
  return [-40,0,40].map(angle => facets.reduce((sum,tilt) =>
    sum + highlight(angle - 2 * tilt,24),0) / facets.length);
}
function boundary({direction,angle}) {
  const [from,to] = direction==='enter' ? [1,1.5] : [1.5,1];
  const incoming = angle==='gentle' ? 30 : Math.asin(.75)*180/Math.PI;
  const incomingRad = incoming*Math.PI/180;
  const ratio = from/to * Math.sin(incomingRad);
  if (ratio > 1) return {incoming,transmitted:null,reflected:1};
  const transmittedRad = Math.asin(ratio);
  const a = Math.cos(incomingRad), b = Math.cos(transmittedRad);
  const s = (from*a-to*b)/(from*a+to*b);
  const p = (to*a-from*b)/(to*a+from*b);
  return {incoming,transmitted:number(transmittedRad*180/Math.PI),reflected:(s*s+p*p)/2};
}
const glass = changingConditions([
  measurement('ガラス飾りのつやを描きます。光が返る向きとその脇を見て、光を広く返すつやと、狭く返すつやを比べましょう。',
    [['power','つや',{wide:'広く返す',narrow:'狭く返す'}]],
    ({power}) => [0,30,60].map(angle => [angle===0 ? '光が返る向きの明るさ' : 'そこから'+angle+'度離れた明るさ',
      number(highlight(angle,power==='wide' ? 2 : 8))]),
    [{power:'wide'},{power:'narrow'}],({power}) => strip([0,30,60].map(angle => {
      const level = Math.round(highlight(angle,power==='wide' ? 2 : 8)*255);
      return [level,level,level];
    }),'左から光が返る向き、そこから30度、60度離れた場所。')),
  measurement('磨いた面と、細かな面がばらばらの向きを向く曇った面を、同じ角度から照らします。光が返る幅を比べましょう。',
    [['finish','ガラスの面',{smooth:'なめらかに磨く',rough:'細かな傷を残す'}]],
    ({finish}) => [['左・正面・右へ返る光',polish(finish).map(number).join('、')]],
    [{finish:'smooth'},{finish:'rough'}],({finish}) => strip(polish(finish).map(value => {
      const level = Math.round(value*255);
      return [level,level,level];
    }),'左・正面・右へ返る光の明るさ。')),
  measurement('光をガラスに入れたあと、内側から空気へ戻そうとします。ガラスを傾けて、表面で跳ね返る光と、境目を抜けられる光を確かめましょう。',
    [['direction','光を当てる側',{enter:'外からガラスへ',leave:'ガラスの中から外へ'}],
     ['angle','光の当たり方',{steep:'斜めに当てる',gentle:'正面に近い角度で当てる'}]],settings => {
      const {incoming,transmitted,reflected} = boundary(settings);
      return [['跳ね返る光の角度',number(incoming)+'度'],['境目を抜ける光',transmitted===null ? 'なし。光はすべて跳ね返る' : transmitted+'度'],
        ['跳ね返る光の割合',number(reflected*100)+'%']];
    }, [{direction:'enter',angle:'steep'},{direction:'leave',angle:'steep'},{direction:'leave',angle:'gentle'}],settings => {
      const {transmitted} = boundary(settings);
      return strip([gold,...Array.from({length:7},(_,i) =>
        transmitted!==null && i===Math.round(transmitted/10) ? blue : dark)],
      '左の金色が跳ね返る光。右の青い印は境目を抜けた光の角度。');
    }),
]);

export const workshopRayAndWindowExperiments = {
  'workshop-pass-parent-motion-to-a-lamp-and-clip-lines-to-the-window':windowExperiment,
  'workshop-find-the-first-ray-hit-and-compare-rendering-directions':rays,
  'workshop-follow-reflected-and-refracted-rays-through-a-glass-ornament':glass,
};
