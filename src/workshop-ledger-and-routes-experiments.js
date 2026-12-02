import {playEvents} from './workshop-measurements.js';

const names={west:'西',east:'東',hill:'丘'};
const places=Object.keys(names);
function records(prompt,initial,controls,checks){
  const start=()=>({wired:initial,online:initial,confirmed:7,seen:null,write:null,note:''});
  const threshold=Math.floor(initial.length/2)+1;
  return {
    prompt,controls,start,
    send(s,action){
      if(action==='reset')return start();
      if(s.wired.includes(action)){
        const closed=s.online.includes(action);
        const online=closed?s.online.filter(site=>site!==action):[...s.online,action];
        return {...s,online,seen:null,note:names[action]+'の記録所が'+(closed?'閉まった。':'開いた。')};
      }
      if(action==='probe')return {...s,seen:{replies:s.online,note:null},note:'各記録所に返事を頼んだ。'};
      const enough=s.online.length>=threshold;
      if(action==='read'){
        const note=enough?String(s.confirmed):'返事が足りず、確かめられない';
        return {...s,seen:{replies:s.online,note},note:enough?'確定した数を受付に伝えた。':'受付には確認できないと伝えた。'};
      }
      const value=action==='write'?9:11;
      return {...s,confirmed:enough?value:s.confirmed,write:{value,confirmed:enough},seen:null,
        note:enough?value+'と記入した。':'返事が足りず、'+value+'の記入を見送った。'};
    },
    read:s=>[['控えのある記録所',s.wired.map(site=>names[site]).join('、')],
      ['確かめるのに要る返事',threshold+'か所'],['返事が来た記録所',
        s.seen?s.seen.replies.map(site=>names[site]).join('、')||'なし':'まだ尋ねていない'],
      ['受付に伝えた数',s.seen?.note??'まだ伝えていない'],
      ['今の記入',s.write?s.write.confirmed?'確定':'未確定':'まだ頼んでいない'],
      ['帳面に載った数',String(s.confirmed)],['帳場',s.note]],
    checks,
  };
}
const toggleWest='西の記録所を閉める・開く',toggleEast='東の記録所を閉める・開く';
const read='受付から帳面の数を尋ねる',write='帳面に9と記入するよう頼む',reset='すべての記録所を開いてやり直す';
const single=records('控えは西だけにあります。まず返事を確かめよう。西を閉めた後も、そのまま9を記入できるか試し、返事を確かめ直そう。',
  ['west'],{west:toggleWest,write,probe:'各記録所に返事を頼む',reset},{
    '西の記録所が開いている時に返事を確かめる':s=>s.seen?.replies.length===1&&!s.write,
    '西が閉まると返事がなく、新しい記入が確定しないと記す':s=>s.seen?.replies.length===0&&s.write?.confirmed===false,
  });
const copies=records('西、東、丘に控えを置きました。西を閉めて、残る二か所で前の数を確かめよう。それから9と記入して、聞き直そう。',
  places,{west:toggleWest,read,write,reset},{
    '西が閉まっても、二つの控えで7を確認する':s=>s.seen?.replies.length===2&&s.seen.note==='7',
    '西が閉まっても9を確定し、受付に伝える':s=>s.seen?.replies.length===2&&s.seen.note==='9',
  });
const fewer=records('三つの記録所が開いている間に9を記入しよう。西と東を閉めて11と書き替えられるか試し、東を開け直してから帳面の数を尋ねよう。',
  places,{west:toggleWest,east:toggleEast,read,write,next:'帳面に11と記入するよう頼む',reset},{
    '三か所が開いている間に9と記入する':s=>s.online.length===3&&s.write?.value===9&&s.write.confirmed,
    '一か所の返事しかなく、11へ書き替えられない':s=>s.online.length===1&&s.write?.value===11&&!s.write.confirmed&&s.confirmed===9,
    '二つの返事がそろったら、最後に確定した9を読む':s=>s.online.length===2&&s.write?.value===11&&!s.write.confirmed&&s.seen?.note==='9',
  });

const trailheads={shop:'工房',steps:'石段',bank:'川べり',bridge:'橋',garden:'花畑',square:'広場'};
const roads={shop:[['steps',7],['bank',2]],steps:[['square',5]],bank:[['bridge',2],['garden',5]],
  bridge:[['square',2]],garden:[['square',2]],square:[]};
const mapSummary='工房→石段7刻→広場5刻。工房→川べり2刻。川べり→橋2刻→広場2刻。川べり→花畑5刻→広場2刻。';
function routeSearch(start,closed,kind){
  const paths=[{route:[start],time:0}];
  const answers=[], finalized=new Set();
  let counted=0;
  while(paths.length){
    if(kind==='nearest')paths.sort((a,b)=>a.time-b.time);
    const path=paths.shift();
    const from=path.route.at(-1);
    if(kind==='nearest'&&finalized.has(from))continue;
    finalized.add(from);
    if(from==='square'){
      if(kind==='nearest')return {...path,counted};
      answers.push(path);
      continue;
    }
    for(const [target,time] of roads[from]){
      counted++;
      if(closed&&from==='bridge'&&target==='square')continue;
      if(!path.route.includes(target))paths.push({route:[...path.route,target],time:path.time+time});
    }
  }
  const compare=kind==='fewest'?(a,b)=>a.route.length-b.route.length:(a,b)=>a.time-b.time;
  return {...answers.sort(compare)[0],counted};
}
const pathRows=result=>[['案内する道',result.route.map(place=>trailheads[place]).join(' → ')],
  ['通る道',result.route.length-1+'本'],['かかる時間',result.time+'刻']];
const comparePaths={
  prompt:'工房から広場へ案内します。通る道がいちばん少ない案内と、歩く時間がいちばん短い案内を作って比べよう。',
  controls:{fewest:'通る道の少なさで探す',quickest:'着くまでの早さで探す'},
  start:()=>({kind:null,result:null}),
  send:(_,kind)=>({kind,result:routeSearch('shop',false,kind),note:'案内札に道と時間を書いた。'}),
  read:s=>[['地図',mapSummary],...(s.result?pathRows(s.result):[['案内する道','まだ調べていない']])],
  checks:{'通る道が少ない案内を記す':s=>s.kind==='fewest'&&s.result.time===12,
    '着くまでが早い案内を記す':s=>s.kind==='quickest'&&s.result.time===6},
};
const detour={
  prompt:'橋を閉めて、全ての道筋を比べる方法と、近い場所から確かめる方法で広場への道を探そう。',
  controls:{close:'橋を通行止めにする',all:'全ての道筋を比べる',nearest:'出発地に近い所から確かめる'},
  start:()=>({closed:false,kind:null,result:null}),
  send(s,a){
    if(a==='close')return {closed:true,kind:null,result:null,note:'橋を通行止めにした。'};
    return {...s,kind:a,result:routeSearch('shop',s.closed,a),note:'広場までの道と時間を調べた。'};
  },
  read:s=>[['地図',mapSummary],['橋',s.closed?'通行止め':'通れる'],...(s.result?pathRows(s.result):[['案内する道','まだ調べていない']])],
  checks:{'橋を閉め、全ての道筋を比べて迂回路を調べる':s=>s.closed&&s.kind==='all'&&s.result.time===9,
    '閉じた橋を避け、近い所から調べても同じ時間になることを記す':s=>s.closed&&s.kind==='nearest'&&s.result.time===9},
};
const compareSearch={
  prompt:'橋が通れる日の地図で、旅人が工房にいる時と川べりにいる時を比べます。出発地ごとに二つの調べ方を試そう。',
  controls:{shop:'旅人は工房にいる',bank:'旅人は川べりにいる',all:'全ての道筋を比べる',nearest:'出発地に近い所から確かめる'},
  start:()=>({from:'shop',results:{}}),
  send(s,a){
    if(a==='shop'||a==='bank')return {from:a,results:{},note:'旅人の出発地を変えた。'};
    return {...s,results:{...s.results,[a]:routeSearch(s.from,false,a)},note:'調べた道の本数と、最も早い道の時間を数えた。'};
  },
  read(s){
    const {all,nearest}=s.results;
    return [['出発地',trailheads[s.from]],['全ての道筋で調べた道',all?all.counted+'本':'未確認'],
      ['近い所から調べた道',nearest?nearest.counted+'本':'未確認'],
      ['両方の案内',all&&nearest&&all.time===nearest.time?all.time+'刻':'未確認']];
  },
  checks:{'工房を出る時に両方の調べ方を試す':s=>s.from==='shop'&&s.results.all?.time===6&&s.results.nearest?.time===6,
    '川べりを出る時に両方の調べ方を試す':s=>s.from==='bank'&&s.results.all?.time===4&&s.results.nearest?.time===4},
};
export const workshopLedgerAndRoutesExperiments={
  'workshop-find-why-the-guild-ledger-stops-answering':playEvents([single,copies,fewer]),
  'workshop-judge-the-fastest-open-route-before-advising-travelers':playEvents([comparePaths,detour,compareSearch]),
};
