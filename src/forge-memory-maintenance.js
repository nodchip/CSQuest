import {prefetchCurrent,prefetchExecute,prefetchInitial,prefetchTraces} from './cache-prefetch.js';

const commandTimes={activate:2,read:1,write:1,close:2,refresh:3};

export function runForgeDram(commands,initialRow=null){
 const rows=[[3,5],[7,9]];
 const reads=[];
 const lines=[];
 let open=initialRow,elapsed=0,refreshes=0,rejected=0;
 for(const {kind,value} of commands){
  let report=null;
  if(kind==='activate'&&open===null&&(value===0||value===1)){
   open=value;
   report='行 '+open+' を開き、行バッファへ読み出しました。';
  }else if(kind==='read'&&open!==null&&(value===0||value===1)){
   const read=rows[open][value];
   reads.push(read);
   report='行 '+open+'、列 '+value+' から '+read+' を読みました。';
  }else if(kind==='write'&&open!==null&&(value===0||value===1)){
   rows[open][value]=42;
   report='行 '+open+'、列 '+value+' に 42 を書きました。';
  }else if(kind==='close'&&open!==null){
   report='行 '+open+' を閉じました。別の行を開く準備ができました。';
   open=null;
  }else if(kind==='refresh'&&open===null){
   refreshes++;
   report='閉じた状態でリフレッシュしました。記録の値はそのままです。';
  }
  if(report===null){
   rejected++;
   lines.push('実行できません。この模型では、列を読み書きする前に行を開きます。別の行を開く前やリフレッシュの前は、行を閉じます。');
  }else{
   elapsed+=commandTimes[kind];
   lines.push(elapsed+' 刻目。'+report);
  }
 }
 return {reads,open,rows,refreshes,rejected,elapsed,lines};
}

const commands={
 row0:{kind:'activate',value:0,label:'行０を開く（ACTIVATE）'},
 row1:{kind:'activate',value:1,label:'行１を開く（ACTIVATE）'},
 read0:{kind:'read',value:0,label:'列０を読む（READ）'},
 read1:{kind:'read',value:1,label:'列１を読む（READ）'},
 write:{kind:'write',value:0,label:'列０に42を書く（WRITE）'},
 close:{kind:'close',label:'いまの行を閉じる（PRECHARGE）'},
 refresh:{kind:'refresh',label:'記録の電荷を保つ（REFRESH）'},
};

function ordered(keys,answer,first,notes){
 return {
  choices:keys.map(key=>commands[key].label),answer,
  run(selection){
   const model=runForgeDram(selection.map(index=>commands[keys[index]]).filter(Boolean),first);
   return {
    ok:selection.length===answer.length&&selection.every((index,position)=>index===answer[position]),
    lines:[...model.lines,...notes],
   };
  },
 };
}

export const forgeDramTrials={
 twice:ordered(['read0','row0','read1','close'],[1,0,2,3],null,[
  '同じ行にある二つの列は、行を開いたまま順に読めます。行バッファを再利用します。',
 ]),
 change:ordered(['close','read1','row1','write'],[3,0,2,1],0,[
  '書き終えたあとで行を閉じ、次の行を開きます。列の番号が同じでも、開いている行が違えば別の記録です。',
 ]),
 keep:ordered(['read1','refresh','close','row1'],[2,1,3,0],1,[
  'DRAM では電荷を保つために定期的にリフレッシュします。この模型では、選んだバンクの行を閉じてからリフレッシュし、終わってから次の読取りを始めます。',
 ]),
};

export function simulateForgePrefetch(mode,trace){
 const state=prefetchInitial(mode,trace);
 const events=[];
 let current;
 while((current=prefetchCurrent(state))){
  const action=current.kind==='prefetch'?'prefetch:'+current.block:(current.hit?'hit':'miss');
  prefetchExecute(state,action);
  events.push({...state.last,cache:[...state.cache]});
 }
 return {misses:state.misses,fetches:state.demandFetches+state.prefetchFetches,events};
}

function select(choices,answer,describe){
 return {
  choices,answer,
  run(selection){
   if(selection.length!==1||choices[selection[0]]===undefined){
    return {ok:false,lines:['試す札を１枚選びましょう。']};
   }
   return {ok:selection[0]===answer,lines:describe(selection[0])};
  },
 };
}

export const forgePrefetchTrials={
 next:select([
  'まとまり０をもう一度運ぶ',
  '次の番号のまとまり１を先に運ぶ',
  'いちばん遠いまとまりを運ぶ',
 ],1,index=>{
  const trial=prefetchInitial(index===1?'next':'off','near');
  prefetchExecute(trial,'miss');
  if(index===1)prefetchExecute(trial,'prefetch:1');
  const read=prefetchCurrent(trial);
  return [
   (index===1?'':'選んだ札では先読みを行いません。')+'０を読んだ直後、手元の棚にあるのは '+trial.cache.join('・')+' です。',
   '次の要求は '+read.block+'。'+(read.hit?'棚から読めて命中します。':'棚にないため運ぶことになります。'),
   'この規則では、ミスしたまとまりの次の番号だけを先に運びます。必要な記録を予想する方法の一例です。',
  ];
 }),
 patterns:select([
  '近くを交互に読む列でも、離れたものを読む列でも、先読みするほどミスが減る',
  '先に運ぶときは必ず転送が増えるので、近くを交互に読む場合も損をする',
  '近くを交互に読む列で役立つ。離れた列では使わない記録を先に運び、あとで使う記録が追い出される',
 ],2,()=>{
  const reports=Object.entries(prefetchTraces).map(([trace,{name}])=>{
   const off=simulateForgePrefetch('off',trace),on=simulateForgePrefetch('next',trace);
   return name+'とき、先読みなしは要求ミス '+off.misses+' 回・転送 '+off.fetches+' 回、先読みありは要求ミス '+on.misses+' 回・転送 '+on.fetches+' 回です。';
  });
  const replaced=simulateForgePrefetch('next','far').events.find(event=>event.kind==='demand'&&event.evicted===0);
  return [...reports,'離れた列では、先に運んだ１が場所を使います。要求された '+replaced.block+' が届くと、後から使う '+replaced.evicted+' が棚から出ます。'];
 }),
 interpret:select([
  '要求で見つからなくても、先に運ぶと数えた分は帯域を使わない',
  '要求のミスのほか、先に運んだ回数と、運び終わった時点も調べる',
  'ミスが１回減れば、待ち時間も常にちょうど１刻減る',
 ],1,()=>[
  '要求のミスと、すべての転送は別に数えます。先に運ぶ転送も、他の転送と同じ道や棚を使います。',
  '先に運び始めても、要求されるまでに届かなければ待ち時間が残ります。ここで数えたのは転送回数で、実機の時間は測っていません。',
 ]),
};
