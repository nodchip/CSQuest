import {again,compileScroll,either,literal,sequence,traceScroll} from './archive-regex-work.js';

const a=literal('a'),b=literal('b'),empty=sequence(),impossible=either();
const start='入口',end='出口',states=[start,'A','B',end];
const edge=(from,to)=>from+'/'+to;
const initial=new Map([
 [edge(start,'A'),empty],
 [edge('A','A'),a],[edge('A','B'),b],[edge('B','A'),b],[edge('B','B'),a],
 [edge('A',end),empty],
]);

export function bypassState(graph,remaining,removed){
 const result=new Map();
 for(const from of remaining)for(const to of remaining){
  const direct=graph.get(edge(from,to));
  const enter=graph.get(edge(from,removed)),leave=graph.get(edge(removed,to));
  const loop=graph.get(edge(removed,removed));
  const bypass=enter&&leave?sequence(enter,...(loop?[again(loop)]:[]),leave):undefined;
  if(direct&&bypass)result.set(edge(from,to),either(direct,bypass));
  else if(direct||bypass)result.set(edge(from,to),direct||bypass);
 }
 return result;
}

export function bridgeExpression(order,graph=initial){
 let remaining=states;
 for(const state of order){
  remaining=remaining.filter(name=>name!==state);
  graph=bypassState(graph,remaining,state);
 }
 return graph.get(edge(start,end))??impossible;
}

function formatExpression(expr){
 const noMark='印なし',noPath='道なし';
 if(expr.kind==='literal')return expr.character;
 if(expr.kind==='star'){
  const label=formatExpression(expr.part);
  if(label===noMark||label===noPath)return noMark;
  return (expr.part.kind==='literal'?label:'('+label+')')+'*';
 }
 if(expr.kind==='either')return expr.parts.length?expr.parts.map(formatExpression).join(' | '):noPath;
 const parts=expr.parts.map(part=>{
  const label=formatExpression(part);
  return part.kind==='either'&&part.parts.length>1?'('+label+')':label;
 }).filter(label=>label!==noMark);
 return parts.join('')||noMark;
}

const throughB=sequence(b,again(a),b);
const keepBoth=either(a,throughB);
const shortcuts=[throughB,keepBoth,either(a,sequence(b,a,b)),either(a,b)];
const expressions=[again(keepBoth),keepBoth,again(throughB),again(either(a,b))];

export const bridgeEntryCards=[
 '新しい入口から A へ、印を読まずに進む道を足す',
 'A から新しい出口へ、印を読まずに進む道を足す',
 'B から新しい出口へは道を足さない',
 '入口から A へ進むときに a を一枚読む',
];
export const bridgeShortcutCards=shortcuts.map(formatExpression);
export const bridgeLoopCards=expressions.map(formatExpression);
export const bridgeCompareCards=[
 'B と A を消す順番を変えても、通れる並びは同じ',
 '最初と最後を分けることで、A が開始と受理を兼ねる場合も同じ手順で扱える',
 '印を読まずに通れる道と、通れる印の並びが一つもない場合を分ける',
 '同じ並びを通すなら、消した後の式は必ず同じ見た目になる',
];

const matches=(choice,expected)=>choice.length===expected.length&&expected.every(index=>choice.includes(index));
const inputs=['','a','aa','b','bb','bab','baaab','bbb','baba'];
const named=word=>word||'空の列';
const verdict=value=>value?'通る':'通らない';
const acceptsDfa=word=>[...word].reduce((even,letter)=>letter==='b'?!even:even,true);

export function runBridgeEntry(choice){
 if(!choice.length)return {ok:false,lines:['入口と出口につなぐ道を選びましょう。']};
 const graph=new Map(initial);
 graph.delete(edge(start,'A'));
 graph.delete(edge('A',end));
 if(choice.includes(0)||choice.includes(3)){
  const labels=[...(choice.includes(0)?[empty]:[]),...(choice.includes(3)?[a]:[])];
  graph.set(edge(start,'A'),either(...labels));
 }
 if(choice.includes(1))graph.set(edge('A',end),empty);
 if(!choice.includes(2))graph.set(edge('B',end),empty);
 const compiled=compileScroll(bridgeExpression(['B','A'],graph));
 return {ok:matches(choice,[0,1,2]),lines:['','a','b','bb'].map(word=>
  named(word)+'は'+verdict(traceScroll(compiled,word).matched)+'。元の表では'+verdict(acceptsDfa(word))+'。')};
}

export function runBridgeShortcut(choice){
 const selected=shortcuts[choice[0]];
 if(!selected)return {ok:false,lines:['A から A に戻る道を表す札を一枚選びましょう。']};
 const compiled=compileScroll(selected);
 return {ok:matches(choice,[1]),lines:[
  ...['a','bb','bab','baab','b'].map(word=>word+' で A から A に'+(traceScroll(compiled,word).matched?'戻れる。':'戻れない。')),
  'いま置き換えるのは一つの道です。B を経由する道に加え、A に直接戻る a も残します。',
 ]};
}

export function runBridgeLoop(choice){
 const selected=expressions[choice[0]];
 if(!selected)return {ok:false,lines:['入口から出口までの札を一枚選びましょう。']};
 const compiled=compileScroll(selected);
 return {ok:matches(choice,[0]),lines:[
  ...inputs.slice(0,7).map(word=>named(word)+'は'+verdict(traceScroll(compiled,word).matched)+'。'),
  'A に戻る道を0回以上通れるようにし、同じ場所に続けて戻る並びも残します。',
 ]};
}

export function runBridgeCompare(choice){
 const first=bridgeExpression(['B','A']),second=bridgeExpression(['A','B']);
 const firstMachine=compileScroll(first),secondMachine=compileScroll(second);
 return {ok:matches(choice,[0,1,2]),lines:[
  'B を先に消すと '+formatExpression(first)+'。',
  'A を先に消すと '+formatExpression(second)+'。',
  ...inputs.map(word=>named(word)+'は、元の表では'+verdict(acceptsDfa(word))+
   '。二つの式では'+verdict(traceScroll(firstMachine,word).matched)+'・'+verdict(traceScroll(secondMachine,word).matched)+'。'),
  '状態を一つ消すたびに、その状態を経由する道をすべて式に移すので、ほかの地点を結ぶ印の並びは変わりません。',
 ]};
}
