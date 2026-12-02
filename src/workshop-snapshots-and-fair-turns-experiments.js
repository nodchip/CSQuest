import {playEvents} from './workshop-measurements.js';

const editions={
  prompt:'読み手が七番を開いています。同じ帳面の中身を書き替える方法と、別の帳面を用意する方法で、九番を公開しましょう。読みかけの人と次の人に何が見えるか確かめます。',
  controls:{overwrite:'開いている帳面をそのまま書き替える',copy:'九番を別の帳面に用意する',publish:'九番を新しい記録として公開する',read:'二人が開く帳面を読み比べる'},
  start:()=>({mode:null,publicVersion:7,readerVersion:7,read:false,note:''}),
  send(state,action){
    if(action==='overwrite'||action==='copy')return {...editions.start(),mode:action,note:'読み手が七番を開いた時から試す。'};
    if(!state.mode)return {...state,note:'先に九番の出し方を選ぼう。'};
    if(action==='publish')return {...state,publicVersion:9,readerVersion:state.mode==='overwrite'?9:7,read:false,note:'九番を公開した。'};
    if(state.publicVersion===7)return {...state,note:'まだ九番は公開していない。'};
    const note=state.readerVersion===9?'読みかけも、新しく開いた人も九番。':'読みかけの人は七番、新しい人は九番。';
    return {...state,read:true,note};
  },
  read:({publicVersion,readerVersion,note})=>[['今から開ける帳面',publicVersion+'番'],['読みかけの帳面',readerVersion+'番'],['今回の結果',note]],
  checks:{'同じ帳面を書き替えると読みかけの内容も変わる':s=>s.read&&s.readerVersion===9,
    '別の帳面を出して読みかけの七番を保つ':s=>s.read&&s.publicVersion===9&&s.readerVersion===7},
};
const tally={
  prompt:'今の数は9です。控えを取ったあとでほかの係が一つ足すと、控えの数が変わっていないかを確かめる操作はどうなるでしょう。失敗したら控えを取り直します。',
  controls:{copy:'今の数を控えに取る',other:'ほかの係が今の数に一つ足す',apply:'今と控えが同じなら一つ足す',reset:'数が9の時から試す'},
  start:()=>({value:9,snapshot:null,result:null,note:''}),
  send(state,action){
    if(action==='reset')return tally.start();
    if(action==='copy')return {...state,snapshot:state.value,result:null,note:'今の'+state.value+'を控えにした。'};
    if(action==='other')return {...state,value:state.value+1,result:null,note:'ほかの係が先に一つ足した。'};
    if(state.snapshot===null)return {...state,note:'先に今の数の控えを取ろう。'};
    if(state.snapshot!==state.value)return {...state,result:'stale',note:'控えと今の数が違うので見送った。'};
    const value=state.value+1;
    return {...state,value,result:'written',note:'今の数を確かめて'+value+'にした。'};
  },
  read:({value,snapshot,note})=>[['今の数',String(value)],['手元の控え',snapshot??'まだない'],['今回の結果',note]],
  checks:{'古い控えの値では書けないと確かめる':s=>s.result==='stale'&&s.value===10,'控えを取り直して11にする':s=>s.result==='written'&&s.value===11},
};
const lifespan={
  prompt:'読み手が七番を開いています。九番を一度に公開する窓口でも、係が鍵を持つ方式では返してもらうまで待つことがあります。鍵を返した後、七番をいつ片づけられるか調べましょう。',
  controls:{lock:'鍵を使って一度に九番を公開する方式にする',hold:'別の係が鍵を取る',release:'別の係が鍵を返す',
    publish:'新版を公開しようとする',retire:'古い七番を片づけられるか確かめる',finish:'読み手が七番を閉じる',reset:'最初から試す'},
  start:()=>({mode:null,held:false,published:false,reader:true,retired:false,result:null,note:''}),
  send(state,action){
    switch(action){
      case 'reset':return lifespan.start();
      case 'lock':return {...lifespan.start(),mode:'lock',note:'窓口で鍵を使う方式にした。'};
      case 'hold':return {...state,held:true,result:null,note:'別の係が鍵を取った。'};
      case 'release':return {...state,held:false,result:null,note:'別の係が鍵を棚に戻した。'};
      case 'finish':return {...state,reader:false,result:null,note:'読み手が七番を閉じた。'};
      case 'publish':
        if(state.published)return {...state,note:'九番はすでに公開している。'};
        if(!state.mode)return {...state,note:'先に公開する方式を決めよう。'};
        return state.held?{...state,result:'blocked',note:'鍵が戻るまで新版は載らない。'}:
          {...state,published:true,result:null,note:'新しく開く人に九番を出した。'};
      case 'retire':
        if(!state.published)return {...state,note:'七番はまだ新しく開く人にも渡している。'};
        return state.reader?{...state,result:'in-use',note:'新版は載ったが、七番は読み手が使っている。'}:
          {...state,retired:true,result:'retired',note:'読み手が閉じたので七番を片づけた。'};
    }
  },
  read:({held,published,reader,retired,note})=>[['鍵',held?'別の係が持つ':'棚にある'],['公開している帳面',published?'九番':'七番'],
    ['七番',retired?'片づけた':reader?'読み手が開いている':'書庫に残っている'],['今回の結果',note]],
  checks:{'公開は鍵が返るまで待つ':s=>s.result==='blocked',
    '新版を出せても七番は読まれていると確かめる':s=>s.result==='in-use',
    '読み手が閉じて七番を片づける':s=>s.result==='retired'},
};

const names={a:'甲',b:'乙',c:'丙'};
const progress={
  prompt:'乙が毎回最初に帳面の数を控えます。そのあと甲か丙が先に書いた時、全体と乙では何件ずつ確定したでしょう。甲、丙、甲の順に動かし、一回目と三回目を記録しましょう。',
  controls:{a:'乙が控えを取り、甲が先に書く',c:'乙が控えを取り、丙が先に書く',reset:'帳面を最初に戻す'},
  start:()=>({value:0,counts:{a:0,b:0,c:0},retries:0,note:''}),
  send(state,action){
    if(action==='reset')return progress.start();
    const reading=state.value;
    const value=state.value+1;
    const counts={...state.counts,[action]:state.counts[action]+1};
    const retries=state.retries+Number(reading!==value);
    return {value,counts,retries,note:'全体は'+value+'件、乙は'+counts.b+'件。'+names[action]+'が先に書き、乙は読み直した。'};
  },
  read:({counts,value,retries,note})=>[['全体の確定',value+'件'],...Object.entries(counts).map(([person,count])=>[names[person]+'の確定',count+'件']),
    ['乙の読み直し',retries+'回'],['今回の結果',note]],
  checks:{'一件進んでも乙は書けなかったと記録する':s=>s.value===1&&s.counts.b===0,
    '三件進んでも乙はまだ書けないと記録する':s=>s.value===3&&s.counts.b===0&&s.retries===3},
};
const chance={
  prompt:'乙が控えを取ってから書きます。ほかの係が先に書く試しと、乙が先に書ける試しで、結果を確かめましょう。',
  controls:{rival:'乙が控えを取った後で甲が書く',own:'甲を待たせ、乙が控えを取る',attempt:'乙が今の数と比べて書く'},
  start:()=>({mode:null,value:0,snapshot:null,result:null,note:''}),
  send(state,action){
    if(action==='rival'||action==='own'){
      const value=action==='rival'?1:0;
      return {mode:action,value,snapshot:0,result:null,note:action==='rival'?'乙が0を控え、甲が先に1を書いた。':'乙が0を控え、甲はまだ書いていない。'};
    }
    if(state.snapshot===null)return {...state,note:'まず乙が控えを取ろう。'};
    if(state.result)return {...state,note:'この順で試した結果はすでにある。'};
    if(state.value!==state.snapshot)return {...state,result:'stale',note:'控えが古くなり、乙は書けなかった。'};
    return {...state,value:state.value+1,result:'done',note:'乙が今の控えを使って書いた。'};
  },
  read:({value,snapshot,result,note})=>[['今の数',String(value)],['乙の控え',snapshot??'なし'],
    ['乙の仕事',result==='done'?'済んだ':result==='stale'?'まだ、控えを取り直す':'まだ'],['今回の結果',note]],
  checks:{'乙の前に甲が書くと控えが古くなる':s=>s.result==='stale','乙が先なら自分の仕事を終えられる':s=>s.result==='done'},
};

const arrivals=['b','a','c'];
const priorities=['a','c','b'];
const fairness={
  prompt:'乙、甲、丙の順に窓口へ来ました。優先札の順は甲、丙、乙です。優先札で二人を呼んだ時と、来た順に一人目を呼んだ時を比べましょう。',
  controls:{priority:'甲と丙の優先札を先にする',arrival:'窓口へ来た順に呼ぶ',serve:'次の係を呼び、帳面の仕事を終えてもらう'},
  start:()=>({mode:null,pending:arrivals,done:[],note:''}),
  send(state,action){
    if(action!=='serve')return {...fairness.start(),mode:action,note:'三人が窓口へ来た時から試す。'};
    if(!state.mode||!state.pending.length)return {...state,note:state.mode?'三人とも済んだ。':'先に呼ぶ順を決めよう。'};
    const next=state.mode==='arrival'?state.pending[0]:priorities.find(person=>state.pending.includes(person));
    const done=[...state.done,next];
    const pending=state.pending.filter(person=>person!==next);
    const note=state.mode==='priority'&&done.length===2&&pending.includes('b')?'優先順では乙がまだ待つ。':
      state.mode==='arrival'&&next==='b'?'先着順で乙の仕事が済んだ。':names[next]+'が帳面の仕事を終えた。';
    return {...state,done,pending,note};
  },
  read:({done,pending,note})=>[['待っている係',pending.map(person=>names[person]).join('、')||'なし'],
    ['終わった順',done.map(person=>names[person]).join('、')||'まだ'],['今回の結果',note]],
  checks:{'優先順で二人進んだあとも、乙が待つことを記録する':s=>s.mode==='priority'&&s.done.length===2&&s.pending.includes('b'),
    '先着順で乙が最初に終えることを記録する':s=>s.mode==='arrival'&&s.done[0]==='b'},
};

export const workshopSnapshotsAndFairTurnsExperiments={
  'workshop-publish-a-new-record-without-changing-the-copy-being-read':playEvents([editions,tally,lifespan]),
  'workshop-see-who-can-finish-while-the-shared-work-progresses':playEvents([progress,chance,fairness]),
};
