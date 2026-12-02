import {playEvents} from './workshop-measurements.js';

const leftCards=[1,5,7].map(number=>({number,side:'左'}));
const rightCards=[2,5,8].map(number=>({number,side:'右'}));
const showCards=cards=>cards.map(({number,side})=>number+side).join('、')||'なし';
const manual={
  prompt:'左と右、それぞれ先頭の札を取れます。まず5の札を右から先に入れた時の並びを見よう。次は並べ直して、小さい札を先に、同じ番号なら左を先に取ろう。',
  controls:{left:'左の束の先頭を取る',right:'右の束の先頭を取る',reset:'元の二つの束に戻す'},
  start:()=>({left:leftCards,right:rightCards,combined:[],wrongNumber:false,wrongOrder:false}),
  send(s,action){
    if(action==='reset')return manual.start();
    const card=s[action][0];
    if(!card)return {...s,note:'その束には札がない。'};
    const other=s[action==='left'?'right':'left'][0];
    const wrongNumber=s.wrongNumber||(other&&card.number>other.number);
    const wrongOrder=s.wrongOrder||(action==='right'&&other?.number===card.number);
    return {...s,[action]:s[action].slice(1),combined:[...s.combined,card],wrongNumber,wrongOrder,
      note:wrongOrder?'同じ番号の順が入れ替わった。':wrongNumber?'小さい番号の札を残して先に取った。':'先頭の札を合わせた。'};
  },
  read:s=>[['左の束',showCards(s.left)],['右の束',showCards(s.right)],['合わせた札',showCards(s.combined)],['今の様子',s.note??'合わせる場所は空いている。']],
  checks:{'同じ番号を右から取ると元の順が変わることを記す':s=>s.wrongOrder&&!s.wrongNumber,
    '小さい方から取り、同じ番号は元の順で全て残す':s=>s.combined.length===6&&!s.wrongNumber&&!s.wrongOrder},
};
function merge(left,right,key){
  const values=[];
  let a=0,b=0,comparisons=0;
  while(a<left.length&&b<right.length){
    comparisons++;
    if(key(left[a])<=key(right[b]))values.push(left[a++]);
    else values.push(right[b++]);
  }
  return {values:[...values,...left.slice(a),...right.slice(b)],comparisons};
}
function sort(values){
  if(values.length<2)return {values,comparisons:0};
  const mid=Math.floor(values.length/2);
  const left=sort(values.slice(0,mid)),right=sort(values.slice(mid));
  const output=merge(left.values,right.values,x=>x);
  return {...output,comparisons:output.comparisons+left.comparisons+right.comparisons};
}
const hands={
  prompt:'番号の逆順に並んだ16枚と128枚を、一人と二人でそれぞれ並べよう。一回の見比べに1刻かかり、二人の場合は札を分けて持ち寄るのに24刻かかります。',
  controls:{small:'札16枚で試す',large:'札128枚で試す',one:'一人で並べる',two:'二人に分ける',measure:'札を並べて時間を測る'},
  start:()=>({size:16,workers:1,time:null}),
  send(s,a){
    if(a==='small'||a==='large')return {...s,size:a==='small'?16:128,time:null};
    if(a==='one'||a==='two')return {...s,workers:a==='one'?1:2,time:null};
    const values=Array.from({length:s.size},(_,i)=>s.size-i);
    if(s.workers===1)return {...s,time:{sort:sort(values).comparisons,merge:0,travel:0},note:'一人で全ての札を並べた。'};
    const left=sort(values.slice(0,s.size/2)),right=sort(values.slice(s.size/2));
    const joined=merge(left.values,right.values,x=>x);
    return {...s,time:{sort:Math.max(left.comparisons,right.comparisons),merge:joined.comparisons,travel:24},note:'二人で分けて並べ、束を合わせた。'};
  },
  read:s=>[['札',s.size+'枚'],['並べる係',s.workers+'人'],
    ...(s.time?[['手分けして並べる時間',s.time.sort+'刻'],['束を合わせる時間',s.time.merge+'刻'],
      ['札の受け渡し',s.time.travel+'刻'],['全部で',s.time.sort+s.time.merge+s.time.travel+'刻']]:[['結果','未確認']])],
  checks:{'16枚を一人で並べる時間を記す':s=>s.size===16&&s.workers===1&&s.time!==null,
    '16枚を二人で並べる時間を記す':s=>s.size===16&&s.workers===2&&s.time!==null,
    '128枚を一人で並べる時間を記す':s=>s.size===128&&s.workers===1&&s.time!==null,
    '128枚を二人で並べる時間を記す':s=>s.size===128&&s.workers===2&&s.time!==null},
};
function locate(cards,number){
  let lo=0,hi=cards.length-1;
  while(lo<=hi){
    const i=Math.floor((lo+hi)/2),current=cards[i].number;
    if(current===number)return true;
    if(current<number)lo=i+1;
    else hi=i-1;
  }
  return false;
}
const publish={
  prompt:'受付では真ん中の番号を見て、前半か後半の片方だけを探します。まだ合わせていない二束で2の札を探し、次に合わせ終えた束を渡して探そう。',
  controls:{draft:'合わせていない札で2を探す',combine:'二つの束を番号順に合わせる',publish:'合わせた札を受付に渡す',search:'受付にある札で2を探す',reset:'受付に渡す前に戻る'},
  start:()=>({draft:[...leftCards,...rightCards],ready:false,posted:null,foundDraft:null,foundPosted:null}),
  send(s,a){
    if(a==='reset')return publish.start();
    if(a==='combine')return {...s,draft:merge(leftCards,rightCards,card=>card.number).values,ready:true,note:'二つの束を番号順に合わせた。'};
    if(a==='publish')return s.ready?{...s,posted:s.draft,note:'合わせた束を受付に渡した。'}:{...s,note:'受付に渡す前に二つの束を合わせよう。'};
    if(a==='draft')return {...s,foundDraft:locate([...leftCards,...rightCards],2),note:'合わせていない札を探した。'};
    return s.posted?{...s,foundPosted:locate(s.posted,2),note:'受付の札を探した。'}:{...s,note:'受付にはまだ札がない。'};
  },
  read:s=>[['合わせる台の札',showCards(s.draft)],['途中の札',s.foundDraft===null?'未確認':s.foundDraft?'2が見つかった':'2を見つけられない'],
    ['受付の札',s.foundPosted===null?'未確認':s.foundPosted?'2が見つかった':'2を見つけられない'],['今の様子',s.note??'受付は札を待っている。']],
  checks:{'合わせていない札から2を探しても見つからないことを記す':s=>s.foundDraft===false,
    '番号順に合わせ、受付に渡してから2を見つける':s=>s.foundPosted===true},
};

const names={entry:'入口',bridge:'橋',forest:'林',well:'井戸',hill:'丘',tower:'塔'};
const trails={entry:['bridge','forest'],bridge:['well','hill'],forest:['well','entry'],well:['tower'],hill:['tower'],tower:[]};
const places=list=>list.map(place=>names[place]).join('、')||'なし';
const entrance={
  prompt:'入口から続く道を調べよう。次は二人の係を同じ道数にある橋と林へ遣わし、それぞれの報告が届くことを確かめよう。',
  controls:{entry:'入口から一つ先を調べる',bridge:'橋の係から報告を受ける',forest:'林の係から報告を受ける',reset:'入口に戻る'},
  start:()=>({next:[],reports:[]}),
  send(s,a){
    if(a==='reset')return entrance.start();
    if(a==='entry')return {...s,next:trails.entry,note:'入口から一つ先の場所が分かった。'};
    if(!s.next.includes(a))return {...s,note:'入口から先の道を先に調べよう。'};
    if(s.reports.includes(a))return {...s,note:'その係からは報告を受けている。'};
    return {...s,reports:[...s.reports,a],note:names[a]+'に行った係から知らせが来た。'};
  },
  read:s=>[['次の見回り先',places(s.next)],['見回りから返った係',places(s.reports)],['今の様子',s.note??'係は入口にいる。']],
  checks:{'入口から一つ先に橋と林があることを確認する':s=>s.next.length===2&&s.reports.length===0,
    '同じ道数にある二つの場所から報告を受ける':s=>s.reports.length===2},
};
const uniqueNext=(candidates,seen)=>[...new Set(candidates)].filter(place=>!seen.includes(place));
const combine={
  prompt:'橋と林の係は、別々の道から同じ井戸に着きました。両方の知らせを受け取ったら、入口と重複を省いて次に行く場所を決めよう。',
  controls:{bridge:'橋の係から行き先を聞く',forest:'林の係から行き先を聞く',combine:'知らせを合わせ、重なりを省く',reset:'知らせを受け取る前に戻る'},
  start:()=>({reports:{},next:null}),
  send(s,a){
    if(a==='reset')return combine.start();
    if(a==='combine'){
      if(Object.keys(s.reports).length<2)return {...s,note:'二人の知らせがそろうまで待とう。'};
      return {...s,next:uniqueNext(Object.values(s.reports).flat(),['entry',...trails.entry]),note:'すでに見た場所と重なった場所を省いた。'};
    }
    return {...s,reports:{...s.reports,[a]:trails[a]},next:null,note:names[a]+'の係から知らせが来た。'};
  },
  read:s=>[['届いた行き先',places(Object.values(s.reports).flat())],['次の見回り先',s.next?places(s.next):'未確認'],['今の様子',s.note??'二人の知らせを待っている。']],
  checks:{'二人の報告から、重なった井戸と見回った入口を見つける':s=>Object.keys(s.reports).length===2&&s.next===null,
    '既出と重複を省き、次は井戸と丘へ向かう':s=>s.next?.join()==='well,hill'},
};
function layer(frontier,hops,graph){
  return uniqueNext(frontier.flatMap(place=>graph[place]),Object.keys(hops));
}
const travelTime=(from,to)=>from==='entry'&&to==='tower'?9:1;
function earliestTower(graph){
  function walk(place,visited){
    if(place==='tower')return 0;
    return Math.min(...graph[place].filter(next=>!visited.includes(next)).map(next=>
      travelTime(place,next)+walk(next,[...visited,next])));
  }
  return walk('entry',['entry']);
}
const endTrail={
  prompt:'入口から一つ先ずつ調べて、塔に着くまでの道の数を数えよう。次は、一つの道で塔まで行けるが9刻かかる峠道を加え、道の数と時間を比べよう。',
  controls:{advance:'今の見回り先から一つ先を調べる',shortcut:'入口から塔に通じる峠道を加える',compare:'塔までの道の数と時間を比べる',reset:'入口を調べる前に戻る'},
  start:()=>({frontier:['entry'],hops:{entry:0},short:false,report:null}),
  send(s,a){
    if(a==='reset')return endTrail.start();
    if(a==='shortcut')return {...s,short:true,report:null,note:'峠道を地図に加えた。'};
    const graph=s.short?{...trails,entry:[...trails.entry,'tower']}:trails;
    if(a==='compare')return {...s,report:{steps:s.short?1:s.hops.tower,shortest:s.short?travelTime('entry','tower'):s.hops.tower,earliest:earliestTower(graph)},note:'道の数と歩く時間を照合した。'};
    if(s.short)return {...s,note:'短い道順と時間を比べよう。'};
    const frontier=layer(s.frontier,s.hops,graph);
    if(!frontier.length)return {...s,note:'新しい見回り先はない。'};
    const distance=s.hops[s.frontier[0]]+1;
    const hops={...s.hops,...Object.fromEntries(frontier.map(place=>[place,distance]))};
    return {...s,hops,frontier,note:places(frontier)+'に着いた。'};
  },
  read:s=>[['今の見回り先',places(s.frontier)],['塔まで通る道',(s.short?s.report?.steps:s.hops.tower)===undefined?'未確認':(s.short?s.report.steps:s.hops.tower)+'本'],
    ...(s.report?[['短い道順でかかる時間',s.report.shortest===undefined?'未確認':s.report.shortest+'刻'],['着くまでが早い道でかかる時間',s.report.earliest+'刻']]:[])],
  checks:{'道を一つずつたどり、塔までの本数を求める':s=>!s.short&&s.hops.tower===3,
    '峠道を加え、道の数が減っても時間が増えることを確かめる':s=>s.short&&s.report?.shortest>s.report?.earliest},
};

export const workshopPilesAndTrailsExperiments={
  'workshop-merge-sorted-piles-and-check-when-helpers-pay-off':playEvents([manual,hands,publish]),
  'workshop-mark-the-next-trail-frontier-without-counting-a-place-twice':playEvents([entrance,combine,endTrail]),
};
