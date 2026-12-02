import {playEvents} from './workshop-measurements.js';

function scrollStart(){
  return {shelf:true,reader:false,note:''};
}
const held=state=>state.shelf||state.reader;
const scrollRead=({shelf,reader,note})=>[['貸し出し棚',shelf?'巻物がある':'外した'],
  ['読み手',reader?'手元で持っている':'持っていない'],['巻物',shelf||reader?'まだ読める':'書庫へ片づけた'],['今回の結果',note]];
const loan={
  prompt:'読み手に巻物を貸したあと、棚から貸し出しの分を外します。手元で読めるか確かめ、読み終えた人から巻物を受け取りましょう。',
  controls:{borrow:'棚にある巻物を読み手に貸す',remove:'貸し出しの棚から巻物を下ろす',read:'読み手が巻物を読む',
    return:'読み手が巻物を手放す',reset:'最初から試す'},
  start:()=>({...scrollStart(),result:null}),
  send(state,action){
    if(action==='reset')return loan.start();
    if(action==='borrow')return state.shelf?{...state,reader:true,result:null,note:'読み手が借りた。'}:
      {...state,note:'棚にはもう巻物がない。'};
    if(action==='remove')return {...state,shelf:false,result:null,note:state.reader?'棚から外したが、読み手は持っている。':'読み手がいないので片づけた。'};
    if(action==='read')return {...state,result:state.reader?'read':null,note:state.reader?'読み手の手元では42を読める。':'読み手の手元にはない。'};
    if(!state.reader)return {...state,note:'読み手は持っていない。'};
    return {...state,reader:false,result:state.shelf?null:'released',note:state.shelf?'棚にまだ貸し出し分がある。':'最後の読み手が返したので片づけた。'};
  },
  read:scrollRead,
  checks:{'棚から外しても読み手の手元では読めると確かめる':s=>!s.shelf&&s.result==='read',
    '読み手が最後に返すと巻物を片づけられる':s=>!held(s)&&s.result==='released'},
};

const marker={
  prompt:'巻物があった場所を示す目印が残ります。目印をたどって巻物を借り、読み終えたらすぐ返します。片づけたあと、同じ目印でもう一度借りようとしてみましょう。',
  controls:{lookup:'目印をたどり、借りられたら読んで返す',remove:'棚から外して巻物を片づける',reset:'最初から試す'},
  start:()=>({...scrollStart(),result:null}),
  send(state,action){
    if(action==='reset')return marker.start();
    if(action==='remove')return {...state,shelf:false,result:null,note:'棚の巻物を片づけた。位置の目印は残っている。'};
    if(!held(state))return {...state,result:'missing',note:'目印だけがあり、借りられる巻物はない。'};
    return {...state,result:'read',note:'まだ巻物があり、手元で42を読んだ。読み終えてから棚へ戻した。'};
  },
  read:scrollRead,
  checks:{'目印から巻物を借りて読める場合を記録する':s=>s.result==='read',
    '片づけたあとは目印があっても借りられないと確かめる':s=>s.result==='missing'},
};

const finishReading={
  prompt:'貸し出しを止めた時に、一人はこの巻物を読み、もう一人は書庫で別の調べ物をしていました。この巻物の読み手だけを数える場合と、その時に書庫で読み始めていた全員を待つ場合で、いつ片づけられるか比べましょう。',
  controls:{count:'この巻物を持つ人だけ数える',grace:'書庫で読み始めていた全員を待つ',
    returnScroll:'巻物の読み手が読み終える',returnDesk:'別の調べ物をしていた人が読み終える'},
  start:()=>({mode:null,scroll:true,desk:true,removed:false,note:''}),
  send(state,action){
    if(action==='count'||action==='grace')return {...finishReading.start(),mode:action,note:'片づけ方を決め、書庫の貸し出しを止めた時から試す。'};
    if(!state.mode)return {...state,note:'先に片づけ方を決めよう。'};
    const key=action==='returnScroll'?'scroll':'desk';
    if(!state[key])return {...state,note:'その人はすでに読み終えた。'};
    const next={...state,[key]:false};
    const removed=!next.scroll&&(next.mode==='count'||!next.desk);
    const note=removed?(state.removed?'巻物は先に片づけた。':next.mode==='count'?'巻物を片づけた。':'全員が読み終えたので片づけた。'):
      next.scroll?'巻物の読み手がまだいる。':'別の調べ物が終わるまで片づけを待つ。';
    return {...next,removed,note};
  },
  read:({scroll,desk,removed,note})=>[['巻物の読み手',scroll?'まだ読んでいる':'読み終えた'],['別の調べ物',desk?'まだ読んでいる':'読み終えた'],
    ['巻物',removed?'片づけた':'時間を見て片づける'],['今回の結果',note]],
  checks:{
    '巻物の読み手だけを数え、手放した時に片づける':s=>s.mode==='count'&&s.removed&&s.desk,
    '全員を待つ場合は、巻物の読み手が終わっても待つ':s=>s.mode==='grace'&&!s.scroll&&s.desk&&!s.removed,
    '全員が読み終えた時に片づける':s=>s.mode==='grace'&&s.removed&&!s.desk,
  },
};

const fresh={
  prompt:'本館で青札を1から2に書き替えます。書き替えた後、別館へ新しい写しを届ける前と後で別館の青札を読みましょう。',
  controls:{update:'本館で青札を2に書き替える',deliver:'本館から青札の写しを別館に届ける',
    read:'別館の青札を開く',reset:'両方の青札が1の時から試す'},
  start:()=>({hall:1,annex:1,reading:null,note:''}),
  send(state,action){
    if(action==='reset')return fresh.start();
    if(action==='update')return {...state,hall:2,reading:null,note:'本館の書き替えが済んだ。'};
    if(action==='deliver')return {...state,annex:state.hall,reading:null,note:'本館の今の数を別館へ届けた。'};
    const note=state.hall===1?'別館で最初の1を読んだ。':state.annex===1?
      '書き替えは済んだが、別館では1が読めた。':'別館でも新しい2が読めた。';
    return {...state,reading:state.annex,note};
  },
  read:({hall,annex,reading,note})=>[['本館の青札',String(hall)],['別館の青札',String(annex)],
    ['開いた別館の青札',reading??'まだ開いていない'],['今回の結果',note]],
  checks:{'書き替えが済んでも別館では古い数が読めると確かめる':s=>s.hall===2&&s.reading===1,
    '写しを届けてから、別館でも新しい数を読む':s=>s.hall===2&&s.reading===2},
};

const notices={
  origin:'橋を開けた',reply:'橋を渡れた',independent:'泉に水が戻った',
};
const causes={
  prompt:'「橋を開けた」を読んだ人が「橋を渡れた」と返事を書きました。別館へは、泉の知らせ、橋を渡れた返事、橋を開けた知らせの順に届け、何がすぐ掲示できるか試しましょう。',
  controls:{origin:'「橋を開けた」の知らせを届ける',reply:'「橋を渡れた」の返事を届ける',
    independent:'「泉に水が戻った」の知らせを届ける',reset:'まだ届いていない時から試す'},
  start:()=>({arrived:{},visible:[],note:''}),
  send(state,action){
    if(action==='reset')return causes.start();
    if(state.arrived[action])return {...state,note:'この札はもう届いている。'};
    const arrived={...state.arrived,[action]:true};
    const visible=action!=='reply'||arrived.origin?[...state.visible,action]:state.visible;
    if(action==='origin'&&arrived.reply)visible.push('reply');
    const note=action==='reply'&&!arrived.origin?'返事は届いたが、橋の知らせを待つ。':
      action==='origin'&&arrived.reply?'橋の知らせが先に読めるようになった。その後に返事も掲示した。':'届いた「'+notices[action]+'」を掲示した。';
    return {arrived,visible,note};
  },
  read:({arrived,visible,note})=>[['掲示された順',visible.map(notice=>notices[notice]).join(' → ')||'まだない'],
    ['届いたが掲示を待つ札',arrived.reply&&!arrived.origin?notices.reply:'なし'],['今回の結果',note]],
  checks:{
    '泉の知らせは掲示し、元の知らせがない返事は待たせる':s=>s.visible.includes('independent')&&s.arrived.reply&&!s.arrived.origin,
    '元の知らせを先に掲示し、その後で返事を掲示する':s=>s.visible.includes('origin')&&s.visible.indexOf('reply')>s.visible.indexOf('origin'),
  },
};

const firstCopies={west:{revision:9,value:5},east:{revision:10,value:8}};
const sections={west:'本館',east:'別館'};
const converging={
  prompt:'本館と別館がそれぞれ青札を更新し、本館には九番の5、別館には十番の8があります。写しを送り合ったら、大きい番号を残す約束です。送り合う前と後で両方の青札を読みましょう。',
  controls:{toEast:'本館から別館へ九番の写しを届ける',toWest:'別館から本館へ十番の写しを届ける',read:'両方の青札を読み比べる',
    reset:'写しを送り合う前から試す'},
  start:()=>({copies:firstCopies,received:{},read:false,note:''}),
  send(state,action){
    if(action==='reset')return converging.start();
    if(action==='read'){
      const {west,east}=state.copies;
      return {...state,read:true,note:west.value===east.value?'両方の書庫で'+west.value+'を読めた。':'本館は'+west.value+'、別館は'+east.value+'。'};
    }
    const to=action==='toEast'?'east':'west';
    const from=to==='east'?'west':'east';
    const incoming=firstCopies[from];
    const choose=incoming.revision>state.copies[to].revision;
    return {...state,copies:{...state.copies,[to]:choose?incoming:state.copies[to]},received:{...state.received,[to]:true},
      read:false,note:sections[to]+'は届いた控えと今の控えを比べ、'+(choose?'新しい方に替えた。':'今の新しい方を残した。')};
  },
  read:({copies,received,note})=>Object.entries(copies).map(([side,card])=>[sections[side],
    card.revision+'番：'+card.value+'（'+(received[side]?'相手の写しと照合済み':'相手の写しはまだ')+'）']).concat([['今回の結果',note]]),
  checks:{
    '送り合う前には二つの書庫で異なる数が読めると確かめる':s=>s.read&&s.copies.west.value!==s.copies.east.value,
    '送り合ったあと同じ十番が読めると確かめる':s=>s.read&&s.received.west&&s.received.east&&s.copies.west.revision===10&&s.copies.east.revision===10,
  },
};

export const workshopScrollsAndCopiesExperiments={
  'workshop-keep-the-scroll-while-someone-is-still-reading-it':playEvents([loan,marker,finishReading]),
  'workshop-read-the-latest-entries-and-keep-their-causes':playEvents([fresh,causes,converging]),
};
