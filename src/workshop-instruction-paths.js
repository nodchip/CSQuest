import {runtimeExpected,runtimeReplay} from './runtime-regions.js';
import {instructions,run} from './workshop-branching-machine.js';
import {playEvents} from './workshop-measurements.js';

const objects={rule:'次に読む指示',task:'この仕事の番号と帰る先',tag:'どの仕事からも見える案内札',box:'別に置く数の箱'};
const rooms={book:'指示書',tray:'仕事ごとの枠',wall:'共通の札掛け',storage:'別に用意する置き場'};
const proper={rule:'book',task:'tray',tag:'wall',box:'storage'};
const assignment={
  prompt:'工房の道具を動かす前に、指示、仕事ごとの控え、みんなが使う案内札、別に置く数の箱を置きます。置き場所を決め、何を使えるか点検しよう。',
  controls:{...Object.fromEntries(Object.entries(objects).map(([key,label])=>[key,label+'を選ぶ'])),
    ...Object.fromEntries(Object.entries(rooms).map(([key,label])=>[key,label+'に置く'])),test:'今の置き場所で点検する'},
  start:()=>({chosen:'rule',places:{},result:null}),
  send(s,a){
    if(Object.hasOwn(objects,a))return {...s,chosen:a,note:'置くものを選んだ。'};
    if(Object.hasOwn(rooms,a))return {...s,places:{...s.places,[s.chosen]:a},result:null,note:'置き場所を決めた。'};
    const result=Object.keys(objects).filter(key=>s.places[key]!==proper[key]);
    return {...s,result,note:result.length?'まだ道具が使えない置き場所がある。':'必要な四つが正しい場所にそろった。'};
  },
  read:s=>[['いま選んでいるもの',objects[s.chosen]],...Object.entries(objects).map(([key,label])=>[label,rooms[s.places[key]]??'まだ置いていない']),
    ...(s.result?[['置き場所を見直すもの',s.result.map(key=>objects[key]).join('、')||'なし']]:[])],
  checks:{'同じ場所に置くと足りないものを確かめる':s=>s.result?.includes('box')&&s.places.box==='wall',
    '四種類の置き場所をそろえる':s=>s.result?.length===0},
};

const actions={allocate:'別の置き場に箱を用意する',call:'次の仕事を頼む',increment:'箱の札に1を足す',
  return:'今の仕事から帰る',free:'箱を片づける','judge:dangling':'棚の案内札がまだ何かを指しているか調べる',
  clear:'棚の案内札を外す'};
const towerRead=s=>[
  ['次の指示',actions[runtimeExpected(s)]??'指示はすべて終わった'],
  ['重なった作業枠',s.frames.map(frame=>frame.n).join(' → ')||'なし'],
  ['今の仕事から帰る先',s.frames.at(-1)?.returnTo??'なし'],
  ['棚の案内札',s.global?(s.heap.alive?'数の箱を指す':'片づけた箱を指したまま'):'なし'],
  ['数の箱',s.heap?(s.heap.alive?s.heap.value:'片づけ済み'):'まだ用意していない'],
];
function runTower(prompt,setup,controls,checks){
  return {
    prompt,controls:{...controls,inspect:'今残っているものを確かめる',reset:'この仕事の始めに戻る'},
    start:()=>({history:setup,state:runtimeReplay(setup),last:null}),
    send(s,a){
      if(a==='reset')return {history:setup,state:runtimeReplay(setup),last:null,note:'この仕事の始めに戻した。'};
      if(a==='inspect')return {...s,last:a,note:'仕事の枠、案内札、箱を見た。'};
      const next=a==='step'?runtimeExpected(s.state):a;
      if(!next||next!==runtimeExpected(s.state))return {...s,last:null,note:'今の指示を先に確かめよう。'};
      const history=[...s.history,next];
      return {history,state:runtimeReplay(history),last:next,note:actions[next]+'。'};
    },
    read:s=>towerRead(s.state),checks,
  };
}
const calls=runTower('最初は番号2の仕事を頼みます。今の仕事を残したまま次の仕事を頼み、番号0の仕事から順に帰って枠を片づけよう。',
  ['allocate'],{call:actions.call,increment:actions.increment,return:actions.return},{
    '番号2、1、0の作業枠を順に重ねる':s=>s.state.frames.length===3,
    '番号0から帰ると、番号1の作業枠に戻る':s=>s.last==='return'&&s.state.frames.length===2,
    '三つの仕事が終わり、作業枠がなくなる':s=>s.state.phase==='after',
  });
const execution=runTower('三つの仕事が同じ箱の案内札を使います。番号2と1の仕事で1ずつ足し、番号0の仕事は足さずに帰ります。指示を一枚ずつ進めて、箱の数を確かめてね。',
  [],{step:'次の指示を一枚進める'},{
    '番号2の仕事で箱の数を1にする':s=>s.last==='increment'&&s.state.heap.value===1,
    '番号1の仕事でも同じ箱を使い、数を2にする':s=>s.last==='increment'&&s.state.heap.value===2,
    '番号0は足さずに帰る':s=>s.last==='return'&&s.state.frames.length===2&&s.state.heap.value===2,
  });
const returns=['allocate','call','increment','call','increment','call','return','return','return'];
const clean=runTower('すべての仕事が本部へ帰りました。作業枠と、あとからも使える箱を確かめます。箱を片づけても案内札が残るので、何を指しているか確かめてから外そう。',
  returns,{free:actions.free,'judge:dangling':actions['judge:dangling'],clear:actions.clear},{
    '仕事の枠はなく、箱と案内札は残る':s=>s.last==='inspect'&&s.state.phase==='after'&&s.state.heap.alive,
    '箱を片づけても案内札は残る':s=>s.last==='free'&&s.state.global!==null&&!s.state.heap.alive,
    '片づけた箱への案内札も外す':s=>s.state.phase==='done'&&s.state.global===null,
  });

function start(input){return {n:input,sum:0,pc:0};}
function nextFrame(s,exitEarly=false){
  const {pc,...values}=s;
  if(pc===null)return s;
  if(exitEarly&&pc===3){
    instructions[pc].act(values);
    return {...values,pc:6};
  }
  const target=instructions[pc].act(values);
  return {...values,pc:target};
}
function execute(input,early){
  let state=start(input),visits=[];
  while(state.pc!==null){
    visits.push(state.pc);
    state=nextFrame(state,early);
  }
  return {visits,total:state.sum};
}
const loop={
  prompt:'石を三つ数えます。残りが奇数なら1、偶数なら2を控えに足し、石を一つ減らします。そこで終える道と、残りの確認へ戻る道をつなぎ、合計がどう変わるか比べよう。',
  controls:{back:'石を減らしたら残りの確認へ戻る',stop:'石を一つ減らしたら数えるのをやめる',test:'今のつなぎ方で数える'},
  start:()=>({mode:'stop',result:null}),
  send(s,a){return a==='test'?{...s,result:execute(3,s.mode==='stop'),note:'つないだ道を最後までたどった。'}:
    {mode:a,result:null,note:'石を減らした後に進む先を替えた。'};},
  read:s=>[['減らした後',s.mode==='back'?'残りの確認へ戻る':'そこで終える'],
    ...(s.result?[['石を減らした回数',s.result.visits.filter(pc=>pc===3).length],['控えの合計',s.result.total]]:[])],
  checks:{'最初の一つで終えると残りを数えない':s=>s.mode==='stop'&&s.result?.total===1,
    '残りを見直して三つとも数える':s=>s.mode==='back'&&s.result?.total===4},
};
const cards={0:'残りを調べる',1:'残りが偶数か奇数か見る',2:'2を足す',3:'石を一つ減らす',
  4:'1を足す',5:'もう一枚の札に進む',6:'帳面を閉じる'};
const routing={
  prompt:'指示札に番号を付けました。石が残っているときと、0のときに、最初の札からどこへ進むか見ます。次に、石を一つ減らす札を動かして行き先を確かめよう。',
  controls:{zero:'石0で最初の札を使う',some:'石3で最初の札を使う',join:'石を一つ減らす札を使う'},
  start:()=>({case:null,from:null,to:null,n:null}),
  send(s,a){
    const from=a==='join'?3:0;
    const state=nextFrame({...start(a==='zero'?0:3),pc:from});
    return {case:a,from,to:state.pc,n:state.n,note:'指示札を動かして、進む先を調べた。'};
  },
  read:s=>s.case?[['使った札',s.from+'番 '+cards[s.from]],['次の札',s.to+'番 '+cards[s.to]],['残りの石',s.n]]:[],
  checks:{'石が0なら帳面を閉じる札へ進む':s=>s.case==='zero'&&s.to===6,'残りがあれば偶数か奇数かを見る':s=>s.case==='some'&&s.to===1,
    '石を減らしたら最初の札へ戻る':s=>s.case==='join'&&s.to===0},
};
const trace={
  prompt:'石三つ分を数えます。札を一枚進めたり、次に残りを確かめるところまで進めたりして、足した数と次の札を追ってね。',
  controls:{step:'次の札を一枚進める',round:'残りを確かめるところまで進める',reset:'石が三つの時点に戻す'},
  start:()=>({frame:start(3),last:null}),
  send(s,a){
    if(a==='reset')return {...trace.start(),note:'石が三つの時点に戻した。'};
    let frame=nextFrame(s.frame);
    if(a==='round')while(frame.pc!==0&&frame.pc!==null)frame=nextFrame(frame);
    return {frame,last:s.frame.pc,note:'残りの石と、帳面に書いた合計を確かめた。'};
  },
  read:s=>[['残りの石',s.frame.n],['控えの合計',s.frame.sum],
    ['次の札',s.frame.pc===null?'すべて終えた':s.frame.pc+'番 '+cards[s.frame.pc]]],
  checks:{'最初は残りがあり、偶数か奇数かを調べる':s=>s.last===0&&s.frame.pc===1&&s.frame.n===3,
    '一つ目で1を足し、残りが二つになる':s=>s.frame.pc===0&&s.frame.n===2&&s.frame.sum===1,
    '次の一つで2を足す':s=>s.frame.pc===0&&s.frame.n===1&&s.frame.sum===3,
    '残りがなくなり合計は4':s=>s.frame.pc===null&&s.frame.sum===4},
};
const counts={negative:-1,zero:0,one:1,three:3,four:4};
const results={
  prompt:'伝わった残りの数が負だったり、0だったりする場合もあります。五つの数を選び、何回足してどんな合計になるか試そう。',
  controls:Object.fromEntries(Object.entries(counts).map(([key,value])=>[key,'残りを'+value+'として数える'])),
  start:()=>({example:null,result:null,count:null}),
  send(s,example){
    const result=run(counts[example]);
    return {example,result:result.result,count:result.rows.filter(row=>row[0]==='2'||row[0]==='4').length,
      note:'選んだ残りの数から、帳面を閉じるところまで動かした。'};
  },
  read:s=>s.example?[['初めの残り',counts[s.example]],['数を足した回数',s.count],['控えの合計',s.result]]:[],
  checks:Object.fromEntries(Object.entries(counts).map(([example,value])=>['残り'+value+'の場合を確認する',s=>s.example===example])),
};

export const workshopInstructionPaths={
  'workshop-machine-trays':playEvents([assignment,calls,execution,clean]),
  'workshop-branching-machine':playEvents([loop,routing,trace,results]),
};
