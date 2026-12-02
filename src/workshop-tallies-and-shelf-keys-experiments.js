import {playEvents} from './workshop-measurements.js';

const tallyControls={old:'控えに1を足した数をそのまま書く',compare:'控えと今の数が同じ時だけ書く',west:'西が1を足して書こうとする',
  east:'東が1を足して書こうとする',read:'東が帳面の今の数を控えに写し直す',reset:'最初から試す'};
function tally({prompt,actions,initial,checks}){
  const start=()=>({...initial,taken:[],last:null,note:''});
  return {
    prompt,start,controls:Object.fromEntries([...actions,'reset'].map(action=>[action,tallyControls[action]])),
    send(state,action){
      if(action==='reset')return start();
      if(action==='old'||action==='compare')return {...start(),mode:action,note:'二人が最初の9を控えに写した時から試す。'};
      if(action==='read')return {...state,east:state.value,last:null,note:'東が今の'+state.value+'を控えに写した。'};
      if(!state.mode)return {...state,note:'どんな書き方にするか決めよう。'};
      if(state.taken.includes(action))return {...state,note:'その係の数は書いてある。'};
      const prior=state[action];
      const who=action==='west'?'西':'東';
      if(state.mode==='compare'&&prior!==state.value)return {...state,last:'refused',note:'今は'+state.value+'なので、'+who+'の古い控えでは書けない。'};
      const value=prior+1;
      const taken=[...state.taken,action];
      const note=taken.length===2&&value===10?'二人が足したのに帳面は10。先に足した分を上書きした。':
        who+'も一つ足し、帳面は'+value+'。';
      return {...state,taken,value,last:'written',note};
    },
    read:({value,west,east,note})=>[['帳面の数',String(value)],['西の控え',String(west)],['東の控え',String(east)],['今回の結果',note]],
    checks,
  };
}
const firstWrite=tally({
  prompt:'西と東がそれぞれ9を控えに写しました。西が先に書き、東が同じ控えから書きます。控えのまま書く場合と、今の数を照合する場合を比べましょう。',
  actions:['old','compare','west','east'],initial:{value:9,west:9,east:9,mode:null},
  checks:{'古い控えで上書きすると、二人分の増加が残らない':s=>s.mode==='old'&&s.taken.length===2&&s.value===10,
    '今の数を照合すると、古い控えでは書けない':s=>s.mode==='compare'&&s.last==='refused'&&s.value===10},
});
const reread=tally({
  prompt:'西が足して、帳面は10になっています。東は控えの9で一度試した後、今の数を写し直してからもう一つ足しましょう。',
  actions:['east','read'],initial:{value:10,west:9,east:9,mode:'compare'},
  checks:{'前の控え9で書けないことを確かめる':s=>s.last==='refused',
    '今の控え10を使って一つ足し、11にする':s=>s.last==='written'&&s.value===11},
});
const finishMark={
  prompt:'仕上がりの印と、荷の数を示す札は別々に掛けます。印を先に掛ける場合と、荷の札を置いてから印を掛ける場合で、読みに来た人が何を見つけるか試します。',
  controls:{mark:'仕上がりの印を掛ける',stock:'荷の数11の札を置く',look:'読みに来た人が印と荷の札を確かめる',reset:'印と札を外して試す'},
  start:()=>({marked:false,value:null,prepared:false,result:null,note:''}),
  send(state,action){
    if(action==='reset')return finishMark.start();
    if(action==='stock')return {...state,value:11,result:null,note:'荷の数11の札を置いた。'};
    if(action==='mark')return state.marked?{...state,note:'仕上がりの印はもうある。'}:
      {...state,marked:true,prepared:state.value!==null,result:null,note:'仕上がりの印を掛けた。'};
    if(!state.marked)return {...state,result:null,note:'仕上がりの印がまだない。'};
    return {...state,result:state.value===null?'early':'read',note:state.value===null?'印はあるが、荷の札はまだない。':'印を確かめ、荷の札の'+state.value+'を読んだ。'};
  },
  read:({marked,value,note})=>[['仕上がりの印',marked?'掛けた':'まだない'],['荷の札',value??'まだ置いていない'],['今回の結果',note]],
  checks:{'印だけが先に掛かると札を読めないことを確かめる':s=>s.result==='early',
    '荷の札を置き、次に印を掛けると11を読める':s=>s.prepared&&s.result==='read'},
};

const shelfControls={common:'二つの棚で共通の鍵を使う',separate:'棚ごとに鍵を用意する',north:'北の係が鍵を取りに行く',
  tick:'次の仕事が終わるまで待つ'};
function timingScene({prompt,actions,checks}){
  const start=()=>({mode:null,time:0,northStart:null,waiting:false,note:''});
  const southFinish=4;
  return {
    prompt,start,controls:Object.fromEntries(actions.map(action=>[action,shelfControls[action]])),
    send(state,action){
      if(action==='common'||action==='separate')return {...start(),mode:action,note:'鍵を用意し、南の仕事を始めた時から試す。'};
      if(!state.mode)return {...state,note:'先に鍵を用意しよう。'};
      if(action==='north'){
        if(state.northStart!==null)return {...state,note:'北の係は鍵を取って作業した。'};
        if(state.mode==='common'&&state.time<southFinish)return {...state,waiting:true,note:'北の係は共通の鍵を待つ。'};
        return {...state,northStart:state.time,note:'北の係も自分の鍵を取れた。'};
      }
      const northFinish=state.northStart===null?Infinity:state.northStart+1;
      const next=[southFinish,northFinish].filter(finish=>Number.isFinite(finish)&&finish>state.time);
      if(!next.length)return {...state,note:'次に終わる仕事はない。'};
      const time=Math.min(...next);
      const waiting=state.waiting&&time<southFinish;
      const northStart=state.waiting&&!waiting?time:state.northStart;
      const complete=time>=southFinish&&northStart!==null&&time>northStart;
      return {...state,time,waiting,northStart,note:complete?
        '南は4刻み、北は'+(northStart+1)+'刻みで完了。':state.waiting&&!waiting?'南が鍵を返し、北の係が受け取った。':'先に一つの仕事が終わった。'};
    },
    read:({mode,time,northStart,waiting,note})=>[['経過',time+'刻み'],['南の棚',mode===null?'まだ始めていない':time>=4?'仕事を終えた':'南が作業中'],
      ['北の棚',waiting?'鍵を待つ':northStart===null?'まだ始めていない':time>northStart?'仕事を終えた':'北が作業中'],['今回の結果',note]],
    checks,
  };
}
const keys=timingScene({
  prompt:'南の係が先に鍵を取りました。北にも鍵が要ります。共通の鍵と棚ごとの鍵で、北が仕事を始められるか確かめましょう。',
  actions:['common','separate','north'],
  checks:{'共通の鍵では北の係が待つ':s=>s.mode==='common'&&s.waiting,
    '棚を分けると、北の係も鍵を取れる':s=>s.mode==='separate'&&s.northStart===0},
});
const times=timingScene({
  prompt:'南の仕事は4刻み、北は1刻みかかります。どちらも0刻みから鍵を取りに行き、共通の鍵と棚ごとの鍵で終わる時を比べましょう。',
  actions:['common','separate','north','tick'],
  checks:{'共通鍵では北は南が終わったあとに終わると記録する':s=>s.mode==='common'&&s.northStart===4&&s.time===5,
    '棚ごとの鍵なら北が待たずに終わると記録する':s=>s.mode==='separate'&&s.northStart===0&&s.time===4},
});

const transfer={
  prompt:'南の札を北へ移します。札を取り出したら南の鍵を返す場合と、南、北の順で二つの鍵を取り、移し終えるまで持つ場合を試しましょう。運ぶ途中と運び終えた時に、照合する係が何を見られるか確かめます。',
  controls:{single:'南の鍵を取り、札を出したら返す',both:'南、北の順に鍵を取る',lift:'南の棚から札を取り上げる',
    place:'北の棚へ札を置いて鍵を戻す',look:'別の係が両方の棚を照合する'},
  start:()=>({locked:[],mode:null,place:'south',result:null,note:''}),
  send(state,action){
    if(action==='single'||action==='both')return {...transfer.start(),mode:action,locked:action==='single'?['south']:['south','north'],note:'最初から鍵を取って試す。'};
    if(action==='lift'){
      if(!state.locked.includes('south')||state.place!=='south')return {...state,note:'まず南の棚の鍵を確かめよう。'};
      return {...state,place:'carried',locked:state.mode==='single'?[]:state.locked,result:null,
        note:state.mode==='single'?'南から札を取り、南の鍵を戻した。':'南から札を取り、二つの鍵を持っている。'};
    }
    if(action==='place'){
      if(state.place!=='carried'||!state.locked.includes('north'))return {...state,note:'札を置くには北の鍵も必要。'};
      return {...state,place:'north',locked:[],result:null,note:'北へ札を置き、鍵を戻した。'};
    }
    if(state.locked.length)return {...state,result:'waiting',note:'二つの鍵を取っているので照合は待つ。'};
    const result=state.place;
    const note=result==='carried'?'途中で見ると札がどちらにもない。':
      result==='north'?'札は北だけにあり、二つの鍵も戻った。':'札は南の棚にある。';
    return {...state,result,note};
  },
  read:({locked,place,note})=>[['取った鍵',locked.map(side=>side==='south'?'南':'北').join('、')||'なし'],
    ['札',place==='carried'?'係が持っている':place==='north'?'北の棚':'南の棚'],['今回の結果',note]],
  checks:{'一つだけの鍵では移す途中の記録を照合できてしまう':s=>s.mode==='single'&&s.result==='carried',
    '二つの鍵で照合を待たせる':s=>s.mode==='both'&&s.result==='waiting'&&s.place==='carried',
    '札を北へ移し終え、鍵を戻してから照合する':s=>s.result==='north'&&s.locked.length===0},
};

export const workshopTalliesAndShelfKeysExperiments={
  'workshop-raise-the-shared-tally-only-if-the-old-value-matches':playEvents([firstWrite,reread,finishMark]),
  'workshop-give-independent-shelves-separate-keys':playEvents([keys,times,transfer]),
};
