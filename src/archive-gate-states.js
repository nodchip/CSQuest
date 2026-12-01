import {advanceScroll,scrollEpsilonClosure,traceScroll} from './archive-regex-work.js';

const alphabet=['a','b'];
const stateNames=['A','B','C','D'];
export const archiveGateNfa={
 start:0,end:3,states:[
  [{to:1,character:null}],
  [{to:1,character:'a'},{to:2,character:'a'}],
  [{to:3,character:'b'}],
  [],
 ],
};
export const gateStartCards=['{A}','{A, B}','{B, C}','{A, B, C, D}'];
export const gateTransitionCards=[
 '{A, B} から a を読むと {B, C}',
 '{B, C} から a を読むと {B, C}',
 '{B, C} から b を読むと {D}',
 '{A, B} から b を読むと {D}',
];
export const gateAcceptanceCards=[
 '{D} に着いたところで入力が終わると通れる',
 '{B, C} だけでは通れない',
 'どこにも進めないと空の集合になり、その後もどちらの文字で進んでも空のまま',
 '一度でも受理の状態に着けば、その後さらに印が続いても必ず通れる',
];
export const gateEquivalenceCards=[
 '同じ開始地点から、同じ印で両方の表を一緒に進める',
 '一方だけが通る組に着いたとき、そこまでの印が反例になる',
 '到達できる組をすべて確認して、通るかどうかが毎回同じなら、両方が表す言語は同じ',
 'たとえば ab の一つだけが同じ結果なら、残りのすべての入力も同じ結果になる',
];

const describe=mask=>mask.length?`{${mask.map(i=>stateNames[i]).join(', ')}}`:'行き先なし';
const pick=(selection,answer)=>selection.length===answer.length&&answer.every(i=>selection.includes(i));

export function subsetGate(machine,symbols){
 const rows=[],index=new Map();
 function identify(states){
  const members=[...states].sort((a,b)=>a-b),key=members.join(',');
  if(index.has(key))return index.get(key);
  const id=rows.length;
  rows.push({members,accepts:states.has(machine.end),next:null});
  index.set(key,id);
  return id;
 }
 const start=identify(scrollEpsilonClosure(machine.states,[machine.start]));
 for(let i=0;i<rows.length;i++){
  const row=rows[i];
  row.next=Object.fromEntries(symbols.map(ch=>[ch,identify(advanceScroll(machine.states,row.members,ch))]));
 }
 return {start,rows};
}

export function compareGateTables(a,b,symbols){
 const seen=new Set(),pending=[];
 function add(i,j,word){
  const pair=`${i}:${j}`;
  if(seen.has(pair))return;
  seen.add(pair);pending.push({i,j,word});
 }
 add(a.start,b.start,'');
 for(let n=0;n<pending.length;n++){
  const {i,j,word}=pending[n],left=a.rows[i],right=b.rows[j];
  if(left.accepts!==right.accepts)return {counterexample:word,examined:n+1};
  for(const ch of symbols)add(left.next[ch],right.next[ch],word+ch);
 }
 return {counterexample:null,examined:pending.length};
}

const table=subsetGate(archiveGateNfa,alphabet);
// Independently described states: beginning, at least one a, finished, and rejected.
export const archiveGateDirect={start:0,rows:[
 {accepts:false,next:{a:1,b:3}},
 {accepts:false,next:{a:1,b:2}},
 {accepts:true,next:{a:3,b:3}},
 {accepts:false,next:{a:3,b:3}},
]};
function read(word){
 let position=table.start;
 const path=[describe(table.rows[position].members)];
 for(const letter of word){position=table.rows[position].next[letter];path.push(describe(table.rows[position].members));}
 return `${word||'空の列'} は ${path.join(' → ')}。${table.rows[position].accepts?'通る':'通らない'}。`;
}

export function runGateStart(selection){
 return {ok:pick(selection,[1]),lines:[
  `まだ印を読まない段階で、候補は ${describe(table.rows[table.start].members)}。`,
  'A は始めの地点です。A から B へ印を読まずに進めるので、A と B の両方を候補に残します。',
 ]};
}

export function runGateTransitions(selection){
 const lines=table.rows.filter(row=>row.members.length&&row.members[0]!==3).map(row=>
  `${describe(row.members)} から、a で ${describe(table.rows[row.next.a].members)}、b で ${describe(table.rows[row.next.b].members)}。`);
 return {ok:pick(selection,[0,1,2]),lines:[...lines,
  '一つの行に候補をひとまとめにします。一文字読むごとに、次に進む行が一つ決まります。',
 ]};
}

export function runGateAcceptance(selection){
 return {ok:pick(selection,[0,1,2]),lines:[
  ...['a','ab','aab','b','aba'].map(read),
  'D が含まれる行が受理です。最後に空の行にいれば通りません。',
 ]};
}

export function runGateEquivalence(selection){
 const copied={...table,rows:table.rows.map(row=>({...row,accepts:row.members.includes(2)||row.accepts}))};
 const compare=compareGateTables(table,copied,alphabet),same=compareGateTables(table,archiveGateDirect,alphabet);
 const nfa=traceScroll(archiveGateNfa,compare.counterexample);
 return {ok:pick(selection,[0,1,2]),lines:[
  `候補から作った表と、a が１つ以上続いてから b が一つ来る規則を直接書いた表をたどると、到達できる ${same.examined} 組で同じ受理結果になります。`,
  `{B, C} も誤って受理にした表では、最短の反例は ${compare.counterexample}。元の分かれ道では ${nfa.matched?'通ります':'通りません'}。書き換えた表では通ります。`,
  '組が再び出たら調べ直す必要はありません。同じ組から始めれば、残りの印でたどる行も同じです。',
 ]};
}
