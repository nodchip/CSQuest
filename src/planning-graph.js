export const planningGraphLevel={id:'village-planning-graph',number:'543',kind:'planning-graph',name:'お菓子の計画図',tag:'計画グラフと相互排他',title:'二つの願いが同時にかなう段階を探そう',story:'村の子どもはお菓子を食べ、さらにお菓子も手元に残したいようです。'};
const ops=[{id:'eat',pre:['cake'],add:['eaten','missing'],del:['cake']},{id:'bake',pre:['missing'],add:['cake'],del:['missing']}];
const pair=(a,b)=>[a,b].sort().join('|');
const intersects=(a,b)=>a.some(x=>b.includes(x));
export function planningGraph(initial = ['cake'], operations = ops, depth = 2) {
  let facts = initial;
  let mutex = new Set();
  const layers = [{facts, mutex: []}];
  const actionLayers = [];
  for (let step = 0; step < depth; step++) {
    const available = operations.filter(action =>
      action.pre.every(fact => facts.includes(fact)) &&
      action.pre.every(fact => action.pre.every(other => !mutex.has(pair(fact, other)))));
    const actions = [...available, ...facts.map(fact => ({id: 'keep-' + fact, pre: [fact], add: [fact], del: []}))];
    const actionMutex = new Set();
    for (const [index, a] of actions.entries()) {
      for (const b of actions.slice(index + 1)) {
        const interfere = intersects(a.del, [...b.pre, ...b.add]) || intersects(b.del, [...a.pre, ...a.add]);
        const needOpposites = a.pre.some(fact => b.pre.some(other => mutex.has(pair(fact, other))));
        if (interfere || needOpposites) actionMutex.add(pair(a.id, b.id));
      }
    }

    const next = [...new Set(actions.flatMap(action => action.add))];
    const providers = new Map(next.map(fact => [fact, actions.filter(action => action.add.includes(fact))]));
    const nextMutex = new Set();
    for (const [index, fact] of next.entries()) {
      for (const other of next.slice(index + 1)) {
        const incompatible = providers.get(fact).every(a => providers.get(other).every(b => actionMutex.has(pair(a.id, b.id))));
        if (incompatible) nextMutex.add(pair(fact, other));
      }
    }
    actionLayers.push({actions: actions.map(action => action.id), specs: actions, mutex: [...actionMutex]});
    layers.push({facts: next, mutex: [...nextMutex]});
    facts = next;
    mutex = nextMutex;
  }
  return {layers, actionLayers};
}
export const graphQuestions=[{prompt:'最初の状態「お菓子あり」で、次の段階に使える操作をすべて選びます。',choices:['食べる','焼く','お菓子ありを保つ'],correct:5,explain:'食べるにはお菓子が必要です。焼くには「お菓子なし」が必要なので、最初は使えません。'},{prompt:'「食べる」と「お菓子ありを保つ」は、同じ段階で両立できますか。',choices:['両立できる','相互排他で両立できない'],correct:2,explain:'食べるとお菓子がなくなるため、同じ段階に「お菓子あり」を保つ操作と両立しません。'},{prompt:'1段階後の候補に現れる状態をすべて選びます。',choices:['お菓子あり','食べた','お菓子なし'],correct:7,explain:'食べる操作と、何もしないで状態を保つ操作の結果を合わせると3つが候補です。'},{prompt:'1段階後、「食べた」と「お菓子あり」は同時に成り立ちますか。',choices:['同時に成り立つ','相互排他で同時には成り立たない'],correct:2,explain:'「食べた」を作る食べる操作と「お菓子あり」を保つ操作は相互排他です。候補に両方があるだけでは同時に成立しません。'},{prompt:'次の操作段階で「焼く」と「食べたを保つ」は両立しますか。',choices:['両立できる','相互排他で両立できない'],correct:1,explain:'前の段階で「お菓子なし」と「食べた」は同じ食べる操作から得られ、同時に成立します。焼く操作は「食べた」を消しません。'},{prompt:'2段階後、「食べた」と「お菓子あり」の組は相互排他ですか。',choices:['相互排他ではない','相互排他である'],correct:1,explain:'焼く操作と「食べたを保つ」操作が両立して両方を支えます。'},{prompt:'実際に二つの願いをかなえる作業順を選びます。',choices:['食べる → 焼く','焼く → 食べる','食べるだけ'],correct:1,explain:'食べると「食べた」と「お菓子なし」になり、次に焼くと「食べた」を保ったまま「お菓子あり」になります。'}];
export function evaluateGraphSelection(level,mask,goals){const g=planningGraph();if(!Number.isInteger(level)||level<0||level>1||!Array.isArray(goals))throw new RangeError('段階が不正です。');const layer=g.actionLayers[level];if(!Number.isInteger(mask)||mask<0||mask>=1<<layer.actions.length)throw new RangeError('操作が不正です。');const selected=layer.specs.filter((_,i)=>mask&(1<<i));const missing=goals.filter(goal=>!selected.some(a=>a.add.includes(goal)));const conflicts=[];for(let i=0;i<selected.length;i++)for(let j=i+1;j<selected.length;j++)if(layer.mutex.includes(pair(selected[i].id,selected[j].id)))conflicts.push([selected[i].id,selected[j].id]);const previous=[...new Set(selected.flatMap(a=>a.pre))];return {selected:selected.map(a=>a.id),missing,conflicts,previous,valid:missing.length===0&&conflicts.length===0};}
export function createPlanningGraphQuest(){return {stage:0,answer:0,checked:false,back:{phase:0,mask:0,first:null,checked:false}};}
export function planningGraphQuestComplete(s){return s.stage===graphQuestions.length&&s.back.phase===2;}
export function restorePlanningGraphQuest(s){if(!s||!Number.isInteger(s.stage)||s.stage<0||s.stage>graphQuestions.length||!Number.isInteger(s.answer)||s.answer<0||s.answer>=8||typeof s.checked!=='boolean'||(s.stage<graphQuestions.length&&s.answer>=1<<graphQuestions[s.stage].choices.length)||(s.stage===graphQuestions.length&&(s.answer!==0||s.checked)))throw new RangeError('途中記録が不正です。');const b=s.back??{phase:0,mask:0,first:null,checked:false};if(!b||![0,1,2].includes(b.phase)||!Number.isInteger(b.mask)||b.mask<0||typeof b.checked!=='boolean'||(s.stage<graphQuestions.length&&(b.phase!==0||b.mask!==0||b.first!==null||b.checked)))throw new RangeError('探索記録が不正です。');const g=planningGraph();if(b.phase===0){if(b.mask>=1<<g.actionLayers[1].actions.length||b.first!==null)throw new RangeError('探索記録が不正です。');}else{if(!Number.isInteger(b.first)||!evaluateGraphSelection(1,b.first,['cake','eaten']).valid)throw new RangeError('探索記録が不正です。');if(b.phase===1&&b.mask>=1<<g.actionLayers[0].actions.length)throw new RangeError('探索記録が不正です。');if(b.phase===2&&(b.mask!==0||b.checked))throw new RangeError('探索記録が不正です。');}return {stage:s.stage,answer:s.answer,checked:s.checked,back:{...b}};}
