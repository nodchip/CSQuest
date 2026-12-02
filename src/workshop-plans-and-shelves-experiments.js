import {playEvents} from './workshop-measurements.js';

const original=[3,2];
const base=[1,1],stone=[2,0],river=[0,2];
const form=values=>values.join('、');
const score=plan=>plan.reduce((sum,value)=>sum+value**2,0);
const difference=(a,b)=>a.map((value,i)=>(value-b[i])/2);
const donor=(a,b,c)=>difference(b,c).map((value,i)=>value+a[i]);
const additions={
  prompt:'基準の案は幅1、間隔1です。幅2、間隔0の案から、幅0、間隔2の案を引き、差の半分を加えよう。引く順を逆にした場合も試そう。',
  controls:{forward:'幅2の案から間隔2の案を引いて足す',back:'間隔2の案から幅2の案を引いて足す'},
  start:()=>({mode:null}),
  send(_,mode){
    const [from,to]=mode==='forward'?[stone,river]:[river,stone];
    return {mode,from,to,result:donor(base,from,to),note:'二つの案の差の半分を基準に足した。'};
  },
  read:s=>[['基準の案',form(base)],...(s.mode?[['引く順',form(s.from)+' から '+form(s.to)],['差の半分',form(difference(s.from,s.to))],
    ['新しい案',form(s.result)]]:[])],
  checks:{'幅2の案から引き始めて、新しい案を作る':s=>s.mode==='forward'&&s.result.join()==='2,0',
    '引く順を逆にして、幅と間隔に入る値を比べる':s=>s.mode==='back'&&s.result.join()==='0,2'},
};
const blending={
  prompt:'元の案は幅3、間隔2、新しい案は幅2、間隔0です。幅か間隔の一方を替え、目印からのずれを表す点を比べよう。点は二つのずれをそれぞれ二乗して足します。',
  controls:{width:'幅だけ新しい案にする',spacing:'間隔だけ新しい案にする',compare:'元の案と試した案の点を比べる'},
  start:()=>({mode:'width',result:null}),
  send(s,a){
    if(a!=='compare')return {mode:a,result:null,note:'元の案の一部を替えた。'};
    const fresh=donor(base,stone,river);
    const result=s.mode==='width'?[fresh[0],original[1]]:[original[0],fresh[1]];
    return {...s,result,note:'どちらも同じ目印からの点を数えた。'};
  },
  read:s=>[['元の案',form(original)],['元の案の点',String(score(original))],['替える所',s.mode==='width'?'幅':'間隔'],
    ...(s.result?[['試した案',form(s.result)],['試した案の点',String(score(s.result))],
      ['控えに残す案',score(s.result)<=score(original)?form(s.result):form(original)]]:[['試した案','未確認']])],
  checks:{'間隔だけ替えた案の点を記す':s=>s.mode==='spacing'&&s.result!==null&&score(s.result)===9,
    '幅を替えた案は点が8になると確かめる':s=>s.mode==='width'&&s.result!==null&&score(s.result)===8},
};
const initial=[original,base,stone,river];
const seeds={first:12,second:41};
const orderNames={first:'丘の順',second:'川辺の順'};
function improve(seed){
  let state=seed;
  function choose(length){
    state=(Math.imul(state,1664525)+1013904223)>>>0;
    return Math.floor(state/2**32*length);
  }
  const best=plans=>Math.min(...plans.map(score));
  let plans=initial;
  const history=[best(plans)],selections=[];
  for(let cycle=0;cycle<4;cycle++){
    plans=plans.map((previous,at)=>{
      const remaining=[0,1,2,3].filter(i=>i!==at);
      const a=remaining.splice(choose(remaining.length),1)[0];
      const b=remaining.splice(choose(remaining.length),1)[0];
      const [c]=remaining;
      const axis=choose(2);
      selections.push([a,b,c,axis]);
      const fresh=donor(plans[a],plans[b],plans[c]);
      const trial=previous.map((value,i)=>i===axis?fresh[i]:value);
      return score(trial)<=score(previous)?trial:previous;
    });
    history.push(best(plans));
  }
  return {plans,history,selections};
}
const generations={
  prompt:'四つの案から四回作り直します。一回の作業中は、四つとも作業前の控えから読みます。丘の順で進めてやり直し、川辺の順とも比べよう。',
  controls:{first:'丘の順で案を選ぶ',second:'川辺の順で案を選ぶ',simulate:'控えを残して四回作り直す',repeat:'最初に戻って同じ順でやり直す'},
  start:()=>({order:'first',result:null,repeated:null}),
  send(s,a){
    if(a==='first'||a==='second')return {order:a,result:null,repeated:null,note:'案を選ぶ順を変えた。'};
    if(a==='repeat'&&!s.result)return {...s,note:'先に四回作り直してから比べよう。'};
    const result=improve(seeds[s.order]);
    const repeated=a==='repeat'?JSON.stringify(s.result)===JSON.stringify(result):null;
    return {...s,result,repeated,note:a==='repeat'?'選んだ案と点を前の記録と比べた。':'四回の作業で、そのとき最も小さい点を記した。'};
  },
  read:s=>[['選ぶ順',orderNames[s.order]],['進めた回数',s.result?(s.result.history.length-1)+'回':'未確認'],
    ['最初からの一番小さい点',s.result?form(s.result.history):'未確認'],
    ['同じ順のやり直し',s.repeated===null?'未確認':s.repeated?'一致':'違う案になった']],
  checks:{'丘の順で四回試し、点の変化を控える':s=>s.order==='first'&&s.result!==null,
    '最初の案と順をそろえ、結果を再現する':s=>s.order==='first'&&s.repeated===true,
    '川辺の順でも試し、同じ目的で点を比べる':s=>s.order==='second'&&s.result?.selections.length===16},
};

const sorting={
  prompt:'棚には2と7が並び、4、1、6、3がまだ並んでいません。先頭の札を合う所に入れ、残る札が何枚ずつ減るか確かめよう。',
  controls:{insert:'未処理の先頭を、番号に合う場所に入れる',reset:'まだ四枚残る棚に戻す'},
  start:()=>({shelf:[2,7],remaining:[4,1,6,3],moved:0}),
  send(s,a){
    if(a==='reset')return sorting.start();
    if(s.remaining.length===0)return {...s,note:'全部の札を並べた。'};
    const [card,...remaining]=s.remaining;
    const later=s.shelf.findIndex(value=>value>card);
    const at=later<0?s.shelf.length:later;
    const shelf=[...s.shelf.slice(0,at),card,...s.shelf.slice(at)];
    return {shelf,remaining,moved:s.shelf.length-at,note:card+'の札を合う場所に入れた。'};
  },
  read:s=>[['並んだ棚',form(s.shelf)],['未処理',s.remaining.length+'枚'],['札を入れるために動かした枚数',s.moved+'枚']],
  checks:{'一枚入れ、残る仕事が三枚になることを記す':s=>s.remaining.length===3,
    'さらに一枚入れ、残る仕事が二枚になることを記す':s=>s.remaining.length===2},
};
const goal=13;
const midpoint=(lo,hi)=>Math.floor((lo+hi)/2);
function narrow(lo,hi,middle,direction){
  return direction==='left'?[lo,middle-1]:[middle+1,hi];
}
const searching={
  prompt:'番号順の棚1～16から13を探します。真ん中の札を読み、13があれば見つけたと記します。違ったら左か右を残して、また真ん中を読もう。',
  controls:{inspect:'範囲の真ん中の札を読む',left:'読んだ札より左だけを残す',right:'読んだ札より右だけを残す',reset:'棚の1～16をすべて候補に戻す'},
  start:()=>({lo:1,hi:16,seen:null,found:false,checked:[]}),
  send(s,a){
    if(a==='reset')return searching.start();
    if(s.lo>s.hi)return {...s,note:'見つからなかった。棚を元に戻してやり直そう。'};
    if(s.found)return {...s,note:'番号13を見つけた。'};
    if(a==='inspect'){
      const seen=midpoint(s.lo,s.hi);
      return {...s,seen,found:seen===goal,checked:[...s.checked,seen],note:'中央の札を読んだ。'};
    }
    if(s.seen===null)return {...s,note:'まず中央の札を読もう。'};
    const [lo,hi]=narrow(s.lo,s.hi,s.seen,a);
    return {...s,lo,hi,seen:null,note:'調べる範囲を狭めた。'};
  },
  read:s=>[['残る候補',s.lo>s.hi?'なし':s.lo===s.hi?String(s.lo):s.lo+'～'+s.hi],
    ['読んだ札',s.checked.length?form(s.checked):'未確認'],['探した結果',s.found?'13を見つけた':s.lo>s.hi?'見つからなかった':'探している途中']],
  checks:{'8を読んで右の九番から十六番を残す':s=>s.lo===9&&s.hi===16&&s.checked.join()==='8',
    '範囲を狭めて13を見つける':s=>s.found&&s.checked.join()==='8,12,14,13'},
};
function compareShelf(mode){
  const inspected=[];
  if(mode==='linear'){
    for(let value=1;value<=16;value++){
      inspected.push(value);
      if(value===goal)break;
    }
    return inspected;
  }
  let lo=1,hi=16;
  while(lo<=hi){
    const mid=midpoint(lo,hi);
    inspected.push(mid);
    if(mid===goal)break;
    [lo,hi]=narrow(lo,hi,mid,goal<mid?'left':'right');
  }
  return inspected;
}
const comparison={
  prompt:'同じ棚から13を探します。左端から一枚ずつ読む方法と、中央の札を読んで探す範囲を狭める方法で、何枚の札を比べたか数えよう。',
  controls:{linear:'左から順に一枚ずつ探す',half:'中央を読んで範囲を狭める'},
  start:()=>({mode:null,result:null}),
  send:(_,mode)=>({mode,result:compareShelf(mode),note:'探す間に読んだ札を数えた。'}),
  read:s=>[['探した札','13'],['比べた順',s.result?form(s.result):'未確認'],
    ['比べた札',s.result?s.result.length+'枚':'未確認']],
  checks:{'一枚ずつ読んで十三枚比べる':s=>s.mode==='linear'&&s.result.length===13,
    '範囲を狭めて四枚で探す':s=>s.mode==='half'&&s.result.length===4},
};

export const workshopPlansAndShelvesExperiments={
  'workshop-improve-the-valley-plan-by-combining-differences':playEvents([additions,blending,generations]),
  'workshop-leave-one-fewer-tag-or-half-the-shelf-after-each-step':playEvents([sorting,searching,comparison]),
};
