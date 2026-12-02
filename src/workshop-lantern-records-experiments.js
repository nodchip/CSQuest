import {playEvents} from './workshop-measurements.js';

const lifetime={
  prompt:'灯り番の机には計算の途中だけ使うくぼみが一つと、前回の明るさを残す帳面があります。一度目の計算を終えてから二度目を始め、どこに何が残るか記そう。',
  controls:{first:'一度目の測り直しを始める',finish:'測った明るさを帳面に残して終える',
    second:'二度目の測り直しを始める',read:'今の明るさを明かり窓で読む'},
  start:()=>({work:null,previous:null,reading:null,note:''}),
  send(state,action){
    switch(action){
      case 'first':
        return state.work||state.previous!==null?state:{...state,work:{name:'測り直しの差',value:3},note:'机のくぼみを使い始めた。'};
      case 'finish':
        return !state.work||state.previous!==null?state:
          {...state,work:null,previous:20+state.work.value,note:'明るさを帳面に残し、机のくぼみを空けた。'};
      case 'second':
        return state.work||state.previous===null?state:
          {...state,work:{name:'次の目盛りの補正',value:2},note:'空いたくぼみを別の計算に使った。'};
      case 'read':
        return {...state,reading:26,note:'明かり窓で今の明るさを読んだ。'};
    }
  },
  read:({work,previous,reading,note})=>[['机のくぼみ',work?work.name+' '+work.value:'空き'],
    ['帳面の前回の明るさ',previous??'記録なし'],['明かり窓',reading??'まだ見ていない'],['したこと',note]],
  checks:{
    '一度目の計算が終わり、くぼみが空いたところを記す':s=>s.work===null&&s.previous!==null,
    '二度目の計算が前と同じ場所を使うところを記す':s=>s.work?.name==='次の目盛りの補正',
    '今の明るさを明かり窓で読んで記す':s=>s.reading!==null,
  },
};

const share={
  prompt:'二つの灯りを測ったら、灯り番が札を読みに来ます。一つ目を書いたところで札を読ませ、途中の札を渡した場合と、二つとも書き終えるまで手元に置いた場合を比べよう。',
  controls:{early:'途中でも札を読めるようにする',guard:'書き終えるまで札を手元に置く',
    write:'次の一つを札に書く',read:'灯り番が札を読む',reset:'前回の控えに戻す'},
  start:()=>({guarded:false,written:0,seen:null,note:''}),
  send(state,action){
    switch(action){
      case 'early':return {...state,guarded:false,seen:null,note:'途中でも読める場所に札を置いた。'};
      case 'guard':return {...state,guarded:true,seen:null,note:'書き終えるまで札を手元に置くことにした。'};
      case 'reset':return {...state,written:0,seen:null,note:'前回の控えに戻した。'};
      case 'write':return {...state,written:Math.min(2,state.written+1),seen:null,note:'札を書き進めた。'};
      case 'read':{
        const {guarded,written}=state;
        const seen=guarded&&written===1?'書き終わるまで待つ':(written>0?24:20)+'・'+(written===2?16:13);
        return {...state,seen,note:'灯り番が札を見に来た。'};
      }
    }
  },
  read:({written,guarded,seen,note})=>[['今回書いた灯り',written+'件'],['渡し方',guarded?'書き終えて渡す':'途中の札も読める'],
    ['灯り番が確かめたこと',seen??'まだ読んでいない'],['したこと',note]],
  checks:{
    '途中で読んで新旧の値が混じるところを記す':s=>s.seen==='24・13',
    '札を手元に置くと灯り番が待つところを記す':s=>s.seen==='書き終わるまで待つ',
    '二つそろった札を読んだところを記す':s=>s.guarded&&s.seen==='24・16',
  },
};

const storage={
  prompt:'棚の四つの箱には、一箱につき一枚の札を置けます。五枚目が届いても、読んでいる人の札は残したままにします。見終わった人が箱を返す前と後で、五枚目を置いてみよう。',
  controls:{request:'次の札を箱に入れる',finish:'一番の札を読み終える',release:'一番の箱を返す'},
  start:()=>({boxes:[1,2,3,4],viewing:true,next:5,note:'四つの箱を使っている。'}),
  send(state,action){
    const {boxes,next,viewing}=state;
    if(action==='finish')return {...state,viewing:false,note:'一番の札を読み終えた。'};
    if(action==='release'){
      if(viewing)return {...state,note:'まだ読んでいるので箱は返せない。'};
      if(boxes[0]!==1)return {...state,note:'一番の札に使っていた箱はもう返した。'};
      return {...state,boxes:[null,...boxes.slice(1)],note:'一番の札に使っていた箱を返した。'};
    }
    const free=boxes.indexOf(null);
    if(free<0)return {...state,note:next+'枚目は空くまで待つ。'};
    return {...state,boxes:boxes.map((number,i)=>i===free?next:number),next:next+1,note:next+'枚目を空いた箱に入れた。'};
  },
  read:({boxes,note})=>[['棚の箱',boxes.map(n=>n??'空き').join('・')],['したこと',note]],
  checks:{
    '五枚目を入れると満杯で待つところを記す':s=>s.note==='5枚目は空くまで待つ。',
    '読んでいる間は箱を返せないことを記す':s=>s.note==='まだ読んでいるので箱は返せない。',
    '空いた箱に五枚目を入れたところを記す':s=>s.boxes[0]===5,
  },
};

const shelf={
  prompt:'新しい札が来たら、四拍以内に置きます。札をまとめて片づける人は一枚ずつ調べるので、四枚あると四拍かかります。空きを先に作る場合と、札が来てから調べる場合で間に合うか比べよう。',
  controls:{quiet:'二枚だけある棚を用意する',busy:'四枚ある棚を用意する',
    reclaim:'札が来てから片づける',reserve:'札が来る前に片づけて箱を空ける'},
  start:()=>({load:null,time:null,reclaimed:null,method:null,note:''}),
  send(state,action){
    if(action==='quiet'||action==='busy'){
      const load=action==='quiet'?[true,false]:[true,true,true,false];
      return {...shelf.start(),load,note:'まだ使う札と、使い終えた札を置いた。'};
    }
    const {load}=state;
    if(!load)return {...state,note:'先に棚を用意しよう。'};
    const reclaimed=load.filter(inUse=>!inUse).length;
    if(action==='reserve')return {...state,method:'reserve',time:1,reclaimed,note:'先に棚を確かめ、空けておいた箱に新しい札を置いた。'};
    return {...state,method:'reclaim',time:load.length+1,reclaimed,note:'棚を確かめ、空けた箱に新しい札を置いた。'};
  },
  read:({load,time,reclaimed,method,note})=>[['棚にあった札',load?.length??'まだ用意していない'],
    ['調べて片づけた札',reclaimed??'—'],['調べるのにかけた時間',time===null?'まだ試していない':load.length+'拍（'+(method==='reserve'?'札が来る前':'札が来た後')+'）'],
    ['札が来てから置くまで',time===null?'まだ置いていない':time+'拍'],
    ['四拍の約束',time===null?'まだ試していない':time<=4?'間に合った':'間に合わなかった'],['したこと',note]],
  checks:{
    '二枚の棚でまとめて片づけた時間を記す':s=>s.method==='reclaim'&&s.load.length===2,
    '四枚の棚でまとめて片づけた時間を記す':s=>s.method==='reclaim'&&s.load.length===4,
    '四枚の棚で空けておいた箱を使った時間を記す':s=>s.method==='reserve'&&s.load.length===4,
  },
};

export const workshopLanternRecordsExperiments={
  'workshop-distinguish-variable-lifetime-and-protect-shared-measurement-memory':playEvents([lifetime,share]),
  'workshop-choose-a-memory-allocation-method-with-a-known-capacity-and-pause-budget':playEvents([storage,shelf]),
};
