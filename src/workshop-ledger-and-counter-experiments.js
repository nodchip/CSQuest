import {playEvents} from './workshop-measurements.js';

const ledgerStart=()=>({value:0,copies:{east:null,west:null},entries:[]});
const labels={east:'東',west:'西'};
const ledgerControls={readEast:'東が帳面の数を写す',readWest:'西が帳面の数を写す',
  writeEast:'東が写した数に1を足して帳面に書く',writeWest:'西が写した数に1を足して帳面に書く',reset:'荷が届いた時に戻る'};
function updateLedger(state,action){
  const person=action.endsWith('East')?'east':'west';
  const write=action.startsWith('write'), copy=state.copies[person];
  if(state.entries.some(entry=>entry.person===person&&entry.write===write))return {...state,note:labels[person]+'はこの作業を済ませた。'};
  if(write&&copy===null)return {...state,note:labels[person]+'はまだ帳面を写していない。'};
  const entry={person,write};
  if(write)return {...state,value:copy+1,entries:[...state.entries,entry],note:labels[person]+'が帳面に'+(copy+1)+'と書いた。'};
  return {...state,copies:{...state.copies,[person]:state.value},entries:[...state.entries,entry],note:labels[person]+'が'+state.value+'を写した。'};
}
const copies=s=>[['帳面の数',String(s.value)],...Object.entries(s.copies).map(([person,value])=>[labels[person]+'の写し',String(value??'まだない')])];
const reproduce={
  prompt:'東と西が同じ数を写してから書くと、荷はいくつと記されるかな。次は帳面を空に戻し、東が書いてから西が写してみよう。',
  controls:ledgerControls,start:ledgerStart,
  send:(state,action)=>action==='reset'?ledgerStart():updateLedger(state,action),
  read:s=>[...copies(s),['今の様子',s.note??'荷が二つ届いた。']],
  checks:{'二人が書き終えても、帳面には1だけ残る順を記す':s=>s.entries.length===4&&s.value===1,
    '二人が書き終えた時、帳面に2が残る順を記す':s=>s.entries.length===4&&s.value===2},
};
const markings={
  prompt:'二人で帳面を使う時は、別々の係がした作業を一つずつ組にして、どちらかが書き戻す組を探そう。二人が写した直後と、書き戻した後で調べよう。',
  controls:{...ledgerControls,mark:'食い違いを起こしうる作業の組を数える'},
  start:()=>({...ledgerStart(),marked:null}),
  send(state,action){
    if(action==='reset')return markings.start();
    if(action!=='mark')return {...updateLedger(state,action),marked:null};
    const east=state.entries.filter(entry=>entry.person==='east');
    const west=state.entries.filter(entry=>entry.person==='west');
    const pairs=east.flatMap(a=>west.filter(b=>a.write||b.write).map(b=>
      '東が'+(a.write?'書く':'写す')+'・西が'+(b.write?'書く':'写す')));
    return {...state,marked:pairs,note:'二人の作業を組にして調べた。'};
  },
  read:s=>[...copies(s),['書き戻しを含む組',s.marked===null?'未確認':s.marked.length+'組'],
    ['該当する組',s.marked?.join('、')||'なし']],
  checks:{'二人が写すだけなら該当する組はないことを記す':s=>s.entries.length===2&&s.marked?.length===0,
    '両方の作業が終わった記録に3組あることを記す':s=>s.entries.length===4&&s.marked?.length===3},
};
function merges(east,west){
  if(!east.length||!west.length)return [[...east,...west]];
  return [...merges(east.slice(1),west).map(rest=>[east[0],...rest]),
    ...merges(east,west.slice(1)).map(rest=>[west[0],...rest])];
}
const orders=merges(['readEast','writeEast'],['readWest','writeWest']);
const serialOrder=first=>first==='readEast'?['readEast','writeEast','readWest','writeWest']:['readWest','writeWest','readEast','writeEast'];
const locking={
  prompt:'鍵を持つ範囲を決め、二人の順番を変えて試そう。書く時だけ鍵を使う約束と、写す前から書き終えるまで鍵を持つ約束を比べてね。',
  controls:{writeOnly:'書く時だけ鍵を持つ',whole:'写す前から書き終えるまで鍵を持つ',scan:'二人の作業順を6通り試す'},
  start:()=>({policy:'writeOnly',kept:null}),
  send(state,action){
    if(action!=='scan')return {policy:action,kept:null,note:'鍵を持つ約束を変えた。'};
    const readings=orders.map(order=>(state.policy==='whole'?serialOrder(order[0]):order).reduce(updateLedger,ledgerStart()).value);
    return {...state,kept:readings.filter(value=>value===2).length,note:'試した6通りで最後に残る数を数えた。'};
  },
  read:s=>[['鍵を持つ時',s.policy==='whole'?'写す前から書き終えるまで':'書く時だけ'],
    ['二つとも残る順',s.kept===null?'未確認':s.kept+'通り'],
    ['一つしか残らない順',s.kept===null?'未確認':(orders.length-s.kept)+'通り']],
  checks:{'書く時だけ鍵を持つと、片方の荷が数から落ちる順がある':s=>s.policy==='writeOnly'&&s.kept===2,
    '写す前から鍵を持てば、どの順でも二つ残る':s=>s.policy==='whole'&&s.kept===6},
};

function intake(prompt,{batch=6,capacity=12,varyWindows=false,continuous=false}={},checks){
  const start=(windows=1)=>({windows,t:0,arrived:0,rejected:0,queue:[],active:[],receipts:[],last:null,waves:[]});
  function openWindows(state){
    const count=state.windows-state.active.length;
    return {...state,queue:state.queue.slice(count),
      active:[...state.active,...state.queue.slice(0,count).map(at=>({at,finish:state.t+2}))]};
  }
  function tick(state){
    const t=state.t+1;
    const completed=state.active.filter(entry=>entry.finish===t);
    return openWindows({...state,t,last:completed.length?t:state.last,
      active:state.active.filter(entry=>entry.finish>t),
      receipts:[...state.receipts,...completed.map(entry=>t-entry.at)]});
  }
  return {
    prompt,
    controls:{arrive:batch+'人に受付へ来てもらう',tick:'1刻進める',finish:'受付がすべて終わるまで進める',reset:'受付を始める前に戻る',
      ...(varyWindows?{one:'窓口を一つにしてやり直す',two:'窓口を二つにしてやり直す'}:{})},
    start,
    send(state,action){
      if(action==='reset'||action==='one'||action==='two')return start(action==='two'?2:1);
      if(action==='tick')return tick(state);
      if(action==='finish'){
        let next=state;
        while(next.active.length)next=tick(next);
        return next;
      }
      if(!continuous&&state.arrived)return state;
      if(state.arrived>=2*batch)return state;
      const accepted=Math.min(batch,capacity-state.active.length-state.queue.length);
      return openWindows({...state,arrived:state.arrived+batch,rejected:state.rejected+batch-accepted,
        waves:[...state.waves,state.t],queue:[...state.queue,...Array(accepted).fill(state.t)]});
    },
    read:s=>{
      const delays=[...s.receipts].sort((a,b)=>a-b);
      return [['経過',s.t+'刻'],['窓口',s.windows+'か所'],['来た人',s.arrived+'人'],
        ['待っている人',s.queue.length+'人'],['荷を調べている人',s.active.length+'人'],
        ['終わった受付',s.receipts.length+'件'],['断った荷',s.rejected+'件'],
        ['最後の受付',s.last===null?'まだ終わっていない':s.last+'刻'],
        ['1刻あたりの完了',s.t?(s.receipts.length/s.t).toFixed(2)+'件':'未確認'],
        ['遅い側の目安',delays.length?delays[Math.ceil(.95*delays.length)-1]+'刻までに95%以上が完了':'未確認']];
    },
    checks,
  };
}
const observe=intake('まず旅人を6人呼ぼう。1刻進めて何人が待っているかを見て、2刻目で何件の受付が終わるか数えよう。',{},{
  '1刻目に受付の途中で、列で待っている人がいる':s=>s.t===1&&s.active.length===1&&s.queue.length===5,
  '2刻目に一つ目の受付が終わる':s=>s.t===2&&s.receipts.length===1,
});
const compare=intake('同じ6人が一度に来た時、窓口が一つの場合と二つの場合を比べよう。全員の荷を受け取ってから、最後の一人にかかった時間を見よう。',{varyWindows:true},{
  '窓口一つで6件すべてを終える':s=>s.windows===1&&s.receipts.length===6,
  '窓口二つで同じ6件を終える':s=>s.windows===2&&s.receipts.length===6,
});
const arrivals=intake('待つ人と受付中の人を合わせて、建物に入れるのは4人まで。同じ刻に4人を二度呼ぶ場合と、最初の4人の受付が終わってから次を呼ぶ場合を比べよう。',{batch:4,capacity:4,continuous:true},{
  '同じ刻に8人来た時、受付を断った件数を記す':s=>s.arrived===8&&s.waves[0]===s.waves[1]&&s.active.length===0&&s.rejected===4,
  '到着を分けて、同じ8人全員の受付を終える':s=>s.arrived===8&&s.receipts.length===8,
});

export const workshopLedgerAndCounterExperiments={
  'workshop-test-the-counter-when-two-workers-write-together':playEvents([reproduce,markings,locking]),
  'workshop-measure-waiting-and-throughput-at-a-busy-counter':playEvents([observe,compare,arrivals]),
};
