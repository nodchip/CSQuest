// A deliberately small, read-only cache model. Each scene starts empty.
export const cacheCases = {
  temporal: [
    { width: 1, policy: 'lru', refs: [0, 1, 0, 1] },
    { width: 1, policy: 'lru', refs: [0, 1, 2, 0] },
    { width: 1, policy: 'lru', refs: [0, 1, 0, 2] },
  ],
  spatial: [
    { width: 2, policy: 'direct', refs: [0, 1, 2, 3] },
    { width: 2, policy: 'direct', refs: [0, 2, 4, 0] },
  ],
  mapping: [
    { width: 2, policy: 'direct', refs: [0, 4, 0, 4] },
    { width: 2, policy: 'lru', refs: [0, 4, 0, 4] },
  ],
};

export function cacheReadTime(accesses,hits){
  return accesses+10*(accesses-hits);
}

export function cachePerformanceQuestions(results){
  const [directTime,lruTime]=cacheCases.mapping.map((item,i)=>cacheReadTime(item.refs.length,results[i]));
  return [
    {title:'命中の違いを時間で比べる',
     prompt:'棚を確認するたびに１刻かかり、ミスのときは主記憶から読むために10刻を追加します。今調べた４回の読み取りは、方式ごとに何刻かかりますか？',
     options:[['reversed',`直接対応 ${lruTime} 刻、完全連想 ${directTime} 刻`],['time',`直接対応 ${directTime} 刻、完全連想 ${lruTime} 刻`],['same','両方とも４刻']],
     answer:'time',
     review:`棚を確認する時間はどちらも４刻です。直接対応の４回のミスで40刻、完全連想の２回のミスで20刻を足します。合計は ${directTime} 刻と ${lruTime} 刻です。`},
    {title:'同じ記録を続けて読む順番を選ぶ',
     prompt:'直接対応の棚は空です。番地０と４は同じ棚を取り合います。各番地を２回読むことは変えず、読み順だけを変えてミスを減らすなら、どちらを選びますか？',
     options:[['alternating','０ → ４ → ０ → ４'],['grouped','０ → ０ → ４ → ４']],
     answer:'grouped',
     review:'同じ番地を２回続けると、最初に読み込んだ記録が２回目も残ります。時間的局所性を利用でき、ミスは４回から２回に減ります。'}
  ];
}

// A player first predicts a hit/miss, then chooses the frame on a miss.
export function replayCache(kind, history) {
  const scenes = cacheCases[kind];
  if (!scenes || !Array.isArray(history)) return null;
  let scene = 0, index = 0, frames = [null, null], age = [], hits = 0, pending = false, done = false, results = [];
  const reset = () => { index = 0; frames = [null, null]; age = []; hits = 0; pending = false; };
  for (const action of history) {
    if (done || typeof action !== 'string') return null;
    if (scene>=scenes.length) {
      const questions=cachePerformanceQuestions(results);
      if (action!==`performance:${questions[scene-scenes.length].answer}`) return null;
      scene++;
      done=scene===scenes.length+questions.length;
      continue;
    }
    if (action === 'reset') { reset(); continue; }
    const c = scenes[scene];
    if (action === 'next' && index === c.refs.length && !pending) {
      results.push(hits);
      scene++; done = scene === scenes.length && kind!=='mapping';
      if (!done) reset();
      continue;
    }
    if (index >= c.refs.length) return null;
    const block = Math.floor(c.refs[index] / c.width), existing = frames.indexOf(block);
    if (!pending && action === 'hit' && existing !== -1) {
      hits++; index++; age = age.filter(x => x !== existing); age.push(existing); continue;
    }
    if (!pending && action === 'miss' && existing === -1) { pending = true; continue; }
    const match = /^frame:([01])$/.exec(action);
    if (pending && match) {
      const chosen = Number(match[1]);
      const target = c.policy === 'direct' ? block % 2 : frames.includes(null) ? frames.indexOf(null) : age[0];
      if (chosen !== target) return null;
      frames[chosen] = block; age = age.filter(x => x !== chosen); age.push(chosen);
      pending = false; index++; continue;
    }
    return null;
  }
  return { scene, index, frames, age, hits, pending, done, results };
}
