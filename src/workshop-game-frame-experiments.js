import {changingConditions, measurement} from './workshop-measurements.js';
import {colorGrid} from './workshop-graphics-experiments.js';

const dark = [38,51,68], gold = [246,198,95], blue = [108,184,223], red = [214,114,99];
const strip = (colors,caption) => colorGrid(colors,colors.length,caption,20);

function frameTasks({rules,paint}) {
  // Model units represent equal time slices at the two benches.
  const decisions = rules==='near' ? 3 : 9;
  const drawing = paint==='team' ? 4 : 12;
  const handoffs = Number(rules==='team')*2 + Number(paint==='team')*2;
  return {decisions,drawing,handoffs,total:decisions+drawing+handoffs};
}
const bench = {near:'進行係の台',team:'手分けする台'};
const timeBar = value => Array.from({length:24},(_,i) => i<value ? gold : dark);
function bottleneck({color,store}) {
  const computing = color==='many' ? 8 : 4;
  const transferring = store==='repeated' ? 12 : 3;
  const output = 2;
  return {computing,transferring,total:Math.max(computing,transferring)+output};
}
const benches = changingConditions([
  measurement('遊びの次の一手は、押された印によって仕事が分かれます。絵の色塗りには同じ作業がたくさんあります。二つの仕事をそれぞれどちらの台に任せるか決めて、絵ができるまでの時間を比べましょう。',
    [['rules','遊びを進める仕事',bench],['paint','絵を塗る仕事',bench]],settings => {
      const result = frameTasks(settings);
      return [['遊びを進める時間',result.decisions],['絵を塗る時間',result.drawing],
        ['台の間で受け渡す時間',result.handoffs],['絵ができるまでの時間',result.total]];
    }, [{rules:'near',paint:'near'},{rules:'near',paint:'team'},{rules:'team',paint:'team'}],
    settings => colorGrid(timeBar(frameTasks(settings).total),24,'絵を出すまでに使った時間。横一目盛りが一刻。',10)),
  measurement('一列分の色を塗る間、隣の列の絵札を棚から運べます。塗り方を軽くしても、絵札を何度も運び直すと遅れます。塗り方と絵札の置き場所を一つずつ変えて、どちらを待つか比べましょう。',
    [['color','色の塗り方',{many:'重ね塗り',few:'一度で塗る'}],
     ['store','絵札の置き場所',{repeated:'列ごとに遠い棚まで取りに行く',near:'使う絵札を手元に置く'}]], settings => {
      const {computing,transferring,total} = bottleneck(settings);
      return [['色を塗る時間',computing],['絵札を運ぶ時間',transferring],['最後の絵を出すまでの時間',total]];
    }, [{color:'many',store:'repeated'},{color:'few',store:'repeated'},{color:'few',store:'near'}],settings => {
      const {computing,transferring,total} = bottleneck(settings);
      return colorGrid([computing,transferring,total].flatMap(timeBar),24,
        '上から塗る時間、運ぶ時間、最後の絵を出すまでの時間。',10);
    }),
]);

const pipelineLabels = {move:'珠を進める',shape:'珠の形を置く',cover:'形で隠れる場所を調べる',paint:'色を塗る'};
function frame(settings) {
  let x=1, shape, coverage, picture, failure;
  for (const stage of [settings.first,settings.second,settings.third,settings.fourth]) {
    if (stage==='move') {
      x++;
    } else if (stage==='shape') {
      shape = [x-1,x,x+1];
    } else if (stage==='cover') {
      if (!shape) {failure='形を置く前には、隠れる場所が分かりません。';break;}
      coverage = shape.filter(spot => spot>=0 && spot<5);
    } else {
      if (!coverage) {failure='描く場所がまだ分からないので、色を塗れません。';break;}
      picture = coverage;
    }
  }
  return {x,picture,failure};
}
const expected = {first:'move',second:'shape',third:'cover',fourth:'paint'};
const stale = {first:'shape',second:'move',third:'cover',fourth:'paint'};
const missing = {first:'move',second:'cover',third:'shape',fourth:'paint'};
const fields = Object.keys(expected).map((name,i) => [name,(i+1)+'番目の仕事',pipelineLabels]);
function screen(draw) {
  const shapes = [{cells:[1,2,3],color:blue},{cells:[2,3],color:gold}];
  const pixels = Array(6).fill(dark);
  let writes=0;
  const paint = (cells,shape) => cells.forEach(x => {pixels[x]=shape.color;writes++;});
  if (draw==='direct') {
    for (const shape of shapes) paint(shape.cells,shape);
  } else {
    for (let start=0;start<pixels.length;start+=3) {
      const tile = pixels.slice(start,start+3);
      for (const shape of shapes) {
        for (const cell of shape.cells) if (cell>=start && cell<start+3) tile[cell-start]=shape.color;
      }
      tile.forEach((color,i) => {
        if (color!==dark) {pixels[start+i]=color;writes++;}
      });
    }
  }
  return {pixels,writes};
}
const picture = changingConditions([
  measurement('珠を一目盛り進めてから絵にします。四つの仕事の順番を決めましょう。場所を調べる仕事を先にした場合や、珠を進める前に形を置いた場合に、どんな絵になるかも試してください。',
    fields,settings => {
      const {x,picture,failure}=frame(settings);
      return [['珠がある位置',x],['絵に塗った目盛り',picture?.join('、') ?? 'なし'],
        ['工房の記録',failure ?? (picture?.[1]===x ? '珠の今の位置を描けた' : '今の位置と絵がそろっていない')]];
    }, [missing,stale,expected],settings => {
      const {picture}=frame(settings);
      return strip(Array.from({length:5},(_,position) => picture?.includes(position) ? gold : dark),'絵の左端から右端まで。光っているところに珠を描いた。');
    }),
  measurement('奥の青い飾りと、手前の金の珠を同じ板に描きます。形が届くたびに板へ描く方法と、板を小さな区画に分け、区画ごとに絵が決まってから板へ書く方法を比べましょう。',
    [['draw','描き方',{direct:'形が届くたびに板へ書く',tile:'区画の絵を仕上げてから板へ書く'}]],({draw}) => {
      const {pixels,writes}=screen(draw);
      return [['板へ書いた回数',writes],['左から右へ描かれた色',pixels.map(color => color===gold?'金':color===blue?'青':'空き').join('、')]];
    }, [{draw:'direct'},{draw:'tile'}],({draw}) => strip(screen(draw).pixels,'六つの目盛りを持つ板に描いた絵。')),
]);

function position({pace,clock}) {
  const frames=Number(pace);
  const updates=clock==='fixed' ? 8 : frames;
  return {frames,updates,x:updates*.5};
}
const width=10;
function cards(arrangement) {
  const ordinary = [{left:1,right:3},{left:2,right:4},{left:12,right:14},{left:16,right:18},{left:21,right:23},{left:22,right:24}];
  return arrangement==='edge' ? [...ordinary,{left:8,right:11},{left:10,right:12}] : ordinary;
}
function contacts(shape,filter) {
  const buckets = new Map();
  for (const [index,card] of shape.entries()) {
    const first = filter==='all' ? 0 : Math.floor(card.left/width);
    const last = filter==='cover' ? Math.ceil(card.right/width)-1 : first;
    for (let bucket=first;bucket<=last;bucket++) {
      if (!buckets.has(bucket)) buckets.set(bucket,[]);
      buckets.get(bucket).push(index);
    }
  }
  const seen = new Set(), hits = [];
  for (const members of buckets.values()) for (const [i,left] of members.entries()) {
    for (const right of members.slice(i+1)) {
      const key=left*shape.length+right;
      if (seen.has(key)) continue;
      seen.add(key);
      const a=shape[left], b=shape[right];
      if (Math.min(a.right,b.right)>Math.max(a.left,b.left)) hits.push([left,right]);
    }
  }
  hits.sort(([a,b],[c,d]) => a-c || b-d);
  return {tested:seen.size,hits};
}
function collision({response,visible}) {
  const active = [{left:2,right:5},{left:4,right:7}];
  const {hits}=contacts(active,'all');
  const overlap=active[0].right-active[1].left;
  const result = response==='separate' ? active.map((card,i) => {
    const shift=(i===0?-1:1)*overlap/2;
    return {left:card.left+shift,right:card.right+shift};
  }) : active;
  return {hits:hits.length,remaining:contacts(result,'all').hits.length,drawn:visible==='both'?2:1,result};
}
const contactsLab = changingConditions([
  measurement('札は一度動くと半目盛り進みます。絵を出すたびに札を動かす場合と、絵と別に一定の間隔で動かす場合を試し、同じ時間が過ぎたあとの位置を比べましょう。',
    [['pace','一息で出す絵',{'4':'4枚','8':'8枚'}],['clock','札を動かす時',{frame:'絵を出すたび',fixed:'絵と別に一定の間隔で'}]],settings => {
      const {frames,updates,x}=position(settings);
      return [['出した絵',frames+'枚'],['札を動かした回数',updates],['最後の位置',x]];
    }, [{pace:4,clock:'frame'},{pace:8,clock:'frame'},{pace:4,clock:'fixed'},{pace:8,clock:'fixed'}],
    settings => strip(Array.from({length:9},(_,i) => i===position(settings).x*2?gold:dark),'札が止まった位置。')),
  measurement('札が重なる組を調べます。全部の組を調べた記録を見本にして、区画で絞ってみましょう。札の端が隣の区画へはみ出す配置でも、同じ重なりを拾えるか試してください。',
    [['arrangement','札の置き方',{inside:'区画の中に収める',edge:'札を境目に足す'}],
     ['filter','比べる札',{all:'全部の組',left:'左端が同じ区画の札だけ',cover:'札がかかる区画すべて'}]],({arrangement,filter}) => {
      const result=contacts(cards(arrangement),filter);
      return [['詳しく調べた組',result.tested],['重なった組',result.hits.length],
        ['重なった札の番号',result.hits.map(pair=>pair.map(i=>i+1).join('と')).join('、')]];
    }, [{arrangement:'inside',filter:'all'},{arrangement:'inside',filter:'left'},
      {arrangement:'edge',filter:'all'},{arrangement:'edge',filter:'left'},{arrangement:'edge',filter:'cover'}],({arrangement,filter}) => {
      const {hits}=contacts(cards(arrangement),filter);
      return strip(cards(arrangement).map((_,i) => hits.some(pair=>pair.includes(i))?gold:dark),'番号順に並べた札。重なりが見つかった札が光る。');
    }),
  measurement('二枚の札が重なりました。一枚を絵から隠しても、遊びの中では同じ場所にあります。見える札の数を変え、重なりに印を付けるだけの場合と、両方を押し戻す場合を比べましょう。',
    [['response','重なった札',{keep:'記録するだけ',separate:'互いに離す'}],
     ['visible','描く札',{both:'二枚を描く',one:'手前の一枚だけ描く'}]],settings => {
      const {hits,remaining,drawn}=collision(settings);
      return [['最初に見つけた重なり',hits],['処理のあとに残る重なり',remaining],['描いた札',drawn+'枚']];
    }, [{response:'keep',visible:'both'},{response:'keep',visible:'one'},{response:'separate',visible:'one'}],settings => {
      const {result,drawn}=collision(settings);
      return strip(Array.from({length:10},(_,i) => {
        const x=i+.5;
        const present=result.slice(0,drawn).filter(card=>card.left<=x&&x<card.right).length;
        return present>1?red:present?blue:dark;
      }),'見える札を描いた板。赤い部分は二枚が重なる場所。');
    }),
]);

export const workshopGameFrameExperiments = {
  'workshop-match-cpu-and-gpu-work-in-a-game-frame-and-read-the-memory-path':benches,
  'workshop-order-physics-update-vertex-processing-rasterization-and-fragment-shading':picture,
  'workshop-keep-game-simulation-consistent-and-reduce-collision-candidates-with-a-grid':contactsLab,
};
