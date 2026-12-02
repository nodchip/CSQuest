import {playEvents} from './workshop-measurements.js';

const cartControls={
  reset:'最初から試す',
  tick:'時を一刻み進める',
  load:'荷札を見て荷を積み始める',
  depart:'荷車を出す',
  repair:'灯りの点検をやり直す',
};

function cartScene({prompt,controls,interrupted=false,checks}){
  const initial=interrupted?{time:2,loadedAt:2,inspectionAt:null}:{time:0,loadedAt:null,inspectionAt:4};
  const start=()=>({...initial,departure:null,note:''});
  function send(state,action){
    if(action==='reset')return start();
    const {time,loadedAt,inspectionAt,departure}=state;
    if(departure!==null)return state;
    if(action==='tick')return {...state,time:time+1,note:'一刻み進めた。'};
    if(action==='load'){
      if(time<1)return {...state,note:'荷札がまだできていない。'};
      if(loadedAt!==null)return {...state,note:'積み込みの手配は済んでいる。'};
      return {...state,loadedAt:time+1,note:inspectionAt!==null&&time<inspectionAt?
        '灯りの点検中に積み始めた。':'荷札を確かめて積み始めた。'};
    }
    if(action==='repair'){
      if(inspectionAt!==null)return {...state,note:'点検は中止されていない。'};
      return {...state,inspectionAt:time+2,note:'灯りの点検を始めた。あと2刻み。'};
    }
    if(loadedAt===null||time<loadedAt)return {...state,note:'荷を積み終えるまで出られない。'};
    if(inspectionAt===null)return {...state,note:'点検は中止したまま。灯りがつくまで荷車を止める。'};
    if(time<inspectionAt)return {...state,note:'灯りの点検が済むまで出られない。'};
    return {...state,departure:time,note:interrupted?'荷を積み直すことなく出発した。':time+'刻みで出発した。'};
  }
  return {
    prompt,controls:Object.fromEntries([...controls,'reset'].map(action=>[action,cartControls[action]])),
    start,send,checks,
    read:({time,loadedAt,inspectionAt,departure,note})=>[
      ['経過',time+'刻み'],['荷札',time>=1?'確定':'作成中'],
      ['積み込み',loadedAt===null?'まだ':time>=loadedAt?'完了':'作業中'],
      ['灯りの点検',inspectionAt===null?'中止':time>=inspectionAt?'完了':'作業中'],
      ['荷車',departure===null?'待機中':departure+'刻みで出発'],['今回の結果',note],
    ],
  };
}

const cart=[
  cartScene({
    prompt:'荷札は1刻み、灯りの点検は4刻みで終わる予定です。荷札ができる前とできた後に積もうとすると、何が起きるでしょう？',
    controls:['tick','load'],
    checks:{
      '荷札ができる前に積もうとする':s=>s.note.includes('荷札がまだ'),
      '点検が終わる前に積み始める':s=>s.note.includes('点検中に積み始めた'),
    },
  }),
  cartScene({
    prompt:'荷を積むには1刻みかかります。荷を積んだ時と、灯りの点検も済んだ時に荷車を出してみましょう。',
    controls:['tick','load','depart'],
    checks:{
      '積み終えたが灯りがつく前に荷車を出そうとする':s=>s.note.includes('点検が済むまで'),
      '両方が済んでから荷車を出す':s=>s.departure!==null,
    },
  }),
  cartScene({
    prompt:'荷は積み終えましたが、灯りが消えて点検は中止になりました。荷を積み直さずに、灯りを点検してから出発しましょう。',
    controls:['tick','depart','repair'],interrupted:true,
    checks:{
      '点検が中止されたままだと出られないことを確かめる':s=>s.note.includes('点検は中止したまま'),
      '積み込みの記録を残して荷車を出す':s=>s.departure!==null&&s.loadedAt===2,
    },
  }),
];

const jobs=[
  {name:'刃を研ぐ',time:3},{name:'枠を削る',time:2},
  {name:'板を磨く',time:4},{name:'取っ手を付ける',time:1},
];
const ticket=job=>job.name+'：残り'+job.time+'刻み';
const assignment={
  prompt:'仕事札は四枚。左台にも右台にも、列の先頭から一枚ずつ渡しましょう。',
  controls:{left:'左台へ先頭の札を渡す',right:'右台へ先頭の札を渡す'},
  start:()=>({queue:jobs,left:null,right:null,note:''}),
  send(state,bench){
    if(state[bench])return {...state,note:'この台にはすでに仕事がある。'};
    const [job,...queue]=state.queue;
    return {...state,queue,[bench]:job,note:ticket(job)};
  },
  read:({queue,left,right,note})=>[
    ['待っている札',queue.map(ticket).join('、')],['左台',left?ticket(left):'空き'],
    ['右台',right?ticket(right):'空き'],['今回の結果',note],
  ],
  checks:{
    '空いた台に先頭の札を渡す':s=>s.queue.length<=3,
    'もう一つの台に次の札を渡す':s=>s.queue.length===2,
  },
};

function runBenches(count,rotate=false){
  const queue=jobs.map(job=>({...job}));
  const benches=Array(count).fill(null);
  const log=[];
  let most=0;
  while(queue.length||benches.some(Boolean)){
    const active=[];
    for(let i=0;i<count;i++){
      benches[i]??=queue.shift()??null;
      const job=benches[i];
      if(!job)continue;
      active.push(job.name);
      job.time--;
      if(job.time===0)benches[i]=null;
      else if(rotate&&queue.length){
        queue.push(job);
        benches[i]=null;
      }
    }
    most=Math.max(most,active.length);
    log.push(active.join('、'));
  }
  return {log,most};
}

function benchScene({prompt,controls,options,describe}){
  return {
    prompt,controls,start:()=>({mode:null,log:[],note:''}),
    send(state,mode){
      const trial=runBenches(...options[mode]);
      return {...trial,mode,note:describe(trial)};
    },
    read:({log,note})=>[...log.map((names,i)=>[(i+1)+'刻み目',names]),['今回の結果',note]],
    checks:Object.fromEntries(Object.entries(controls).map(([mode,label])=>[label,s=>s.mode===mode])),
  };
}

const benches=[
  assignment,
  benchScene({
    prompt:'空いた台はすぐ次の札を受け取ります。左台だけで進めた時と、両方の台を使った時で、最後に終わる時を比べましょう。',
    controls:{one:'左台だけで仕事を進める',two:'両方の台で仕事を進める'},
    options:{one:[1],two:[2]},describe:({log})=>log.length+'刻みで全て完了',
  }),
  benchScene({
    prompt:'左台だけでも、一刻みずつ仕事を交代できます。一刻みの間にいくつの仕事が進むか、両方の台を使う場合と比べましょう。',
    controls:{alternate:'左台で札を一刻みずつ交代する',parallel:'両方の台を一緒に使う'},
    options:{alternate:[1,true],parallel:[2]},describe:({most})=>'同じ刻みに進めた仕事は'+most+'件',
  }),
];

export const workshopCartAndBenchExperiments={
  'workshop-load-the-cart-before-everyone-has-finished':playEvents(cart),
  'workshop-share-four-jobs-between-two-benches':playEvents(benches),
};
