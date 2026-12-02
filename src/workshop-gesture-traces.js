import {changingConditions,measurement,playEvents} from './workshop-measurements.js';
import {workshopCanvasPicture as picture} from './workshop-observation-charts-experiments.js';

const timeline=[
  [0,25,92],[200,24,90],[450,26,91],[700,27,93],[900,6,94],
  [1150,24,45],[1200,25,93],[1600,24,91],
];
const ready=()=>({since:null,held:false,count:0});

function readMirror(state,[time,height,clarity],wait){
  if(clarity<80)return {...state,since:null};
  if(height<10)return {...state,since:null,held:false};
  if(state.held)return state;
  if(height<20)return {...state,since:null};
  const since=state.since??time;
  if(time-since<wait)return {...state,since};
  return {since:null,held:true,count:state.count+1};
}

const initialMirror=()=>({...ready(),index:0,button:false,note:'まだ鏡の記録を読んでいません'});
const mirrorScene={
  prompt:'鏡に映った手を順に見よう。肩より手が20センチ以上高いまま0.4秒続くと、展示の幕が一度開きます。手を肩の近くまで下げれば、また合図できます。かすんだ姿は数えません。',
  controls:{read:'鏡の記録を一つ読む',button:'押し札で幕を開く',reset:'鏡の記録を最初から読む'},
  start:initialMirror,
  send(state,action){
    if(action==='reset')return initialMirror();
    if(action==='button')return {...state,button:true,note:'押し札で幕が開いた'};
    const sample=timeline[state.index];
    if(!sample)return {...state,note:'鏡の記録を最後まで読みました'};
    const result=readMirror(state,sample,400);
    const [time,height,clarity]=sample;
    const note=clarity<80?'鏡がかすんだので見送った':result.count>state.count?'手の合図で幕が開いた':
      result.held?'幕をもう一度は開かない':height<10?'次の合図を待つ':'手が上がったままか見ている';
    return {...state,...result,index:state.index+1,note:(time/1000)+'秒、肩から'+height+'センチ。'+note};
  },
  read:state=>[['鏡の記録',state.note],['手の合図で幕が開いた回数',state.count],['押し札',state.button?'幕が開いた':'まだ押していない']],
  checks:{
    '手を上げたままでも幕が一度だけ開くところを記す':s=>s.index===4&&s.count===1,
    '手を下げ、鏡がかすんだところを記す':s=>s.index===6&&s.count===1&&!s.held,
    'もう一度手を上げ、幕が開くところを記す':s=>s.index===8&&s.count===2,
    '押し札で幕を開いて記す':s=>s.button,
  },
  draw:state=>picture('肩から手の高さと、合図を受けた幕の様子',ctx=>{
    const height=timeline[state.index-1]?.[1]??0;
    ctx.fillStyle='#567a71';
    ctx.fillRect(24,21,112,117);
    ctx.fillStyle='#d1e7db';
    ctx.fillRect(31,28,98,103);
    ctx.fillStyle='#755a44';
    ctx.fillRect(66,95,39,25);
    ctx.fillRect(97,94-height*2,11,height*2+7);
    ctx.fillStyle='#b18f6e';
    ctx.beginPath();
    ctx.arc(81,77,13,0,Math.PI*2);
    ctx.fill();
    ctx.fillStyle='#8e4d50';
    const opened=state.held||state.button;
    ctx.fillRect(166,30,opened?23:66,98);
    ctx.fillRect(opened?266:232,30,opened?23:57,98);
    ctx.fillStyle='#29493e';
    ctx.fillText('鏡の手',62,154);
    ctx.fillText(opened?'幕が開いた':'幕は閉じている',198,154);
  }),
};

const practice=[
  {intent:true,frames:[[0,25,92],[400,25,93]]},
  {intent:true,frames:[[0,24,91],[300,22,92],[350,7,90]]},
  {intent:true,frames:[[0,28,95],[450,27,93]]},
  {intent:true,frames:[[0,25,92],[200,25,52],[450,25,92]]},
  {intent:false,frames:[[0,24,91],[100,6,92]]},
  {intent:false,frames:[[0,5,95],[450,6,94]]},
];
function countSigns(wait){
  let hits=0,misses=0,mistakes=0;
  for(const {intent,frames} of practice){
    const sounded=frames.reduce((state,frame)=>readMirror(state,frame,wait),ready()).count>0;
    if(intent&&sounded)hits++;
    if(intent&&!sounded)misses++;
    if(!intent&&sounded)mistakes++;
  }
  return [['意図した合図を拾えた回数',hits+' / 4'],['取りこぼし',misses+'回'],['誤って幕が開いた回数',mistakes+'回']];
}
function practiceScene(){
  return {
    prompt:'来場者の六つの記録で試します。四つは幕を開くつもりで手を上げ、残り二つは合図のつもりがありません。すぐに開く場合と少し待つ場合で、取りこぼしと誤って開く回数を比べよう。',
    controls:{fast:'すぐ幕を開く仕掛けで試す',slow:'0.4秒待つ仕掛けで試す'},
    start:()=>({wait:null,readings:[],note:'まだどちらも試していません'}),
    send(state,action){
      const wait=action==='fast'?0:400;
      return {wait,readings:countSigns(wait),note:wait===0?'すぐ幕を開く仕掛けで試した':'0.4秒待つ仕掛けで試した'};
    },
    read:state=>[['仕掛け',state.note],...state.readings],
    checks:{
      'すぐ幕を開く仕掛けの結果を記す':s=>s.wait===0,
      '0.4秒待つ仕掛けの結果を記す':s=>s.wait===400,
    },
  };
}

const handSigns=playEvents([mirrorScene,practiceScene()]);

const slates=[['device','地図板',{cedar:'杉の地図板',birch:'白樺の地図板'}]];
const spiritRule={cedar:{edge:16,travel:40},birch:{edge:0,travel:80}};
function swipe({device,place,distance}){
  const {edge,travel}=spiritRule[device];
  if(place==='tab')return '次の地図札が出た';
  const from=place==='edge'?5:56;
  if(from<edge&&Number(distance)>=30)return '表紙に戻った';
  return Number(distance)>=travel?'次の地図札が出た':'同じ地図札のまま';
}
function slateDrawing(row){
  const cover=swipe(row)==='表紙に戻った';
  const next=swipe(row)==='次の地図札が出た';
  return picture('地図板の端と、試したあとに出た札',ctx=>{
    ctx.fillStyle='#886a49';
    ctx.fillRect(20,23,280,110);
    ctx.fillStyle='#dcbb7c';
    ctx.fillRect(26,30,22,96);
    ctx.fillStyle=cover?'#86655c':next?'#bbd6b8':'#e8d2a0';
    ctx.fillRect(48,30,246,96);
    ctx.fillStyle=cover?'#ffffff':'#29493e';
    ctx.fillText(cover?'地図板の表紙':next?'二枚目の地図札':'一枚目の地図札',117,78);
    ctx.fillStyle='#29493e';
    ctx.fillText('縁',29,152);
    ctx.fillText(row.place==='tab'?'押し札で送った':row.place==='edge'?'端からなぞった':'中央をなぞった',116,152);
  });
}
const mapSlates=changingConditions([
  measurement('杉と白樺の地図板で、端からと中央から同じ長さだけ指を動かそう。表紙に戻る板があったら、押し札で次の地図を出せることも確かめてね。',
    [...slates,['place','指を置く場所',{edge:'左端',center:'地図の中央',tab:'「次の札」を押す'}]],
    row=>[['地図板',swipe({...row,distance:90})]],
    [{device:'cedar',place:'edge'},{device:'cedar',place:'center'},{device:'birch',place:'edge'},{device:'birch',place:'center'},{device:'cedar',place:'tab'},{device:'birch',place:'tab'}],
    row=>slateDrawing({...row,distance:90})),
  measurement('中央から、板の目盛りで60と90の長さをなぞろう。なぞり始めをそろえて比べると、どちらの板に長い動きが必要かな。',
    [...slates,['distance','なぞる長さ',{60:'目盛り60',90:'目盛り90'}]],
    row=>[['札を送るのに必要な長さ',spiritRule[row.device].travel],['地図板',swipe({...row,place:'center'})]],
    [{device:'cedar',distance:60},{device:'birch',distance:60},{device:'cedar',distance:90},{device:'birch',distance:90}]),
]);

export const workshopGestureTraces={
  'workshop-turn-a-hand-pose-into-one-command-and-check-false-triggers':handSigns,
  'workshop-compare-the-same-swipe-on-two-handheld-platforms':mapSlates,
};
