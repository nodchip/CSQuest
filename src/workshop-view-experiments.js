import {changingConditions, measurement} from './workshop-measurements.js';
import {colorGrid} from './workshop-graphics-experiments.js';
import {observationRandom} from './observation-random.js';

const rounded = value => Number(value.toFixed(3));
const dark = [36,47,62], stone = [131,147,164], gold = [252,204,105];
const colors = [[235,148,98],[107,170,224],[224,209,119]];
const strip = (pixels, caption) => colorGrid(pixels,pixels.length,caption,18);
const light = value => {
  const level = Math.round(value*255);
  return [level,level,level];
};

const labels = ['赤の道','青の道','金の道'];
const energy = [1,2,4];
const acceptance = (current,candidate) => Math.min(1,energy[candidate]/energy[current]);
const propose = (current,candidate,draw) => draw < acceptance(current,candidate) ? candidate : current;
const departure = ['route','道の変更',{bright:'赤から金へ',dim:'金から青へ'}];
const draw = ['draw','引いた札',{'0.25':'四分の一','0.75':'四分の三'}];
function singleStep(route,draw) {
  const [current,candidate] = route === 'bright' ? [0,2] : [2,1];
  return {current,candidate,next:propose(current,candidate,Number(draw))};
}
function chain(rounds,links) {
  const random = observationRandom(47);
  let current = 2;
  const states = [], moves = [];
  for (let i=0;i<rounds;i++) {
    const candidate = (current + (random()<.5 ? 1 : 2)) % labels.length;
    const draw = random();
    const next = links === 'blocked' && candidate === 0 ? current : propose(current,candidate,draw);
    states.push(next);
    if (next!==current) moves.push(next);
    current = next;
  }
  return {states,moves};
}
const countLabels = states => labels.map((label,i) => label+' '+states.filter(state => state===i).length+'回').join('、');
const chainLength = ['length','調べる回数',{'12':'12回','120':'120回'}];
const links = ['links','道のつながり',{all:'どの道へも行ける',blocked:'赤の道へは行けない'}];
const paths = changingConditions([
  measurement('灯の光をたどる道が三つあり、赤・青・金の順に強く光ります。赤から金へ、金から青へ移る案を試しましょう。移るかどうかは、光の強さから決めた目安と引いた札で決まります。',
    [departure,draw], ({route,draw}) => {
      const {current,candidate,next} = singleStep(route,draw);
      return [['移れる割合',acceptance(current,candidate)],['札を引いたあとの道',labels[next]]];
    }, [{route:'bright',draw:.75},{route:'dim',draw:.25},{route:'dim',draw:.75}],({route,draw}) => {
      const {current,next} = singleStep(route,draw);
      return strip([colors[current],colors[next]],'一枚目がはじめの道、二枚目が札を引いたあとの道。');
    }),
  measurement('金の道を出発して12回調べます。移らなかった回にも今いる道を書き残す場合と、移った回だけ書く場合を比べましょう。',
    [['record','記録する回',{all:'その場に残った回も書く',moves:'移った回だけ書く'}]],({record}) => {
      const {states,moves} = chain(12,'all');
      const entries = record === 'all' ? states : moves;
      return [['書いた回数',entries.length],['道ごとの記録',countLabels(entries)],['元の道に残った回数',states.length-moves.length]];
    }, [{record:'all'},{record:'moves'}],({record}) => {
      const {states,moves} = chain(12,'all');
      return strip((record==='all' ? states : moves).map(i => colors[i]),'左から、記録した道の色。');
    }),
  measurement('今度は12回と120回を比べます。赤の道へ渡る口を閉じた場合も試して、回数を増やせばどの道も調べられるのか確かめましょう。',
    [chainLength,links],({length,links}) => {
      const {states,moves} = chain(Number(length),links);
      return [['道ごとの記録',countLabels(states)],['同じ道に残った回数',states.length-moves.length]];
    }, [{length:12,links:'all'},{length:120,links:'all'},{length:120,links:'blocked'}],({length,links}) => {
      const {states} = chain(Number(length),links);
      const cells = energy.flatMap((_,i) => {
        const count = states.filter(state => state===i).length;
        return Array.from({length:10},(_,j) => j<Math.round(count*10/states.length) ? colors[i] : dark);
      });
      return colorGrid(cells,10,'上から赤・青・金の道を記録した割合。',12);
    }),
]);

const shutters = {'1':'一瞬だけ開ける','4':'灯が横切る間、開ける'};
function exposed(shutter) {
  const spots = shutter==='1' ? [1] : [1,2,3,4];
  return Array.from({length:7},(_,x) => spots.filter(spot => x===spot || x===spot+1).length/spots.length);
}
function lens({subject,board,opening}) {
  const image = 1/(1/50-1/Number(subject));
  const blur = Number(opening)*Math.abs(1-Number(board)/image);
  return {image,blur};
}
const closeFar = ['subject','灯までの距離',{'150':'近くに置く','300':'遠くに置く'}];
const board = ['board','映す板の位置',{'75':'目盛り75','60':'目盛り60'}];
const opening = ['opening','光を通す穴',{'4':'細く絞る','12':'広く開ける'}];
const coatings = [.25,.75];
const illumination = {white:[1,1],blue:[1,0]};
const bands = source => coatings.map((value,i) => value*illumination[source][i]);
const picture = changingConditions([
  measurement('灯が左から右へ動きます。映し絵の窓を一瞬だけ開ける場合と、灯が横切る間ずっと開ける場合で、光が残る場所と強さを比べましょう。',
    [['shutter','映し絵の窓',shutters]],({shutter}) => {
      const pixels = exposed(shutter);
      return [['中央に残る光',pixels[3]],['左から右に残る光',pixels.join('、')]];
    }, [{shutter:1},{shutter:4}],({shutter}) => strip(exposed(shutter).map(light),'動く灯の光が残った位置。')),
  measurement('近くの灯を映す板に、遠くの灯も映します。板を前後させて輪郭を合わせましょう。板がずれたまま、光を通す穴を狭くしたときも試してください。',
    [closeFar,board,opening], settings => {
      const {image,blur} = lens(settings);
      return [['くっきり映る板の位置',rounded(image)],['像のぼけの幅',rounded(blur)]];
    }, [{subject:150,board:75,opening:12},{subject:300,board:75,opening:12},
      {subject:300,board:75,opening:4},{subject:300,board:60,opening:12}],settings => {
      const {blur} = lens(settings);
      return strip([-3,-2,-1,0,1,2,3].map(x => light(Math.max(0,1-Math.abs(x)/(blur+.4))/(1+blur))),
        '灯の像。板がずれると、光が周りへ広がる。');
    }),
  measurement('同じ布を白い灯と青い灯で照らします。灯の色を替えて、布から返る青と赤の光を比べましょう。',
    [['source','灯の色',{white:'白い灯',blue:'青い灯'}]],({source}) => {
      const [blue,red] = bands(source);
      return [['青い光',blue],['赤い光',red]];
    }, [{source:'white'},{source:'blue'}],({source}) => {
      const [blue,red] = bands(source);
      return strip([[Math.round(255*red),34,Math.round(255*blue)]],'青と赤の光から描いた布の色見本。');
    }),
]);

const bridgeArtwork = [{name:'欄干',depth:2,color:gold},{name:'石壁',depth:4,color:stone}];
const projected = (point,shift) => point.x - 2*shift/point.depth;
function alignment(step) {
  return bridgeArtwork.map(surface => ({...surface,x:projected({...surface,x:5},Number(step))}));
}
const firstView = [{depth:2,x:2,color:gold},{depth:3,x:3.25,color:gold}];
const secondView = [{depth:4,x:.5,color:stone},{depth:4,x:1.5,color:stone}];
function revealed(mode) {
  const views = mode==='first' ? [firstView] : [firstView,secondView];
  const spots = [undefined,undefined,undefined,undefined];
  for (const [index,view] of views.entries()) {
    for (const point of view) {
      const column = Math.round(projected(point,index === 0 ? 2 : 1));
      const current = spots[column];
      if (!current || point.depth<current.depth) spots[column] = {...point,view:index===0 ? '一枚目' : '二枚目'};
    }
  }
  return spots;
}
const bridge = changingConditions([
  measurement('橋の欄干とその奥の石壁に、見かけの位置が重なる印があります。右へ一歩、もう一歩と移動して、どちらの印が大きくずれるか確かめましょう。',
    [['step','右へ移る歩数',{'0':'元の場所','1':'一歩','2':'二歩'}]],({step}) =>
      alignment(step).map(({name,x}) => [name+'の印の位置',x]),
    [{step:0},{step:1},{step:2}],({step}) => {
      const surfaces = alignment(step);
      const pixels = surfaces.flatMap(surface => Array.from({length:11},(_,i) =>
        i===surface.x*2 ? surface.color : dark));
      return colorGrid(pixels,11,'上が欄干の印、下が石壁の印。左にあるほど位置が小さい。',12);
    }),
  measurement('一枚目を新しい位置に合わせると、石壁が二か所で欠けます。二枚目も重ね、どの欠けが埋まり、どこは見えた記録がないままか確かめましょう。',
    [['views','使う絵',{first:'一枚目だけ',both:'二枚とも'}]],({views}) => {
      const spots = revealed(views);
      return [['左側の壁',spots[1]?.view ?? '記録なし'],['右側の壁',spots[3]?.view ?? '記録なし'],
        ['左端で見えるもの',spots[0]?.depth===2 ? '手前の欄干' : '石壁']];
    }, [{views:'first'},{views:'both'}],({views}) =>
      strip(revealed(views).map(spot => spot?.color ?? dark),'金色は欄干、灰色は石壁、暗い場所は記録がない部分。')),
]);

export const workshopViewExperiments = {
  'workshop-follow-a-metropolis-chain-of-light-paths-and-count-rejections':paths,
  'workshop-see-what-exposure-focus-and-wavelength-change-in-a-picture':picture,
  'workshop-synthesize-a-view-and-mark-places-absent-from-both-images':bridge,
};
