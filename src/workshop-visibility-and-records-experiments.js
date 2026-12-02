import {playEvents} from './workshop-measurements.js';

const other={west:'east',east:'west'};
const names={west:'西',east:'東'};
function readingLine(reads){
  return '西は'+(reads.west??'まだ読んでいない')+'、東は'+(reads.east??'まだ読んでいない');
}
function benchScene({prompt,buffered=false,checks}){
  const start=()=>({shelf:{west:0,east:0},waiting:{west:false,east:false},step:{west:0,east:0},reads:{},note:''});
  const controls={west:'西の係が次の作業をする',east:'東の係が次の作業をする',reset:'最初から試す'};
  if(buffered)Object.assign(controls,{publishWest:'西の手元の札を棚に置く',publishEast:'東の手元の札を棚に置く'});
  return {
    prompt,controls,start,
    send(state,action){
      if(action==='reset')return start();
      const {shelf,waiting,step,reads}=state;
      if(action==='publishWest'||action==='publishEast'){
        const side=action==='publishWest'?'west':'east';
        if(!waiting[side])return {...state,note:names[side]+'の手元には置く札がない。'};
        const placed={...shelf,[side]:1};
        return {...state,shelf:placed,waiting:{...waiting,[side]:false},
          note:'棚は西'+placed.west+'、東'+placed.east+'。先に読んだ数は西'+(reads.west??'まだ読んでいない')+'、東'+(reads.east??'まだ読んでいない')+'。'};
      }
      const name=names[action];
      if(step[action]===2)return {...state,note:name+'の係は札を読んだ。'};
      const next={...state,step:{...step,[action]:step[action]+1}};
      if(step[action]===0)return buffered?
        {...next,waiting:{...waiting,[action]:true},note:name+'の係が1と書き、手元に残した。'}:
        {...next,shelf:{...shelf,[action]:1},note:name+'の係が1と書き、その場で棚に置いた。'};
      const read=shelf[other[action]];
      const updated={...reads,[action]:read};
      return {...next,reads:updated,note:readingLine(updated)+'。'};
    },
    read:({shelf,waiting,reads,note})=>[['西の棚',String(shelf.west)],['東の棚',String(shelf.east)],
      ['手元で待つ札',Object.keys(waiting).filter(side=>waiting[side]).map(side=>names[side]+'1').join('、')||'なし'],
      ['先に読んだ数',readingLine(reads)],['今回の結果',note]],
    checks,
  };
}
const shared=benchScene({
  prompt:'東と西の係は、それぞれ自分の棚に1を置いてから相手の棚を読みます。最初はどちらも0です。西の二つの作業を先にする場合と、二人とも札を置いてから読む場合を比べましょう。',
  checks:{'西の係を先に動かし、西が0、東が1を読むことを確かめる':s=>s.reads.west===0&&s.reads.east===1,
    '両方が棚に札を置いてから読み、二人とも1を読む':s=>s.reads.west===1&&s.reads.east===1},
});
const delayed=benchScene({
  prompt:'今度は、書いた札をその場で棚に置かずに手元で待たせます。手元に札がある間にお互いの棚を読み、あとから両方の札を置いて比べましょう。',
  buffered:true,
  checks:{
    '二人とも1を書いたがまだ棚に置いていない時に、相手の0を読む':s=>s.waiting.west&&s.waiting.east&&s.reads.west===0&&s.reads.east===0,
    'そのあと札を置いて棚を両方1にする':s=>s.shelf.west===1&&s.shelf.east===1&&s.reads.west===0&&s.reads.east===0,
  },
});
const sign={
  prompt:'旗印が0ならまだ用意はできていません。書き手は品物札の42を置いてから旗を1に替えます。読み手は旗を確かめてから品物の棚を開き、前後で何が見えるか記録しましょう。',
  controls:{flag:'読み手が旗の印を確かめる',take:'読み手が品物の棚を開く',stock:'書き手が品物札の42を置く',
    raise:'書き手が旗の印を1に替える',reset:'最初から試す'},
  start:()=>({stock:null,flag:0,seen:null,read:null,note:''}),
  send(state,action){
    if(action==='reset')return sign.start();
    if(action==='stock')return {...state,stock:42,note:'品物札の42を先に棚へ置いた。'};
    if(action==='raise')return state.stock===null?{...state,note:'先に品物を置こう。'}:
      {...state,flag:1,note:'品物を置いてから旗を1に替えた。'};
    if(action==='flag')return {...state,seen:state.flag,read:null,note:'向こうの旗は'+state.flag+'だった。'};
    if(state.seen===null)return {...state,note:'棚を開ける前に旗を確かめよう。'};
    if(state.seen!==1)return {...state,read:'blocked',note:'旗は0。品物の札は読めない。'};
    return {...state,read:state.stock,note:'棚の品物札から'+state.stock+'を読んだ。'};
  },
  read:({flag,seen,read,note})=>[['旗の今の印',String(flag)],['読み手が確かめた印',seen??'まだ見ていない'],
    ['読み手が読んだ数',read==='blocked'?'読んでいない':read??'まだ棚を開けていない'],['今回の結果',note]],
  checks:{'まだ旗が0の時は品物を読めないことを記録する':s=>s.read==='blocked',
    '旗の1を読み、置いてあった品物の数を読む':s=>s.seen===1&&s.read===42},
};

const keys={west:'青札',east:'赤札'};
const book={
  prompt:'共用の帳面で、西の係が青札の数を3、東の係が赤札の数を5にします。一つの札を書いた後、もう一つの札の欄に何があるか見ましょう。',
  controls:{west:'西が青札に3を書く',east:'東が赤札に5を書く',reset:'空の帳面から試す'},
  start:()=>({entries:{},note:''}),
  send(state,action){
    if(action==='reset')return book.start();
    const entries={...state.entries,[keys[action]]:action==='west'?3:5};
    return {entries,note:'青札は'+(entries['青札']??'空欄')+'、赤札は'+(entries['赤札']??'空欄')+'。'};
  },
  read:({entries,note})=>[['青札',entries['青札']??'空欄'],['赤札',entries['赤札']??'空欄'],['今回の結果',note]],
  checks:{'青札に書き、赤札は空いたままと確かめる':s=>s.entries['青札']===3&&!Object.hasOwn(s.entries,'赤札'),
    '赤札に書き、もとの青札も残ることを確かめる':s=>s.entries['青札']===3&&s.entries['赤札']===5},
};
const stamps=['松印','鳥印'];
const shelves={
  prompt:'松印と鳥印の札を二つの棚に置きます。印ごとに置く棚を決める時と、同じ札の写しを両方に置く時に、どちらの棚から何を見つけられるか確かめましょう。',
  controls:{divide:'松印は西、鳥印は東へ分ける',copy:'西と東に同じ写しを一組ずつ置く',find:'二つの棚で松印と鳥印を探す'},
  start:()=>({west:[],east:[],mode:null,found:null,note:''}),
  send(state,action){
    if(action==='divide')return {west:stamps.slice(0,1),east:stamps.slice(1),mode:action,found:null,note:'印ごとに二つの棚へ分けた。'};
    if(action==='copy')return {west:[...stamps],east:[...stamps],mode:action,found:null,note:'同じ札を両方の棚に置いた。'};
    if(!state.mode)return {...state,note:'先に札の置き方を決めよう。'};
    const west=stamps.filter(mark=>state.west.includes(mark)).join('と');
    const east=stamps.filter(mark=>state.east.includes(mark)).join('と');
    return {...state,found:{west,east},note:west===east?'両方の棚に'+west+'がある。':'西に'+west+'、東に'+east+'がある。'};
  },
  read:({found,note})=>[['西の棚で見つけた札',found?.west??'まだ探していない'],['東の棚で見つけた札',found?.east??'まだ探していない'],
    ['今回の結果',note]],
  checks:{'分けた棚で各印を探す':s=>s.mode==='divide'&&s.found!==null,'両方にある写しを探す':s=>s.mode==='copy'&&s.found!==null},
};

const oldBooks=[{revision:7,value:3},{revision:8,value:4}];
const labels={7:'七番',8:'八番',9:'九番'};
const versions={
  prompt:'青札の七番には3、今の八番には4と書いてあります。七番を見て5に直した札が遅れて到着しました。どの控えをもとにしたか確かめ、今の数と照合してから新しい控えに載せましょう。',
  controls:{arrive:'遅れて届いた変更を受け取る',old:'棚に残した七番の青札を開く',
    review:'今の八番と届いた青札を照らし合わせる',apply:'照らし合わせた青札を新しい控えに載せる',reset:'最初から試す'},
  start:()=>({books:oldBooks,draft:null,oldRead:false,reviewed:false,written:false,note:''}),
  send(state,action){
    if(action==='reset')return versions.start();
    const current=state.books.at(-1);
    if(action==='arrive'){
      if(state.written)return {...state,note:'同じ変更はすでに九番に載せた。'};
      return {...state,draft:{base:7,value:5},reviewed:false,note:'七番をもとにした変更は保留。今の控えは'+labels[current.revision]+'。'};
    }
    if(action==='old'){
      const old=state.books.find(record=>record.revision===7);
      return {...state,oldRead:true,note:'七番の青札は'+old.value+'。古い棚に残っている。'};
    }
    if(!state.draft)return {...state,note:'先に届いた変更を確かめよう。'};
    if(action==='review'){
      const draft={...state.draft,base:current.revision};
      return {...state,draft,reviewed:true,note:'今の'+current.value+'と届いた'+draft.value+'を確認した。'+labels[current.revision]+'から書き直せる。'};
    }
    if(!state.reviewed||state.draft.base!==current.revision)return {...state,note:'届いた控えと今の控えが違う。先に照らし合わせよう。'};
    const record={revision:current.revision+1,value:state.draft.value};
    return {...state,books:[...state.books,record],draft:null,written:true,note:'青札を'+record.value+'として'+labels[record.revision]+'に載せた。'};
  },
  read:({books,draft,note})=>[['棚に残る青札の控え',books.map(record=>labels[record.revision]+'は'+record.value).join('、')],
    ['届いた変更',draft?labels[draft.base]+'をもとに'+draft.value:'なし'],['今回の結果',note]],
  checks:{
    '古い控えの変更が保留されることを確かめる':s=>s.draft?.base===7,
    '七番の青札に3が残っていることを記録する':s=>s.oldRead,
    '今の控えと照らし合わせて、青札を九番に載せる':s=>s.written&&s.books.at(-1).value===5,
  },
};

export const workshopVisibilityAndRecordsExperiments={
  'workshop-check-when-the-other-bench-can-see-the-writing':playEvents([shared,delayed,sign]),
  'workshop-keep-each-workshops-place-in-a-shared-record':playEvents([book,shelves,versions]),
};
