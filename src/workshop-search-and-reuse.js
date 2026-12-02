import {budget,finish} from './workshop-reused-records.js';
import {finitePropagate} from './finite-constraint.js';
import {inductivePredict,inductiveScore,inductiveTests} from './inductive-routes.js';
import {changingConditions,measurement,playEvents} from './workshop-measurements.js';

const keeper={
  prompt:'一回の作業で二枚の札を書きます。四回分を取っておくときと、終えた作業の札を片付けるときで、棚に何枚残るか比べよう。',
  controls:{archive:'四回分を棚に取っておく',reuse:'作業のたびに前の札を片付ける',write:'次の二枚に印を付ける',
    restart:'空の棚からやり直す'},
  start:()=>({mode:'archive',round:0,records:[]}),
  send(s,a){
    if(a==='restart'||a==='archive'||a==='reuse')return {...keeper.start(),mode:a==='restart'?s.mode:a,note:'空の棚から始める。'};
    if(s.round===4)return {...s,note:'四回分の作業を終えた。もう一方を試すには棚の使い方を替えよう。'};
    const round=s.round+1,pair=[round+'回目の左の札',round+'回目の右の札'];
    return {...s,round,records:s.mode==='archive'?[...s.records,...pair]:pair,note:'二枚の札に印を付けた。'};
  },
  read:s=>[['終えた作業',s.round+'回'],['棚にある札',s.records.length+'枚'],['残っている札',s.records.join('、')||'なし']],
  checks:{'四回分の札を保管して棚を確かめる':s=>s.mode==='archive'&&s.round===4,
    '前の札を片付けて同じ棚を使い、四回終える':s=>s.mode==='reuse'&&s.round===4},
};

const answer={
  prompt:'灯りの棚は0段目が0個、1段目が1個で、次の段からは下の二段の数を足します。5段目の数を二度尋ね、数え直す場合と、段ごとに答えを帳面に控える場合を比べよう。',
  controls:{plain:'そのつど数える',memo:'数えた結果を帳面に控える',count:'同じ灯りの数を尋ねる'},
  start:()=>({mode:'plain',queries:0,cache:{},total:0,last:null}),
  send(s,a){
    if(a==='plain'||a==='memo')return {...answer.start(),mode:a,note:'帳面を空にし、数え方を替えた。'};
    const result=finish(s.mode,s.cache);
    return {...s,queries:s.queries+1,cache:result.cache,total:s.total+result.computations,last:result,
      note:result.computations===0?'帳面に数字があり、数え直さずに答えた。':'灯りを数えて答えを出した。'};
  },
  read:s=>s.last?[['灯りの数',s.last.result],['今回、新しく数えた回数',s.last.computations],
    ['これまでに数えた回数',s.total],['帳面に残した答え',Object.keys(s.cache).length+'件']]:[],
  checks:{'帳面を使わず二度尋ねる':s=>s.mode==='plain'&&s.queries>=2,
    '帳面を使って二度尋ね、数え直さずに答える':s=>s.mode==='memo'&&s.queries>=2&&s.last.computations===0},
};

const limits={five:5,six:6};
const costs={
  prompt:'仕入れは三軒です。予算を超えたらその組み合わせを続けて調べる必要があるかな。予算を銅貨5枚と6枚に替えながら、最後まで調べる場合と、途中で止める場合を比べよう。',
  controls:{five:'予算を銅貨5枚にする',six:'予算を銅貨6枚にする',all:'最後の店まで調べる',prune:'予算を超えた組み合わせは打ち切る'},
  start:()=>({limit:5,mode:null,result:null}),
  send(s,a){
    if(a in limits)return {limit:limits[a],mode:null,result:null,note:'予算を銅貨'+limits[a]+'枚にした。'};
    return {...s,mode:a,result:budget(a==='prune',s.limit),note:'店ごとの品を調べ、買える組み合わせを数えた。'};
  },
  read:s=>[['予算',s.limit+'枚'],...(s.result?[['調べた候補',s.result.examined],['途中で止めた候補',s.result.rejected],
    ['買える組み合わせ',s.result.solutions.map(plan=>plan.join(' + ')).join('、')]]:[])],
  checks:{'銅貨5枚で最後まで調べる':s=>s.limit===5&&s.mode==='all',
    '銅貨5枚で途中で止める':s=>s.limit===5&&s.mode==='prune',
    '予算を銅貨6枚に増やして候補を探す':s=>s.limit===6&&s.mode==='prune'},
};

const compare={
  prompt:'明日は、同じ灯りの数を二度答え、銅貨5枚で仕入れます。帳面と仕入れの打ち切りを一つずつ使った場合と、両方を使った場合を比べよう。',
  controls:{plain:'灯りをそのつど数える',memo:'灯りの帳面を使う',all:'すべての店を調べる',prune:'予算を超えたら打ち切る',test:'明日の仕事を試す'},
  start:()=>({record:'plain',stop:'all',result:null}),
  send(s,a){
    if(a!=='test'){
      const field=a==='plain'||a==='memo'?'record':'stop';
      return {...s,[field]:a,result:null,note:'明日の準備を変えた。'};
    }
    const first=finish(s.record),second=finish(s.record,first.cache);
    return {...s,result:{computations:second.computations,examined:budget(s.stop==='prune').examined},
      note:'二度目の数え方と、仕入れで調べた数を確かめた。'};
  },
  read:s=>[['灯り','帳面を'+(s.record==='memo'?'使う':'使わない')],['仕入れ',s.stop==='prune'?'予算を超えたら打ち切る':'すべて調べる'],
    ...(s.result?[['二度目に数えた回数',s.result.computations],['仕入れで調べた候補',s.result.examined]]:[])],
  checks:{'帳面だけを使う':s=>s.result&&s.record==='memo'&&s.stop==='all',
    '仕入れだけ途中で打ち切る':s=>s.result&&s.record==='plain'&&s.stop==='prune',
    'どちらの工夫も使う':s=>s.result&&s.record==='memo'&&s.stop==='prune'},
};

const places=['橋','森','門'];
const conditions={permits:new Set(['橋','門']),lit:new Set(['橋','森'])};
const filterPlaces=rule=>places.filter(place=>conditions[rule].has(place));
const filter=measurement('見回り係に、行ってよい場所だけを伝えます。通行証を使う班と、灯りがある所を回る班で決まりが違います。同じ仕分け台に渡す札を替え、どの場所が残るか試そう。',
  [['rule','場所を選ぶ決まり',{permits:'通行証のある場所',lit:'灯りがある場所'}]],
  ({rule})=>[['残った場所',filterPlaces(rule).join('、')]],[{rule:'permits'},{rule:'lit'}]);

const initial={x:[1,2,3,4],y:[1,2,3,4]};
function available(sum,order){
  let next=initial;
  if(sum)next=finitePropagate(next,'sum');
  if(order)next=finitePropagate(next,'order');
  return next;
}
const fits=(x,y,sum,order)=>(!sum||x+y===5)&&(!order||x<y);
const pairs=domains=>domains.x.flatMap(x=>domains.y.filter(y=>fits(x,y,true,true)).map(y=>[x,y]));
const gate=measurement('門の左と右の皿には、それぞれ石を1個から4個まで置けます。石が合計5個、左が右より少ないという二つの決まりを一つずつ加え、残る数を比べよう。',
  [['sum','合計5個の決まり',{no:'使わない',yes:'使う'}],['order','左が右より少ない決まり',{no:'使わない',yes:'使う'}]],
  ({sum,order})=>{
    const res=available(sum==='yes',order==='yes');
    return [['左の候補',res.x.join('、')],['右の候補',res.y.join('、')],
      ...(sum==='yes'&&order==='yes'?[['両方の決まりを守る組',pairs(res).map(([x,y])=>'左'+x+'個と右'+y+'個').join('、')]]:[])];
  },[{sum:'yes',order:'no'},{sum:'no',order:'yes'},{sum:'yes',order:'yes'}]);

const ruleNames={direct:'一歩で着く場所に届ける',two:'二歩で着く場所に届ける',memorized:'手本にある二つの道だけを配達に使う'};
const testRoute=inductiveTests.AF;
const from='水車';
const to='広場';
const expected=rule=>inductivePredict(rule,testRoute.a,testRoute.b);
const induction=measurement('古い配達記録から、どの道なら手紙を届けられるか見極めます。手本に合うか調べたうえで、手本にない「水車から広場」でも試そう。',
  [['rule','配達の決まり',ruleNames],['cases','照らし合わせる記録',{old:'四件の手本',new:'水車から広場までの新しい配達'}]],
  ({rule,cases})=>cases==='old'?[['手本と一致',inductiveScore(rule)+'件 / 4件']]:
    [[from+'から'+to+'への配達',expected(rule)?'届けられると判断':'届けられないと判断'],
      ['実際の配達',testRoute.truth?'届いた':'届かなかった']],
  [{rule:'direct',cases:'old'},{rule:'memorized',cases:'old'},{rule:'two',cases:'old'},
    {rule:'memorized',cases:'new'},{rule:'two',cases:'new'}]);

const stones={two:2,three:3,four:4};
const departure=measurement('次の配達は、灯りのある場所を通ります。門を通るには両方の決まりに合うよう、左の皿に石を2個、右の皿には何個置くか決めます。水車から広場まで届ける決まりと一緒に試そう。',
  [['permit','見回りで使う札',{permits:'通行証のある場所',lit:'灯りがある場所'}],
    ['stones','右の皿の石',{four:'4個',two:'2個',three:'3個'}],
    ['route','配達の決まり',{memorized:ruleNames.memorized,two:ruleNames.two}]],
  ({permit,stones:count,route})=>{
    const open=fits(2,stones[count],true,true);
    return [['橋と森に灯りがあるか',['橋','森'].every(place=>filterPlaces(permit).includes(place))?'橋と森を確かめた':'森を確かめる札がない'],
      ['門',open?'開いた':'左2個と右'+stones[count]+'個では開かない'],
      ['広場へ届ける判断',expected(route)?'届けられる':'届けられない']];
  },[{permit:'permits',stones:'four',route:'memorized'},{permit:'lit',stones:'three',route:'two'}]);

export const workshopSearchAndReuse={
  'workshop-reused-records':playEvents([keeper,answer,costs,compare]),
  'workshop-rules-as-input':changingConditions([filter,gate,induction,departure]),
};
