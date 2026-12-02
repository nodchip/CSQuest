import {playEvents} from './workshop-measurements.js';
import {createHeapSort,stepHeapSort} from './heap-sort.js';
import {decimalDigit} from './radix-sort.js';
import {kmpPrefix} from './kmp-runes.js';
import {commonPrefixLength} from './lcs.js';

const join=list=>list.join('、')||'なし';
const heap={
  prompt:'上にある9を列の最後に置こう。残りの三枚だけで、大きい子の札を上に移そう。',
  controls:{take:'一番上の9を列の最後に置く',repair:'大きい子と上の札を交換する',reset:'最初に戻す'},
  start:()=>({...createHeapSort([9,6,7,2]),phase:'extract',focus:null}),
  send(s,a){
    if(a==='reset')return heap.start();
    const next=stepHeapSort(s,a==='take'?'extract':'swap:2');
    return {...next,note:next.message};
  },
  read:s=>[['札の列',join(s.values)],['確定した最後の札',join(s.values.slice(s.active))]],
  checks:{'末尾の9を確定する':s=>s.values.join()==='2,6,7,9','残る札の最大の7を上に移す':s=>s.values.join()==='7,6,2,9'},
};
const marked=[[12,'赤'],[21,'青'],[11,'白'],[12,'金']];
function collect(cards,place,reverse=false){
  const boxes=Array.from({length:10},()=>[]);
  for(const card of cards)boxes[decimalDigit(card[0],place)].push(card);
  return boxes.flatMap(box=>reverse?box.reverse():box);
}
const digits={
  prompt:'一の位で分けた札を集めよう。箱の中を後ろから取った場合と、入れた順に取った場合で、十の位を整えた後の並びを比べよう。',
  controls:{ones:'一の位で分け、各箱から入れた順に取る',reverse:'一の位は後ろから取り、十の位も整える',tens:'十の位で分け、各箱から入れた順に取る'},
  start:()=>({pass:null,cards:marked}),
  send(s,a){
    if(a==='ones')return {pass:a,cards:collect(marked,0),note:'一の位の札を集めた。'};
    if(a==='reverse')return {pass:a,cards:collect(collect(marked,0,true),1),note:'一の位の同じ箱から後ろを先に取った。'};
    if(s.pass!=='ones')return {...s,note:'先に一の位の札を入れた順に集めよう。'};
    return {pass:a,cards:collect(s.cards,1),note:'十の位の箱も入れた順に集めた。'};
  },
  read:s=>[['札の列',join(s.cards.map(([n,color])=>n+color))]],
  checks:{'一の位の箱を入れた順に集める':s=>s.pass==='ones',
    '同じ箱を後ろから集めると、同じ12の順が逆になる':s=>s.pass==='reverse'&&s.cards[1][1]==='金',
    '両方の位で入れた順に集め、二枚の12の順を保つ':s=>s.pass==='tens'&&s.cards[1][1]==='赤'},
};
const reach={
  prompt:'入口から橋、橋から塔への片道があります。まず片道だけの案内で調べ、橋で道を継いでもよい案内に変えよう。',
  controls:{bridge:'橋で二つの道をつなぐ',inspect:'入口から塔への道を確かめる',reset:'片道だけの案内に戻す'},
  start:()=>({roads:[[false,true,false],[false,false,true],[false,false,false]],via:false,seen:false}),
  send(s,a){
    if(a==='reset')return reach.start();
    if(a==='inspect')return {...s,seen:true,note:'道をたどれるか確認した。'};
    return {roads:s.roads.map((row,from)=>row.map((direct,to)=>direct||(s.roads[from][1]&&s.roads[1][to]))),via:true,seen:false,note:'橋を経由する道順を足した。'};
  },
  read:s=>[['入口から塔',!s.seen?'未確認':s.roads[0][2]?'道をたどれる':'道順がない'],['塔から入口',!s.seen?'未確認':s.roads[2][0]?'道をたどれる':'道順がない']],
  checks:{'片道だけの案内で確認する':s=>s.seen&&!s.via&&!s.roads[0][2],
    '橋を経由すると塔に着けるが、逆向きは増えない':s=>s.seen&&s.via&&s.roads[0][2]&&!s.roads[2][0]},
};
const jobs={a:'入口',b:'橋',c:'塔',d:'門'};
const before={a:[],b:[],c:['a','b'],d:['c']};
const tasks={
  prompt:'塔を直す前に入口と橋の札が、門を直す前に塔の札が要ります。入口だけ済ませて塔を始めようとし、足りない作業を済ませて進もう。',
  controls:Object.fromEntries(Object.entries(jobs).map(([id,label])=>[id,label+'の作業をする'])),
  start:()=>({finished:[],blocked:false}),
  send(s,a){
    if(s.finished.includes(a))return {...s,note:'その作業は済んでいる。'};
    const missing=before[a].filter(id=>!s.finished.includes(id));
    if(missing.length)return {...s,blocked:a==='c'&&missing.join()==='b',note:join(missing.map(id=>jobs[id]))+'の札を待っている。'};
    return {finished:[...s.finished,a],blocked:false,note:jobs[a]+'の札を受け取った。'};
  },
  read:s=>[['終えた作業',join(s.finished.map(id=>jobs[id]))],['今の様子',s.note??'入口と橋から始められる。']],
  checks:{'入口だけを終えても塔は橋を待つ':s=>s.blocked,'必要な札を順にそろえて四件を終える':s=>s.finished.length===4},
};
const scroll='ABABABAC',sign='ABABAC';
function front(){
  const border=kmpPrefix(sign),looked=[];
  let i=0,j=0;
  while(i<scroll.length&&j<sign.length){
    looked.push(i+1);
    if(scroll[i]===sign[j]){i++;j++;}
    else if(j)j=border[j-1];
    else i++;
  }
  return {looked,position:j===sign.length?i-j+1:null};
}
function back(){
  const looked=[];
  for(let start=0;start+sign.length<=scroll.length;){
    let i=sign.length-1;
    while(i>=0){
      looked.push(start+i+1);
      if(sign[i]!==scroll[start+i])break;
      i--;
    }
    if(i<0)return {looked,position:start+1};
    start+=Math.max(1,i-sign.lastIndexOf(scroll[start+i]));
  }
  return {looked,position:null};
}
const matching={
  prompt:'巻物から印を探します。前から比べて重なる印を使う方法と、後ろから比べて違った印でずらす方法を試そう。',
  controls:{front:'前から比べ、重なる印を使う',back:'後ろから比べ、違った印に合わせてずらす'},
  start:()=>({method:null}),
  send:(_,method)=>({method,...(method==='front'?front():back()),note:'比べた順を記録した。'}),
  read:s=>[['巻物',scroll],['探す印',sign],['見た位置',s.looked?join(s.looked):'未確認'],['印の位置',s.position?s.position+'番目':'未確認']],
  checks:{'前から調べて三番目に見つける':s=>s.method==='front'&&s.position===3,'後ろから比べても同じ位置を得る':s=>s.method==='back'&&s.position===3},
};
const first='ABAC',second='BAAC';
function maxShared(){
  const lengths=Array.from({length:first.length+1},()=>Array(second.length+1).fill(0));
  for(let i=1;i<=first.length;i++){
    for(let j=1;j<=second.length;j++)lengths[i][j]=commonPrefixLength(first[i-1]===second[j-1],lengths[i-1][j-1],lengths[i-1][j],lengths[i][j-1]);
  }
  return lengths[first.length][second.length];
}
function fits(source,marks){
  let cursor=0;
  for(const mark of marks){
    const at=source.indexOf(mark,cursor);
    if(at<0)return false;
    cursor=at+1;
  }
  return true;
}
const shared={
  prompt:'二つの巻物にB、Aの順が残るか調べてからCを足そう。途中の印を飛ばせますが、並んだ順は変えられません。',
  controls:{a:'末尾にAを足す',b:'末尾にBを足す',c:'末尾にCを足す',check:'両方の巻物に同じ順で残るか調べる',reset:'選んだ印を取り除く'},
  start:()=>({marks:'',result:null}),
  send(s,a){
    if(a==='reset')return shared.start();
    if(a==='check')return {...s,result:{fits:fits(first,s.marks)&&fits(second,s.marks),max:maxShared()},note:'両方に同じ順が残るか調べた。'};
    if(s.marks.length>=4)return {...s,note:'四枚まで選べる。'};
    return {marks:s.marks+a.toUpperCase(),result:null,note:'印を加えた。'};
  },
  read:s=>[['二つの巻物',first+' と '+second],['選んだ印',s.marks||'なし'],
    ['選んだ順',!s.result?'未確認':s.result.fits?s.marks.length+'枚とも残せる':'片方に同じ順で残せない'],['最長',s.result?s.result.max+'枚':'未確認']],
  checks:{'二枚を同じ順で残す':s=>s.marks.length===2&&s.result?.fits,'三枚を残し、最長と照合する':s=>s.marks.length===3&&s.result?.fits&&s.result.max===3},
};
const samples={short:'ad',long:'abccd',wrong:'abce'};
const rules={
  prompt:'aで始まり、bかcが何枚でも続き、dで終わる印を探します。間が空の札、何枚もある札、最後が違う札を調べよう。',
  controls:Object.fromEntries(Object.entries(samples).map(([id,text])=>[id,text+'の札を調べる'])),
  start:()=>({id:null,result:null}),
  send:(_,id)=>({id,result:/^a[bc]*d$/.test(samples[id]),note:'札全体を調べた。'}),
  read:s=>[['調べた札',samples[s.id]??'なし'],['合わせた判定',s.result===null?'未確認':s.result?'合う':'合わない']],
  checks:{'間が空でも合う':s=>s.id==='short'&&s.result,'間にbとcがあっても合う':s=>s.id==='long'&&s.result,
    '最後がeの札では合わない':s=>s.id==='wrong'&&!s.result},
};

const ledgers={left:{name:'左',work:[6,7],valid:true},right:{name:'右',work:[14],valid:true},rejected:{name:'途中',work:[16],valid:false}};
const total=book=>book.work.reduce((sum,value)=>sum+value,0);
const work={
  prompt:'左は二段、右は一段です。途中の帳面には検めの印が足りません。三冊の中から、検めを済ませた帳面で仕事が大きい方を選ぼう。',
  controls:{left:'左の帳面を検める',right:'右の帳面を検める',rejected:'途中の帳面を検める',select:'検めに通った帳面を比べる'},
  start:()=>({seen:[],selected:null}),
  send(s,a){
    if(a!=='select')return {seen:[...new Set([...s.seen,a])],selected:null,note:'帳面の印と仕事を数えた。'};
    const valid=s.seen.map(id=>ledgers[id]).filter(book=>book.valid);
    return {...s,selected:valid.sort((a,b)=>total(b)-total(a))[0]?.name??'なし',note:'検めに通った帳面を比べた。'};
  },
  read:s=>[...Object.entries(ledgers).map(([id,book])=>[book.name+'の帳面',!s.seen.includes(id)?'未確認':
    book.valid?'仕事'+total(book)+'（'+book.work.length+'段）':'検めの印が足りない']),['選ばれた帳面',s.selected??'まだ選んでいない']],
  checks:{'二段ある左の帳面を検める':s=>s.seen.includes('left'),'三冊を検め、仕事の多い有効な帳面を選ぶ':s=>s.seen.length===3&&s.selected==='右'},
};
const votes={east:{weight:5,round:2},west:{weight:4,round:2},stale:{weight:3,round:1}};
const approval=seen=>seen.reduce((sum,id)=>sum+(votes[id].round===2?votes[id].weight:0),0);
const stake={
  prompt:'重みの合計は12。今の集いの同じ決定へ8以上の承認が必要です。東と前の集いの札を受け取り、西の札が届いた後と比べよう。',
  controls:{east:'東の重み5の札を届ける',west:'西の重み4の札を届ける',stale:'前の集いの重み3の札を届ける'},
  start:()=>({seen:[]}),
  send:(s,a)=>({seen:[...new Set([...s.seen,a])],note:votes[a].round===2?'今回の承認の札を受け取った。':'前の承認を分けた。'}),
  read:s=>[['今回の承認',approval(s.seen)+' / 12'],['帳面の扱い',approval(s.seen)>=8?'今回の承認で受け付ける':'承認を待つ']],
  checks:{'前の札を足さず、今回の承認は5だけとなる':s=>s.seen.includes('stale')&&approval(s.seen)===5,
    '今回の決定で承認が9あり、基準を満たす':s=>approval(s.seen)===9},
};
const comparison={
  prompt:'仕事で選ぶ卓と承認で受け付ける卓で、一冊を受け付ける根拠を比べます。どちらの卓も灯りで照らして検めるので、油も数えよう。',
  controls:{work:'仕事で選ぶ卓を使う',stake:'承認で受け付ける卓を使う',measure:'札と灯りの油を調べる'},
  start:()=>({mode:'work',result:null}),
  send(s,a){
    if(a!=='measure')return {mode:a,result:null,note:'使う卓を選んだ。'};
    const result=s.mode==='work'?{evidence:total(ledgers.right),oil:ledgers.right.work.length+2}:
      {evidence:approval(['east','west','stale']),oil:Object.keys(votes).length};
    return {...s,result,note:'帳面の根拠と、検める間の油を数えた。'};
  },
  read:s=>s.result?[s.mode==='work'?['仕事の跡',String(s.result.evidence)]:['今回の承認',s.result.evidence+' / 12'],
    ['灯りの油',s.result.oil+'目盛り']]:[['計った量','未確認']],
  checks:{'仕事で選ぶ卓では仕事と灯りを数える':s=>s.mode==='work'&&s.result!==null,
    '承認の卓でも札とは別に灯りを数える':s=>s.mode==='stake'&&s.result!==null},
};

export const workshopArchiveAndCouncilExperiments={
  'workshop-review-seven-specialized-ways-to-solve-archive-tasks':playEvents([heap,digits,reach,tasks,matching,shared,rules]),
  'workshop-compare-two-ways-the-council-accepts-a-ledger':playEvents([work,stake,comparison]),
};
