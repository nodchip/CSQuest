import {playEvents} from './workshop-measurements.js';
import {workshopCanvasPicture} from './workshop-observation-charts-experiments.js';

const format=value=>String(Number(value.toFixed(4)));
const names=['斜面の上','中腹','ふもと'];
const sandRow=values=>values.map(value=>format(value/100)).join('、');
const total=values=>values.reduce((sum,value)=>sum+value,0);

const sandMoves=[40,-15,-25];
const carry={
  prompt:'ひとすくいの水を上から流そう。三つの場所を通るたび、水が運ぶ砂と地面に残る砂を記してね。',
  controls:{advance:'水を次の場所へ流す',restart:'水を流す前に戻す'},
  start:()=>({at:0,ground:[100,100,100],sand:0}),
  send(s,a){
    if(a==='restart')return carry.start();
    if(s.at===sandMoves.length)return {...s,note:'水はふもとまで流れた。'};
    const moved=sandMoves[s.at];
    const ground=s.ground.map((value,i)=>i===s.at?value-moved:value);
    return {at:s.at+1,ground,sand:s.sand+moved,note:names[s.at]+'を水が通った。'};
  },
  read:s=>[['水が通った場所',names[s.at-1]??'まだ流していない'],['地面の砂',sandRow(s.ground)],
    ['水が運ぶ砂',format(s.sand/100)],['砂の合計',format((total(s.ground)+s.sand)/100)]],
  checks:{'斜面の上で水が拾った砂を記す':s=>s.at===1&&s.sand===40,
    '中腹で砂が沈んだあと、水に残った分を記す':s=>s.at===2&&s.sand===25,
    'ふもとで砂が沈み、水に残っていないことを確かめる':s=>s.at===3&&s.sand===0},
};
const reshape={
  prompt:'斜面にもう一度雨を降らせよう。水面の高低差が大きい所ほど、水が砂を多く運びます。出口を閉じた箱で二度流し、最初に戻って出口を開けたときも試そう。',
  controls:{flow:'模型に雨を一度降らせる',open:'箱の出口を開ける',close:'箱の出口を閉じる',reset:'地面の形を最初に戻す'},
  start:()=>({ground:[120,90,40],outside:0,open:false,count:0,capacities:null}),
  send(s,a){
    if(a==='reset')return reshape.start();
    if(a!=='flow')return {...s,open:a==='open',capacities:null,note:a==='open'?'水と砂が出られるようにした。':'砂が箱から出ないようにした。'};
    // The water layer has the same height everywhere, so its depth cancels in each difference.
    const capacities=s.ground.slice(0,2).map((value,i)=>Math.max(0,Math.floor((value-s.ground[i+1])/2)));
    capacities.push(s.open?capacities[1]:0);
    let load=0;
    const ground=s.ground.map((value,i)=>{
      const exchange=Math.max(-value,load-capacities[i]);
      load-=exchange;
      return value+exchange;
    });
    return {...s,ground,capacities,count:s.count+1,outside:s.outside+load,note:'今の地面に沿って水が流れ、砂を運んだ。'};
  },
  read:s=>[['出口',s.open?'開いている':'閉じている'],['地面の砂',sandRow(s.ground)],
    ['直前に水が運べた量',s.capacities?sandRow(s.capacities):'未確認'],['箱の外に出た砂',format(s.outside/100)],
    ['模型の内外あわせた砂',format((total(s.ground)+s.outside)/100)]],
  checks:{'箱を閉じたまま雨を一度流す':s=>!s.open&&s.count===1&&s.capacities!==null,
    '形が変わった谷にもう一度雨を流す':s=>!s.open&&s.count===2&&s.capacities!==null,
    '最初の地面で、出口から出た砂も数える':s=>s.open&&s.count===1&&s.outside===25},
};

const waveStart=[0,0.1,0];
const poolNames=['左','中央','右'];
const wave={
  prompt:'箱の中央に波を立てたよ。水面の高さを一刻みずつ進めて、左右と中央を見よう。刻みを半分にして初めから進めると、どんな違いが出るかな？',
  controls:{advance:'水面を一刻み進める',short:'最初に戻して、刻みを半分にする',normal:'最初に戻して、元の刻みにする'},
  start:()=>({last:waveStart,now:waveStart,time:0,interval:1}),
  send(s,a){
    if(a!=='advance')return {...wave.start(),interval:a==='short'?0.5:1,note:'最初の水面に戻した。'};
    const weight=(0.5*s.interval)**2;
    const now=s.now.map((value,i)=>2*value-s.last[i]+weight*((s.now[i-1]??0)-2*value+(s.now[i+1]??0)));
    return {...s,now,last:s.now,time:s.time+s.interval,note:'隣との高さの違いを使って水面を進めた。'};
  },
  read:s=>[['経過',format(s.time)],['刻み幅',format(s.interval)],...s.now.map((value,i)=>[poolNames[i]+'の高さ',format(value)])],
  draw:s=>workshopCanvasPicture('左・中央・右で、水面が静かなときの高さからどれだけずれたかを描いた図。',ctx=>{
    const middle=ctx.canvas.height/2;
    ctx.strokeStyle='#b6a788';
    ctx.beginPath();
    ctx.moveTo(20,middle);
    ctx.lineTo(300,middle);
    ctx.stroke();
    ctx.strokeStyle='#255471';
    ctx.lineWidth=4;
    ctx.beginPath();
    for(const [i,value] of [0,...s.now,0].entries()){
      const position=32+64*i;
      const height=middle-value*500;
      if(i===0)ctx.moveTo(position,height);
      else ctx.lineTo(position,height);
    }
    ctx.stroke();
  }),
  checks:{'元の刻みで一度進め、隣まで波が届いたと確かめる':s=>s.interval===1&&s.time===1,
    'もう一度進め、中央の変化を記す':s=>s.interval===1&&s.time===2,
    '刻みを半分にして初めから進める':s=>s.interval===0.5&&s.time===0.5},
};

const flux={
  prompt:'今度の箱には仕切りが二枚あります。中央には左から一刻みに1.5杯が入り、右へ0.5杯が出ます。模型では波が一刻みに区画の幅の四分の三を進みます。二倍の刻みを試し、次は半分の刻みで水を二回流そう。',
  controls:{long:'刻みを二倍にする',short:'刻みを半分にする',pour:'仕切りを通して水を流す',reset:'水を入れ直す'},
  start:()=>({pool:[8,8,8],time:0,interval:0.5,result:null}),
  send(s,a){
    if(a==='reset')return flux.start();
    if(a!=='pour')return {...s,interval:a==='long'?2:0.5,result:null,note:'水を流す時間の長さを変えた。'};
    if(0.75*s.interval>1)return {...s,result:'刻みが長すぎる',note:'波が一つの区画を通り過ぎるので、水は流さなかった。'};
    const incoming=Math.min(s.pool[0],1.5*s.interval),outgoing=Math.min(s.pool[1],0.5*s.interval);
    return {...s,pool:[s.pool[0]-incoming,s.pool[1]+incoming-outgoing,s.pool[2]+outgoing],time:s.time+s.interval,
      result:'流した',note:'両方の仕切りで、水が移った。'};
  },
  read:s=>[['経過',format(s.time)],['刻み幅',format(s.interval)],['試した結果',s.result??'未確認'],
    ...s.pool.map((value,i)=>[poolNames[i]+'の水',format(value)+'杯']),['箱全体の水',format(total(s.pool))+'杯']],
  checks:{'二倍の刻みでは波が一つの区画を通り過ぎると確かめる':s=>s.result==='刻みが長すぎる'&&s.interval===2,
    '半刻みを一回流して中央の水を量る':s=>s.result==='流した'&&s.time===0.5,
    '半刻みをもう一回流して箱全体の水を量る':s=>s.result==='流した'&&s.time===1&&total(s.pool)===24},
};

export const workshopSedimentAndRippleExperiments={
  'workshop-carry-sediment-down-a-heightfield-and-check-what-was-deposited':playEvents([carry,reshape]),
  'workshop-advance-a-ripple-and-keep-track-of-water-flowing-between-cells':playEvents([wave,flux]),
};
