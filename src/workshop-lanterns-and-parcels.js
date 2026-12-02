import {Lantern,closed,litFacts,open,permits} from './workshop-lantern-facts.js';
import {back,front,parcels,reverseTrace} from './workshop-parcel-lists.js';
import {playEvents} from './workshop-measurements.js';

const names={bridge:'橋',forest:'森',gate:'門'};
const shown=items=>[...items].join('、')||'なし';
function changeLight(lights,place){
  return lights.includes(place)?lights.filter(name=>name!==place):[...lights,place];
}
function capture(lights){
  return litFacts(Object.values(names).map(name=>new Lantern(name,lights.includes(name))));
}
const initial=['橋','森'];
const inspection={
  prompt:'道を案内する係は灯りがついている場所を見に行けません。橋と森の灯りの点検結果を帳面に写します。橋の灯りを切り替え、写し直したときの違いも確かめよう。',
  controls:{bridge:'橋の灯りをつける・消す',inspect:'灯りの様子を見て帳面に写す'},
  start:()=>({lights:initial,record:null}),
  send(s,a){
    if(a==='bridge')return {...s,lights:changeLight(s.lights,names.bridge),note:'橋の灯りを切り替えた。'};
    return {...s,record:capture(s.lights),note:'ついている灯りを一つずつ確かめ、帳面に写した。'};
  },
  read:s=>[['実際についている灯り',shown(s.lights)],['帳面に写した場所',s.record?shown(s.record):'まだ写していない']],
  checks:{'橋と森の灯りを帳面に写す':s=>s.record?.has('橋')&&s.record.has('森'),
    '橋の灯りを消したあと、森だけを帳面に写す':s=>s.record?.size===1&&s.record.has('森')},
};

const ruleNames={lit:'灯りだけで決める',permit:'通行証だけで決める',all:'灯り・通行証・閉鎖の知らせを照らし合わせる'};
const applyRule=(mode,facts)=>mode==='all'?open(facts):mode==='lit'?[...facts]:[...permits];
const desk={
  prompt:'森には通行証がなく、門は閉鎖中です。係の判断を、帳面の灯りだけ、通行証だけ、三つの情報すべてを使う場合に替えて比べよう。',
  controls:ruleNames,start:()=>({mode:null,outcome:null}),
  send(s,mode){
    const outcome=applyRule(mode,capture(initial));
    return {mode,outcome,note:'案内係が選んだ決まりで通れる道を調べた。'};
  },
  read:s=>[['帳面にある灯り',shown(initial)],['通行証がある場所',shown(permits)],['閉鎖の知らせがある場所',shown(closed)],
    ...(s.outcome?[['通れると案内する場所',shown(s.outcome)]]:[])],
  checks:{'灯りだけで案内するとどうなるか見る':s=>s.mode==='lit',
    '通行証だけで案内するとどうなるか見る':s=>s.mode==='permit',
    '三つの情報をすべて照らし合わせる':s=>s.mode==='all'&&s.outcome.length===1&&s.outcome[0]==='橋'},
};

const synchronize={
  prompt:'橋の灯りが消えても、知らせが届くまで案内係は古い帳面を使っています。灯りを消した直後と、知らせを届けて帳面を書き直したあとに、通れる道を尋ねて比べよう。',
  controls:{bridge:'橋の灯りをつける・消す',publish:'知らせを届けて帳面を書き直す',ask:'案内係に通れる道を尋ねる'},
  start:()=>({lights:initial,record:capture(initial),outcome:null}),
  send(s,a){
    if(a==='bridge')return {...s,lights:changeLight(s.lights,names.bridge),outcome:null,note:'橋の灯りを切り替えた。帳面にはまだ知らせていない。'};
    if(a==='publish')return {...s,record:capture(s.lights),outcome:null,note:'案内係の帳面を、知らせが届いた時点の状態に書き直した。'};
    return {...s,outcome:open(s.record),note:'案内係が手元の帳面を見て答えた。'};
  },
  read:s=>[['実際についている灯り',shown(s.lights)],['帳面に書かれた場所',shown(s.record)],
    ...(s.outcome?[['通れると案内された場所',shown(s.outcome)]]:[])],
  checks:{'橋の灯りは消えていても、古い帳面では橋を案内する':s=>!s.lights.includes('橋')&&s.outcome?.includes('橋'),
    '最新の帳面で、通れる道はないと確かめる':s=>!s.lights.includes('橋')&&s.outcome?.length===0},
};

const tie={
  prompt:'台の上には、灯りと油の札を通したひもがあります。その先に葦の札を足して一列にしましょう。先にひもの端を結び切ったときと、つないでから結ぶときを比べてね。',
  controls:{join:'葦の札がついたひもを足す',close:'今のひもの端を結ぶ',reset:'二本のひもを元に戻す'},
  start:()=>({items:front,joined:false,closed:false,blocked:false}),
  send(s,a){
    if(a==='reset')return {...tie.start(),note:'二本のひもを元に戻した。'};
    if(a==='close')return {...s,closed:true,blocked:false,note:'今のひもの端を結んだ。'};
    if(s.joined)return {...s,note:'葦のひもはもうつながっている。'};
    if(s.closed)return {...s,blocked:true,note:'端は結び終わっていて、あとから葦のひもを足せない。'};
    return {...s,items:[...s.items,...back],joined:true,note:'葦の札を足した。端はまだ開いている。'};
  },
  read:s=>[['ひもに通した札',shown(s.items)],['ひもの端',s.blocked?'結んであり、葦のひもを足せない':s.closed?'結んだ':'まだ結んでいない']],
  checks:{'結んでから足そうとするとつながらない':s=>s.blocked,
    '葦のひもを足してから端を結ぶ':s=>s.joined&&s.closed},
};

const reversal={
  prompt:'届いた順の札を、あとから来たものが先になるように並べます。札を一枚ずつ移し、手前に足す場合と奥に足す場合を比べよう。',
  controls:{head:'読んだ札を手前に置く決まりにする',tail:'読んだ札を奥に置く決まりにする',
    next:'次の札を一枚移す',reset:'札を元の順に戻す'},
  start:()=>({mode:'head',out:[],left:[...front,...back]}),
  send(s,a){
    if(a!=='next')return {...reversal.start(),mode:a==='reset'?s.mode:a,note:'札を元の順に戻し、置き方を決めた。'};
    const [item,...left]=s.left;
    if(!item)return {...s,note:'元の列は空になった。'};
    const out=s.mode==='head'?[item,...s.out]:[...s.out,item];
    return {...s,left,out,note:item+'の札を移した。'};
  },
  read:s=>[['まだ移していない札',shown(s.left)],['移した先の列',shown(s.out)]],
  checks:{'札を奥に足し続けると元の順になる':s=>s.mode==='tail'&&s.left.length===0,
    '札を手前に足し続けると順が逆になる':s=>s.mode==='head'&&s.left.length===0},
};

const batches={regular:[...front,...back],empty:[],duplicate:['灯り','灯り','葦']};
const batchNames={regular:'三種類の荷札を使う',empty:'札のない棚を使う',duplicate:'灯りの札が二枚ある棚を使う'};
const testReverse={
  prompt:'手前に一枚ずつ足す手順を、荷札が三種類ある棚、空の棚、同じ札が二枚ある棚で動かし、出来上がる列を確かめよう。',
  controls:{...batchNames,test:'選んだ棚の札を逆順に並べる'},start:()=>({batch:'regular',out:null}),
  send(s,a){
    if(a!=='test')return {batch:a,out:null,note:'並べ直す棚を選んだ。'};
    return {...s,out:reverseTrace(batches[s.batch]).reversed,note:'選んだ棚の札を一枚ずつ手前に足した。'};
  },
  read:s=>[['元の札',shown(batches[s.batch])],...(s.out?[['並べ直した結果',shown(s.out)]]:[])],
  checks:Object.fromEntries(Object.entries(batchNames).map(([key,label])=>[label,s=>s.out&&s.batch===key])),
};

const modes={all:'届いた荷物を一件ずつ集める',group:'場所ごとに荷物を分ける',distinct:'荷物の種類だけを集める'};
function collect(rows,mode){
  const items=rows.map(([,item])=>item);
  if(mode==='group'){
    const places=[...new Set(rows.map(([place])=>place))].sort();
    return places.length?places.map(place=>[place,shown(rows.filter(([site])=>site===place).map(([,item])=>item))]):
      [['集めた結果','荷物がないので組ができない']];
  }
  return [['集めた結果',shown(mode==='distinct'?[...new Set(items)].sort():items)]];
}
const ledger={
  prompt:'荷物の控えから、届いた荷物を全部集める、場所ごとに分ける、種類だけを集める、の三つの仕事を試そう。荷物がまだ届いていない門だけに絞ったときも比べてね。',
  controls:{...modes,places:'すべての場所を読む',gate:'門の荷物だけを読む'},
  start:()=>({place:'places',mode:null,out:null}),
  send(s,a){
    if(a==='places'||a==='gate')return {place:a,mode:null,out:null,note:'荷物を集める範囲を替えた。'};
    const rows=s.place==='gate'?parcels.filter(([place])=>place==='門'):parcels;
    return {...s,mode:a,out:collect(rows,a),note:'帳面から荷物の控えを集めた。'};
  },
  read:s=>[['集める範囲',s.place==='gate'?'門だけ':'すべての場所'],...(s.out??[])],
  checks:{'すべての場所の荷物を一件ずつ集める':s=>s.place==='places'&&s.mode==='all',
    '場所ごとに分ける':s=>s.place==='places'&&s.mode==='group',
    '重複なしで種類だけを集める':s=>s.place==='places'&&s.mode==='distinct',
    '門だけに絞って一件ずつ集める':s=>s.place==='gate'&&s.mode==='all',
    '門だけに絞って場所ごとに分ける':s=>s.place==='gate'&&s.mode==='group'},
};

export const workshopLanternsAndParcels={
  'workshop-lantern-facts':playEvents([inspection,desk,synchronize]),
  'workshop-parcel-lists':playEvents([tie,reversal,testReverse,ledger]),
};
