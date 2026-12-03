import {styleCases,styleCaseResult} from './style-scroll.js';

export const archiveStyleCards=[
 '欄の見出しを「石の個数」にする',
 '返す行を、繰り返しの外に置く（空白４つ）',
 '「いちばん重い石の重さを返し、空なら０を返す」と書く',
 '欄の見出しを「合計の重さ（kg）」にする',
 '返す行を、繰り返しの中に置く（空白８つ）',
 '「石の重さをすべて足し、空なら０を返す」と書く',
];

export function runArchiveStyleTrial(cards){
 if([[0,3],[1,4],[2,5]].some(([a,b])=>cards.includes(a)===cards.includes(b))){
  return {ok:false,lines:['見出し、添える説明、答えを返す行の位置を一つずつ選びましょう。']};
 }
 const spec={name:'sum',comment:'sum',placement:'after'};
 const edited={name:cards.includes(3)?'sum':'count',comment:cards.includes(5)?'sum':'max',placement:cards.includes(1)?'after':'early'};
 const explain=value=>value===null?'重さの答えを返さない':`${value} kg`;
 const lines=[
  `名前は${edited.name==='sum'?'合計重量（kg）':'石の個数'}を表します。`,
  `返す行は繰り返しの${edited.placement==='after'?'外':'中'}にあります。`,
 ];
 for(const [id,{name}] of Object.entries(styleCases)){
  const result=styleCaseResult(edited,id),expected=styleCaseResult(spec,id).actual;
  lines.push(`${name}。約束は ${explain(expected)}、道具が返した答えは ${explain(result.actual)}。説明と答えは${result.commentMatch?'一致':'不一致'}。`);
 }
 return {ok:edited.name===spec.name&&edited.comment===spec.comment&&edited.placement===spec.placement,lines};
}
